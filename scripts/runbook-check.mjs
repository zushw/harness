#!/usr/bin/env node
/**
 * runbook-check — runs the copy commands of RUNBOOK-INIT-PROJECT.md into an empty folder and
 * requires everything the manifest calls law, scaffold or append to be there. `install-smoke` reads the
 * manifest, so a command missing from the runbook never reaches it.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const H = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const manifest = JSON.parse(fs.readFileSync(path.join(H, 'harness.manifest.json'), 'utf8'));
const book = fs.readFileSync(path.join(H, 'RUNBOOK-INIT-PROJECT.md'), 'utf8').replace(/\r\n/g, '\n');
const upToStacks = book.slice(book.indexOf('## 1.'), book.indexOf('## 4.'));
const lines = [...upToStacks.matchAll(/```bash\n([\s\S]*?)```/g)]
  .flatMap((m) => m[1].split('\n'))
  .filter((l) => /^(mkdir|cp|cat) /.test(l));

const D = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-runbook-'));
const script = [`H='${H.replace(/\\/g, '/')}'`, 'set -e', ...lines].join('\n');
const run = spawnSync('bash', ['-c', script], { cwd: D, encoding: 'utf8' });

const filesOf = (p) => (fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap((n) => filesOf(path.join(p, n))) : [p]);
const missing = [];
for (const { from, to } of [...manifest.core.law.copy, ...manifest.core.scaffold.copy]) {
  const src = path.join(H, from);
  for (const file of filesOf(src)) {
    const rel = path.relative(src, file);
    const target = path.join(D, to, rel);
    if (!fs.existsSync(target)) missing.push(path.join(to, rel).replace(/\\/g, '/'));
  }
}
for (const { from, to } of manifest.core.append.files) {
  const target = path.join(D, to);
  if (!fs.existsSync(target) || !fs.readFileSync(target, 'utf8').includes(fs.readFileSync(path.join(H, from), 'utf8'))) missing.push(to);
}
fs.rmSync(D, { recursive: true, force: true });

if (run.status !== 0) console.log(`a command of the runbook failed:\n${run.stderr}`);
if (missing.length) console.log(`the runbook leaves out ${missing.length} file(s) of the manifest:\n  ${missing.join('\n  ')}`);
if (run.status !== 0 || missing.length) process.exit(1);
console.log(`runbook-check — ${lines.length} commands install everything the manifest names.`);
