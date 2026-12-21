# Installing HoverNotes (for AI agents)

HoverNotes is a remote MCP server. There is nothing to download and no API key.

- Address: `https://hovernotes.app/mcp`
- Transport: Streamable HTTP
- Sign-in: OAuth, in the person's browser

## 1. Add the server

Use your app's own command if it has one:

```sh
claude mcp add --transport http --scope user hovernotes https://hovernotes.app/mcp
codex mcp add hovernotes --url https://hovernotes.app/mcp
```

Otherwise add this to your MCP settings. Some apps name the fields differently: follow your app's docs.

```json
{
  "mcpServers": {
    "hovernotes": {
      "type": "http",
      "url": "https://hovernotes.app/mcp"
    }
  }
}
```

Keep the other servers in that file as they are.

## 2. Let the person sign in

Start your app's sign-in for this server: `/mcp` in Claude Code, `codex mcp login hovernotes` in Codex. The person checks the page that opens and chooses **Allow**. Don't do this step for them, and never ask for their password or a token.

## 3. Check it

Call `workspaces`. It names the person and their workspaces. Then read `help` with the topic `basics`. Don't change anything as a test.

## Good to know

- You act for this person, with their permissions. Show your plan and ask before you change something. Ask again before you move things to Trash or share them.
- The AI app the person connects reads and changes notes on their behalf, and that app's own terms apply. This plugin collects nothing and sends nothing else.
- The skill in `plugins/hovernotes/skills/hovernotes` explains how to work well with HoverNotes.
