#!/usr/bin/env node
/**
 * validate-skills — the frontmatter of every skill parses and says what it must, and nothing
 * under the law has a placeholder or a stack name outside its pack.
 *
 *   node scripts/validate-skills.mjs
 *
 * Three families of check, each a class of defect the harness cannot afford in its law:
 *
 *   1. SKILL.md frontmatter — `name` equals the folder and is kebab-case; `description` is long
 *      enough to trigger and carries no unquoted colon (a YAML hazard that silently breaks
 *      discovery, learned upstream); `disable-model-invocation`, if present, is a boolean.
 *   2. No placeholder in the law — `.claude/` and `tools/*.mjs` are copied as they are; a `{{ … }}`
 *      there is a defect, because nothing renders those files.
 *   3. No stack vocabulary in the core — a framework or ORM name outside the stack pack. A provenance line (one naming github.com/…) is
 *      allowed; a pointer to the pack (`stacks/`) is allowed.
 *
 * Plain Node, no dependencies, so it runs anywhere the hooks run.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function repoRoot() {
  try {
    return execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8', timeout: 5000 }).trim();
  } catch {
    return process.cwd();
  }
}
process.chdir(repoRoot());

const problems = [];
const problem = (file, msg) => problems.push(`${file}: ${msg}`);
const EFFORTS = new Set(['low', 'medium', 'high', 'xhigh', 'max']);
const MODELS = /^(sonnet|opus|haiku|fable|inherit|claude-[a-z0-9-]+)$/;

// ---- 1 · frontmatter
const skillsDir = '.claude/skills';
const dirs = fs.existsSync(skillsDir) ? fs.readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()) : [];
if (!dirs.length) problem(skillsDir, 'no skill found — a sweep that finds nothing passes green');
let skills = 0;
for (const d of dirs) {
  const f = `${skillsDir}/${d.name}/SKILL.md`;
  if (!fs.existsSync(f)) {
    problem(f, 'folder without a SKILL.md');
    continue;
  }
  skills++;
  const text = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) {
    problem(f, 'no frontmatter');
    continue;
  }
  const fm = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([a-z][a-z-]*):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2];
    else if (line.trim()) problem(f, `frontmatter line is not \`key: value\`: ${line}`);
  }
  if (fm.name !== d.name) problem(f, `\`name\` is "${fm.name}" and the folder is "${d.name}"`);
  if (!/^[a-z][a-z0-9-]*$/.test(fm.name || '')) problem(f, '`name` is not kebab-case');
  if (!fm.description || fm.description.length < 60) problem(f, '`description` is missing or too short to trigger on its own (< 60 chars)');
  if (fm.description && /:\s/.test(fm.description) && !/^["']/.test(fm.description)) problem(f, '`description` has an unquoted `: ` — YAML reads it as a nested key and discovery breaks; quote the value or rephrase');
  if ('disable-model-invocation' in fm && !/^(true|false)$/.test(fm['disable-model-invocation'])) problem(f, '`disable-model-invocation` is not true/false');
  // `effort` and `model` are Claude Code fields (https://code.claude.com/docs/en/skills). `effort` holds
  // for the rest of the turn the skill runs in, which is how a mechanical phase stops paying for deep
  // reasoning. A value Claude Code does not know is ignored in silence — so it is checked here.
  const known = new Set(['name', 'description', 'disable-model-invocation', 'effort', 'model', 'context', 'agent', 'allowed-tools']);
  for (const k of Object.keys(fm)) if (!known.has(k)) problem(f, `unknown frontmatter key \`${k}\``);
  if ('effort' in fm && !EFFORTS.has(fm.effort)) problem(f, `\`effort\` is "${fm.effort}", not one of ${[...EFFORTS].join(', ')}`);
  if ('model' in fm && !MODELS.test(fm.model)) problem(f, `\`model\` is "${fm.model}", not an alias, a claude-* id or inherit`);
}

// ---- 1b · subagents — the same discipline. A definition whose fields Claude Code ignores runs on the
// wrong model, or with every tool, in silence (https://code.claude.com/docs/en/sub-agents).
const agentsDir = '.claude/agents';
const agentFiles = fs.existsSync(agentsDir) ? fs.readdirSync(agentsDir).filter((n) => n.endsWith('.md')) : [];
for (const n of agentFiles) {
  const f = `${agentsDir}/${n}`;
  const m = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) {
    problem(f, 'no frontmatter');
    continue;
  }
  const fm = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([a-z][a-zA-Z-]*):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2];
    else if (line.trim()) problem(f, `frontmatter line is not \`key: value\`: ${line}`);
  }
  if (fm.name !== n.replace(/\.md$/, '')) problem(f, `\`name\` is "${fm.name}" and the file is "${n}"`);
  if (!fm.description || fm.description.length < 60) problem(f, '`description` is missing or too short to be delegated to on its own (< 60 chars)');
  if (fm.description && /:\s/.test(fm.description) && !/^["']/.test(fm.description)) problem(f, '`description` has an unquoted `: `');
  if (!fm.tools) problem(f, 'no `tools` line — an agent without it inherits every tool, edits included');
  if (!MODELS.test(fm.model || '')) problem(f, `\`model\` is "${fm.model ?? ''}" — name the model on purpose`);
  if ('effort' in fm && !EFFORTS.has(fm.effort)) problem(f, `\`effort\` is "${fm.effort}", not one of ${[...EFFORTS].join(', ')}`);
}

// ---- 2 · no placeholder in the law
const lawFiles = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (!fs.existsSync(`${p}/.git`)) walk(p); // a nested worktree is another tree
    }
    else if (/\.(md|mjs|json)$/.test(e.name)) lawFiles.push(p);
  }
};
if (fs.existsSync('.claude')) walk('.claude');
for (const f of fs.existsSync('tools') ? fs.readdirSync('tools').filter((x) => x.endsWith('.mjs')).map((x) => `tools/${x}`) : []) lawFiles.push(f);
for (const f of lawFiles) {
  /**
   * WARNING: no exemption here, on purpose. There used to be one - a line containing the word
   * "placeholder" was assumed to be prose about them - and it was defeated by the word itself:
   * `Replace the placeholder {{ project_name }} with your name.` appended to a rule file passed
   * green, which is a genuine unrendered placeholder in a law file, the exact thing this check
   * exists to catch. Removing the exemption flagged nothing, because prose about the shape is
   * already written in a form the detector does not match (an ellipsis where a key would be).
   * An exemption that protects nothing and opens a hole is only a hole.
   */
  const carriers = fs
    .readFileSync(f, 'utf8')
    .split(/\r?\n/)
    .filter((l) => /\{\{\s*[\w./-]+\s*\}\}/.test(l));
  if (carriers.length) {
    problem(f, `carries a \`{{ placeholder }}\` — the law is copied as it is; nothing renders it: ${carriers[0].trim().slice(0, 80)}`);
  }
}

