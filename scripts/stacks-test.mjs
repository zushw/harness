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

// ---- go · test runs, the test guard, go.mod read by name, the module proxy and the report
{
  const D = fs.mkdtempSync(path.join(os.tmpdir(), 'stacks-go-'));
  const session = `stacks-test-go-${process.pid}`;
  const stateOf = path.join(os.tmpdir(), `claude-verify-${session}.json`);
  const write = (file, text) => fs.writeFileSync(path.join(D, file), text);
  const hook = (script, tool_name, { file, ...tool_input }) =>
    spawnSync('node', [path.join(ROOT, 'tools', script)], {
      cwd: D,
      input: JSON.stringify({ cwd: D, session_id: session, tool_name, tool_input: { ...tool_input, ...(file && { file_path: path.join(D, file) }) } }),
      encoding: 'utf8',
      env: { ...process.env, HARNESS_NO_NETWORK: '1' },
    }).stdout;
  const counted = (command) => {
    fs.rmSync(stateOf, { force: true });
    hook('hook-after-tool.mjs', 'Bash', { command });
    return fs.existsSync(stateOf) && Boolean(JSON.parse(fs.readFileSync(stateOf, 'utf8')).lastTestRun);
  };
  const env = { GOPROXY: process.env.GOPROXY, GONOPROXY: process.env.GONOPROXY };
  const real = globalThis.fetch;
  try {
    scratch(D, 'go');
    write('tools/harness.config.json', JSON.stringify({ tests: { filePatterns: ['**/*_test.go'] } }));
    for (const cmd of ['go test ./...', 'go test -race -count=1 ./...', 'go test -run TestSave ./store', 'go test ./store -args -c', 'go -C api test ./...'])
      pass(counted(cmd), `[go, test run] ${cmd}`);
    for (const cmd of ['go test -c ./store', 'go test -list . ./...', 'go test -n ./...', "go test -run='^$' -bench . ./...", "go test -run '^$' ./...", 'go -C api build ./...', 'go vet ./...'])
      pass(!counted(cmd), `[go, not a test run] ${cmd}`);

    const before = 'func TestX(t *testing.T) {\n\tt.Run("a", f)\n\tif bad {\n\t\tt.Fatalf("x")\n\t}\n}\n';
    write('a_test.go', before);
    const rewritten = (content) => hook('hook-guard-tests.mjs', 'Write', { file: 'a_test.go', content });
    pass(/assertions go down/.test(rewritten(before.replace('t.Fatalf("x")', 'return'))), '[go, ask] a t.Fatalf removed');
    pass(/test cases go down/.test(rewritten(before.replace('t.Run("a", f)', ''))), '[go, ask] a subtest removed');
    pass(/skip or focus marker/.test(rewritten(`//go:build ignore\n\n${before}`)), '[go, ask] a test file taken out of the build');
    pass(!rewritten(`${before}\nfunc TestY(t *testing.T) { t.Error("y") }\n`), '[go, pass] a case added');

    const mod = (body) => `module github.com/acme/api\r\n\r\ngo 1.27\r\n\r\n${body.replaceAll('\n', '\r\n')}`;
    write('go.mod', mod('require (\n\tx.io/one v1.0.0\n)\n'));
    const asked = (body) => hook('hook-guard-deps.mjs', 'Write', { file: 'go.mod', content: mod(body) });
    const added = asked('require x.io/two v1.0.0 // note\n\nrequire (\n\tx.io/one v1.0.0\n\tx.io/three v1.0.0 // indirect\n\t// x.io/four v1.0.0\n)\n\nexclude x.io/five v1.0.0\n');
    pass(/x\.io\/two: /.test(added) && /x\.io\/three: /.test(added) && !/one|four|five|note/.test(added), '[go, ask] go.mod asks about the new names only', added);
    const swapped = asked('require x.io/one v1.0.0\n\nreplace x.io/one => y.io/fork v1.0.0\n');
    pass(/y\.io\/fork: /.test(swapped) && !/x\.io/.test(swapped), '[go, ask] what a replace brings in is a new name', swapped);
    pass(!asked('require x.io/one v1.2.0\n\nreplace x.io/one => ../one\n'), '[go, pass] a version bump, and a replace by a local folder');

    const got = (command) => hook('hook-guard-deps.mjs', 'Bash', { command });
    const named = got('go get -u -tags integration x.io/one@v1.2.0 git.sr.ht/~who/two/...');
    pass(/x\.io\/one: /.test(named) && /git\.sr\.ht\/~who\/two: /.test(named) && !/integration/.test(named), '[go, ask] go get asks about each module, with no version', named);
    for (const cmd of ['go get x.io/one@none', 'go get go@1.27.5 toolchain@go1.27.5', 'go get -u ./...', 'go get -modfile tools.mod'])
      pass(!got(cmd), `[go, pass] ${cmd}`, got(cmd));

    const go = (await import('../stacks/go/stack.mjs')).default;
    const read = go.manifests?.[0].read(mod('require x.io/one v1.0.0\nreplace x.io/one => ../one\n'));
    pass(['x.io/one', 'github.com/acme/lib', 'worklocal/lib'].every((n) => read?.elsewhere(n)), '[go] a replaced, a sibling or a hostless module may rightly not be public');
    pass(read && !read.elsewhere('github.com/other/lib'), '[go] a stranger of the same host has to be public');

    const { lookup } = await import('../tools/hook-guard-deps.mjs');
    const urls = [];
    globalThis.fetch = async (url) => {
      urls.push(url);
      if (/nope|\/x\.io\/@v/.test(url)) return new Response(null, { status: 404 });
      if (url.endsWith('.info')) return Response.json({ Time: '2014-07-17T22:42:52Z' });
      return new Response(url.includes('untagged') ? '' : 'v0.10.0\nv0.2.0\nv0.2.1-rc.1\n');
    };
    process.env.GOPROXY = 'https://proxy.golang.org,direct';
    process.env.GONOPROXY = '*.corp.example,github.com/acme/*';
    const found = await lookup('go', 'github.com/BurntSushi/toml', [go]);
    pass(/^2014/.test(found.created) && urls[1] === 'https://proxy.golang.org/github.com/!burnt!sushi/toml/@v/v0.2.0.info', '[go] a module is dated by its lowest version, with its capitals escaped', JSON.stringify(found) + urls.join(' '));
    const untagged = await lookup('go', 'x.io/untagged', [go]);
    pass(untagged.exists === true && !untagged.created, '[go] a module with no release exists, with no age');
    pass((await lookup('go', 'x.io/nope', [go])).exists === false, '[go] a name the proxy does not have');
    const inside = await lookup('go', 'x.io/tools/nope/nope', [go]);
    pass(inside.exists === true && /^2014/.test(inside.created), '[go] a package inside a module is found by its module', JSON.stringify(inside));
    const { bareName, parseInstalls } = await import('../tools/hook-guard-deps.mjs');
    const asCommand = parseInstalls('go get x.io/nope@latest')[0];
    pass((await lookup(asCommand.ecosystem, bareName(asCommand.ecosystem, asCommand.names[0]), [go])).exists === false, '[go] a name invented in a go get is not on the proxy');
    urls.length = 0;
    const kept = [];
    for (const name of ['git.corp.example/team/lib', 'github.com/acme/secret/v2']) kept.push(await lookup('go', name, [go]));
    pass(!urls.length && kept.every((r) => /GOPRIVATE/.test(r.unknown || '')), '[go] a private name does not leave the machine', JSON.stringify(kept) + urls.join(' '));
    process.env.GOPROXY = 'https://goproxy.corp.example';
    pass(/GOPROXY/.test((await lookup('go', 'x.io/one', [go])).unknown || '') && !urls.length, '[go] a project that does not use the public proxy is not looked up there');
  } finally {
    globalThis.fetch = real;
    for (const [k, v] of Object.entries(env)) if (v === undefined) delete process.env[k]; else process.env[k] = v;
    fs.rmSync(D, { recursive: true, force: true });
    fs.rmSync(stateOf, { force: true });
  }

  // the shapes below are what Go 1.27.5 printed for a package of each kind
  const { toJUnit } = await import('../stacks/go/go-junit.mjs');
  const events = (...list) => toJUnit(list.map(([Package, Action, Test]) => JSON.stringify({ Package, Action, Test })).concat('not json'));
  const failed = (xml) => [...xml.matchAll(/classname="([^"]*)" name="([^"]*)"><failure\/>/g)].map((m) => `${m[1]} ${m[2]}`).join();
  pass(failed(events(['p', 'run', 'TestA'], ['p', 'pass', 'TestA'], ['p', 'run', 'TestB/x<"y"'], ['p', 'fail', 'TestB/x<"y"'], ['p', 'fail'])) === 'p TestB/x&lt;&quot;y&quot;', '[go-junit] the failing case is named, and only it');
  pass(/^p <|^p &lt;/.test(failed(events(['p', 'fail']))), '[go-junit] a package that does not build is a failure');
  pass(/^p &lt;/.test(failed(events(['p', 'run', 'TestA'], ['p', 'pass', 'TestA'], ['p', 'fail']))), '[go-junit] a TestMain that fails after its cases pass is a failure');
  pass(failed(events(['p', 'run', 'TestA'], ['p', 'fail', 'TestA'], ['p', 'run', 'TestDies'], ['p', 'fail'])) === 'p TestA,p TestDies', '[go-junit] the case that killed the process is named beside a known failure');
  pass(failed(events(['p', 'run', 'TestA'], ['p', 'fail', 'TestA'], ['p', 'run', 'TestA'], ['p', 'pass', 'TestA'], ['p', 'fail'])) === 'p TestA', '[go-junit] a case that failed once in several runs failed');
  const quiet = events(['p', 'run', 'TestA'], ['p', 'skip', 'TestA'], ['p', 'pass'], ['q', 'skip']);
  pass(/<skipped\/>/.test(quiet) && !/failure|"q"/.test(quiet), '[go-junit] a skipped case is not a failure, and a package with no tests is not a suite', quiet);
}

