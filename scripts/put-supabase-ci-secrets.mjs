#!/usr/bin/env node
// Gives the GitHub repository what its Supabase deploy workflow needs, printing no secret:
// the Supabase CLI's own sign-in token, the database password and the project ref.
// The token is read where the CLI keeps it (supabase/cli docs/adr/0008): the environment, the system keyring
// ("Supabase CLI", the profile name, or the legacy "access-token"), then <SUPABASE_HOME or ~/.supabase>/access-token.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const fail = message => {
  console.error(message);
  process.exit(1);
};
const usage = 'usage: SUPABASE_DB_PASSWORD=... put-supabase-ci-secrets.mjs --project-ref <ref>';
const { values } = parseArgs({ options: { 'project-ref': { type: 'string' }, profile: { type: 'string', default: 'supabase' } } });
const ref = values['project-ref'];
if (!/^[a-z0-9]{20}$/.test(ref ?? '')) fail(usage);
const password = process.env.SUPABASE_DB_PASSWORD;
if (!password) fail(`SUPABASE_DB_PASSWORD is not set. ${usage}`);

// go-keyring, which the CLI uses on macOS, stores some values encoded behind a prefix.
const decode = value => {
  if (value.startsWith('go-keyring-encoded:')) return Buffer.from(value.slice(19), 'hex').toString('utf8');
  if (value.startsWith('go-keyring-base64:')) return Buffer.from(value.slice(18), 'base64').toString('utf8');
  return value;
};
const fromKeychain = account => {
  if (process.platform !== 'darwin') return undefined;
  const found = spawnSync('security', ['find-generic-password', '-s', 'Supabase CLI', '-a', account, '-w'], { encoding: 'utf8' });
  return found.status === 0 ? decode(found.stdout.trim()) : undefined;
};
const fromFile = () => {
  const file = join(process.env.SUPABASE_HOME ?? join(homedir(), '.supabase'), 'access-token');
  return existsSync(file) ? readFileSync(file, 'utf8').trim() : undefined;
};
const token = [process.env.SUPABASE_ACCESS_TOKEN, fromKeychain(values.profile), fromKeychain('access-token'), fromFile()].find(
  value => value && /^sbp_[A-Za-z0-9_]{20,}$/.test(value),
);
if (!token)
  fail(
    'No Supabase sign-in token found. In Codex run this outside the sandbox, where the Keychain can be read. On Windows the system keyring is not read yet (not verified).',
  );

const setSecret = (name, value) => {
  const set = spawnSync('gh', ['secret', 'set', name], { input: value, encoding: 'utf8' });
  if (set.status !== 0) fail(`Could not set ${name}. Check the GitHub sign-in outside the sandbox.`);
  console.log(`Set the GitHub secret ${name}.`);
};
setSecret('SUPABASE_ACCESS_TOKEN', token);
setSecret('SUPABASE_DB_PASSWORD', password);
const variable = spawnSync('gh', ['variable', 'set', 'SUPABASE_PROJECT_ID', '--body', ref], { encoding: 'utf8' });
if (variable.status !== 0) fail('Could not set SUPABASE_PROJECT_ID.');
console.log('Set the GitHub variable SUPABASE_PROJECT_ID.');
