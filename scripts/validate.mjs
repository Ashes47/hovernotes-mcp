#!/usr/bin/env node
// Checks this repo, with no dependencies: `node scripts/validate.mjs`. Exit 1 on a problem.
// - The JSON files read, and the plugin, its folder and the marketplace use one name.
// - Every skill: front matter, size, and only tools, options and values that are in tools.json.
// - Our words: no em dashes; every local link works.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PLUGIN = join(ROOT, "plugins", "hovernotes");
const ADDRESS = "https://hovernotes.app/mcp";
const MAX_LINES = 300;

const problems = [];
const fail = (where, what) => problems.push(`${where}: ${what}`);
const json = path => {
  try { return JSON.parse(readFileSync(path, "utf8")); } catch (e) { fail(relative(ROOT, path), e.message); return {}; }
};
const files = folder => readdirSync(folder, { withFileTypes: true }).flatMap(f =>
  f.name === ".git" ? [] : f.isDirectory() ? files(join(folder, f.name)) : [join(folder, f.name)]);

const { tools = {}, page = [] } = json(join(ROOT, "scripts", "tools.json"));

/** Calls are written `tool` or `tool {option: value, other}`. Page functions are written `name()`. */
function checkCalls(where, text) {
  for (const [, name, inside] of text.matchAll(/`([a-z_]+)(?: \{([^`]*)\})?`/g)) {
    if (inside === undefined) {
      if (name.includes("_") && !tools[name] && !isOption(name)) fail(where, `\`${name}\` isn't a tool or an option`);
      continue;
    }
    const tool = tools[name];
    if (!tool) { fail(where, `\`${name}\` isn't a tool`); continue; }
    if (!tool.options) { fail(where, `the options of \`${name}\` aren't settled, so don't name them`); continue; }
    for (const part of inside.split(/,(?![^[]*\])/).map(p => p.trim()).filter(Boolean)) {
      const [, option, value] = part.match(/^([a-z_]+)(?::\s*(.+))?$/) ?? [];
      if (!option || !(option in tool.options)) { fail(where, `\`${name}\` has no option "${option ?? part}"`); continue; }
      const allowed = tool.options[option], given = value?.replace(/^"(.*)"$/, "$1");
      if (allowed && given !== undefined && !allowed.map(String).includes(given)) fail(where, `\`${name}\` ${option} can't be ${value}`);
    }
  }
  for (const [, name] of text.matchAll(/`(?:hovernotesPage\.)?([a-z]+)\([^`]*\)`/g)) if (!page.includes(name)) fail(where, `\`${name}()\` isn't a page function`);
}
const isOption = word => Object.values(tools).some(t => t.options && (word in t.options || Object.values(t.options).some(v => v?.includes(word))));

function checkSkill(name) {
  const where = `skills/${name}`, path = join(PLUGIN, "skills", name, "SKILL.md");
  if (!existsSync(path)) return fail(where, "no SKILL.md");
  const text = readFileSync(path, "utf8"), front = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1];
  if (!front) return fail(where, "no front matter");
  const field = key => front.match(new RegExp(`^${key}: (.+)$`, "m"))?.[1] ?? "";
  if (field("name") !== name) fail(where, "its name isn't its folder's name");
  if (!field("description") || field("description").length > 1024) fail(where, "the description must be 1 to 1024 characters");
  const lines = text.split("\n").length;
  if (lines > MAX_LINES) fail(where, `${lines} lines; the most is ${MAX_LINES}`);
  checkCalls(where, text);
  for (const tool of Object.keys(tools)) if (!text.includes(`\`${tool}\``) && !text.includes(`\`${tool} {`)) fail(where, `doesn't mention \`${tool}\``);
  const evals = json(join(PLUGIN, "skills", name, "evals", "evals.json"));
  if (evals.skill_name !== name || !evals.evals?.length) fail(where, "evals.json needs skill_name and evals");
  for (const e of evals.evals ?? []) {
    if (!e.prompt || !e.expected_output || !e.expectations?.length) fail(where, `eval ${e.id} needs prompt, expected_output and expectations`);
    checkCalls(`${where} eval ${e.id}`, (e.expectations ?? []).join("\n"));
  }
}

const market = json(join(ROOT, ".claude-plugin", "marketplace.json")), plugin = json(join(PLUGIN, ".claude-plugin", "plugin.json"));
const entry = market.plugins?.[0] ?? {};
if (entry.name !== plugin.name) fail("marketplace.json", "the plugin's name differs from plugin.json");
if (!entry.source || !existsSync(join(ROOT, entry.source))) fail("marketplace.json", "source isn't a folder here");
const server = json(join(PLUGIN, ".mcp.json")).mcpServers?.hovernotes;
if (server?.type !== "http" || server?.url !== ADDRESS) fail(".mcp.json", `should be http and ${ADDRESS}`);

const skills = readdirSync(join(PLUGIN, "skills"));
skills.forEach(checkSkill);

for (const path of files(ROOT)) {
  const where = relative(ROOT, path);
  if (!/\.(md|json|ya?ml|mjs)$/.test(path)) continue;
  const text = readFileSync(path, "utf8");
  if (/\u2014/.test(text)) fail(where, "has an em dash");
  if (!path.endsWith(".md")) continue;
  for (const [, to] of text.replace(/`[^`\n]*`/g, "").matchAll(/(?:\]\(|(?:src|href)=")([^)"\s]+)/g)) {
    if (!/^([a-z]+:|#)/.test(to) && !existsSync(join(dirname(path), to.split("#")[0]))) fail(where, `the link ${to} leads nowhere`);
  }
  for (const [url] of text.matchAll(/https:\/\/hovernotes\.app\/mcp[^\s"'`)]*/g)) if (url.replace(/[.,]$/, "") !== ADDRESS) fail(where, `${url} isn't the server's address`);
}
if (statSync(join(ROOT, "LICENSE")).size !== statSync(join(PLUGIN, "LICENSE")).size) fail("LICENSE", "the plugin's copy differs");

if (problems.length) {
  console.error(`${problems.length} to fix:\n${problems.map(p => `- ${p}`).join("\n")}`);
  process.exit(1);
}
console.log(`OK: ${skills.length} skill, ${Object.keys(tools).length} tools`);
