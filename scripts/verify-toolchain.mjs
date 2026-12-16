import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const { packageManager } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
assert.match(packageManager, /^pnpm@\d+\.\d+\.\d+$/);
const expectedVersion = packageManager.slice('pnpm@'.length);
const pnpm = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
const run = (...args) => execFileSync(pnpm, args, { encoding: 'utf8' }).trim();
assert.equal(run('--version'), expectedVersion, 'pnpm 版本必须匹配 packageManager');
assert.equal(run('config', 'get', 'minimumReleaseAge'), '0', '有效 minimumReleaseAge 必须为 0');
console.log(`pnpm ${expectedVersion}; minimumReleaseAge=0`);
