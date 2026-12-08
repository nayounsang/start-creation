#!/usr/bin/env node
// Moves a downloaded sign-in secret into an env file or a Supabase project. The secret is never printed, so an AI can run it without seeing it.
import { createPrivateKey, sign } from 'node:crypto';
import { readFile, unlink } from 'node:fs/promises';
import { basename } from 'node:path';
import { parseArgs } from 'node:util';
import { fail, parseTarget, saveSecret } from './login-secret-target.mjs';

const usage = `usage: put-login-secret.mjs google <client_secret_*.json> <env file | supabase:project-ref>
       put-login-secret.mjs apple <AuthKey_KEYID.p8> <env file | supabase:project-ref> --team-id <Team ID> --client-id <Services ID>`;

const { values: options, positionals } = parseArgs({ allowPositionals: true, options: { 'team-id': { type: 'string' }, 'client-id': { type: 'string' } } });
const [type, source, target] = positionals;
if (!['google', 'apple'].includes(type) || !source || !target || positionals.length > 3) fail(usage);
const destination = parseTarget(target);

const content = await readFile(source, 'utf8').catch(error => fail(`Cannot read ${source} (${error.code}).`));
let clientId, clientSecret, expires;

if (type === 'google') {
  let web;
  // The parser's own message quotes the file, so it is never shown.
  try { web = JSON.parse(content).web; } catch { fail('The file is not a JSON file.'); }
  if (!web?.client_id || !web?.client_secret) fail('This is not the file of a Google web client with its secret.');
  ({ client_id: clientId, client_secret: clientSecret } = web);
} else {
  const keyId = basename(source).match(/^AuthKey_([A-Z0-9]{10})\.p8$/)?.[1];
  clientId = options['client-id'];
  if (!keyId) fail('Keep the downloaded file name, AuthKey_<Key ID>.p8.');
  if (!options['team-id'] || !clientId) fail(usage);
  let key;
  try { key = createPrivateKey(content); } catch { fail('The file is not a private key.'); }
  // Apple refuses more than 15777000 seconds ahead of its own clock; the margin covers a fast local clock.
  const now = Math.floor(Date.now() / 1000), end = now + 15777000 - 600;
  const part = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const data = `${part({ alg: 'ES256', kid: keyId })}.${part({ iss: options['team-id'], iat: now, exp: end, aud: 'https://appleid.apple.com', sub: clientId })}`;
  clientSecret = `${data}.${sign('sha256', Buffer.from(data), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
  expires = new Date(end * 1000).toISOString().slice(0, 10);
}

await saveSecret(type, clientId, clientSecret, destination);

if (type === 'google') {
  // Google gives this file once; its values are now where they are used, so no second copy stays behind.
  await unlink(source).then(
    () => console.log('Removed the downloaded file.'),
    error => console.log(`Could not remove ${source} (${error.code}). Remove it.`),
  );
} else {
  console.log(`This secret expires on ${expires}. Keep the key file outside the project and run this again before then.`);
}
