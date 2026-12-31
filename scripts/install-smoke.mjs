#!/usr/bin/env node
/**
 * install-smoke — installs the harness into a throwaway repository by READING THE MANIFEST, then
 * runs the gates there.
 *
 *   node scripts/install-smoke.mjs            core only
 *   node scripts/install-smoke.mjs --pack=java       (any pack of the manifest)
 *   node scripts/install-smoke.mjs --keep     leave the temp repository on disk and print its path
 *
 * This is not the installer. It is the proof that the manifest is executable: every `from` exists,
 * every `to` lands, the rendered CLAUDE.md has no placeholder left, and the documentation gate and
 * the hooks test come out green in a fresh destination. The day an installer exists, this is the
 * test it has to pass.
 *
 * The placeholders of the template are filled with obvious values; the state board gets today's
 * date, because a board with `YYYY-MM-DD` is red on purpose until someone dates it.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const pack = (args.find((a) => a.startsWith('--pack=')) || '').split('=')[1] || null;
const keep = args.includes('--keep');

const H = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const manifest = JSON.parse(fs.readFileSync(path.join(H, 'harness.manifest.json'), 'utf8'));
const D = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-smoke-'));
// Any throw below — a manifest pointing at a missing file, a pack with an unaccounted file, git
// refusing to commit — used to skip the cleanup at the end and leave the repository behind, so a
// run that fails repeatedly fills the temp directory. `--keep` still wins: it exists to be read.
process.on('exit', () => {
  if (!keep) fs.rmSync(D, { recursive: true, force: true });
});

const git = (...a) => execFileSync('git', a, { cwd: D, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const copy = (from, to) => {
  const src = path.join(H, from);
  const dst = path.join(D, to);
  if (!fs.existsSync(src)) throw new Error(`manifest points at ${from}, which does not exist`);
  fs.mkdirSync(path.dirname(dst.replace(/[\\/]$/, '')), { recursive: true });
  fs.cpSync(src, dst, { recursive: true });
};

git('init', '-q', '-b', 'main', '.');
git('config', 'core.autocrlf', 'false');

for (const { from, to } of manifest.core.law.copy) copy(from, to);
for (const { from, to } of manifest.core.scaffold.copy) copy(from, to);

const values = {
  project_name: 'smoke',
  one_liner: 'a throwaway project that exists to prove the harness installs',
  docs_language: 'English',
  stack_and_commands: '| for | command | note |\n|---|---|---|\n| the gate | `node tools/docs-check.mjs` | plain Node |',
  architecture_facts: 'None yet — this project is empty.',
  'owner/repository': 'acme/smoke',
};
const render = (text) => text.replace(/\{\{\s*([\w./-]+)\s*\}\}/g, (_, k) => (k in values ? values[k] : `{{ ${k} }}`));

for (const { from, to } of manifest.core.render.files) {
  const dst = path.join(D, to);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  const out = render(fs.readFileSync(path.join(H, from), 'utf8'));
  if (/\{\{\s*[\w./-]+\s*\}\}/.test(out)) throw new Error(`${from} still has a placeholder after rendering — the manifest's parameters are incomplete`);
  fs.writeFileSync(dst, out);
}
const cfgPath = path.join(D, 'tools/harness.config.json');
for (const { from, to } of manifest.core.append.files) {
  const dst = path.join(D, to);
  fs.appendFileSync(dst, (fs.existsSync(dst) ? '\n' : '') + fs.readFileSync(path.join(H, from), 'utf8'));
}
// GitHub reads this attribute to leave the harness out of the languages it shows.
if (!git('check-attr', 'linguist-vendored', 'tools/docs-check.mjs').trim().endsWith(': set')) {
  throw new Error('tools/docs-check.mjs would be counted as code of the project');
}
const board = path.join(D, manifest.core.scaffold.copy.find((c) => c.to === 'docs/').to + 'dev/state.md');
fs.writeFileSync(board, fs.readFileSync(board, 'utf8').replace('YYYY-MM-DD', new Date().toISOString().slice(0, 10)));
fs.writeFileSync(path.join(D, 'README.md'), '# smoke\n');

for (const name of pack ? [...(manifest.packs[pack]?.requires || []), pack] : []) {
  const p = manifest.packs[name];
  if (!p) throw new Error(`no pack named ${name} in the manifest`);
  for (const { from, to } of p.copy) copy(from, to);
  // the patterns of several stacks add up; every other array replaces
  const merge = (a, b, key) => {
    if (key === 'filePatterns' && a && b) return [...new Set([...a, ...b])];
    if (Array.isArray(a) || Array.isArray(b)) return b === undefined ? a : b;
    if (a && b && typeof a === 'object' && typeof b === 'object') {
      const o = { ...a };
      for (const k of Object.keys(b)) o[k] = merge(a[k], b[k], k);
      return o;
    }
    return b === undefined ? a : b;
  };
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const patch = JSON.parse(fs.readFileSync(path.join(H, p.configPatch), 'utf8'));
  delete patch._readMe;
  const merged = merge(cfg, patch);
  fs.writeFileSync(cfgPath, JSON.stringify(merged, null, 2) + '\n');
  fs.writeFileSync(path.join(D, 'package.json'), JSON.stringify({ name: 'smoke', scripts: { test: 'jest' } }, null, 2));
}

/**
 * ⚠️ **The manifest is complete, or a file exists that nobody installs and nobody reads.**
 * Every `from` existing is the easy half and was the only half checked; the reverse — every
 * file of the pack being accounted for — is what catches the file added to `stacks/` and
 * never wired up. `service-map.example.md` sat there through a whole review that way: the
 * pack's own README called it "read, not copied", and the manifest, which is the executable
 * description, had never heard of it.
 *
 * A file is accounted for by being copied, by being the pack's README or config patch, by
 * being under a copied folder, or by being declared a `reference` — read by a person, never
 * installed. What it may not be is absent from all of them.
 */
