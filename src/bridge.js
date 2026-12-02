import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import {
  ErrorCode,
  McpError,
  PromptListChangedNotificationSchema,
  ResourceUpdatedNotificationSchema
} from '@modelcontextprotocol/sdk/types.js';
import pkg from '../package.json' with { type: 'json' };
import { BAD_ENDPOINT, BAD_TOKEN, NO_MCP, UNAVAILABLE, findEndpoint } from './endpoint.js';

export function bridgeError(code, message, data) {
  const error = new McpError(code, message, data);
  error.message = message;
  return error;
}

const [bridgeMajor, bridgeMinor] = pkg.version.split('.').map(Number);
const supportedLine = `${bridgeMajor}.${bridgeMinor}`;

function requireVersion(version) {
  const match = typeof version === 'string' && /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(version);
  if (!match) {
    throw bridgeError(
      ErrorCode.InvalidRequest,
      `Could not verify the Geco version. This bridge supports Geco ${supportedLine}.x.`
    );
  }

  const major = Number(match[1]);
  const minor = Number(match[2]);
  if (major < bridgeMajor || (major === bridgeMajor && minor < bridgeMinor)) {
    throw bridgeError(ErrorCode.InvalidRequest, `Update Geco to ${supportedLine}.0 or later.`);
  }
  if (major !== bridgeMajor || minor !== bridgeMinor) {
    throw bridgeError(
      ErrorCode.InvalidRequest,
      `This bridge supports Geco ${supportedLine}.x. Update the bridge to the version matching your Geco.`
    );
  }
}

function clean(value, token) {
  if (!token || value === undefined) return value;
  return JSON.parse(JSON.stringify(value).replaceAll(token, '[redacted]'));
}

function forwardError(error, token) {
  const data = clean(error.data, token);
  if (error.code === -32001 && data?.feature === 'mcp') {
    return bridgeError(error.code, NO_MCP, data);
  }
  const text = error.message.replace(/^MCP error -?\d+: /, '');
  return bridgeError(error.code, clean(data?.error === 'account_required' ? data.message || text : text, token), data);
}

function isProtocolError(error) {
  if (!(error instanceof McpError)) return false;
  if (error.data?.error === 'account_required' || error.data?.feature === 'mcp') return true;
  return error.code !== ErrorCode.ConnectionClosed && error.code !== ErrorCode.RequestTimeout;
}

function endpointFetch(endpoint) {
  return async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (new URL(url).href !== endpoint.href) throw new Error(BAD_ENDPOINT);
    if (init?.method === 'DELETE') {
      const deadline = AbortSignal.timeout(1000);
      return fetch(input, {
        ...init,
        redirect: 'error',
        signal: init.signal ? AbortSignal.any([init.signal, deadline]) : deadline
      });
    }
    return fetch(input, { ...init, redirect: 'error' });
  };
}

export class LocalBridge {
  #client;
  #transport;
  #tail = Promise.resolve();
  #closed = false;
  #subscriptions = new Set();

  constructor(env, notify) {
    this.env = env;
    this.notify = notify;
    this.token = env.GECO_MCP_TOKEN;
  }

  request(run, { retry = true } = {}) {
    const pending = this.#tail.then(() => this.#execute(run, retry));
    this.#tail = pending.catch(() => {});
    return pending;
  }

  subscribe(uri, enabled) {
    return this.request(async (client) => {
      const result = enabled ? await client.subscribeResource({ uri }) : await client.unsubscribeResource({ uri });
      if (enabled) this.#subscriptions.add(uri);
      else this.#subscriptions.delete(uri);
      return result;
    });
  }

  async #connect() {
    const { url, version } = findEndpoint(this.env);
    if (version !== undefined) requireVersion(version);
    const client = new Client({ name: 'geco-mcp', version: pkg.version });
    const transport = new StreamableHTTPClientTransport(url, {
      fetch: endpointFetch(url),
      requestInit: { headers: { Authorization: `Bearer ${this.token}` } }
    });
    client.setNotificationHandler(ResourceUpdatedNotificationSchema, ({ params }) =>
      this.notify.resource(clean(params, this.token))
    );
    client.setNotificationHandler(PromptListChangedNotificationSchema, () => this.notify.prompts());
    client.onclose = () => {
      if (this.#client === client) this.#client = undefined;
    };
    this.#client = client;
    this.#transport = transport;
    await client.connect(transport, { timeout: 3000 });
    requireVersion(client.getServerVersion()?.version);
    if (client.getServerCapabilities()?.resources?.subscribe) {
      for (const uri of this.#subscriptions) await client.subscribeResource({ uri });
    }
    return client;
  }

  async #disconnect(terminate = false) {
    const client = this.#client;
    const transport = this.#transport;
    this.#client = undefined;
    this.#transport = undefined;
    if (terminate) await transport?.terminateSession().catch(() => {});
    await client?.close().catch(() => {});
  }

  async #execute(run, retry) {
    if (!/^geco_[A-Za-z0-9_-]{43}$/.test(this.token ?? '')) throw bridgeError(ErrorCode.InvalidRequest, BAD_TOKEN);
    let remaining = retry && this.#client ? 1 : 0;
    while (!this.#closed) {
      const hadClient = Boolean(this.#client);
      try {
        const client = this.#client ?? (await this.#connect());
        return clean(await run(client), this.token);
      } catch (error) {
        if (isProtocolError(error)) {
          if (!hadClient) await this.#disconnect();
          throw forwardError(error, this.token);
        }
        await this.#disconnect();
        if ([401, 403].includes(error.code ?? error.status)) throw bridgeError(ErrorCode.InvalidRequest, BAD_TOKEN);
        if (error.message === BAD_ENDPOINT) throw bridgeError(ErrorCode.InvalidRequest, BAD_ENDPOINT);
        if (remaining-- === 0) break;
      }
    }
    throw bridgeError(ErrorCode.InternalError, UNAVAILABLE);
  }

  async close() {
    this.#closed = true;
    await this.#disconnect(true);
  }
}
