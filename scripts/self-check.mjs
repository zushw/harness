#!/usr/bin/env node
/**
 * self-check — every gate this repository has, in one command.
 *
 *   node scripts/self-check.mjs
 *
 * The harness runs its own harness on itself, so the same tools a destination gets run here:
 * the documentation gate, the hooks test, the skills validation, and the install smoke — core and
 * with each pack. Each is its own process whose exit code is read; chaining a gate after
 * something that always returns 0 disarms it with no warning.
 */

import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

process.chdir(execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim());

const steps = [
  ['syntax of every .mjs', () => {
    const files = [
      ...fs.readdirSync('tools').filter((f) => f.endsWith('.mjs')).map((f) => `tools/${f}`),
      ...fs.readdirSync('scripts').filter((f) => f.endsWith('.mjs')).map((f) => `scripts/${f}`),
      ...fs.readdirSync('stacks').flatMap((p) => fs.readdirSync(`stacks/${p}`).filter((f) => f.endsWith('.mjs')).map((f) => `stacks/${p}/${f}`)),
    ];
    for (const f of files) {
      const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
      if (r.status !== 0) return { ok: false, out: r.stderr };
    }
    return { ok: true, out: `${files.length} files` };
  }],
  ['documentation gate', () => run(['tools/docs-check.mjs'])],
  ['hooks test', () => run(['tools/hooks-test.mjs'])],
  ['stack packs', () => run(['scripts/stacks-test.mjs'])],
  ['the runbook installs what the manifest names', () => run(['scripts/runbook-check.mjs'])],
  ['skills validation', () => run(['scripts/validate-skills.mjs'])],
  ['install smoke — core', () => run(['scripts/install-smoke.mjs'])],
  ...fs.readdirSync('stacks').map((p) => [`install smoke — ${p}`, () => run(['scripts/install-smoke.mjs', `--pack=${p}`])]),
];

function run(args) {
  const r = spawnSync(process.execPath, args, { encoding: 'utf8' });
  return { ok: r.status === 0, out: (r.stdout || '') + (r.stderr || '') };
}

let failures = 0;
console.log('self-check — the harness on itself\n');
for (const [label, fn] of steps) {
  let res;
  try {
    res = fn();
  } catch (e) {
    res = { ok: false, out: e.message };
  }
  if (!res.ok) failures++;
  console.log(`  ${res.ok ? 'ok  ' : 'FAIL'} ${label}`);
  if (!res.ok) console.log(res.out.split('\n').slice(-25).map((l) => '        ' + l).join('\n'));
}
console.log(`\n${steps.length} steps, ${failures} failure(s).`);
process.exit(failures ? 1 : 0);
