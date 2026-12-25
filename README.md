<div align="center">

<a href="https://hovernotes.app"><img src="assets/logo-400.png" width="88" alt="HoverNotes"></a>

# HoverNotes for AI agents

**Let your agent read and write your notes, make guides and draw canvases.**

[Website](https://hovernotes.app) · [Install](#install) · [Your data](#your-data) · [The skill](plugins/hovernotes/skills/hovernotes/SKILL.md)

</div>

HoverNotes keeps notes on any web page, right where you need them. Connect your AI app and it can do almost anything you can do there, with your permissions and never more.

Try asking:

- *"What do our notes say about discounts in the billing tool?"*
- *"Make a guide of how to refund an order, with pictures."*
- *"Draw our signup flow on a canvas, and put the notes about it next to each step."*
- *"Find notes about the old checkout and tell me which ones look outdated."*
- *"Put all our onboarding notes in one collection and publish it as a help center."*

## Install

You need a HoverNotes account. Agents work on every HoverNotes plan, with that plan's usual limits.

The address is the same everywhere: `https://hovernotes.app/mcp`. The first time, your browser opens a HoverNotes page that shows which app is asking. Check the name and choose **Allow**. There is no key to copy.

### Claude Code

The plugin adds the connection and the skill. In a Claude Code session:

```text
/plugin marketplace add Ashes47/hovernotes-mcp
/plugin install hovernotes@hovernotes
```

Or add only the connection, in your shell:

```sh
claude mcp add --transport http --scope user hovernotes https://hovernotes.app/mcp
```

Use one of the two, not both. Then run `/mcp` in a session, choose hovernotes and sign in.
([Plugins](https://code.claude.com/docs/en/plugins/install), [MCP](https://code.claude.com/docs/en/mcp))

### claude.ai and Claude Desktop

Works on Free, Pro, Max, Ultra, Team and Enterprise. Free allows one custom connector.

1. Open the connectors page. Choose **+ Add**, then **Add custom connector**.
2. Enter `https://hovernotes.app/mcp` and choose **Continue**.
3. Keep **OAuth** as the sign-in method and choose **Add**. Then connect and sign in.

On Team and Enterprise, an owner adds it first: **Organization settings > Connectors > Add > Custom > Web**. Each member then finds it on the connectors page and chooses **Connect**.
([Claude help](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp))

To add the skill too, zip the folder `plugins/hovernotes/skills/hovernotes` and upload it: **Plugins > Add > Upload plugin**, or **Customize > Skills** if you still have that. It needs code execution turned on in the settings.
([Claude help](https://support.claude.com/en/articles/12512180-use-skills-in-claude))

### ChatGPT

Works in ChatGPT on the web. If you don't see the option, turn on custom MCP servers in ChatGPT's settings, or ask your workspace's admin.

1. Open **Plugins**, choose the plus button, then **Add custom MCP server**.
2. Enter the name HoverNotes, and `https://hovernotes.app/mcp` under **Connection**.
3. Choose OAuth. Read the warning, tick the box and choose **Create as a plugin**.
4. Install the plugin. In a new conversation, type `@` and choose it.

On Business, only admins and owners can create and publish it. On Enterprise and Edu, admins can let chosen members create connections.
([OpenAI help](https://help.openai.com/en/articles/12584461-developer-mode-and-full-mcp-connectors-in-chatgpt-beta))

### Codex

```sh
codex mcp add hovernotes --url https://hovernotes.app/mcp
codex mcp login hovernotes
```

The Codex command line, the IDE extension and the ChatGPT desktop app share this setting. For the skill, copy the folder `plugins/hovernotes/skills/hovernotes` to `~/.agents/skills/`.
([MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli), [skills](https://learn.chatgpt.com/docs/build-skills))

### Cursor

Put this in `~/.cursor/mcp.json` for all projects, or `.cursor/mcp.json` for one. Then sign in when it asks.

```json
{ "mcpServers": { "hovernotes": { "url": "https://hovernotes.app/mcp" } } }
```

([Docs](https://cursor.com/docs/context/mcp))

### VS Code

1. Run **MCP: Add Server** from the Command Palette.
2. Choose **HTTP**, enter `https://hovernotes.app/mcp` and the name `hovernotes`.
3. Choose where to keep it. Accept the trust and sign-in requests when they appear.

VS Code's docs don't name a plan. We haven't confirmed how the sign-in step looks there.
([Docs](https://code.visualstudio.com/docs/agent-customization/mcp-servers))

### Another app

Any app that supports remote MCP servers over Streamable HTTP with OAuth should work. For an agent that installs things itself, see [llms-install.md](llms-install.md).

## What it can do

| | |
|---|---|
| Read | Search and read notes, guides, canvases, captures and comments |
| Write | Notes, comments, tags, go links, guides, canvases, captures, and pins on web pages |
| Organise | Collections inside collections, with shortcuts and duplicates |
| Remove | Move things to Trash, and restore them |
| Share | Change who in your team sees something, make guest links, and publish notes or a whole collection to the web |

**It asks first.** Your agent is told to show its plan and ask before it changes anything, and to ask again before Trash, a guest link or publishing. These are instructions, not locks. Your AI app also lets you choose which tools need your approval. We suggest that you keep approval on for `trash`, `share` and `guest_link`.

**It can't** pay or change your plan, change how you sign in, or connect other devices and agents. Only you can. What it removes goes to Trash. It can delete what is in Trash for good, and it's told to ask you first.

Changes show who made them, such as "by Claude for you". To disconnect: HoverNotes, **Settings > AI agents**.

### Pinning and pictures need a browser

To pin a note to an exact spot, or to take pictures for a guide, your agent must be able to run a script in a browser, for example with Playwright or Claude in Chrome.

claude.ai and ChatGPT can't pin exactly without such a tool. There, the agent adds the note to the whole page. The HoverNotes extension lists it when you open that page, and you can choose its spot.

## Your data

- The AI app you connect reads and changes your notes on your behalf, with your permissions. That app's own terms apply.
- This plugin collects nothing and sends nothing else. It holds an address and a text file with advice for the agent.
- The script for pinning and pictures runs in the page your agent has open. It sends nothing anywhere.

HoverNotes' own privacy policy: [hovernotes.app/privacy](https://hovernotes.app/privacy).

## In this repo

- `plugins/hovernotes`: the Claude Code plugin and the skill.
- `scripts/validate.mjs`: checks that the skill names only tools and options that exist. Run `node scripts/validate.mjs`.

HoverNotes itself is not in this repo. For a problem or an idea, [open an issue](https://github.com/Ashes47/hovernotes-mcp/issues/new/choose), or ask your agent to report it: it shows you the text first. Please leave out private text.

MIT licence. Made by the HoverNotes team.
