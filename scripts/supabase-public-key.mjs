#!/usr/bin/env node
// Prints only the public key of an online Supabase project (publishable, or the legacy anon key).
// `supabase projects api-keys` lists the secret keys too, so it is never run on its own: this keeps them out of every log.
import { spawnSync } from 'node:child_process';

const fail = message => {
  console.error(message);
  process.exit(1);
};
const ref = process.argv[2];
if (process.argv.length !== 3 || !/^[a-z0-9]{20}$/.test(ref ?? '')) fail('usage: supabase-public-key.mjs <project-ref>');

const listed = spawnSync('supabase', ['projects', 'api-keys', '--project-ref', ref, '-o', 'json'], { encoding: 'utf8' });
// Its output may hold secret keys: never pass it on, not even in an error.
if (listed.status !== 0) fail('Could not read the project keys. Check the Supabase sign-in outside the sandbox and the project ref.');
let keys;
try {
  keys = JSON.parse(listed.stdout);
} catch {
  fail('The key list was not in the expected form.');
}
const pick = Array.isArray(keys) && (keys.find(key => key.type === 'publishable') ?? keys.find(key => key.name === 'anon'));
if (!pick?.api_key) fail('This project has no public key.');
console.log(pick.api_key);
