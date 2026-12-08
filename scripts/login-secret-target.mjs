// Where a sign-in secret goes: an env file on this computer, or a Supabase project. The secret is never printed.
import { spawnSync } from 'node:child_process';
import { chmod, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const fail = message => { console.error(message); process.exit(1); };

/** Checks the target before any secret is read. */
export function parseTarget(target) {
  const project = target.match(/^supabase:([a-z]{20})$/)?.[1];
  if (target.startsWith('supabase:') && !project) fail('A Supabase project ref is 20 lowercase letters.');
  return { file: target, project };
}

export async function saveSecret(provider, clientId, clientSecret, { file, project }) {
  for (const value of [clientId, clientSecret]) if (typeof value !== 'string' || /\s/.test(value)) fail('A value has an unexpected form.');
  if (project) await pushToSupabase(provider, clientId, clientSecret, project);
  else await writeEnvFile(provider, clientId, clientSecret, file);
}

async function writeEnvFile(provider, clientId, clientSecret, file) {
  const prefix = `SUPABASE_AUTH_EXTERNAL_${provider.toUpperCase()}`;
  const entries = [[`${prefix}_CLIENT_ID`, clientId], [`${prefix}_CLIENT_SECRET`, clientSecret]];
  let env = await readFile(file, 'utf8').catch(error => (error.code === 'ENOENT' ? '' : fail(`Cannot read ${file} (${error.code}).`)));
  for (const [name, value] of entries) {
    const line = `${name}=${value}`;
    // A function keeps "$" in a value from being read as a replacement pattern.
    env = new RegExp(`^${name}=`, 'm').test(env)
      ? env.replace(new RegExp(`^${name}=.*$`, 'gm'), () => line)
      : `${env}${env && !env.endsWith('\n') ? '\n' : ''}${line}\n`;
  }
  // The mode of writeFile only applies to a new file, so an existing one is closed to others before the secret goes in.
  await chmod(file, 0o600).catch(error => (error.code === 'ENOENT' ? null : fail(`Cannot protect ${file} (${error.code}).`)));
  await writeFile(file, env, { mode: 0o600 }).catch(error => fail(`Cannot write ${file} (${error.code}).`));
  console.log(`Saved ${entries.map(([name]) => name).join(' and ')} to ${file}.`);
}

// Pushes a config file that declares only this sign-in method, so no other setting of the project changes.
// The values travel in the environment of that one command and are written to no file.
async function pushToSupabase(provider, clientId, clientSecret, project) {
  const supabase = (args, extra) => spawnSync('supabase', args, { encoding: 'utf8', env: { ...process.env, ...extra } });
  const version = supabase(['--version']);
  if (version.error) fail('The Supabase CLI was not found.');
  // Before version 3, a push also wrote the defaults of everything the file left out.
  if (!(Number.parseInt(version.stdout, 10) >= 3)) fail('Update the Supabase CLI to version 3 or newer.');
  const work = await mkdtemp(join(tmpdir(), 'login-push-'));
  let push;
  try {
    await mkdir(join(work, 'supabase'));
    await writeFile(join(work, 'supabase', 'config.toml'), `project_id = "login-push"\n\n[auth.external.${provider}]\nenabled = true\nclient_id = "env(LOGIN_CLIENT_ID)"\nsecret = "env(LOGIN_CLIENT_SECRET)"\n`);
    push = supabase(['config', 'push', `--remote=${project}`, '--yes', '--agent', 'no', '--workdir', work], { LOGIN_CLIENT_ID: clientId, LOGIN_CLIENT_SECRET: clientSecret });
  } finally { await rm(work, { recursive: true, force: true }); }
  console.log(`${push.stdout}${push.stderr}`.replaceAll(clientSecret, '(hidden)').trim());
  if (push.status !== 0) fail('Supabase did not take the values.');
  console.log(`Set the ${provider} sign-in on project ${project}.`);
}
