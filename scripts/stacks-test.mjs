#!/usr/bin/env node
/**
 * stacks-test — what each pack of `stacks/` adds to the hooks, proven against the core hooks with
 * the pack installed in a scratch repository. It lives here, not in the core's hooks test, because
 * that one is copied to every destination and a destination has no `stacks/`.
 */

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
process.chdir(ROOT);
process.env.HARNESS_NO_LOG = '1';

let ran = 0;
let failures = 0;
function pass(ok, why, got = '') {
  ran++;
  if (ok) return;
  failures++;
  console.log(`  FAIL ${why}${got ? `\n       ${got}` : ''}`);
}

/** A repository with these packs installed, the way the manifest lands them. */
function scratch(dir, ...packs) {
  execFileSync('git', ['init', '-q', dir]);
  fs.mkdirSync(path.join(dir, 'tools/stacks'), { recursive: true });
  for (const p of packs) fs.copyFileSync(path.join(ROOT, 'stacks', p, 'stack.mjs'), path.join(dir, 'tools/stacks', `${p}.mjs`));
}

// ---- java · test runs
{
  const D = fs.mkdtempSync(path.join(os.tmpdir(), 'stacks-java-'));
  const session = `stacks-test-${process.pid}`;
  const stateOf = path.join(os.tmpdir(), `claude-verify-${session}.json`);
  const counted = (command, tool_name = 'Bash') => {
    fs.rmSync(stateOf, { force: true });
    spawnSync('node', [path.join(ROOT, 'tools/hook-after-tool.mjs')], {
      cwd: D,
      input: JSON.stringify({ cwd: D, session_id: session, tool_name, tool_input: { command } }),
      encoding: 'utf8',
    });
    return fs.existsSync(stateOf) && Boolean(JSON.parse(fs.readFileSync(stateOf, 'utf8')).lastTestRun);
  };
  try {
    scratch(D, 'java');
    for (const cmd of ['./mvnw test', './mvnw -B -q clean verify', 'mvn -pl core -Dtest=FooTest test', 'mvn surefire:test', './mvnw package -DskipTests=false', './mvnw verify -DskipITs', './gradlew test', 'gradle :app:check', './gradlew build -x lint'])
      pass(counted(cmd), `[test run] ${cmd}`);
    for (const cmd of ['.\\mvnw.cmd test', '.\\mvnw verify', '& .\\mvnw.cmd -B verify', 'cmd /c mvnw.cmd test', '.\\gradlew.bat test'])
      pass(counted(cmd, 'PowerShell'), `[test run, PowerShell] ${cmd}`);
    for (const cmd of ['./mvnw -v', './mvnw clean compile', './mvnw test-compile', './mvnw spotless:check', './mvnw dependency:build-classpath', './mvnw verify -DskipTests', 'mvn install -Dmaven.test.skip=true', './mvnw verify -Dmaven.test.failure.ignore=true', './gradlew assemble', './gradlew build -x test'])
      pass(!counted(cmd), `[not a test run] ${cmd}`);
  } finally {
    fs.rmSync(D, { recursive: true, force: true });
    fs.rmSync(stateOf, { force: true });
  }
}

