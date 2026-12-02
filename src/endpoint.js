import { homedir } from 'node:os';
import { join } from 'node:path';
import { lstatSync, readFileSync } from 'node:fs';

export const UNAVAILABLE = 'Open Geco on this computer and retry.';
export const BAD_TOKEN = 'Configure a Geco integration token in Settings → AI. Create a new token if it was revoked.';
export const BAD_ENDPOINT = 'Invalid Geco endpoint. Check the profile and restart Geco.';
export const NO_MCP = 'Open Geco and check that your plan includes MCP.';

function profileDirectory(env) {
  const override = env.GECO_ENDPOINT_DIR;
  if (override) return override;
  const base =
    process.platform === 'win32'
      ? env.APPDATA || join(homedir(), 'AppData', 'Roaming')
      : env.XDG_CONFIG_HOME || join(homedir(), '.config');
  return join(base, 'Geco');
}

export function localUrl(value) {
  if (
    typeof value !== 'string' ||
    value.trim() !== value ||
    !/^http:\/\/127\.0\.0\.1:[1-9][0-9]{0,4}\/mcp$/.test(value)
  )
    throw new Error(BAD_ENDPOINT);
  try {
    return new URL(value);
  } catch {
    throw new Error(BAD_ENDPOINT);
  }
}

function readEndpoint(file) {
  try {
    const stat = lstatSync(file);
    if (!stat.isFile() || stat.size > 8192) throw new Error(BAD_ENDPOINT);
    const value = JSON.parse(readFileSync(file, 'utf8'));
    if (
      !Number.isSafeInteger(value.pid) ||
      value.pid < 1 ||
      typeof value.startedAt !== 'string' ||
      !Number.isFinite(Date.parse(value.startedAt)) ||
      typeof value.version !== 'string'
    ) {
      throw new Error(BAD_ENDPOINT);
    }
    return { url: localUrl(value.url), version: value.version };
  } catch (error) {
    if (error?.code === 'ENOENT') return null;
    throw new Error(BAD_ENDPOINT, { cause: error });
  }
}

export function findEndpoint(env) {
  const configured = env.GECO_MCP_URL;
  if (configured !== undefined) return { url: localUrl(configured) };
  const descriptor = readEndpoint(join(profileDirectory(env), 'agent-endpoint.json'));
  if (!descriptor) throw new Error(UNAVAILABLE);
  return descriptor;
}
