/**
 * The Go stack: what the core hooks cannot know without knowing `go test`, `go.mod` and the module
 * proxy. Installed as tools/stacks/go.mjs. It imports only Node, so that it works from wherever it
 * is copied.
 */

import { execFileSync } from 'node:child_process';

const PROXY = 'https://proxy.golang.org';

/** Where this machine's `go` gets modules from: `go env -w` writes a file only `go` knows how to find. */
function goEnv() {
  try {
    const out = execFileSync('go', ['env', 'GOPROXY', 'GONOPROXY'], {
      encoding: 'utf8',
      timeout: 4000,
      stdio: ['ignore', 'pipe', 'ignore'],
      env: { ...process.env, GOTOOLCHAIN: 'local' }, // never download a toolchain to answer this
    });
    const [proxy, noProxy] = out.split('\n').map((l) => l.trim());
    return { proxy, noProxy };
  } catch {
    return { proxy: process.env.GOPROXY || PROXY, noProxy: process.env.GONOPROXY || process.env.GOPRIVATE || '' };
  }
}

/** GONOPROXY is a comma-separated list of globs, each matched against a leading part of the path. */
function isPrivate(name, globs) {
  return globs.split(',').map((g) => g.trim().replace(/\/$/, '')).filter(Boolean).some((g) => {
    const re = g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replaceAll('*', '[^/]*').replaceAll('?', '[^/]');
    return new RegExp(`^${re}(/|$)`).test(name);
  });
}

const vParts = (v) => v.replace(/^v/, '').split(/[.+-]/).slice(0, 3).map(Number);
const byVersion = (a, b) => vParts(a).reduce((d, n, i) => d || n - vParts(b)[i], 0);

/** The proxy answers 404 or 410 for a module it cannot find anywhere. */
async function lookupModule(name) {
  if (!/^[\w.~-]+(\/[\w.~-]+)*$/.test(name)) return { unknown: 'its name is not literal' };
  const { proxy, noProxy } = goEnv();
  if (isPrivate(name, noProxy)) return { unknown: 'GOPRIVATE or GONOPROXY keeps its name off the public proxy' };
  if (!proxy.includes(PROXY)) return { unknown: 'GOPROXY does not use the public proxy' };
  const get = (url) => fetch(url, { signal: AbortSignal.timeout(6000) });
  // a command may name a package inside a module: like `go get`, try each leading part of the path
  let base;
  let res;
  for (let parts = name.split('/'); parts.length && (!res || res.status === 404 || res.status === 410); parts.pop()) {
    // the proxy spells an upper-case letter as `!` and the lower-case one
    base = `${PROXY}/${parts.join('/').replace(/[A-Z]/g, (c) => `!${c.toLowerCase()}`)}/@v`;
    res = await get(`${base}/list`);
  }
  if (res.status === 404 || res.status === 410) return { exists: false };
  if (!res.ok) return { unknown: `the proxy answered ${res.status}` };
  const first = (await res.text()).split('\n').filter(Boolean).sort(byVersion)[0];
  // no release: `@latest` dates the last commit, which says nothing about the module's age
  if (!first) return { exists: true };
  const info = await get(`${base}/${first}.info`);
  return { exists: true, created: info.ok ? (await info.json()).Time : null };
}

/** What a go.mod brings in, and what may rightly not be on the public proxy. */
function readGoMod(text) {
  const names = new Set();
  const replaced = new Set();
  let owner = '';
  let block = null;
  for (const raw of String(text).split('\n')) {
    let line = raw.replace(/\/\/.*$/, '').trim();
    if (line === ')') block = null;
    const open = line.match(/^(\w+)\s*\($/);
    if (open) block = open[1];
    if (!line || line === ')' || open) continue;
    const single = !block && line.match(/^(module|require|replace)\s+(.+)$/);
    if (single) line = single[2];
    const kind = block || single?.[1];
    const [name] = line.replaceAll('"', '').split(/\s+/);
    if (kind === 'require') names.add(name);
    // `github.com/acme/api` belongs to `github.com/acme`, and `go.acme.io/api` to `go.acme.io`
    if (kind === 'module') owner = name.split('/').slice(0, -1).slice(0, 2).join('/');
    if (kind === 'replace') {
      replaced.add(name);
      const target = line.replaceAll('"', '').split('=>')[1]?.trim().split(/\s+/)[0];
      if (target && !/^([./]|[A-Za-z]:)/.test(target)) names.add(target);
    }
  }
  // a path whose first part has no dot is no host: only this machine can have it
  const elsewhere = (name) => replaced.has(name) || !name.split('/')[0].includes('.') || Boolean(owner && name.startsWith(`${owner}/`));
  return { names, elsewhere };
}

export default {
  // plain `go test` is in the core's pattern; `go -C <folder> test` is the same run from elsewhere
  testCommands: ['^go -C [^ ]+ test(?![^ ])'],
  skipsTests(tool, words) {
    if (tool !== 'go') return false;
    const args = words.includes('-args') ? words.slice(0, words.indexOf('-args')) : words;
    return args.some((x, i) => {
      if (/^--?(c|n|list)(=|$)/.test(x)) return true; // builds, prints or lists, and runs nothing
      const pattern = x.includes('=') ? x.slice(x.indexOf('=') + 1) : args[i + 1];
      return /^--?(test\.)?run(=|$)/.test(x) && /^['"]?(\^\$|XXX|NONE)['"]?$/i.test(pattern ?? '');
    });
  },
  weakening: {
    assert: [/\b(t|b|f|tb)\.(Error|Fatal)f?\s*\(/g, /\b(t|b|f|tb)\.Fail(Now)?\s*\(/g],
    case: [/\bt\.Run\s*\(/g, /\bfunc\s+(Fuzz|Example)\w*/g],
    skip: [/\b(b|f|tb)\.Skip(Now|f)?\s*\(/g, /^\/\/go:build\s+ignore\b/gm],
  },
  registries: { go: lookupModule },
  manifests: [{ file: /^go\.mod$/, ecosystem: 'go', read: readGoMod }],
};
