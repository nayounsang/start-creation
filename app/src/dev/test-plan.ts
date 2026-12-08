// 시험용: 확정된 기획과 승인된 시안을 실제 서버로 만들어, 기획 카드 없이 create-project부터 확인한다.
//   npm run plan                              화면에서 조건을 고른다
//   npm run plan -- mobile public google      조건: <형태> <용도> <로그인(쉼표로 여러 개) 또는 none>
// --claude: Codex 대신 Claude를 연다. --no-open: 앱을 열지 않는다.
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { randomUUID } from 'node:crypto';
import { copyFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';

const choices = [
  { name: '형태', values: ['web', 'web-next', 'mobile', 'desktop'] },
  { name: '용도', values: ['personal', 'public'] },
  { name: '로그인', values: ['none', 'google', 'google,kakao', 'google,kakao,apple'] },
];
const flags = process.argv.slice(2).filter(arg => arg.startsWith('--'));
const given = process.argv.slice(2).filter(arg => !arg.startsWith('--'));
const ask = process.stdin.isTTY && given.length < choices.length ? createInterface({ input: process.stdin, output: process.stdout }) : undefined;
const picked: string[] = [];
for (const [index, { name, values }] of choices.entries()) {
  let value = given[index];
  if (!value && ask) {
    const answer = (await ask.question(`${name}: ${values.map((v, i) => `${i + 1}) ${v}`).join('  ')} [1] `)).trim();
    value = values[Number(answer || 1) - 1] ?? answer;
  }
  picked.push(value || values[0]);
}
ask?.close();
const [kind, chosenPurpose, methods] = picked;
const logins = methods === 'none' ? [] : methods.split(',');
if (!choices[0].values.includes(kind) || !choices[1].values.includes(chosenPurpose) || logins.some(m => !['google', 'kakao', 'apple'].includes(m))) {
  console.error(`조건이 올바르지 않습니다. ${choices.map(c => `${c.name}: ${c.values.join(' | ')}`).join(' / ')}`);
  process.exit(1);
}
// web-next는 create-project가 기능을 보고 고르므로, 그 조건(로그인 없이 검색·링크로 읽는 공개 페이지)을 기획에 넣는다.
const next = kind === 'web-next';
const form = next ? 'web' : kind;
const purpose = next ? 'public' : chosenPurpose;
const name = `시험 ${next ? '글모음' : '할일'} ${new Date().toTimeString().slice(0, 5).replace(':', '')}`;
const login = { login: logins.length ? 'needed' : 'none', ...Object.fromEntries(logins.map(m => [m, 'yes'])) };
const audience = { purpose, audience: '퇴근 후 집안일을 챙기는 30대 직장인' };
const features = next
  ? { problem: '써 둔 글을 다른 사람에게 보여 줄 곳이 없다.', feature_1: '로그인하지 않은 사람도 검색이나 공유 링크로 들어와 글을 읽는다.', feature_2: '글쓴이가 새 글을 올린다.' }
  : { problem: '해야 할 일을 자꾸 잊는다.', feature_1: '할 일을 적는다.', feature_2: '끝낸 일을 표시한다.', ...(logins.length ? {} : { free_description: '가입 없이 이 기기에만 저장해요.' }) };

const id = randomUUID();
const client = new Client({ name: 'test-plan', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [fileURLToPath(new URL('../../server/server.js', import.meta.url))], env: process.env as Record<string, string> }));
async function call(tool: string, args: Record<string, unknown>) {
  const result = await client.callTool({ name: tool, arguments: args });
  const text = (result.content as { text: string }[])[0].text;
  if (result.isError) throw new Error(text);
  return text;
}
const submit = (stage: string, answers: Record<string, string>) => call('submit_step', { session_id: id, stage, answers });
try {
  await submit('audience', audience);
  await submit('features', features);
  await submit('identity', { name, form });
  await submit('mood', { mood: 'minimal' });

  // 시안은 실제 흐름처럼 빌드하고, 시안 화면에 '좋아요'를 보내 승인한다.
  const { path } = JSON.parse(await call('prepare_design', { session_id: id }));
  for (const file of ['Preview.tsx', 'preview.css']) await copyFile(fileURLToPath(new URL(`../../../design-example/${file}`, import.meta.url)), join(path, file));
  const built = spawnSync(process.execPath, [fileURLToPath(new URL('../scripts/build-design.js', import.meta.url)), id], { encoding: 'utf8' });
  if (built.status !== 0) throw new Error(built.stderr);
  const url = await call('open_browser_step', { session_id: id, stage: 'elements', title: '시안', description: '', fields: [{ id: 'decision', label: '시안', kind: 'choice', options: [{ value: 'accept', label: '좋아요' }, { value: 'change', label: '바꿔 주세요' }] }] });
  const accepted = await fetch(new URL('submit', url), { method: 'POST', headers: { origin: new URL(url).origin, 'content-type': 'application/json' }, body: JSON.stringify({ answers: { decision: 'accept' } }) });
  if (!accepted.ok) throw new Error(await accepted.text());

  const operator = purpose === 'public' ? { operator_email: 'test@example.com' } : {};
  if (purpose === 'public') await submit('operator', operator);
  await submit('login', login);
  await submit('summary', { ...audience, ...features, name, form, mood: '차분한 미니멀', ...operator, ...login });
} finally { await client.close(); }

const claude = flags.includes('--claude');
const command = `${claude ? '/' : '$'}create-project ${id}`;
const desktop = encodeURIComponent(join(homedir(), 'Desktop'));
const link = claude ? `claude://code/new?folder=${desktop}&q=${encodeURIComponent(command)}` : `codex://new?path=${desktop}&prompt=${encodeURIComponent(command)}`;
console.log(`\n기획 완료: ${name} (${kind}, ${purpose}, 로그인 ${methods})\n새 대화에 입력할 것: ${command}`);
if (process.platform === 'darwin' && !flags.includes('--no-open') && spawnSync('open', [link]).status === 0) console.log('앱에 새 대화를 열었어요. Enter를 누르세요.');