// ---- 3 · no stack vocabulary in the core
/**
 * Vocabulary that belongs to a stack pack and must not appear in the core. These are
 * framework and ORM names: the core is what every destination receives, whatever it is
 * built with, so naming one framework there is a promise the core cannot keep.
 *
 * ⚠️ **Word boundaries on both sides, learned immediately.** Written without them, `Rails`
 * matched inside `guardrails` and accused a rule of leaking a framework it never mentions.
 * A substring test over prose finds the word inside other words.
 */
const LEAK = /\b(?:Sequelize|NestJS|RolesGuard|Injectable|TypeORM|Prisma|Django|Rails|ActiveRecord)\b/i;
const scanRoots = ['.claude', 'tools', 'boilerplate'].filter((r) => fs.existsSync(r));
const scan = [];
const walk2 = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (!fs.existsSync(`${p}/.git`)) walk2(p);
    }
    else if (/\.(md|mjs|json|yml|template|snippet)$/.test(e.name)) scan.push(p);
  }
};
for (const r of scanRoots) walk2(r);
for (const f of scan) {
  fs.readFileSync(f, 'utf8').split(/\r?\n/).forEach((line, i) => {
    if (!LEAK.test(line)) return;
    if (/github\.com\//.test(line)) return; // provenance, written as a URL
    /**
     * A repository DECLARED as such is provenance too, and it does not carry the URL
     * prefix: `"siblingRepos": ["owner/name", …]` in the config is precisely where a
     * project says whose commit hashes its documentation may cite.
     *
     * WARNING: the exemption is the JSON KEY in a config file, not the word. It used to be a
     * substring test for `siblingRepos` on any line of any scanned file, so the sentence
     * "List <origin/repo> under siblingRepos." appended to a rule passed the stack-leak
     * detector - naming the word was enough to be excused by it. Removing the loose test
     * flagged exactly one line in the whole tree, the real declaration, which is what the
     * exemption is for.
     */
    if (/harness\.config\.json$/.test(f) && /^\s*"siblingRepos"\s*:/.test(line)) return;
    if (/stacks\//.test(line)) return; // a pointer to the pack
    problem(`${f}:${i + 1}`, `names a stack outside the pack: ${line.trim().slice(0, 100)}`);
  });
}

if (problems.length) {
  console.log(`validate-skills — ${problems.length} problem(s):\n`);
  for (const p of problems) console.log('  ' + p);
  process.exit(1);
}
console.log(`validate-skills — ${skills} skills and ${agentFiles.length} agents with a valid frontmatter, no placeholder in the law, no leak outside the pack.`);