if (pack) {
  const p = manifest.packs[pack];
  if (!p) throw new Error(`no pack named ${pack} in the manifest`);
  const declared = [
    ...p.copy.map((c) => c.from),
    ...(p.references || []).map((r) => r.file),
    p.configPatch,
    p.readme,
  ].filter(Boolean);
  // A declared path covers a file when it IS the file, or when it is a directory containing it.
  // Asking the disk rather than the trailing slash: `copy()` installs a folder correctly whether
  // or not the manifest writes one, so making the accounting slash-sensitive would refuse a
  // manifest that works. Measured: dropping the slash from the pack's `rules/` entry accused
  // four files that install perfectly.
  const isDir = (d) => { try { return fs.statSync(path.join(H, d.replace(/\/$/, ''))).isDirectory(); } catch { return false; } };
  const dirs = declared.filter(isDir).map((d) => d.replace(/\/?$/, '/'));
  const accounted = (f) => declared.includes(f) || dirs.some((d) => f.startsWith(d));
  const onDisk = [];
  const walkPack = (dir) => {
    for (const e of fs.readdirSync(path.join(H, dir), { withFileTypes: true })) {
      const f = `${dir}/${e.name}`;
      if (e.isDirectory()) walkPack(f);
      else onDisk.push(f);
    }
  };
  walkPack(`stacks/${pack}`);
  const orphans = onDisk.filter((f) => !accounted(f));
  if (orphans.length) {
    throw new Error(
      `the manifest does not account for ${orphans.length} file(s) of pack ${pack}: ${orphans.join(', ')} — ` +
        'copy it, or declare it under `references` as read-but-not-installed',
    );
  }
}

git('add', '-A');
// `commit.gpgsign=false`: a machine that signs by default would fail to commit in a throwaway
// repository unrelated to its key, and the failure arrives as an exception with no stderr.
execFileSync(
  'git',
  ['-c', 'user.email=smoke@harness', '-c', 'user.name=smoke', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'install'],
  { cwd: D, stdio: 'ignore' },
);

let failures = 0;
for (const [label, cmd] of [
  ['documentation gate', ['tools/docs-check.mjs']],
  ['hooks test', ['tools/hooks-test.mjs']],
]) {
  const r = spawnSync(process.execPath, cmd, { cwd: D, encoding: 'utf8' });
  const ok = r.status === 0;
  if (!ok) failures++;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${label} in the destination${pack ? ` (pack ${pack})` : ''}`);
  if (!ok) console.log((r.stdout + r.stderr).split('\n').slice(-30).map((l) => '        ' + l).join('\n'));
}

if (keep) console.log(`\nkept: ${D}`);
else fs.rmSync(D, { recursive: true, force: true });
console.log(`\ninstall-smoke — ${failures ? `${failures} failure(s)` : 'the manifest installs and the gates are green in a fresh destination'}.`);
process.exit(failures ? 1 : 0);