// ---- web-ui · the rule reaches a screen file and stays out of the rest
{
  const D = fs.mkdtempSync(path.join(os.tmpdir(), 'stacks-web-'));
  const sessions = [];
  const injected = (file) => {
    const session = `stacks-web-${process.pid}-${sessions.length}`;
    sessions.push(session);
    const r = spawnSync('node', [path.join(ROOT, 'tools/hook-rule-by-path.mjs')], {
      cwd: D,
      input: JSON.stringify({ session_id: session, tool_input: { command: `cat ${file}` } }),
      encoding: 'utf8',
    });
    return r.stdout.includes('# Web interfaces');
  };
  try {
    execFileSync('git', ['init', '-q', D]);
    fs.cpSync(path.join(ROOT, 'stacks/web-ui/rules'), path.join(D, '.claude/rules'), { recursive: true });
    for (const f of ['index.html', 'src/app/pay.component.ts', 'src/app/user-profile.ts', 'src/app/pay.component.scss', 'src/Pay.tsx', 'src/Pay.vue'])
      pass(injected(f), `[web-ui rule loads] ${f}`);
    for (const f of ['src/pay/pay.service.ts', 'server/main.py', 'README.md'])
      pass(!injected(f), `[web-ui rule stays out] ${f}`);
    // the rule sends the agent to these files: each one it names exists, and each one is named
    const rule = fs.readFileSync(path.join(ROOT, 'stacks/web-ui/rules/web-ui.md'), 'utf8');
    const named = [...rule.matchAll(/`([a-z-]+\.md)` \|/g)].map((m) => m[1]).sort();
    const there = fs.readdirSync(path.join(ROOT, 'stacks/web-ui/skills/screen-review/references')).sort();
    pass(named.length > 0 && named.join() === there.join(), '[web-ui] the rule names exactly the references that exist', `${named} / ${there}`);
  } finally {
    fs.rmSync(D, { recursive: true, force: true });
    for (const s of sessions) fs.rmSync(path.join(os.tmpdir(), `claude-rules-injected-${s}.json`), { force: true });
  }
}

console.log(`${ran} cases, ${failures} failure(s).`);
process.exit(failures ? 1 : 0);
