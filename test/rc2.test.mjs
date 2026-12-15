import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, writeFile, chmod, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Context } from '@deepseek-ai/cordis';
import { LocalSubprocessRuntime } from '@deepseek-ai/dsh-subprocess-local';
import { SkillRegistry } from '@deepseek-ai/dsh-skill';
import { apply, Config } from '../lib/index.js';

// 只执行临时模拟程序；它不读 CLI 配置，也不发起网络请求。
test('rc.2 local subprocess runs registered tools, private auth and workspace skill', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'lark-rc2-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const previousHome = process.env.DSH_HOME;
  process.env.DSH_HOME = join(directory, 'dsh-home');
  t.after(() => { if (previousHome === undefined) delete process.env.DSH_HOME; else process.env.DSH_HOME = previousHome; });
  const executable = join(directory, 'mock-lark');
  await writeFile(executable, `#!${process.execPath}
const args = process.argv.slice(2);
if (args.includes('hang')) { setInterval(() => {}, 1000); }
else if (args[0] === 'config') {
  let input = ''; for await (const chunk of process.stdin) input += chunk;
  console.log(JSON.stringify({ ok: input.includes('mock-app-secret') }));
} else if (args[0] === 'auth') {
  if (args.includes('--no-wait')) console.log(JSON.stringify({ device_code: 'mock-device-secret', verification_url: 'https://example.invalid/authorize', expires_in: 60 }));
  else if (args.includes('--device-code')) console.log(JSON.stringify({ event: 'authorization_complete', user_open_id: 'ou_mock', user_name: 'Mock', missing: [], access_token: 'mock-token-secret' }));
  else console.log(JSON.stringify({ identity: 'user', identities: { bot: { status: 'missing', available: false }, user: { status: 'ready', available: true, verified: true, access_token: 'mock-token-secret' } } }));
} else console.log(JSON.stringify({ ok: true, data: { cwd: process.cwd(), args } }));
`);
  await chmod(executable, 0o700);
  const ctx = new Context();
  const subprocess = new LocalSubprocessRuntime(ctx);
  const skills = new SkillRegistry(ctx);
  const tools = new Map();
  const disposers = [];
  // 保留真实子进程与技能服务；只收集工具定义和 Host 生命周期回调。
  apply({ subprocess, skills, tools: { register(tool) { tools.set(tool.name, tool); } },
    effect(fn) { disposers.push(fn()); }, on() {}, inject() {}, fiber: ctx.fiber,
  }, Config({ executable, cwd: directory, appId: 'cli_mock', appSecret: 'mock-app-secret', timeoutMs: 1000 }));
  t.after(() => disposers.forEach(dispose => dispose()));
  const cli = tools.get('lark_cli');
  const result = await cli.execute({ args: ['sheets', '+fetch'] }, {});
  assert.equal(result.status, 'success', JSON.stringify(result));
  assert.equal(result.data.data.cwd, directory);
  assert.deepEqual(result.data.data.args.slice(0, 4), ['sheets', '+fetch', '--as', 'user']);
  const auth = tools.get('lark_auth');
  const started = await auth.execute({ action: 'login_start' }, {});
  assert.equal(started.status, 'success');
  const completed = await auth.execute({ action: 'login_complete', flow_id: started.data.flow_id }, {});
  assert.equal(completed.status, 'success');
  const status = await auth.execute({ action: 'status', verify: true }, {});
  assert.equal(status.status, 'success');
  assert.doesNotMatch(JSON.stringify([started, completed, status]), /mock-device-secret|mock-token-secret|mock-app-secret/);
  const timed = await cli.execute({ args: ['docs', 'hang'] }, {});
  assert.equal(timed.status, 'unknown');
  assert.equal(timed.timedOut, true);
  const catalog = await skills.list({ cwd: directory });
  assert.equal(catalog[0].name, 'lark-workspace');
  const skill = await skills.get('lark-workspace', { cwd: directory });
  assert.match(skill.content, /login_complete/);
});
