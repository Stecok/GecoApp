#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListResourceTemplatesRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
  SubscribeRequestSchema,
  UnsubscribeRequestSchema
} from '@modelcontextprotocol/sdk/types.js';
import pkg from '../package.json' with { type: 'json' };
import { LocalBridge } from './bridge.js';

const server = new Server(
  { name: 'geco-mcp', version: pkg.version },
  {
    capabilities: { tools: {}, resources: { subscribe: true }, prompts: { listChanged: true } }
  }
);
const bridge = new LocalBridge(process.env, {
  resource: (params) => {
    void server.sendResourceUpdated(params).catch(() => {});
  },
  prompts: () => {
    void server.sendPromptListChanged().catch(() => {});
  }
});
server.setRequestHandler(ListToolsRequestSchema, (r) => bridge.request((client) => client.listTools(r.params)));
server.setRequestHandler(CallToolRequestSchema, (r) =>
  bridge.request((client) => client.callTool(r.params), { retry: false })
);
server.setRequestHandler(ListResourcesRequestSchema, (r) => bridge.request((client) => client.listResources(r.params)));
server.setRequestHandler(ListResourceTemplatesRequestSchema, (r) =>
  bridge.request((client) => client.listResourceTemplates(r.params))
);
server.setRequestHandler(ReadResourceRequestSchema, (r) => bridge.request((client) => client.readResource(r.params)));
server.setRequestHandler(ListPromptsRequestSchema, (r) => bridge.request((client) => client.listPrompts(r.params)));
server.setRequestHandler(GetPromptRequestSchema, (r) => bridge.request((client) => client.getPrompt(r.params)));
server.setRequestHandler(SubscribeRequestSchema, (r) => bridge.subscribe(r.params.uri, true));
server.setRequestHandler(UnsubscribeRequestSchema, (r) => bridge.subscribe(r.params.uri, false));

server.onclose = () => {
  void bridge.close();
};
async function shutdown() {
  await bridge.close();
  await server.close();
}
process.once('SIGINT', () => {
  void shutdown();
});
process.once('SIGTERM', () => {
  void shutdown();
});
server.connect(new StdioServerTransport()).catch(() => {
  process.stderr.write('Could not start the Geco MCP stdio bridge.\n');
  process.exitCode = 1;
});
