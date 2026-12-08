#!/usr/bin/env node
// Takes the Kakao client secret the user just copied, saves it and empties the clipboard.
// Kakao has no file to download. The value is never printed, so an AI can run this without seeing it.
import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { fail, parseTarget, saveSecret } from './login-secret-target.mjs';

const usage = 'usage: put-kakao-secret.mjs <env file | supabase:project-ref> --client-id <REST API key>';
const { values: options, positionals } = parseArgs({ allowPositionals: true, options: { 'client-id': { type: 'string' } } });
const clientId = options['client-id'];
if (positionals.length !== 1 || !clientId) fail(usage);
const target = parseTarget(positionals[0]);

const windows = process.platform === 'win32';
const powershell = command => spawnSync('powershell', ['-NoProfile', '-Command', command], { encoding: 'utf8' });
const copied = windows ? powershell('Get-Clipboard -Raw') : spawnSync('pbpaste', { encoding: 'utf8' });
if (copied.status !== 0) fail('The clipboard cannot be read. In Codex, run this outside the sandbox.');
const secret = copied.stdout.trim();
// The clipboard may hold anything of the user's: only something shaped like a key is taken, and none of it is shown.
if (!/^[A-Za-z0-9_-]{16,128}$/.test(secret) || secret === clientId) fail('The clipboard does not hold the client secret. Ask the user to copy it again.');

await saveSecret('kakao', clientId, secret, target);
const emptied = windows ? powershell('Set-Clipboard -Value $null') : spawnSync('pbcopy', { input: '' });
console.log(emptied.status === 0 ? 'Emptied the clipboard.' : 'Could not empty the clipboard.');
