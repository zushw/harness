#!/usr/bin/env node
/**
 * go-junit — runs the Go suite and writes the JUnit report `tools/test-baseline.mjs` reads.
 *
 *   node tools/go-junit.mjs <report.xml> <what go test receives, such as ./...>
 *
 * `go test` has no JUnit output, and the usual converter is a third-party program. This is the part
 * of it the gate needs: which case of which package failed. The exit code is the suite's.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const escapeXml = (s) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/[^\t\n\x20-\uFFFD]/g, '');

/** The events of `go test -json`, one per line → JUnit XML. */
export function toJUnit(lines) {
  const packages = new Map();
  for (const line of lines) {
    let e;
    try {
      e = JSON.parse(line);
    } catch {
      continue; // what the go command says outside the stream
    }
    if (!e.Package || !['run', 'pass', 'fail', 'skip'].includes(e.Action)) continue;
    const pkg = packages.get(e.Package) ?? { cases: new Map(), failed: false };
    packages.set(e.Package, pkg);
    if (!e.Test) {
      pkg.failed = e.Action === 'fail';
      continue;
    }
    const c = pkg.cases.get(e.Test) ?? {};
    pkg.cases.set(e.Test, c);
    c.running = e.Action === 'run';
    // the same case may run more than once (`-count`, `-cpu`): one failure is enough
    if (!c.running && c.result !== 'fail') c.result = e.Action;
  }
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<testsuites>\n';
  for (const [name, { cases, failed }] of packages) {
    // a case that ends the process never gets a result, and Go only fails its package
    if (failed) for (const c of cases.values()) if (c.running) c.result = 'fail';
    if (failed && ![...cases.values()].some((c) => c.result === 'fail')) cases.set('<the package did not build, or failed outside a case>', { result: 'fail' });
    if (!cases.size) continue;
    xml += `  <testsuite name="${escapeXml(name)}">\n`;
    for (const [test, { result }] of cases) {
      const inside = { fail: '<failure/>', skip: '<skipped/>' }[result] ?? '';
      xml += `    <testcase classname="${escapeXml(name)}" name="${escapeXml(test)}">${inside}</testcase>\n`;
    }
    xml += '  </testsuite>\n';
  }
  return `${xml}</testsuites>\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [out, ...args] = process.argv.slice(2);
  if (!args.length) {
    console.error('usage: node tools/go-junit.mjs <report.xml> <what go test receives, such as ./...>');
    process.exit(2);
  }
  // -count=1: a cached pass is not a run
  const run = spawnSync('go', ['test', '-count=1', '-json', ...args], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  if (run.error) {
    console.error(`could not run go: ${run.error.message}`);
    process.exit(2);
  }
  process.stderr.write(run.stderr);
  fs.writeFileSync(out, toJUnit(run.stdout.split('\n')));
  process.exit(run.status ?? 1);
}