/**
 * The dependency guard on a `pom.xml`: Maven adds by editing the manifest, not by a command.
 */
{
  const D = fs.mkdtempSync(path.join(os.tmpdir(), 'hooks-pom-'));
  const dep = (g, a, v = '1') => `<dependency><groupId>${g}</groupId><artifactId>${a}</artifactId><version>${v}</version></dependency>`;
  const pom = (deps, extra = '') => `<project>\r\n<groupId>com.acme</groupId>\r\n<artifactId>billing</artifactId>\r\n${extra}<dependencies>\r\n${deps}\r\n</dependencies>\r\n</project>\r\n`;
  const file = path.join(D, 'pom.xml');
  const run = (tool_name, tool_input) => {
    const r = spawnSync('node', [path.join(ROOT, 'tools/hook-guard-deps.mjs')], {
      cwd: D,
      input: JSON.stringify({ cwd: D, tool_name, tool_input: { file_path: file, ...tool_input } }),
      encoding: 'utf8',
      env: { ...process.env, HARNESS_NO_NETWORK: '1' },
    });
    return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : { permissionDecision: 'pass', permissionDecisionReason: '' };
  };
  try {
    scratch(D, 'java');
    fs.writeFileSync(file, pom(dep('org.a', 'one')));
    console.log('  NOTICE  the pom.xml cases run in a scratch repository, without the network.');
    const added = run('Edit', { old_string: '</artifactId><version>1</version></dependency>\n', new_string: `</artifactId><version>1</version></dependency>\n${dep('org.b', 'two')}\n` });
    pass(added.permissionDecision === 'ask' && /org\.b:two/.test(added.permissionDecisionReason) && !/org\.a:one/.test(added.permissionDecisionReason), '[ask] a dependency added to a CRLF pom.xml, and only it', added.permissionDecisionReason);
    const rewritten = run('Write', { content: pom(dep('org.a', 'one') + '<dependency>\n  <artifactId>three</artifactId>\n  <groupId>org.c</groupId>\n</dependency>') });
    pass(/org\.c:three/.test(rewritten.permissionDecisionReason), '[ask] the whole file rewritten with one more', rewritten.permissionDecisionReason);
    const plugin = run('MultiEdit', { edits: [{ old_string: '</dependencies>', new_string: '</dependencies><build><plugins><plugin><artifactId>maven-x-plugin</artifactId><configuration><annotationProcessorPaths><path><groupId>org.d</groupId><artifactId>proc</artifactId></path></annotationProcessorPaths></configuration></plugin></plugins></build>' }] });
    pass(/org\.apache\.maven\.plugins:maven-x-plugin/.test(plugin.permissionDecisionReason) && /org\.d:proc/.test(plugin.permissionDecisionReason), '[ask] a plugin and an annotation processor', plugin.permissionDecisionReason);
    for (const [why, tool, input] of [
      ['a version bump', 'Edit', { old_string: '<version>1</version>', new_string: '<version>2</version>' }],
      ['a commented-out dependency', 'Write', { content: pom(dep('org.a', 'one') + `<!-- ${dep('org.z', 'no')} -->`) }],
      ['a module of the same build', 'Write', { content: pom(dep('org.a', 'one') + dep('${project.groupId}', 'core')) }],
      ['an exclusion', 'Write', { content: pom(dep('org.a', 'one').replace('</dependency>', '<exclusions><exclusion><groupId>x</groupId><artifactId>y</artifactId></exclusion></exclusions></dependency>')) }],
    ]) pass(run(tool, input).permissionDecision === 'pass', `[pass] ${why}`);
    pass(run('Write', { file_path: path.join(D, 'notes.xml'), content: pom(dep('org.b', 'two')) }).permissionDecision === 'pass', '[pass] another XML file');
  } finally {
    fs.rmSync(D, { recursive: true, force: true });
  }

  // what each answer of the registry becomes, with the registry replaced
  const { lookup } = await import('../tools/hook-guard-deps.mjs');
  const stacks = [(await import('../stacks/java/stack.mjs')).default];
  const real = globalThis.fetch;
  const asked = [];
  try {
    globalThis.fetch = async (url, { method }) => {
      asked.push(`${method} ${url}`);
      if (url.includes('/nope/')) return new Response(null, { status: 404 });
      if (method === 'HEAD') return new Response(null, { headers: { 'last-modified': 'Mon, 26 Apr 2010 13:06:11 GMT' } });
      return new Response('<metadata><versions><version>r03</version><version>2.0</version></versions></metadata>');
    };
    const found = await lookup('maven', 'com.google.guava:guava', stacks);
    pass(found.exists === true && /2010/.test(found.created) && asked[1] === 'HEAD https://repo1.maven.org/maven2/com/google/guava/guava/r03/guava-r03.pom', '[maven] an artifact is dated by its first version', JSON.stringify(found) + asked.join(' '));
    pass((await lookup('maven', 'org.x:nope', stacks)).exists === false, '[maven] a name Central does not have');
    pass(/not literal/.test((await lookup('maven', 'org.x:${name}', stacks)).unknown || ''), '[maven] a property in the name is not looked up');
  } finally {
    globalThis.fetch = real;
  }

}

// ---- javascript and python · manifests read by name, registries with the network replaced
{
  const D = fs.mkdtempSync(path.join(os.tmpdir(), 'stacks-names-'));
  const write = (file, text) => fs.writeFileSync(path.join(D, file), text);
  const asked = (file, content) =>
    spawnSync('node', [path.join(ROOT, 'tools/hook-guard-deps.mjs')], {
      cwd: D,
      input: JSON.stringify({ cwd: D, tool_name: 'Write', tool_input: { file_path: path.join(D, file), content } }),
      encoding: 'utf8',
      env: { ...process.env, HARNESS_NO_NETWORK: '1' },
    }).stdout;
  const real = globalThis.fetch;
  try {
    scratch(D, 'javascript', 'python');
    write('package.json', '{"dependencies":{"a":"1"}}');
    const npm = asked('package.json', '{"dependencies":{"a":"2","b":"1","c":"workspace:*"},"scripts":{"x":"y"}}');
    pass(/b: not verified/.test(npm) && !/[ac]: not verified/.test(npm), '[javascript] package.json asks about the new registry name only', npm);
    pass(!asked('package.json', '{"dependencies":{"a":"9"}}'), '[javascript] a version bump passes');
    write('requirements-dev.txt', 'flask==1\n');
    const pip = asked('requirements-dev.txt', 'flask==2\n# note\n-r base.txt\nrequests[socks]>=2\n./local\n');
    pass(/requests: not verified/.test(pip) && !/flask: |local/.test(pip), '[python] requirements asks about the new name only', pip);

    const { lookup } = await import('../tools/hook-guard-deps.mjs');
    const packs = await Promise.all(['javascript', 'python'].map(async (p) => (await import(`../stacks/${p}/stack.mjs`)).default));
    globalThis.fetch = async (url) =>
      url.includes('nope')
        ? new Response(null, { status: 404 })
        : Response.json({ time: { created: '2011-01-01' }, releases: { 1: [{ upload_time_iso_8601: '2012-01-01' }] } });
    pass((await lookup('npm', 'x', packs)).created === '2011-01-01', '[javascript] npm dates a name');
    pass((await lookup('pypi', 'x', packs)).created === '2012-01-01', '[python] PyPI dates a name by its first upload');
    pass((await lookup('npm', 'nope', packs)).exists === false && (await lookup('pypi', 'nope', packs)).exists === false, '[javascript, python] a name the registry does not have');
    pass(/no stack pack/.test((await lookup('npm', 'x', [])).unknown || ''), '[core] without a pack nothing is looked up');
  } finally {
    globalThis.fetch = real;
    fs.rmSync(D, { recursive: true, force: true });
  }
}

console.log(`${ran} cases, ${failures} failure(s).`);
process.exit(failures ? 1 : 0);
