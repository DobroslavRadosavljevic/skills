# DataForSEO MCP setup

The official server is `dataforseo/mcp-server-typescript` (npm `dataforseo-mcp-server`, v3). The v2 server is deprecated; do not set it up.

## Recommended: hosted server with OAuth

URL: `https://mcp.dataforseo.com/v3/mcp` (Streamable HTTP).

OAuth signs the user in through DataForSEO. No API password is stored in the agent config.

Claude Code:

```bash
claude mcp add --transport http --scope user dataforseo https://mcp.dataforseo.com/v3/mcp
```

Then the user runs `/mcp`, picks `dataforseo`, and signs in. Tools load in new sessions.

Clients that use an `mcpServers` JSON file (Cursor, Claude Desktop, and similar):

```json
{
  "mcpServers": {
    "dataforseo": { "url": "https://mcp.dataforseo.com/v3/mcp" }
  }
}
```

Codex (`~/.codex/config.toml`):

```toml
[mcp_servers.dataforseo]
url = "https://mcp.dataforseo.com/v3/mcp"
```

## Fallback: local stdio server

Needs the API login and password from `https://app.dataforseo.com/api-access` in the environment (`DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD`; `DATAFORSEO_USERNAME` is an alias). These values are stored in plain text in the client config, so prefer OAuth.

```json
{
  "mcpServers": {
    "dataforseo": {
      "command": "bunx",
      "args": ["dataforseo-mcp-server@latest"],
      "env": {
        "DATAFORSEO_LOGIN": "<api login>",
        "DATAFORSEO_PASSWORD": "<api password>"
      }
    }
  }
}
```

Never ask the user to paste the password into chat. Ask them to put it in the config or environment themselves.

## Check that it works

1. `docs_list_sections`: free; proves the server answers.
2. `api_request` `GET /v3/appendix/user_data`: free; proves auth. `status_code` `20000` means OK. The trimmed `.ai` response can return empty `items`; use `noAiMode: true` to see the balance, and save the large result to a file.

## Errors

- **Needs authentication:** the user signs in through the client's MCP menu. The agent cannot start OAuth.
- **`40100` / 401:** bad credentials or expired token. Sign in again.
- **`40200` / 402:** balance too low. The user tops up at `https://app.dataforseo.com`.
- **Tools missing after setup:** start a new session; tool lists load at session start.
