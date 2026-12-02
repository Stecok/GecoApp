# Geco MCP bridge

The bridge connects an MCP client over stdio to Geco running on the same computer. It forwards tool, resource and prompt requests. Geco performs the audit, stores the data and checks access.

## Compatibility

| Bridge   | Geco desktop                         | Node.js          | Platforms               |
| -------- | ------------------------------------ | ---------------- | ----------------------- |
| `0.29.x` | `0.29.0` through the latest `0.29.x` | `22.19` or later | Windows x64, Ubuntu x64 |

Open Geco, sign in with a plan that includes MCP, and create an integration token in Settings → AI. Set `GECO_MCP_TOKEN` in the client's process environment using its secret storage or a secure local environment. A Read token is sufficient for reading saved findings. Keep token values out of command arguments, configuration examples, source control and logs.

The bridge reads `agent-endpoint.json` in the default Geco data directory. For a separate instance, set `GECO_ENDPOINT_DIR` to the directory containing its endpoint descriptor. An explicitly configured `GECO_MCP_URL` must be a loopback address in the form `http://127.0.0.1:<port>/mcp`. The bridge checks the supported Geco release line during the handshake, including for explicitly configured addresses. The bridge never follows HTTP redirects. `GECO_MCP_TOKEN`, `GECO_ENDPOINT_DIR`, and `GECO_MCP_URL` are the public bridge settings.

The npm release contains the built bridge in a single JavaScript file. To build it yourself, clone the source repository and run `npm ci` and `npm run build`.

## Client configuration

The following examples apply once the version is available on npm. Configure the token independently. The following JSON uses Unix-style process invocation. For Windows clients that require a shell to launch `npx.cmd`, use `"command": "cmd.exe"` with `"args": ["/d", "/c", "npx", "--yes", "@gecoapp/mcp@0.29.0"]`.

### Claude Desktop and Cursor

```json
{
  "mcpServers": {
    "geco": { "command": "npx", "args": ["--yes", "@gecoapp/mcp@0.29.0"] }
  }
}
```

### Claude Code

```sh
claude mcp add --transport stdio geco -- npx --yes @gecoapp/mcp@0.29.0
```

### Codex

```toml
[mcp_servers.geco]
command = "npx"
args = ["--yes", "@gecoapp/mcp@0.29.0"]
env_vars = ["GECO_MCP_TOKEN"]
```

## Troubleshooting

- **Geco unavailable:** open Geco on this computer and retry. For a different profile, check `GECO_ENDPOINT_DIR`.
- **Token rejected:** configure a Geco integration token in Settings → AI. Create a new token if it was revoked.
- **Account required:** follow the sign-in instructions returned by Geco.
- **MCP not included:** open Geco and check that your plan includes MCP.
- **Version mismatch:** update Geco if it is older than 0.29.0. If Geco is on a newer release line, update the bridge to match it.
- **Connection lost during a tool call:** check the operation's status in Geco before retrying. The bridge does not replay tool calls.
