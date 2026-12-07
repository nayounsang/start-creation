import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// The folder INSTALL.md clones into, found from this file so another location works too.
const repo = fileURLToPath(new URL('../../../', import.meta.url));

// Resolves with the exit status instead of throwing: a failed check must never stop a skill.
function git(cwd: string, ...args: string[]) {
  return new Promise<{ ok: boolean; out: string }>(resolve => {
    execFile('git', ['-C', cwd, ...args], { encoding: 'utf8', timeout: 5000, windowsHide: true, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } },
      (error, stdout) => resolve({ ok: !error, out: stdout }));
  });
}

// `available` when the published main holds a commit this copy does not have. Reads only; nothing is fetched.
export async function checkUpdate(cwd = repo): Promise<'available' | 'current' | 'unknown'> {
  const remote = await git(cwd, 'ls-remote', 'origin', 'refs/heads/main');
  const published = remote.out.split(/\s/)[0];
  if (!remote.ok || !published) return 'unknown';
  return (await git(cwd, 'merge-base', '--is-ancestor', published, 'HEAD')).ok ? 'current' : 'available';
}

// The server asks rather than the model's shell: Codex's sandbox would need network permission for it.
export function registerUpdate(server: McpServer) {
  server.registerTool('check_update', { description: 'Check whether a newer start-creation is published. Returns {"update":"available"|"current"|"unknown"}. What to do with it: ~/.start-creation/skills/start-creation/UPDATE.md.', inputSchema: z.object({}), annotations: { readOnlyHint: true } },
    async () => ({ content: [{ type: 'text', text: JSON.stringify({ update: await checkUpdate() }) }] }));
}
