import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { inventory } from './check-environment.mjs';

const mac = { platform: 'darwin', arch: 'x64', version: '20.0.0', home: '/Users/테스트 사용자',
  env: { PATH: '/bin:/usr/bin' }, kernel: () => '1', probe: () => 'absent' };
const windows = { ...mac, platform: 'win32', env: { PATH: 'C:\\Program Files\\bin', PROCESSOR_ARCHITECTURE: 'AMD64' },
  kernel: () => assert.fail('sysctl on Windows') };

test('Rosetta, two prefixes, and a pinned Node outside PATH', () => {
  const result = inventory(['web', '--public'], { ...mac, probe: file =>
    file === '/opt/homebrew/bin/brew' || file.startsWith(mac.home + '/.nvm/versions/node/') ? 'found' : 'absent' });
  assert.equal(result.host.cpu, 'arm64');
  assert.equal(result.host.translated, true);
  assert.equal(result.checks.brew.reason, 'outside-path');
  assert.equal(result.checks.node.reason, 'select-installed-version');
  assert.ok(result.checks.vercel);
  assert.ok(!result.checks.docker && !result.checks.xcode);
});

test('Windows ARM under emulation skips unsupported Android path', () => {
  const { checks } = inventory(['mobile'], { ...windows, env: { ...windows.env, PROCESSOR_ARCHITEW6432: 'ARM64' } });
  assert.equal(checks.androidStudio.status, 'unsupported');
  assert.ok(!checks.emulator && !checks.xcode && !checks.browser);
});

test('custom Windows paths, blocked access and private values', () => {
  const result = inventory(['mobile', '--server'], { ...windows,
    env: { ...windows.env, ANDROID_HOME: 'D:\\한 글', ANDROID_SDK_ROOT: 'D:\\old', DOCKER_HOST: 'ssh://PRIVATE' },
    probe: file => file === 'D:\\한 글\\platform-tools\\adb.exe' ? 'found' : 'blocked' });
  assert.equal(result.checks.adb.status, 'candidate');
  assert.equal(result.checks.sdk.reason, 'conflicting-sdk-roots');
  assert.equal(result.checks.git.status, 'blocked');
  assert.equal(result.checks.dockerEngine.reason, 'check-override-before-contact');
  assert.doesNotMatch(JSON.stringify(result), /PRIVATE|한 글|Program Files/);
});

test('WSL never describes Windows and unavailable tools are not presumed missing', () => {
  assert.equal(inventory(['desktop'], { ...mac, platform: 'linux', env: { WSL_INTEROP: '1' } }).reason, 'use-windows-host');
  assert.equal(inventory(['desktop'], mac).checks.git.status, 'unknown');
  assert.equal(inventory(['web-next'], mac).checks.browser.reason, 'agent-browser-after-install');
  assert.throws(() => inventory(['../web'], mac));
});

test('native CLI returns a bounded report for each example', () => {
  for (const form of ['web', 'web-next', 'desktop', 'mobile']) {
    const output = execFileSync(process.execPath, [fileURLToPath(new URL('./check-environment.mjs', import.meta.url)), form, '--server'], { timeout: 8000 });
    const report = JSON.parse(output);
    if (process.platform === 'linux') assert.equal(report.status, 'skipped');
    else {
      assert.equal(report.host.platform, process.platform);
      assert.equal(report.target.form, form);
      assert.ok(report.checks.docker);
      if (process.env.EXPECTED_CPU) assert.equal(report.host.cpu, process.env.EXPECTED_CPU);
    }
  }
});

test('Intel Mac without arm64 sysctl and native Windows x64', () => {
  const intel = inventory(['desktop'], { ...mac, kernel: key => key === 'machdep.cpu.vendor' ? 'GenuineIntel' : undefined });
  assert.equal(intel.host.cpu, 'x64');
  assert.equal(intel.host.translated, false);
  const win = inventory(['web'], windows);
  assert.equal(win.host.cpu, 'x64');
  assert.equal(win.host.translated, false);
  assert.ok(!win.checks.vercel && !win.checks.supabase);
});

test('inventory ignores UNC shares and never includes credentials from PATH', () => {
  const result = inventory(['web'], { ...windows, env: { PATH: '\\\\private-host\\private-share' },
    probe: () => assert.fail('unexpected filesystem access') });
  assert.equal(result.checks.git.status, 'unknown');
  assert.doesNotMatch(JSON.stringify(result), /private-host|private-share/);
});
