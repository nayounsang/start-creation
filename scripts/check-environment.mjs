// Inventory only. Never run a program discovered on PATH during planning.
import { spawnSync } from 'node:child_process';
import { accessSync, constants, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { posix, win32 } from 'node:path';

const examples = { web: 'web', 'web-next': 'web-next', desktop: 'desktop-app', mobile: 'mobile-app' };

function localFile(path, executable) {
  try {
    if (!statSync(path).isFile()) return 'absent';
    if (executable) accessSync(path, constants.X_OK);
    return 'found';
  } catch (error) {
    if (['ENOENT', 'ENOTDIR'].includes(error.code)) return 'absent';
    return ['EACCES', 'EPERM'].includes(error.code) ? 'blocked' : 'unknown';
  }
}

function sysctl(key) {
  const result = spawnSync('/usr/sbin/sysctl', ['-n', key], { encoding: 'utf8', timeout: 500 });
  return result.status === 0 ? result.stdout.trim() : undefined;
}

export function inventory(args, {
  platform = process.platform, arch = process.arch, version = process.versions.node,
  env = process.env, home = homedir(), probe = localFile, kernel = sysctl,
} = {}) {
  const [form, ...flags] = args;
  if (!Object.hasOwn(examples, form) || flags.some(f => !['--server', '--public'].includes(f)))
    throw Error('Expected web, web-next, desktop or mobile [--server] [--public]');
  const win = platform === 'win32';
  if (!win && platform !== 'darwin')
    return { status: 'skipped', reason: env.WSL_DISTRO_NAME || env.WSL_INTEROP ? 'use-windows-host' : 'unsupported-host' };
  const path = win ? win32 : posix;
  let cpu = 'unknown';
  let translated = false;
  if (win) {
    const native = (env.PROCESSOR_ARCHITEW6432 || env.PROCESSOR_ARCHITECTURE || '').toUpperCase();
    cpu = ({ ARM64: 'arm64', AMD64: 'x64', X86: 'ia32' })[native] || 'unknown';
    translated = cpu !== 'unknown' && cpu !== arch;
  } else {
    translated = kernel('sysctl.proc_translated') === '1';
    const arm = kernel('hw.optional.arm64');
    if (translated || arm === '1' || arch === 'arm64') cpu = 'arm64';
    else if (arm === '0' || kernel('machdep.cpu.vendor') === 'GenuineIntel') cpu = 'x64';
  }
  const read = file => readFileSync(new URL('../examples/' + examples[form] + '/' + file, import.meta.url), 'utf8').trim();
  const required = read('.nvmrc').replace(/^v/, '');
  const host = { platform, cpu, processArch: arch, translated, node: version };
  const target = { form, server: flags.includes('--server'), public: flags.includes('--public'),
    node: required, packageManager: JSON.parse(read('package.json')).packageManager };
  const checks = {};
  const dirs = [...new Set((env.PATH || '').split(path.delimiter).map(s => s.replace(/^"|"$/g, '')))];
  const local = dir => win ? /^[a-z]:[\\/]/i.test(dir) : path.isAbsolute(dir) && !dir.startsWith('/Volumes/');
  const join = (dir, file) => dir && path.join(dir, file);
  function check(name, candidates, executable = true) {
    let result = 'absent';
    for (const file of candidates) {
      if (!file) continue;
      const state = local(file) ? probe(file, executable && !win) : 'unknown';
      if (state === 'found') return checks[name] = { status: 'candidate', reason: 'file-present' };
      if (state === 'blocked' || (state === 'unknown' && result === 'absent')) result = state;
    }
    // A custom install or a different shell may still have it.
    return checks[name] = result === 'absent' ? { status: 'unknown', reason: 'not-found-in-search' } : { status: result, reason: 'inaccessible' };
  }
  function command(name, extra = []) {
    const suffixes = win ? ['.exe', '.cmd', '.bat'] : [''];
    const paths = dirs.filter(Boolean).flatMap(dir => suffixes.map(ext => path.join(dir, name + ext)));
    if (check(name, paths).status === 'candidate' || !extra.length) return;
    const before = checks[name];
    if (check(name, extra).status === 'candidate') checks[name] = { status: 'incomplete', reason: 'outside-path' };
    else if (before.status === 'blocked') checks[name] = before;
  }
  if (version === required) checks.node = { status: 'ready', reason: 'running-version' };
  else {
    const candidate = win ? join(env.NVM_HOME, 'v' + required + '/node.exe')
      : path.join(env.NVM_DIR || path.join(home, '.nvm'), 'versions/node/v' + required + '/bin/node');
    if (check('node', [candidate]).status === 'candidate') checks.node = { status: 'incomplete', reason: 'select-installed-version' };
    else if (checks.node.status === 'unknown') checks.node.reason = 'verify-required-version';
  }
  if (win) {
    command('winget');
    command('nvm', [join(env.NVM_HOME, 'nvm.exe')]);
    command('py');
    check('gitBash', [join(env.ProgramFiles, 'Git/bin/bash.exe'), join(env.LOCALAPPDATA, 'Programs/Git/bin/bash.exe')]);
  } else {
    command('brew', ['/opt/homebrew/bin/brew', '/usr/local/bin/brew']);
    check('nvm', [path.join(env.NVM_DIR || path.join(home, '.nvm'), 'nvm.sh')], false);
    command('python3');
  }
  for (const name of ['git', 'pnpm', 'gh', 'betterleaks', 'osv-scanner']) command(name);
  if (target.server) {
    command('supabase');
    command('docker', [win ? join(env.ProgramFiles, 'Docker/Docker/resources/bin/docker.exe') : '/Applications/Docker.app/Contents/Resources/bin/docker']);
    checks.dockerEngine = { status: 'unknown', reason: env.DOCKER_HOST || env.DOCKER_CONTEXT ? 'check-override-before-contact' : 'verify-local-context-at-setup' };
  }
  if (form.startsWith('web') && target.public) command('vercel');
  if (form !== 'mobile') {
    checks.browser = { status: 'skipped', reason: form === 'web-next' ? 'agent-browser-after-install' : 'playwright-after-install' };
  } else {
    command('eas');
    command('maestro');
    if (win && cpu === 'arm64') checks.androidStudio = { status: 'unsupported', reason: 'windows-arm' };
    else {
      command('java', [join(env.JAVA_HOME, win ? 'bin/java.exe' : 'bin/java')]);
      check('androidStudio', win ? [join(env.ProgramFiles, 'Android/Android Studio/bin/studio64.exe'),
        join(env.LOCALAPPDATA, 'Programs/Android Studio/bin/studio64.exe')] :
        ['/Applications/Android Studio.app/Contents/MacOS/studio', path.join(home, 'Applications/Android Studio.app/Contents/MacOS/studio')]);
      const sdk = env.ANDROID_HOME || env.ANDROID_SDK_ROOT || (win ? join(env.LOCALAPPDATA, 'Android/Sdk') : path.join(home, 'Library/Android/sdk'));
      for (const [name, bin] of [['adb', 'platform-tools/adb'], ['emulator', 'emulator/emulator']])
        check(name, [join(sdk, bin + (win ? '.exe' : ''))]);
      if (env.ANDROID_HOME && env.ANDROID_SDK_ROOT && env.ANDROID_HOME !== env.ANDROID_SDK_ROOT)
        checks.sdk = { status: 'unknown', reason: 'conflicting-sdk-roots' };
    }
    if (!win) check('xcode', [join(env.DEVELOPER_DIR, 'usr/bin/xcodebuild'), '/Applications/Xcode.app/Contents/Developer/usr/bin/xcodebuild']);
  }
  return { host, target, checks };
}

if (import.meta.main) {
  // Bound even slow filesystem lookups. Do not persist results or print raw errors.
  if (process.argv[2] === '--probe') console.log(JSON.stringify(inventory(process.argv.slice(3))));
  else {
    const run = spawnSync(process.execPath, [process.argv[1], '--probe', ...process.argv.slice(2)],
      { timeout: 4000, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    if (run.status === 0) process.stdout.write(run.stdout);
    else console.log(JSON.stringify({ status: 'unknown', reason: run.error?.code === 'ETIMEDOUT' ? 'timeout' : 'probe-failed' }));
  }
}
