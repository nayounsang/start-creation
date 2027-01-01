import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile, readdir, writeFile, chmod, stat } from 'node:fs/promises';
import { generateKeyPairSync, verify } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { execFile, spawnSync } from 'node:child_process';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { moodPresets } from '../client/stages/moods.ts';
import { isVisible } from '../client/visible.ts';
import { nextSteps } from '../client/nextSteps.ts';
import { ticketHandoff } from '../client/handoff.ts';
import { sectionBlocks } from '../dev/preview-kit.ts';
import { ticketNext } from '../server/flows/ticket.ts';

test('planning answers persist and earlier changes mark later steps for review', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'flow-test-'));
  const id = '5c576984-7502-48ed-9f2e-eb33d214b723';
  const client = new Client({ name: 'test', version: '1.0.0' });
  try {
    await client.connect(new StdioClientTransport({ command: process.execPath, args: ['dist/server/server.js'], env: { ...process.env, FLOW_STATE_DIR: dir } }));
    const shown = await client.callTool({ name: 'show_step', arguments: { session_id: id, stage: 'audience', title: '누구를 위한 서비스인가요?', description: '', next: '다음은 문제와 핵심 기능을 정해요.', fields: [{ id: 'who', label: '대상', kind: 'text' }] } });
    assert.equal(shown.structuredContent.stage, 'audience');
    assert.equal(shown.structuredContent.next, '다음은 문제와 핵심 기능을 정해요.');
    for (const [stage, value] of [['audience', '학생'], ['features', '시간 부족'], ['audience', '직장인']]) {
      const result = await client.callTool({ name: 'submit_step', arguments: { session_id: id, stage, answers: { answer: value } } });
      assert.notEqual(result.isError, true);
    }
    const result = await client.callTool({ name: 'read_flow', arguments: { session_id: id } });
    const state = JSON.parse(result.content[0].text);
    assert.equal(state.answers.audience.answer, '직장인');
    assert.deepEqual(state.needs_review, ['features']);
    const invalid = await client.callTool({ name: 'read_flow', arguments: { session_id: '../../etc/passwd' } });
    assert.equal(invalid.isError, true);
    const html = await readFile('dist/client/flow.html', 'utf8');
    assert.match(html, /reference-file/);
    const script = html.match(/<script type="module"[^>]*>([\s\S]*?)<\/script>/)?.[1];
    assert.ok(script);
    const checked = spawnSync(process.execPath, ['--check', '--input-type=module'], { input: script });
    assert.equal(checked.status, 0, checked.stderr.toString());
  } finally { await client.close(); await rm(dir, { recursive: true, force: true }); }
});

test('steps report progress, summary fields accept groups, and saved sessions can be listed', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'flow-progress-'));
  const id = '5c576984-7502-48ed-9f2e-eb33d214b723', other = '9d7f5f4e-3a1b-4c5d-8e2f-1a2b3c4d5e6f';
  const connect = async state => { const client = new Client({ name: 'test', version: '1.0.0' }); await client.connect(new StdioClientTransport({ command: process.execPath, args: ['dist/server/server.js'], env: { ...process.env, FLOW_STATE_DIR: state } })); return client; };
  const empty = await connect(join(dir, 'missing'));
  try { assert.deepEqual(JSON.parse((await empty.callTool({ name: 'list_flows', arguments: {} })).content[0].text), []); } finally { await empty.close(); }
  const client = await connect(dir);
  try {
    const show = stage => client.callTool({ name: 'show_step', arguments: { session_id: id, stage, title: '제목', description: '', fields: [{ id: 'a', label: 'A', kind: 'text', group: '누가 쓰나요' }] } });
    const first = (await show('audience')).structuredContent;
    assert.deepEqual(first.progress, { index: 1, total: 7 });
    assert.equal(first.fields[0].group, '누가 쓰나요');
    assert.deepEqual((await show('summary')).structuredContent.progress, { index: 7, total: 7 });
    await client.callTool({ name: 'submit_step', arguments: { session_id: id, stage: 'audience', answers: { purpose: 'public', audience: '직장인' } } });
    assert.deepEqual((await show('operator')).structuredContent.progress, { index: 6, total: 8 });
    assert.deepEqual((await show('summary')).structuredContent.progress, { index: 8, total: 8 });
    await client.callTool({ name: 'submit_step', arguments: { session_id: other, stage: 'identity', answers: { name: '하루 한 걸음' } } });
    await client.callTool({ name: 'submit_step', arguments: { session_id: other, stage: 'summary', answers: { ok: '예' } } });
    const flows = JSON.parse((await client.callTool({ name: 'list_flows', arguments: {} })).content[0].text);
    assert.deepEqual(flows.map(f => f.session_id).sort(), [id, other].sort());
    const open = flows.find(f => f.session_id === id), done = flows.find(f => f.session_id === other);
    assert.equal(open.audience, '직장인');
    assert.equal(open.done, false);
    assert.equal(done.name, '하루 한 걸음');
    assert.equal(done.done, true);
  } finally { await client.close(); await rm(dir, { recursive: true, force: true }); }
});

test('the mood styles in the development reference match the presets the card draws', async () => {
  const skill = await readFile('../docs/DEV_CARDS.md', 'utf8');
  const rows = [...skill.matchAll(/^\| `(\w+)` \| (.+?) \| (#[0-9a-f]{6}) (#[0-9a-f]{6}) (#[0-9a-f]{6}) \|$/gm)].map(m => [m[1], m[2], [m[3], m[4], m[5]]]);
  assert.deepEqual(rows.map(row => row[0]), Object.keys(moodPresets));
  for (const [photo, name, colors] of rows) {
    assert.equal(moodPresets[photo].name, name, photo);
    assert.deepEqual(moodPresets[photo].colors, colors, photo);
  }
});

test('the free description counts as a requirement when the project is judged, and the only purposes are personal and public', async () => {
  const guide = await readFile('../docs/PROJECT_CREATION.md', 'utf8');
  const creation = await readFile('../skills/create-project/SKILL.md', 'utf8');
  assert.match(guide, /서버 필요 여부와 복잡도도 기능과 자유 설명/);
  assert.match(creation, /free_description/);
  for (const source of [guide, creation]) {
    assert.ok(source.includes('answers.idea.attachments'));
    assert.ok(source.includes('answers.features.file_path'));
  }
  for (const file of ['../skills/start-creation/SKILL.md', '../docs/PROJECT_CREATION.md', '../docs/SPEC.md']) assert.doesNotMatch(await readFile(file, 'utf8'), /조직용/, file);
});

test('planning uses the same idea flow for new and resumed sessions', async () => {
  const skill = await readFile('../skills/start-creation/SKILL.md', 'utf8');
  const idea = await readFile('../skills/start-creation/planning/idea.md', 'utf8');
  assert.match(skill, /planning\/idea\.md/);
  assert.match(skill, /list_flows.*read_flow.*answers\.idea/);
  assert.match(idea, /show_idea/);
  assert.match(idea, /show_draft/);
  assert.doesNotMatch(idea, /audience_confirm|features_confirm/);
});

test('draft design waits for planning and comparable UI research before parallel variations', async () => {
  const root = '../skills/start-creation/';
  const idea = await readFile(root + 'planning/idea.md', 'utf8');
  const research = 'planning/agents/service-researcher.md';
  const design = 'design/agents/design-planner.md';
  const order = [research, 'Wait for both the full plan and UI research', design, 'Call `show_draft` once'];
  let previous = -1;
  for (const step of order) {
    const index = idea.indexOf(step);
    assert.ok(index > previous, step);
    previous = index;
  }
  assert.match(idea, /scoped attachment originals.*full ordered journey.*comparable UI observations/);
  assert.match(idea, /Give A no variation or sibling briefs/);
  assert.match(await readFile(root + research, 'utf8'), /Separate observed UI from inferences/);
  assert.match(await readFile(root + design, 'utf8'), /draftSchema.designs/);
});

test('each platform has a reachable creation, installation and deployment procedure', async () => {
  for (const skill of ['create-project', 'install-service', 'deploy-service']) {
    const entry = await readFile(`../skills/${skill}/SKILL.md`, 'utf8');
    for (const form of ['web', 'mobile', 'desktop']) {
      const file = `targets/${form}.md`;
      assert.ok(entry.includes(file));
      assert.match(await readFile(`../skills/${skill}/${file}`, 'utf8'), new RegExp(form, 'i'));
    }
  }
});
test('add-ticket registers work and waits for a separate request before implementation', async () => {

  const add = await readFile('../skills/add-ticket/SKILL.md', 'utf8');
  assert.match(add, /This skill registers work only/);
  assert.match(add, /registered when its pull request is merged to `main`/);
  assert.match(add, /Do not invoke `work-ticket` or begin implementation/);
  assert.match(add, /Wait for a new request before starting/);
});

test('a field that follows another field is shown only while that field holds the value', () => {
  const email = { id: 'operator_email', label: '문의 이메일', kind: 'text', show_when: { field: 'purpose', equals: 'public' } };
  assert.equal(isVisible(email, { purpose: 'public' }), true);
  assert.equal(isVisible(email, { purpose: 'personal' }), false);
  assert.equal(isVisible(email, {}), false);
  assert.equal(isVisible({ id: 'audience', label: '대상', kind: 'text' }, {}), true);
});

test('operator step may be skipped, other steps may not, and summary cards may hold more than ten fields', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'flow-operator-'));
  const id = '5c576984-7502-48ed-9f2e-eb33d214b723';
  const client = new Client({ name: 'test', version: '1.0.0' });
  try {
    await client.connect(new StdioClientTransport({ command: process.execPath, args: ['dist/server/server.js'], env: { ...process.env, FLOW_STATE_DIR: dir } }));
    const skipped = await client.callTool({ name: 'submit_step', arguments: { session_id: id, stage: 'operator', answers: {} } });
    assert.notEqual(skipped.isError, true);
    const empty = await client.callTool({ name: 'submit_step', arguments: { session_id: id, stage: 'features', answers: {} } });
    assert.equal(empty.isError, true);
    const fields = Array.from({ length: 13 }, (_, n) => ({ id: `item_${n}`, label: `항목 ${n}`, kind: 'text', required: false }));
    const summary = await client.callTool({ name: 'show_step', arguments: { session_id: id, stage: 'summary', title: '요약', description: '', fields } });
    assert.notEqual(summary.isError, true);
    const whenPublic = { field: 'purpose', equals: 'public' };
    const follows = await client.callTool({ name: 'show_step', arguments: { session_id: id, stage: 'summary', title: '요약', description: '', fields: [{ id: 'purpose', label: '용도', kind: 'text', hint: '용도 설명' }, { id: 'operator_email', label: '문의 이메일', kind: 'text', required: false, show_when: whenPublic }] } });
    assert.notEqual(follows.isError, true);
    assert.equal(follows.structuredContent.fields[1].show_when.equals, 'public');
    assert.equal(follows.structuredContent.fields[0].hint, '용도 설명');
    const longHint = await client.callTool({ name: 'show_step', arguments: { session_id: id, stage: 'summary', title: '요약', description: '', fields: [{ id: 'purpose', label: '용도', kind: 'text', hint: 'x'.repeat(301) }] } });
    assert.equal(longHint.isError, true);
    const brokenWhen = await client.callTool({ name: 'show_step', arguments: { session_id: id, stage: 'summary', title: '요약', description: '', fields: [{ id: 'operator_email', label: '문의 이메일', kind: 'text', show_when: { field: 'purpose', equals: '' } }] } });
    assert.equal(brokenWhen.isError, true);
    const answers = Object.fromEntries(fields.map(f => [f.id, '값']));
    const saved = await client.callTool({ name: 'submit_step', arguments: { session_id: id, stage: 'summary', answers } });
    assert.notEqual(saved.isError, true);
    await client.callTool({ name: 'submit_step', arguments: { session_id: id, stage: 'audience', answers: { purpose: 'public' } } });
    await client.callTool({ name: 'submit_step', arguments: { session_id: id, stage: 'operator', answers: { operator_email: 'help@example.com' } } });
    await client.callTool({ name: 'submit_step', arguments: { session_id: id, stage: 'audience', answers: { purpose: 'personal' } } });
    const state = JSON.parse((await client.callTool({ name: 'read_flow', arguments: { session_id: id } })).content[0].text);
    assert.deepEqual(state.answers.operator, { operator_email: 'help@example.com' });
    assert.deepEqual([...state.needs_review].sort(), ['operator', 'summary']);
  } finally { await client.close(); await rm(dir, { recursive: true, force: true }); }
});

test('login methods: at least one when needed, none kept when not, and Apple added for mobile', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'flow-login-'));
  const id = '5c576984-7502-48ed-9f2e-eb33d214b723';
  const client = new Client({ name: 'test', version: '1.0.0' });
  try {
    await client.connect(new StdioClientTransport({ command: process.execPath, args: ['dist/server/server.js'], env: { ...process.env, FLOW_STATE_DIR: dir } }));
    const submit = (stage, answers) => client.callTool({ name: 'submit_step', arguments: { session_id: id, stage, answers } });
    const state = async () => JSON.parse((await client.callTool({ name: 'read_flow', arguments: { session_id: id } })).content[0].text).answers;
    assert.equal((await submit('login', { login: 'needed' })).isError, true);
    assert.equal((await submit('login', { login: 'needed', google: 'no' })).isError, true);
    assert.equal((await submit('login', { login: 'maybe' })).isError, true);
    await submit('login', { login: 'none', google: 'yes' });
    assert.deepEqual((await state()).login, { login: 'none' });
    await submit('identity', { name: '앱', form: 'web' });
    await submit('login', { login: 'needed', kakao: 'yes' });
    assert.deepEqual((await state()).login, { login: 'needed', kakao: 'yes' });
    await submit('identity', { name: '앱', form: 'mobile' });
    const card = await client.callTool({ name: 'show_step', arguments: { session_id: id, stage: 'login', title: '로그인', description: '', fields: [{ id: 'login', label: '로그인', kind: 'choice', options: [{ value: 'needed', label: '필요해요' }, { value: 'none', label: '필요 없어요' }] }] } });
    assert.equal(card.structuredContent.form, 'mobile');
    await submit('login', { login: 'needed', google: 'yes' });
    assert.deepEqual((await state()).login, { login: 'needed', google: 'yes', apple: 'yes' });
    await submit('summary', { form: 'mobile', login: 'needed', kakao: 'yes' });
    assert.deepEqual((await state()).summary, { form: 'mobile', login: 'needed', kakao: 'yes', apple: 'yes' });
    assert.equal((await submit('summary', { form: 'web', login: 'needed' })).isError, true);
  } finally { await client.close(); await rm(dir, { recursive: true, force: true }); }
});

test('identity card gets the saved purpose for the public desktop notice', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'flow-identity-'));
  const id = '0b8f5b8e-2f61-4f0e-9d63-6a0f4c1d2e7a';
  const client = new Client({ name: 'test', version: '1.0.0' });
  try {
    await client.connect(new StdioClientTransport({ command: process.execPath, args: ['dist/server/server.js'], env: { ...process.env, FLOW_STATE_DIR: dir } }));
    const show = () => client.callTool({ name: 'show_step', arguments: { session_id: id, stage: 'identity', title: '이름', description: '', fields: [{ id: 'name', label: '이름', kind: 'text' }] } });
    assert.equal((await show()).structuredContent.purpose, undefined);
    await client.callTool({ name: 'submit_step', arguments: { session_id: id, stage: 'audience', answers: { purpose: 'public', audience: '누군가' } } });
    assert.equal((await show()).structuredContent.purpose, 'public');
  } finally { await client.close(); await rm(dir, { recursive: true, force: true }); }
  const notice = await readFile(new URL('../client/components/DesktopPublicNotice.tsx', import.meta.url), 'utf8');
  assert.match(notice, /purpose !== "public" \|\| form !== "desktop"/);
});

test('browser feedback accepts a local image and exposes the saved result', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'flow-browser-'));
  const id = '5c576984-7502-48ed-9f2e-eb33d214b723';
  const client = new Client({ name: 'test', version: '1.0.0' });
  try {
    await client.connect(new StdioClientTransport({ command: process.execPath, args: ['dist/server/server.js'], env: { ...process.env, FLOW_STATE_DIR: dir } }));
    const opened = await client.callTool({ name: 'open_browser_step', arguments: { session_id: id, stage: 'mood', title: '무드', description: '선택', fields: [{ id: 'mood', label: '분위기', kind: 'choice', options: [{ value: 'calm', label: '차분함', colors: ['#f5f0e8', '#302820', '#c36e43'] }] }] } });
    assert.notEqual(opened.isError, true, JSON.stringify(opened));
    const url = opened.content[0].text;
    assert.match(await (await fetch(url)).text(), /feedback-image/);
    const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/a0cAAAAASUVORK5CYII=';
    const post = (origin, image) => fetch(new URL('submit', url), { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify({ answers: { mood: 'calm' }, image }) });
    assert.equal((await post('https://untrusted.example', `data:image/png;base64,${png}`)).status, 403);
    assert.equal((await post(new URL(url).origin, 'data:image/png;base64,YmFk')).status, 400);
    assert.equal((await post(new URL(url).origin, `data:image/png;base64,${png}`)).status, 200);
    const wait = await client.callTool({ name: 'wait_browser_step', arguments: { url } });
    assert.equal(JSON.parse(wait.content[0].text).status, 'submitted');
    const state = JSON.parse((await client.callTool({ name: 'read_flow', arguments: { session_id: id } })).content[0].text);
    assert.equal(state.answers.mood.mood, 'calm');
    assert.deepEqual(await readFile(state.answers.mood.image_path), Buffer.from(png, 'base64'));
    const again = await post(new URL(url).origin);
    assert.equal(again.status, 409);
    assert.match((await again.json()).error, /이미 제출/);
  } finally { await client.close(); await rm(dir, { recursive: true, force: true }); }
});

test('the features card saves one reference file, an image or a PDF, and refuses anything else', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'flow-file-'));
  const id = '5c576984-7502-48ed-9f2e-eb33d214b723';
  const client = new Client({ name: 'test', version: '1.0.0' });
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/a0cAAAAASUVORK5CYII=', 'base64');
  const pdf = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n');
  const url = (type, bytes) => `data:${type};base64,${bytes.toString('base64')}`;
  const submit = (stage, file) => client.callTool({ name: 'submit_step', arguments: { session_id: id, stage, answers: { problem: '할 일 정리' }, file } });
  const saved = async () => JSON.parse((await client.callTool({ name: 'read_flow', arguments: { session_id: id } })).content[0].text).answers.features;
  try {
    await client.connect(new StdioClientTransport({ command: process.execPath, args: ['dist/server/server.js'], env: { ...process.env, FLOW_STATE_DIR: dir } }));
    assert.notEqual((await submit('features', url('image/png', png))).isError, true);
    const withImage = await saved();
    assert.match(withImage.file_path, /\.png$/);
    assert.deepEqual(await readFile(withImage.file_path), png);
    assert.notEqual((await submit('features', url('application/pdf', pdf))).isError, true);
    const withPdf = await saved();
    assert.match(withPdf.file_path, /\.pdf$/);
    assert.deepEqual(await readFile(withPdf.file_path), pdf);
    assert.equal((await submit('audience', url('image/png', png))).isError, true);
    assert.equal((await submit('features', url('application/pdf', Buffer.from('hello')))).isError, true);
    assert.equal((await submit('features', url('image/gif', png))).isError, true);
    assert.equal((await submit('features', url('application/pdf', Buffer.concat([Buffer.from('%PDF-'), Buffer.alloc(5_000_000)])))).isError, true);
    assert.deepEqual(Object.keys(await saved()).sort(), ['file_path', 'problem']);
    // The mood card takes one image, never a PDF, and keeps it under image_path.
    const mood = (file) => client.callTool({ name: 'submit_step', arguments: { session_id: id, stage: 'mood', answers: { custom_mood: '따뜻하게' }, file } });
    assert.notEqual((await mood(url('image/png', png))).isError, true);
    const moodAnswers = JSON.parse((await client.callTool({ name: 'read_flow', arguments: { session_id: id } })).content[0].text).answers.mood;
    assert.match(moodAnswers.image_path, /\.png$/);
    assert.deepEqual(await readFile(moodAnswers.image_path), png);
    assert.equal(moodAnswers.file_path, undefined);
    assert.equal((await mood(url('application/pdf', pdf))).isError, true);
    // Cards run in a sandbox that blocks outside images, so the resource names the photo host.
    const resource = await client.readResource({ uri: 'ui://start-creation/flow.html' });
    assert.deepEqual(resource.contents[0]._meta.ui.csp.resourceDomains, ['https://images.pexels.com']);
  } finally { await client.close(); await rm(dir, { recursive: true, force: true }); }
});

test('development preview serves isolated stage fixtures', async () => {
  const { spawn } = await import('node:child_process');
  const server = spawn(process.execPath, ['dist/tools/dev/dev.js'], { env: { ...process.env, PORT: '0' }, stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    const output = await new Promise((resolve, reject) => {
      server.stdout.once('data', chunk => resolve(chunk.toString()));
      server.once('error', reject);
      server.once('exit', code => reject(new Error(`preview exited: ${code}`)));
    });
    const origin = output.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
    assert.ok(origin);
    const step = await (await fetch(`${origin}/mood/step`)).json();
    assert.equal(step.stage, 'mood');
    assert.ok(step.fields[0].options.every(option => option.photo));
    assert.deepEqual(step.fields[0].options.map(option => option.photo), Object.keys(moodPresets));
    const operator = await (await fetch(`${origin}/operator/step`)).json();
    assert.deepEqual(operator.fields.map(f => f.id), ['operator_email', 'operator_phone', 'operator_address', 'business_info']);
    assert.ok(operator.fields.every(f => f.required === false));
    const summaryStep = await (await fetch(`${origin}/summary/step`)).json();
    assert.ok(summaryStep.fields.length > 10);
    assert.deepEqual(summaryStep.progress, { index: 8, total: 8 });
    assert.deepEqual([...new Set(summaryStep.fields.map(f => f.group))], ['누가 쓰나요', '문제와 핵심 기능', '이름과 형태', '분위기', '운영자 정보', '로그인']);
    const audienceStep = await (await fetch(`${origin}/audience/step`)).json();
    assert.deepEqual(audienceStep.progress, { index: 1, total: 8 });
    assert.match(audienceStep.description, /마지막 확인 화면에서 바꿀 수 있어요\./);
    assert.equal(audienceStep.description, '답변은 마지막 확인 화면에서 바꿀 수 있어요.');
    assert.deepEqual(audienceStep.fields.map(f => f.id), ['purpose', 'audience']);
    assert.ok(audienceStep.fields.every(f => f.hint));
    assert.match(audienceStep.fields.find(f => f.id === 'audience').hint, /누가 쓰는지 알면 그 사람에게 맞게 만들 수 있어요\./);
    const features = await (await fetch(`${origin}/features/step`)).json();
    assert.deepEqual(features.fields.map(f => f.id), ['problem', 'feature_1', 'feature_2', 'feature_3', 'free_description']);
    assert.equal(features.fields.find(f => f.id === 'free_description').required, false);
    assert.match(features.fields.find(f => f.id === 'free_description').placeholder, /조건\(예: 가입 없이 쓰고 싶어요\)/);
    const identityStep = await (await fetch(`${origin}/identity/step`)).json();
    assert.match(identityStep.description, /설정만 하면 모든 개발은 AI가 할 수 있어요\./);
    const skill = await readFile('../docs/DEV_CARDS.md', 'utf8');
    const rows = [...skill.matchAll(/^\| `(\w+)` \| ((?:`\w+`(?:, )?)+) \| (.+?) \| .+ \|$/gm)];
    assert.deepEqual(rows.map(row => row[1]), ['audience', 'features', 'identity', 'mood', 'elements', 'operator', 'login', 'summary']);
    for (const [, stage, ids, values] of rows) {
      const fixture = await (await fetch(`${origin}/${stage}/step`)).json();
      assert.deepEqual(fixture.fields.map(f => f.id), [...ids.matchAll(/`(\w+)`/g)].map(m => m[1]), stage);
      for (const field of fixture.fields.filter(f => f.kind === 'choice' && f.value)) assert.ok(field.options.some(o => o.value === field.value), `${stage}.${field.id} preselects one of its options`);
      const listed = values.match(/^(\w+): ([a-z]+(?:, [a-z]+)*)$/);
      if (listed) assert.deepEqual(fixture.fields.find(f => f.id === listed[1]).options.map(o => o.value), listed[2].split(', '), stage);
    }
    assert.deepEqual(summaryStep.fields.filter(f => f.show_when?.field === 'purpose').map(f => f.group), ['운영자 정보', '운영자 정보', '운영자 정보', '운영자 정보']);
    assert.ok(summaryStep.fields.filter(f => f.show_when).every(f => f.show_when.equals === (f.show_when.field === 'purpose' ? 'public' : 'needed') && f.required === false));
    const loginStep = await (await fetch(`${origin}/login/step`)).json();
    assert.ok(loginStep.fields.filter(f => f.id !== 'login').every(f => f.kind === 'choice' && f.required === false && f.options.length === 1 && f.options[0].value === 'yes'));
    assert.equal(loginStep.fields.find(f => f.id === 'google').value, 'yes');
    assert.equal((await fetch(`${origin}/problem/step`)).status, 404);
    for (const stage of ['audience', 'features', 'identity', 'mood', 'elements', 'operator', 'login', 'summary']) assert.match((await (await fetch(`${origin}/${stage}/step`)).json()).next, /요\.$/, stage);
    const html = await (await fetch(`${origin}/summary/`)).text();
    assert.match(html, /화면 미리보기/);
    assert.match(html, /미리보기에서는 답변을 저장하지 않습니다/);
    assert.equal((await fetch(`${origin}/not-a-stage/`)).status, 404);
    const {debug} = await (await fetch(`${origin}/draft/step`)).json();
    assert.equal(debug.length,6);
    const validate = draft => fetch(`${origin}/draft/validate`,{method:'POST',body:JSON.stringify(draft)});
    for (const d of debug) assert.equal((await validate(d)).status,200);
    assert.equal((await validate({...debug[0],designs:[]})).status,400);
    assert.equal((await validate({...debug[0],purpose:'invalid'})).status,400);
    const setup = await (await fetch(`${origin}/setup/`)).text();
    assert.ok(setup.includes('href="/idea/"') && setup.includes('href="/draft/"') && !setup.includes('href="/mood/"'));
    const turns = setup.split('<div class="turn-label">');
    assert.doesNotMatch(turns[2], /프로젝트 코드를 공개할까요/);
    assert.match(turns[3], /프로젝트 코드를 공개할까요[\s\S]*class="bubble">공개</);
    assert.match(turns[4], /이제 프로젝트를 만들게요/);
    assert.match(setup, /<blockquote>\s*<p><strong>이런 경우에는 비공개를 추천해요/);
    assert.match(setup, /<h2[^>]*>GitHub<\/h2>/);
    assert.doesNotMatch(setup, /class="missing"/);
    assert.doesNotMatch(setup, />Xcode<\/h2>/);
    const mac = await (await fetch(`${origin}/setup/?form=mobile-server`)).text();
    for (const name of ['Xcode', 'Android Studio', 'Java']) assert.match(mac, new RegExp(`>${name}</h2>`));
    assert.doesNotMatch(mac, /class="missing"/);
    for (const page of [setup, mac]) assert.doesNotMatch(page, /Supabase|Vercel/);
    const windows = await (await fetch(`${origin}/setup/?form=mobile-server&os=Windows`)).text();
    assert.match(windows, />Android Studio<\/h2>/);
    for (const page of [mac, windows]) assert.match(page, /developer\.android\.com\/studio\/terms/);
    assert.doesNotMatch(windows, />(Xcode|Java|Docker)<\/h2>/);
    const desktop = await (await fetch(`${origin}/desktop/`)).text();
    assert.match(desktop, /<h2[^>]*>Claude<\/h2>/);
    assert.match(desktop, /<h2[^>]*>Codex<\/h2>/);
    assert.match(desktop, /chatgpt\.com\/download/);
    assert.match(desktop, /처음 보내신 메시지를 그대로 다시 보내 주세요/);
    assert.doesNotMatch(desktop, /내 아이디어|복사해서|INSTALL\.md 를 읽고/);
    assert.doesNotMatch(desktop, /<h2[^>]*>시작하기<\/h2>[\s\S]*<ol/);
    const claudeOnly = await (await fetch(`${origin}/desktop/?app=Claude&os=Windows`)).text();
    assert.doesNotMatch(claudeOnly, /<h2[^>]*>Codex<\/h2>/);
    assert.doesNotMatch(claudeOnly, /platform=mac/);
    assert.match(claudeOnly, /platform=win-x64/);
    assert.match(claudeOnly, /platform=win-arm64/);
    assert.match(claudeOnly, /시스템 유형/);
    const macOnly = await (await fetch(`${origin}/desktop/?app=Claude&os=macOS`)).text();
    assert.match(macOnly, /platform=mac/);
    assert.doesNotMatch(macOnly, /platform=win/);
    assert.doesNotMatch(macOnly, /시스템 유형/);
    assert.equal((await fetch(`${origin}/desktop`, { redirect: 'manual' })).status, 302);
  } finally { server.kill(); }
});

test('generated designs require a current build and acceptance saves that revision', async () => {
  const { mkdir, copyFile, writeFile } = await import('node:fs/promises');
  const { randomUUID } = await import('node:crypto');
  const dir = await mkdtemp(join(tmpdir(), 'design-test-'));
  const id = randomUUID();
  const design = join(process.cwd(), '.generated', id);
  const client = new Client({ name: 'test', version: '1.0.0' });
  const args = { session_id: id, stage: 'elements', title: '시안', description: '', fields: [{ id: 'decision', label: '선택', kind: 'choice', options: [{ value: 'accept', label: '좋아요' }, { value: 'change', label: '변경' }] }] };
  try {
    await client.connect(new StdioClientTransport({ command: process.execPath, args: ['dist/server/server.js'], env: { ...process.env, FLOW_STATE_DIR: dir } }));
    assert.equal((await client.callTool({ name: 'open_browser_step', arguments: args })).isError, true);
    const prepared = JSON.parse((await client.callTool({ name: 'prepare_design', arguments: { session_id: id } })).content[0].text);
    assert.equal(prepared.path, design);
    await mkdir(design, { recursive: true });
    await Promise.all(['Preview.tsx', 'preview.css'].map(name => copyFile(join('design-example', name), join(design, name))));
    const built = spawnSync(process.execPath, ['dist/tools/scripts/build-design.js', id], { encoding: 'utf8' });
    assert.equal(built.status, 0, built.stderr);
    const open = await client.callTool({ name: 'open_browser_step', arguments: args });
    assert.notEqual(open.isError, true, JSON.stringify(open));
    const url = open.content[0].text;
    const preview = await fetch(new URL('preview', url));
    assert.equal(preview.status, 200);
    assert.match(preview.headers.get('content-security-policy'), /default-src 'none'/);
    for (const values of [['like', 'change'], ['accept,change']]) {
      const otherValues = { ...args, fields: [{ ...args.fields[0], options: values.map(value => ({ value, label: value })) }] };
      assert.equal((await client.callTool({ name: 'open_browser_step', arguments: otherValues })).isError, true, `decision values ${values.join(' / ')}`);
    }
    const original = await readFile(join(design, 'Preview.tsx'));
    await writeFile(join(design, 'Preview.tsx'), 'changed');
    assert.equal((await client.callTool({ name: 'open_browser_step', arguments: args })).isError, true);
    const empty = await fetch(new URL('submit', url), { method: 'POST', headers: { origin: new URL(url).origin, 'content-type': 'application/json' }, body: JSON.stringify({ answers: { decision: 'change' } }) });
    assert.equal(empty.status, 400, 'a change must say what to change');
    const result = await fetch(new URL('submit', url), { method: 'POST', headers: { origin: new URL(url).origin, 'content-type': 'application/json' }, body: JSON.stringify({ answers: { decision: 'accept' } }) });
    assert.equal(result.status, 200);
    const state = JSON.parse((await client.callTool({ name: 'read_flow', arguments: { session_id: id } })).content[0].text);
    assert.deepEqual(await readFile(join(state.answers.elements.design_path, 'Preview.tsx')), original);
    const waited = JSON.parse((await client.callTool({ name: 'wait_browser_step', arguments: { url } })).content[0].text);
    assert.equal(waited.decision, 'accept');
    assert.match(waited.next, /ACCEPTED.*do not edit, rebuild or reopen/);
    assert.equal((await fetch(new URL('preview', url))).status, 200);
  } finally { await client.close(); await rm(dir, { recursive: true, force: true }); await rm(design, { recursive: true, force: true }); }
});

test('ticket designs take at most three built options and save the decision per ticket', async () => {
  const { mkdir, copyFile, writeFile } = await import('node:fs/promises');
  const { randomUUID } = await import('node:crypto');
  const dir = await mkdtemp(join(tmpdir(), 'ticket-test-'));
  const id = randomUUID();
  const design = join(process.cwd(), '.generated', id);
  const client = new Client({ name: 'test', version: '1.0.0' });
  const option = (key: string) => ({ id: key, name: `안 ${key}`, summary: '요약' });
  const show = { session_id: id, ticket: '001', title: '할 일 기록하기', options: [option('a'), option('b')] };
  const tool = async (name: string, args: object) => client.callTool({ name, arguments: args });
  const submit = (answers: Record<string, string>, ticket = '001') => tool('submit_step', { session_id: id, stage: 'ticket_design', ticket, answers });
  try {
    await client.connect(new StdioClientTransport({ command: process.execPath, args: ['dist/server/server.js'], env: { ...process.env, FLOW_STATE_DIR: dir } }));
    assert.equal((await tool('show_ticket_design', show)).isError, true, 'options not built yet');
    assert.equal((await tool('prepare_ticket_design', { session_id: id, ticket: '001', options: ['a', 'b', 'c', 'a'] })).isError, true, 'more than three');
    assert.equal((await tool('show_ticket_design', { ...show, options: [option('a'), option('b'), option('c'), option('a')] })).isError, true, 'more than three');
    const prepared = JSON.parse((await tool('prepare_ticket_design', { session_id: id, ticket: '001', options: ['a', 'b'] })).content[0].text);
    assert.equal(prepared.a.path, join(design, 'ticket-001', 'a'));
    await Promise.all(['a', 'b'].map(async key => {
      await Promise.all(['Preview.tsx', 'preview.css'].map(name => copyFile(join('design-example', name), join(prepared[key].path, name))));
      await promisify(execFile)(process.execPath, ['dist/tools/scripts/build-design.js', id, `ticket-001/${key}`]);
    }));
    assert.notEqual((await tool('show_ticket_design', show)).isError, true);
    assert.equal((await tool('show_ticket_design', { ...show, options: [option('b'), option('c')] })).isError, true, 'option A is required');
    const loaded = JSON.parse((await tool('read_ticket_option', { session_id: id, ticket: '001', option: 'b' })).content[0].text);
    assert.match(loaded.html, /<html/);
    assert.match(loaded.policy, /default-src 'none'/);
    assert.equal((await tool('read_ticket_option', { session_id: id, ticket: '001', option: 'c' })).isError, true, 'option c was never built');
    // The browser page serves each built option and takes the same submission.
    const url = (await tool('open_browser_ticket_design', show)).content[0].text as string;
    const page = await fetch(new URL('preview/a', url));
    assert.equal(page.status, 200);
    assert.match(page.headers.get('content-security-policy') as string, /default-src 'none'/);
    assert.equal((await fetch(new URL('preview/c', url))).status, 403);
    const posted = await fetch(new URL('submit', url), { method: 'POST', headers: { origin: new URL(url).origin, 'content-type': 'application/json' }, body: JSON.stringify({ answers: { decision: 'change', choice: 'b', feedback: 'B안 색을 밝게' } }) });
    assert.equal(posted.status, 200);
    assert.deepEqual(JSON.parse((await tool('read_flow', { session_id: id })).content[0].text).answers.tickets['001'], { decision: 'change', feedback: 'B안 색을 밝게' });
    // Changing needs an opinion. Feedback is saved per option and for all options, and nothing is accepted yet.
    assert.equal((await submit({ decision: 'change', choice: 'a' })).isError, true);
    assert.notEqual((await submit({ decision: 'change', choice: 'a', feedback: 'A안은 버튼을 크게, 글자도 크게' })).isError, true);
    let state = JSON.parse((await tool('read_flow', { session_id: id })).content[0].text);
    assert.deepEqual(state.answers.tickets['001'], { decision: 'change', feedback: 'A안은 버튼을 크게, 글자도 크게' });
    // Accepting saves the chosen option's sources and build as its own revision. A stale build is refused.
    const original = await readFile(join(prepared.b.path, 'Preview.tsx'));
    assert.equal((await submit({ decision: 'accept', choice: 'c' })).isError, true);
    await writeFile(join(prepared.b.path, 'Preview.tsx'), 'changed');
    assert.equal((await submit({ decision: 'accept', choice: 'b' })).isError, true, 'build is stale');
    await writeFile(join(prepared.b.path, 'Preview.tsx'), original);
    assert.notEqual((await submit({ decision: 'accept', choice: 'b' })).isError, true);
    state = JSON.parse((await tool('read_flow', { session_id: id })).content[0].text);
    assert.equal(state.answers.tickets['001'].choice, 'b');
    assert.deepEqual(await readFile(join(state.answers.tickets['001'].design_path, 'Preview.tsx')), original);
    assert.equal(state.answers.tickets['001'].feedback, undefined);
    assert.equal((await tool('submit_step', { session_id: id, stage: 'ticket_design', answers: { decision: 'accept', choice: 'a' } })).isError, true, 'ticket is required');
  } finally { await client.close(); await rm(dir, { recursive: true, force: true }); await rm(design, { recursive: true, force: true }); }
});

test('a newer published main is reported only when this copy lacks it', async () => {
  const { checkUpdate } = await import('../../dist/server/update.js');
  const root = await mkdtemp(join(tmpdir(), 'update-test-'));
  const git = (cwd, ...args) => {
    const result = spawnSync('git', ['-C', cwd, '-c', 'user.name=test', '-c', 'user.email=test@localhost', '-c', 'commit.gpgsign=false', ...args], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
  };
  try {
    const origin = join(root, 'origin.git'), publisher = join(root, 'publisher'), installed = join(root, 'installed');
    const publish = message => { git(publisher, 'commit', '--allow-empty', '-m', message); git(publisher, 'push', 'origin', 'HEAD:main'); };
    git(root, 'init', '--bare', '-b', 'main', origin);
    git(root, 'clone', origin, publisher);
    publish('first');
    git(root, 'clone', origin, installed);
    assert.equal(await checkUpdate(installed), 'current');
    publish('second');
    assert.equal(await checkUpdate(installed), 'available');
    git(installed, 'pull', '--ff-only');
    assert.equal(await checkUpdate(installed), 'current');
    git(installed, 'commit', '--allow-empty', '-m', 'local work');
    assert.equal(await checkUpdate(installed), 'current', 'ahead of main is not an update');
    git(installed, 'remote', 'set-url', 'origin', join(root, 'missing.git'));
    assert.equal(await checkUpdate(installed), 'unknown');
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('a preview that would come up empty fails the build', async () => {
  const { mkdir, writeFile } = await import('node:fs/promises');
  const { randomUUID } = await import('node:crypto');
  const id = randomUUID();
  const design = join(process.cwd(), '.generated', id);
  try {
    await mkdir(design, { recursive: true });
    await writeFile(join(design, 'preview.css'), '');
    for (const body of ['return null;', 'return <p>{window.innerWidth}</p>;']) {
      await writeFile(join(design, 'Preview.tsx'), `export default function Preview() { ${body} }`);
      const built = spawnSync(process.execPath, ['dist/tools/scripts/build-design.js', id], { encoding: 'utf8' });
      assert.notEqual(built.status, 0, body);
      assert.match(built.stderr, /시안 그리기 실패/, body);
      await assert.rejects(readFile(join(design, 'preview.html')), body);
    }
  } finally { await rm(design, { recursive: true, force: true }); }
});

test('login secrets move from the downloaded file into the env file without being printed', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'secret-test-'));
  const run = (...args: string[]) => spawnSync(process.execPath, ['../scripts/put-login-secret.mjs', ...args], { encoding: 'utf8' });
  try {
    const env = join(dir, '.env'), json = join(dir, 'client_secret.json'), key = join(dir, 'AuthKey_ABCDE12345.p8');
    await writeFile(env, 'KEEP=1\nSUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=\nSUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_SECRET=\n');
    await writeFile(json, JSON.stringify({ web: { client_id: 'id.example', client_secret: 'GOCSPX-a$&b' } }));
    const google = run('google', json, env);
    assert.equal(google.status, 0, google.stderr);
    assert.doesNotMatch(google.stdout + google.stderr, /GOCSPX|id\.example/);
    const saved = 'KEEP=1\nSUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=id.example\nSUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_SECRET=GOCSPX-a$&b\n';
    assert.equal(await readFile(env, 'utf8'), saved);
    await assert.rejects(readFile(json));

    await writeFile(json, '{"web": GOCSPX-broken');
    const broken = run('google', json, env);
    assert.notEqual(broken.status, 0);
    assert.doesNotMatch(broken.stdout + broken.stderr, /GOCSPX/);
    assert.equal(await readFile(env, 'utf8'), saved);

    const pair = generateKeyPairSync('ec', { namedCurve: 'P-256' });
    await writeFile(key, pair.privateKey.export({ type: 'pkcs8', format: 'pem' }));
    const apple = run('apple', key, env, '--team-id', 'TEAM123456', '--client-id', 'com.example.web');
    assert.equal(apple.status, 0, apple.stderr);
    const [head, body, signature] = (await readFile(env, 'utf8')).match(/APPLE_CLIENT_SECRET=(.+)/)![1].split('.');
    assert.ok(verify('sha256', Buffer.from(`${head}.${body}`), { key: pair.publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(signature, 'base64url')));
    const claims = JSON.parse(Buffer.from(body, 'base64url').toString());
    assert.deepEqual([claims.iss, claims.sub, claims.aud], ['TEAM123456', 'com.example.web', 'https://appleid.apple.com']);
    assert.ok(claims.exp - claims.iat <= 15777000);
    assert.ok(!(apple.stdout + apple.stderr).includes(signature));
    await readFile(key);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('a production sign-in secret reaches the Supabase CLI only through its environment', { skip: process.platform === 'win32' }, async () => {
  const dir = await mkdtemp(join(tmpdir(), 'push-test-'));
  try {
    const seen = join(dir, 'seen.json'), json = join(dir, 'client_secret.json');
    // A stand-in CLI that records what it was given and echoes the secret, as a careless error message would.
    await writeFile(join(dir, 'supabase'), `#!${process.execPath}
const fs = require('node:fs');
const args = process.argv.slice(2);
if (args[0] === '--version') { console.log('3.5.0'); process.exit(0); }
const work = args[args.indexOf('--workdir') + 1];
fs.writeFileSync(${JSON.stringify(seen)}, JSON.stringify({ args, config: fs.readFileSync(work + '/supabase/config.toml', 'utf8'), secret: process.env.LOGIN_CLIENT_SECRET, work }));
console.error('failed near ' + process.env.LOGIN_CLIENT_SECRET);
`);
    await chmod(join(dir, 'supabase'), 0o755);
    await writeFile(json, JSON.stringify({ web: { client_id: 'id.example', client_secret: 'GOCSPX-prod' } }));
    const run = spawnSync(process.execPath, ['../scripts/put-login-secret.mjs', 'google', json, 'supabase:abcdefghijklmnopqrst'], { encoding: 'utf8', env: { ...process.env, PATH: `${dir}:${process.env.PATH}` } });
    assert.equal(run.status, 0, run.stderr);
    assert.doesNotMatch(run.stdout + run.stderr, /GOCSPX/);
    const given = JSON.parse(await readFile(seen, 'utf8'));
    assert.equal(given.secret, 'GOCSPX-prod');
    assert.deepEqual(given.args.slice(0, 3), ['config', 'push', '--remote=abcdefghijklmnopqrst']);
    assert.doesNotMatch(given.args.join(' ') + given.config, /GOCSPX/);
    assert.deepEqual(given.config.match(/^\[.+\]$/gm), ['[auth.external.google]']);
    await assert.rejects(readFile(join(given.work, 'supabase', 'config.toml')));
    await assert.rejects(readFile(json));
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('a copied Kakao secret is saved and the clipboard emptied, without being printed', { skip: process.platform === 'win32' }, async () => {
  const dir = await mkdtemp(join(tmpdir(), 'kakao-test-'));
  try {
    const clipboard = join(dir, 'clipboard'), env = join(dir, '.env');
    // Stand-ins first on PATH, so the real clipboard is never read or changed.
    await writeFile(join(dir, 'pbpaste'), `#!${process.execPath}\nprocess.stdout.write(require('node:fs').readFileSync(${JSON.stringify(clipboard)}));\n`);
    await writeFile(join(dir, 'pbcopy'), `#!${process.execPath}\nconst fs = require('node:fs');\nfs.writeFileSync(${JSON.stringify(clipboard)}, fs.readFileSync(0));\n`);
    for (const name of ['pbpaste', 'pbcopy']) await chmod(join(dir, name), 0o755);
    const run = () => spawnSync(process.execPath, ['../scripts/put-kakao-secret.mjs', env, '--client-id', 'restkey0123456789abcdef'], { encoding: 'utf8', env: { ...process.env, PATH: `${dir}:${process.env.PATH}` } });

    // Something else on the clipboard is neither saved, shown nor removed.
    for (const other of ['my private note', 'restkey0123456789abcdef']) {
      await writeFile(clipboard, other);
      const wrong = run();
      assert.notEqual(wrong.status, 0);
      assert.doesNotMatch(wrong.stdout + wrong.stderr, new RegExp(other));
      assert.equal(await readFile(clipboard, 'utf8'), other);
      await assert.rejects(readFile(env));
    }

    await writeFile(clipboard, 'KakaoSecret0123456789ABCDEF\n');
    await writeFile(env, '');
    await chmod(env, 0o644);
    const done = run();
    assert.equal(done.status, 0, done.stderr);
    assert.doesNotMatch(done.stdout + done.stderr, /KakaoSecret/);
    assert.match(await readFile(env, 'utf8'), /^SUPABASE_AUTH_EXTERNAL_KAKAO_CLIENT_SECRET=KakaoSecret0123456789ABCDEF$/m);
    assert.equal(await readFile(clipboard, 'utf8'), '');
    assert.equal((await stat(env)).mode & 0o777, 0o600);

    // What the user copies while the secret is being saved stays.
    await writeFile(join(dir, 'supabase'), `#!${process.execPath}
if (process.argv[2] === '--version') { console.log('3.5.0'); process.exit(0); }
require('node:fs').writeFileSync(${JSON.stringify(clipboard)}, 'copied meanwhile');
`);
    await chmod(join(dir, 'supabase'), 0o755);
    await writeFile(clipboard, 'KakaoSecret0123456789ABCDEF');
    const pushed = spawnSync(process.execPath, ['../scripts/put-kakao-secret.mjs', 'supabase:abcdefghijklmnopqrst', '--client-id', 'restkey0123456789abcdef'], { encoding: 'utf8', env: { ...process.env, PATH: `${dir}:${process.env.PATH}` } });
    assert.equal(pushed.status, 0, pushed.stderr);
    assert.equal(await readFile(clipboard, 'utf8'), 'copied meanwhile');
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('a test plan is confirmed through the real server, with an approved design and nothing to review', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'plan-test-'));
  let id: string | undefined;
  try {
    const made = spawnSync(process.execPath, ['dist/tools/dev/test-plan.js', 'mobile', 'public', 'google', '--no-open'], { encoding: 'utf8', env: { ...process.env, FLOW_STATE_DIR: dir } });
    assert.equal(made.status, 0, made.stderr);
    id = made.stdout.match(/\$create-project ([0-9a-f-]{36})/)?.[1];
    assert.ok(id, made.stdout);
    const state = JSON.parse(await readFile(join(dir, `${id}.json`), 'utf8'));
    assert.deepEqual(state.needs_review, []);
    assert.equal(state.answers.summary.form, 'mobile');
    assert.equal(state.answers.summary.apple, 'yes', 'the server adds Apple on mobile');
    assert.ok((await readFile(join(state.answers.elements.design_path, 'preview.html'))).length > 0);
    assert.equal(spawnSync(process.execPath, ['dist/tools/dev/test-plan.js', 'toaster', '--no-open'], { env: { ...process.env, FLOW_STATE_DIR: dir } }).status, 1);
  } finally {
    await rm(dir, { recursive: true, force: true });
    if (id) await rm(join('.generated', id), { recursive: true, force: true });
  }
});

test('sign-in screens follow each provider\'s own button design, in the previews and in the build', async () => {
  const ticket = await readFile('../skills/work-ticket/SKILL.md', 'utf8');
  assert.match(await readFile('../skills/work-ticket/agents/preview-builder.md', 'utf8'), /work-ticket\/LOGIN_UI\.md/);
  assert.match(ticket, /Every screen with sign-in buttons follows `LOGIN_UI\.md`/);
  const guide = await readFile('../skills/work-ticket/LOGIN_UI.md', 'utf8');
  const links = [...guide.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(m => m[1]);
  for (const link of [
    'https://developers.google.com/static/identity/images/g-logo.png',
    'https://developers.google.com/static/identity/images/signin-assets.zip',
    'https://devimages-cdn.apple.com/design/resources/download/Logo-Sign-in-with-Apple.dmg',
    'https://docs.expo.dev/versions/latest/sdk/apple-authentication/',
    'https://developers.kakao.com/tool/images/resource/preview/login-complete-ko.svg',
    'https://developers.kakao.com/docs/ko/kakaologin/design-guide',
  ]) assert.ok(links.includes(link), link);
  for (const value of ['#FEE500', '#131314', '#747775', 'AppleAuthenticationButton', '12 px', '카카오 로그인']) assert.ok(guide.includes(value), value);
  assert.match(await readFile('../docs/PROJECT_CREATION.md', 'utf8'), /LOGIN_UI\.md/);
});

test('a design answer reaches the conversation with the user\'s own opinion, and the skill acts on it before anything else', async () => {
  const step = { ticket: '001', session_id: '5B1F9E57-6409-4786-B4C7-595471B0B5A5' };
  const change = ticketHandoff(step, { decision: 'change', feedback: '로그인 버튼에 공식 로고를 써 주세요' });
  assert.match(change, /티켓 001의 시안을 고쳐 주세요/);
  assert.ok(change.includes('"로그인 버튼에 공식 로고를 써 주세요"') && change.includes(step.session_id));
  assert.match(change, /같은 카드로 다시 보여 주세요/);
  assert.match(ticketHandoff(step, { decision: 'change' }), /첨부한 이미지를 봐 주세요/);
  const accept = ticketHandoff(step, { decision: 'accept', choice: 'b' });
  assert.match(accept, /시안을 승인했어요/);
  assert.match(accept, /선택한 안 B/);
  assert.doesNotMatch(accept, /고쳐 주세요/);
  const ticket = await readFile('../skills/work-ticket/SKILL.md', 'utf8');
  assert.match(ticket, /the design card is the first thing you make after reading the ticket: before the login-app registration/);
  assert.match(ticket, /after the design is accepted and before you build/);
  assert.match(ticket, /Give A no variation or sibling briefs/);
  assert.match(ticket, /reassign only the redundant variation/);
  assert.match(ticket, /only for affected ids/);
  assert.match(ticket, /apply it at once\. Never end the turn with a summary of it/);
  assert.doesNotMatch(ticket, /working enough to try/);
});

test('both hosts share bounded preview and ticket roles', async () => {
  const shared = '../skills/shared/agents/';
  const dispatch = await readFile(shared + 'dispatch.md', 'utf8');
  assert.match(dispatch, /spawn_agent.*Claude Code/);
  assert.match(dispatch, /same role file inline/);
  const builder = await readFile('../skills/work-ticket/agents/preview-builder.md', 'utf8');
  assert.match(builder, /as a mockup: show the states with sample content/);
  assert.match(await readFile('../skills/work-ticket/SKILL.md', 'utf8'), /agents\/preview-builder.md.*parallel/);
  const planner = await readFile(shared + 'ticket-planner.md', 'utf8');
  for (const [skill, mode] of [['create-project', 'creation'], ['add-ticket', 'addition']]) {
    const instructions = await readFile(`../skills/${skill}/SKILL.md`, 'utf8');
    assert.ok(instructions.includes(`shared/agents/ticket-planner.md\` in ${mode} mode`));
    assert.ok(planner.toLowerCase().includes(`- ${mode}:`));
  }
});

test('ticket next step respects dependencies, design, login, verification and merge order', () => {
  const base = { status: 'todo' as const, dependenciesDone: true, uiChange: true, designDecision: 'accept' as const, loginRequired: false, loginRegistered: false, verificationFailed: false, merged: false };
  assert.deepEqual(ticketNext({ ...base, dependenciesDone: false }), { step: 'dependency' });
  assert.deepEqual(ticketNext({ ...base, designDecision: 'change' }), { step: 'design', action: 'revise' });
  assert.deepEqual(ticketNext({ ...base, designDecision: 'missing' }), { step: 'design', action: 'request' });
  assert.deepEqual(ticketNext({ ...base, loginRequired: true }), { step: 'login' });
  assert.deepEqual(ticketNext({ ...base, uiChange: false, verificationFailed: true }), { step: 'verification' });
  assert.deepEqual(ticketNext({ ...base, verificationFailed: true }), { step: 'verification' });
  assert.deepEqual(ticketNext({ ...base, loginRequired: true, loginRegistered: true, verificationFailed: true }), { step: 'verification' });
  assert.deepEqual(ticketNext({ ...base, uiChange: false, status: 'doing' }), { step: 'implementation' });
  assert.deepEqual(ticketNext({ ...base, uiChange: false, status: 'approved' }), { step: 'implementation' });
  assert.deepEqual(ticketNext({ ...base, uiChange: false, status: 'doing', merged: true }), { step: 'complete' });
  assert.deepEqual(ticketNext({ ...base, uiChange: false, status: 'done' }), { step: 'complete' });
});

test('next_ticket_step is registered as an MCP tool and returns the macro decision', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ticket-next-tool-'));
  const client = new Client({ name: 'test', version: '1.0.0' });
  try {
    await client.connect(new StdioClientTransport({ command: process.execPath, args: ['dist/server/server.js'], env: { ...process.env, FLOW_STATE_DIR: dir } }));
    const result = await client.callTool({ name: 'next_ticket_step', arguments: {
      status: 'todo', dependencies_done: true, ui_change: true, design_decision: 'accept',
      login_required: true, login_registered: false, verification_failed: false, merged: false,
    } });
    assert.notEqual(result.isError, true);
    assert.deepEqual(JSON.parse(result.content[0].text), { step: 'login' });
  } finally { await client.close(); await rm(dir, { recursive: true, force: true }); }
});

test('every skill is installed, and dependency updates never hold a ticket back', async () => {
  const install = await readFile('../INSTALL.md', 'utf8');
  for (const name of (await readdir('../skills')).filter(name => name !== 'shared')) {
    assert.match(install, new RegExp(`for skill in [^\\n]*\\b${name}\\b`), `${name} missing in the macOS link loop`);
    assert.match(install, new RegExp(`foreach \\(\\$skill in [^\\n]*'${name}'`), `${name} missing in the Windows link loop`);
  }
  const skill = await readFile('../skills/security-update/SKILL.md', 'utf8');
  const finding = await readFile('../skills/security-update/FINDING.md', 'utf8');
  const dependabot = await readFile('../skills/security-update/DEPENDABOT.md', 'utf8');
  assert.match(skill, /^name: security-update$/m);
  assert.match(skill, /Never part of work-ticket/);
  assert.match(skill, /Do not add pull requests that opened after the starting snapshot/);
  assert.match(skill, /FINDING\.md/);
  assert.match(skill, /DEPENDABOT\.md/);
  assert.match(finding, /no fixed version exists/);
  assert.match(dependabot, /oldest first, one at a time/);
  assert.match(dependabot, /would change how the app looks or works.*leave it open/);
  assert.match(await readFile('../skills/work-ticket/SKILL.md', 'utf8'), /never hold a ticket back[\s\S]*security-update/);
  for (const example of ['web', 'web-next', 'mobile-app', 'desktop-app']) {
    const agents = await readFile(`../examples/${example}/AGENTS.md`, 'utf8');
    assert.match(agents, /`Security` 검사 실패는 작업을 막지 않는다/, example);
    assert.doesNotMatch(agents, /먼저 고친다|수시로 확인하고/, example);
  }
});

test('new projects recover a missing ticket skill before starting implementation', async () => {
  const recovery = await readFile('../skills/start-creation/PROJECT_CHAT.md', 'utf8');
  assert.match(recovery, /## 작업 스킬 누락/);
  for (const path of ['~\/.codex\/skills\/work-ticket', '~\/.claude\/skills\/work-ticket', 'INSTALL.md.*step 5', 'Windows W5', 'original ticket request', 'first unfinished step']) {
    assert.match(recovery, new RegExp(path));
  }
  const creation = await readFile('../skills/create-project/SKILL.md', 'utf8');
  assert.match(creation, /keep the whole example body, including its `work-ticket` recovery entry/);
  const install = await readFile('../INSTALL.md', 'utf8');
  assert.match(install, /프로젝트에서 `work-ticket`이 보이지 않음.*Windows W5.*원래 티켓 요청/);
  for (const example of ['web', 'web-next', 'mobile-app', 'desktop-app']) {
    const agents = await readFile(`../examples/${example}/AGENTS.md`, 'utf8');
    const claude = await readFile(`../examples/${example}/CLAUDE.md`, 'utf8');
    assert.match(agents, /현재 대화에서 `work-ticket` 스킬이 인식되는지 확인한다/);
    assert.match(agents, /PROJECT_CHAT\.md`의 "작업 스킬 누락"/);
    assert.match(agents, /INSTALL\.md`의 설치 복구/);
    assert.match(agents, /시안 승인과 로그인 연결을 생략하지 않는다/);
    assert.match(claude, /@AGENTS\.md|Read and follow `AGENTS\.md`/);
    assert.ok(agents.split('\n').length <= 101, `${example} AGENTS.md exceeds 100 lines`);
  }
});

test('login setup says up front which console buttons the AI presses, so it does not ask at each one', async () => {
  const auth = await readFile('../skills/work-ticket/AUTH.md', 'utf8');
  const l1 = await readFile('../skills/work-ticket/AUTH/turns/L1-sign-in.md', 'utf8');
  assert.match(l1, /입력과 '저장'·'만들기'·'다음' 같은 버튼 누르기, 꼭 필요한 약관 동의까지 제가 이어서 해요/);
  const table = auth.split('### Buttons in the consoles')[1]?.split('### L0')[0] ?? '';
  for (const row of [/\| Save, create .* \| you \| Press without asking\. \|/, /\| The button that creates or reveals a client secret or key .* \| the user \|/, /do not ask "may I continue\?" between screens/]) assert.match(table, row);
  assert.match(auth, /The table "Buttons in the consoles" below/);
  // The /auth/ preview takes its messages L0-L3 (the first four blocks) from the Development section, which a level-two heading would end.
  assert.match(auth, /AUTH\/turns\/L0-enable-browser\.md/);
  assert.match(auth, /AUTH\/turns\/L1-sign-in\.md/);
  assert.match(auth, /AUTH\/turns\/L2-get-secrets\.md/);
  assert.match(auth, /AUTH\/turns\/L3-retry-missing-values\.md/);
});

test('login setup has the user press create and download in one go, so the AI waits for no second turn', async () => {
  const auth = await readFile('../skills/work-ticket/AUTH.md', 'utf8');
  const l2 = await readFile('../skills/work-ticket/AUTH/turns/L2-get-secrets.md', 'utf8');
  const table = auth.split('### Buttons in the consoles')[1]?.split('### L0')[0] ?? '';
  assert.match(table, /\(Google and Apple: create, then download the file; Kakao: copy\) \| the user \|/);
  assert.match(auth, /Apply each chosen provider module's "Stop before secret" instructions/);
  assert.doesNotMatch(l2, /download each Google or Apple file yourself|Getting the file/);
  // L2 asks for both buttons in one message, and for the host's allow button, so the reply covers everything.
  assert.equal(l2.match(/파일을 받는 버튼을 눌러 주세요/g)?.length, 2, 'Google and Apple each ask for the download in the same message');
  assert.match(l2, /앱이 허용을 물으면 허용 버튼을 눌러 주세요/);
  assert.doesNotMatch(l2, /\{다운로드 버튼 이름\}|\{허용 버튼 이름\}/, 'L2 is sent before the user presses create, so it names no button of a later screen');
});

test('AUTH keeps shared flow and each caller selects provider and turn modules', async () => {
  const auth = await readFile('../skills/work-ticket/AUTH.md', 'utf8');
  for (const provider of ['google', 'kakao', 'apple']) assert.match(auth, new RegExp(`AUTH/providers/${provider}\\.md`));
  for (const turn of ['L0-enable-browser', 'L1-sign-in', 'L2-get-secrets', 'L3-retry-missing-values']) assert.match(auth, new RegExp(`AUTH/turns/${turn}\\.md`));
  const deploy = await readFile('../skills/deploy-service/SKILL.md', 'utf8');
  const shared = await readFile('../skills/shared/SUPABASE.md', 'utf8');
  assert.match(deploy, /skills\/shared\/SUPABASE\.md/);
  assert.match(shared, /work-ticket\/AUTH\/providers\/<provider>\.md/);
  assert.match(await readFile('../skills/work-ticket/SKILL.md', 'utf8'), /AUTH\.md/);
  assert.match(await readFile('../docs/PROJECT_CREATION.md', 'utf8'), /`AUTH\.md`/);
});

test('project setup turn files keep signup, sign-in, visibility and result as separate turns', async () => {
  const setup = await readFile('../skills/create-project/SETUP.md', 'utf8');
  assert.match(setup, /Read only the selected turn file/);
  const p1 = await readFile('../skills/create-project/SETUP/turns/P1-install-and-sign-up.md', 'utf8');
  const p2 = await readFile('../skills/create-project/SETUP/turns/P2-install-and-sign-in.md', 'utf8');
  const p3 = await readFile('../skills/create-project/SETUP/turns/P3-repository-visibility.md', 'utf8');
  const p4 = await readFile('../skills/create-project/SETUP/turns/P4-setup-result.md', 'utf8');
  assert.match(p1, /## 가입/);
  assert.match(p1, /GitHub/);
  assert.match(p1, /Expo/);
  assert.match(setup, /At creation, list only GitHub and, for mobile, Expo/);
  assert.match(p1, /\[Supabase\]/, 'the shared message is filtered by project needs at runtime');
  assert.match(p1, /\[Vercel\]/, 'the shared message is filtered by project needs at runtime');
  assert.match(p2, /## GitHub[\s\S]*## Expo/);
  assert.match(p3, /공개[^\n]*비공개/);
  assert.match(p4, /This message is not a stopping point/);
  assert.match(await readFile('../skills/create-project/SKILL.md', 'utf8'), /SETUP\/turns\/P3-repository-visibility\.md/);
  for (const caller of ['deploy-service/SKILL.md', 'install-service/targets/mobile.md', 'work-ticket/SKILL.md']) {
    const skill = await readFile(`../skills/${caller}`, 'utf8');
    assert.match(skill, /SETUP\/turns\/P2-install-and-sign-in\.md/, caller);
  }
});

test('a ticket runs to the end: open details become assumptions, technical choices and environment errors never stop it', async () => {
  const skill = await readFile('../skills/work-ticket/SKILL.md', 'utf8');
  const part = skill.split('## Finish in one go')[1]?.split('## 1. Pick the ticket')[0] ?? '';
  assert.match(part, /A status report .* is never an end: do the next thing instead\./);
  assert.match(part, /A technical choice: keys, .* \| Yours\./);
  assert.doesNotMatch(part, /A key may have been shown/);
  assert.match(part, /In Codex, and in Claude Code when its command sandbox is on, run `gh`, `git push`, `supabase`, builds, checks and the dev server outside the sandbox from the first try/);
  assert.match(part, /Never ask the user to sign in again because of an error from inside the sandbox\./);
  assert.match(part, /Never ask first\./);
  assert.match(skill, /A ticket, once started, is never paused until it is merged on `main`/);
});

test('pull requests and merges go through gh, never a GitHub approval in the browser', async () => {
  assert.match(await readFile('../skills/work-ticket/SKILL.md', 'utf8'), /Never open GitHub in the browser for approval and never run `gh auth login` yourself/);
  for (const example of ['web', 'web-next', 'mobile-app', 'desktop-app']) {
    assert.match(await readFile(`../examples/${example}/AGENTS.md`, 'utf8'), /PR 생성·CI 확인·병합은 `gh`로 한다\. .*브라우저로 GitHub 승인을 요청하거나/, example);
  }
});

test('every new project tells its AI to settle technical details itself and to ask only what the user alone can do', async () => {
  assert.match(await readFile('../skills/work-ticket/SKILL.md', 'utf8'), /\| A check would sign in or delete an account \| Create local test users yourself/);
  for (const example of ['web', 'web-next', 'mobile-app', 'desktop-app']) {
    const agents = await readFile(`../examples/${example}/AGENTS.md`, 'utf8');
    assert.match(agents, /기획에 영향을 주지 않는 기술 구현.*사용자에게 묻지 않는다\./, example);
    assert.match(agents, /질문은 사용자만 할 수 있는 일\(로그인, 비밀 값, 결제, 권한 창\)로 줄이고/, example);
  }
});

test('an online secret key is never fetched or printed, admin code runs where the key already is, and the user never sees key names', async () => {
  assert.match(await readFile('../skills/work-ticket/SKILL.md', 'utf8'), /A secret value of any service \(Supabase, GitHub, Apple, Vercel, Expo, Google, Kakao, any other[\s\S]*Never look at it[\s\S]*Put that code in a Supabase Edge Function: it already has `SUPABASE_SERVICE_ROLE_KEY`/);
  for (const example of ['web', 'web-next', 'mobile-app', 'desktop-app']) {
    const agents = await readFile(`../examples/${example}/AGENTS.md`, 'utf8');
    assert.match(agents, /어느 서비스의 비밀 값이든\(Supabase·GitHub·Apple·Vercel·Expo·구글·카카오·외부 서비스의 키, 토큰, 비밀번호, 인증서\) 보지 않는다/, example);
    assert.match(agents, /사용자에게는 키·설정 이름\(`service_role`, API Keys 같은 말\)을 쓰지 않고/, example);
  }
});

test('online Supabase changes deploy from main, and the deploy keeps every secret key out of logs', async () => {
  const deploy = await readFile('../skills/deploy-service/SKILL.md', 'utf8');
  const install = await readFile('../skills/install-service/SKILL.md', 'utf8');
  const shared = await readFile('../skills/shared/SUPABASE.md', 'utf8');
  assert.match(deploy, /skills\/shared\/SUPABASE\.md.*public deployment/);
  assert.match(install, /skills\/shared\/SUPABASE\.md.*personal install/);
  assert.match(shared, /put-supabase-ci-secrets\.mjs/);
  assert.match(shared, /supabase db push --remote=<ref>/);
  assert.match(shared, /supabase db push --yes --remote=/);
  assert.match(shared, /Do not create GitHub Supabase secrets or a deployment workflow/);
  assert.match(shared, /more than one exact match, ask which named project belongs to this service/);
  assert.match(shared, /\.github\/workflows\/supabase-deploy\.yml/);
  assert.match(shared, /supabase functions deploy --remote=/);
  assert.match(install, /recorded `main` commit/);
  assert.match(await readFile('../skills/deploy-service/targets/web.md', 'utf8'), /never with `supabase projects api-keys` alone/);
  assert.match(await readFile('../skills/work-ticket/SKILL.md', 'utf8'), /never deploy to the online project from a ticket/);
  const ci = await readFile('../scripts/put-supabase-ci-secrets.mjs', 'utf8');
  assert.match(ci, /'Supabase CLI'/);
  assert.doesNotMatch(ci, /console\.log\((token|password)/);
  assert.doesNotMatch(await readFile('../scripts/supabase-public-key.mjs', 'utf8'), /console\.(log|error)\(listed/);
});

test('idea to draft keeps design preferences and confirms only the selected revision', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'idea-test-'));
  const client = new Client({ name: 'test', version: '1.0.0' });
  const session_id = '5c576984-7502-48ed-9f2e-eb33d214b723';
  const call = (name, args = {}) => client.callTool({ name, arguments: { session_id, ...args } });
  const submit = (stage, answers) => call('submit_step', { stage, answers });
  const read = async () => JSON.parse((await call('read_flow')).content[0].text);
  try {
    await client.connect(new StdioClientTransport({ command: process.execPath, args: ['dist/server/server.js'], env: { ...process.env, FLOW_STATE_DIR: dir } }));
    const idea = '독서 모임. 크림색에 큰 글씨로';
    const opened = await call('show_idea', { idea });
    assert.match(opened.content[0].text, /End this turn now/);
    const card = opened.structuredContent;
    assert.equal(card.fields[1].value, idea);
    assert.deepEqual(card.fields[0].options.map(o => o.label), ['나만', '다른 사람도']);
    assert.ok(!card.fields.some(f => f.id === 'environment'));
    assert.ok(card.fields[1].hint && !card.fields[1].placeholder);
    assert.deepEqual(card.fields.slice(2,5).map(f=>f.id), ['name','description','keywords']);
    assert.ok(card.fields.slice(5).every(q => q.label.endsWith('?')));
    assert.deepEqual(card.fields.filter(f => f.required !== false).map(f => f.id), ['purpose', 'idea']);
    for (const answers of [{ idea }, { purpose: 'public' }, { purpose: 'personal', idea, revenue: '유료' }])
      assert.equal((await submit('idea', answers)).isError, true);
    const input = { purpose: 'personal', idea, name:'책나무', description:'같이 읽는 즐거움', keywords:'독서, 함께, 독서', style: '둥근 카드', exclude: '파랑' };
    const video = Buffer.from('000000186674797069736f6d0000020069736f6d6d703431', 'hex');
    const attachment = { ...input, file_name: '화면.mp4', file_description: '움직임만 참고해 주세요.' };
    const clip = 'data:video/mp4;base64,' + video.toString('base64');
    assert.equal((await submit('idea',attachment)).isError,true);
    assert.equal((await call('submit_step',{stage:'features',answers:{problem:'test'},file:clip})).isError,true);
    assert.equal((await call('submit_step',{stage:'idea',answers:attachment,file:'data:video/mp4;base64,AAAA'})).isError,true);
    assert.ok(!(await call('submit_step',{stage:'idea',answers:attachment,file:clip})).isError);
    const uploaded = (await read()).answers.idea;
    assert.equal(uploaded.file_name, attachment.file_name);
    assert.equal(uploaded.file_description, attachment.file_description);
    assert.deepEqual(await readFile(uploaded.file_path),video);
    const file = 'data:application/pdf;base64,' + Buffer.from('%PDF-1.4').toString('base64');
    assert.ok(!(await call('submit_step', { stage: 'idea', answers: input, file })).isError);
    const saved = (await read()).answers.idea;
    assert.equal(saved.style, input.style);
    assert.equal(saved.idea, idea);
    assert.match(saved.file_path, /\.pdf$/);
    const files = [
      {field:'idea', name:'자료.pdf', description:'첫 번째', data:file},
      {field:'idea', name:'영상.mp4', description:'전환만', data:clip},
      {field:'reference', name:'자료.pdf', description:'제목만', data:file},
    ];
    const sendFiles = attachments => call('submit_step', {stage:'idea', answers:input, attachments});
    assert.ok(!(await sendFiles(files)).isError);
    const refs = (await read()).answers.idea.attachments;
    assert.deepEqual(refs.map(({file_path,...rest})=>rest), files.map(({data,...rest})=>rest));
    assert.notEqual(refs[0].file_path,refs[2].file_path);
    assert.deepEqual(await readFile(refs[1].file_path),video);
    assert.equal((await sendFiles([{...files[0], field:'revenue'}])).isError,true);
    assert.equal((await sendFiles([{...files[0], field:'purpose'}])).isError,true);
    const before = await readdir(join(dir,session_id));
    assert.equal((await sendFiles([files[0],{...files[1],data:'data:video/mp4;base64,AAAA'}])).isError,true);
    assert.deepEqual(await readdir(join(dir,session_id)),before);
    assert.deepEqual((await read()).answers.idea.attachments,refs);
    const theme = { name: '서재', background:'#fffaf0', surface:'#ffffff', text:'#111111', accent:'#315e4b', onAccent:'#ffffff', font:'serif', size:19, radius:18, spacing:16, weight:'600', shadow:false };
    const draft = {
      name:'책갈피', keywords:['독서','투표'], persona:{name:'김하늘',story:'매달 책을 읽어요.',avatar:{age:'older',hair:'waves',face:'round',glasses:true}}, form_reason:'카메라로 책을 자주 등록해요.', description:'독서 모임', audience:'모임 회원', problem:'책 고르기', form:'mobile', needs_server:false, providers:['google'],
      alternatives:[{name:'메모',description:'책 제목을 적어요.'}],
      requirements:[{title:'투표',rules:['한 표만 가능해요.','마감 전에 바꿀 수 있어요.']}], style:'크림색에 큰 글씨, 둥근 카드', features: Array.from({length:5},(_,i)=>({name:'기능 '+i,description:'추천',scenario:'책을 추천해요',roles:['회원'],branches:[{when:'마감 후',result:'결과 보기'}]})),
      designs:[theme, {...theme, name:'서점', size:21}],
    };
    const show = async () => {
      const result = await call('show_draft', {draft});
      assert.equal(result.content[0].text, opened.content[0].text);
      return result.structuredContent.draft;
    };
    const first = await show();
    assert.equal(first.name,input.name);
    assert.equal(first.description,input.description);
    assert.deepEqual(first.keywords,['독서','함께']);
    assert.equal(first.style, draft.style);
    assert.equal(first.purpose, 'personal');
    assert.deepEqual(first.providers, ['google','apple']);
    const change = {revision:first.revision,section:'design',decision:'change',feedback:'글씨를 더 크게',choice:'1'};
    assert.ok(!(await submit('draft',change)).isError);
    assert.ok(!(await submit('draft',change)).isError);
    assert.equal((await submit('draft',{...change,feedback:'다른 의견'})).isError,true);
    assert.equal((await read()).answers.summary, undefined);
    assert.equal((await read()).answers.draft.choice, '1');
    const next = await show();
    const accept = {section:'next', decision:'accept',choice:'1'};
    assert.equal((await submit('draft',{...accept,section:'design',revision:next.revision})).isError,true);
    assert.ok(!(await submit('draft',{...change,section:'next',revision:next.revision,feedback:'비용을 줄여주세요.'})).isError);
    const last = await show();
    assert.equal(last.section,'next');
    assert.equal(last.choice,1);
    assert.equal((await submit('draft',{...accept,revision:first.revision})).isError,true);
    assert.equal((await submit('draft',{...accept,revision:last.revision,choice:'2'})).isError,true);
    assert.ok(!(await submit('draft',{...accept,revision:last.revision})).isError);
    const beforeRetry = await stat(join(dir,session_id+'.json'));
    assert.ok(!(await submit('draft',{...accept,revision:last.revision})).isError);
    assert.equal((await stat(join(dir,session_id+'.json'))).ino,beforeRetry.ino);
    assert.equal((await submit('draft',{...accept,revision:last.revision,choice:'0'})).isError,true);
    const {summary,elements} = (await read()).answers;
    assert.equal(summary.needs_server,true);
    assert.equal(summary.name,draft.name);
    assert.equal(summary.description,draft.description);
    assert.deepEqual(summary.keywords,draft.keywords);
    assert.deepEqual(summary.persona,draft.persona);
    assert.equal(summary.form_reason,draft.form_reason);
    assert.deepEqual(summary.features,draft.features);
    assert.deepEqual(summary.alternatives,draft.alternatives);
    assert.deepEqual(summary.requirements,draft.requirements);
    assert.equal(summary.free_description,'투표\n한 표만 가능해요.\n마감 전에 바꿀 수 있어요.');
    assert.equal(summary.design.size,21);
    assert.equal(summary.design.previewStyle.fontSize,'21px');
    assert.match(summary.design.previewStyle.fontFamily,/AppleMyungjo/);
    assert.equal(summary.design.previewStyle['--shadow'],'none');
    assert.equal(await readFile(join(elements.design_path,'specimen.css'),'utf8'),await readFile('src/client/specimen.css','utf8'));
    assert.deepEqual(JSON.parse(await readFile(join(elements.design_path,'tokens.json'),'utf8')),summary.design);
  } finally { await client.close(); await rm(dir,{recursive:true,force:true}); }
});

test('draft lists only the accounts needed at each step', () => {
  const plan = {form:'web' as const,purpose:'personal',needs_server:false,providers:[]};
  const steps = nextSteps(plan);
  assert.deepEqual(steps.map(s=>s.title),['환경 설정','내 기기에 설치']);
  assert.deepEqual(steps.flatMap(s=>s.accounts),['GitHub']);
  const web = {...plan,purpose:'public',needs_server:true};
  assert.deepEqual(nextSteps(web).map(s=>s.accounts),[['GitHub'],['Supabase','Vercel(개인·비상업용 무료, Pro 월 20달러부터)']]);
  const mobile = nextSteps({...web,form:'mobile',providers:['google','apple']});
  assert.deepEqual(mobile.map(s=>s.accounts),[['GitHub','Expo'],['Google Cloud','Apple Developer(연 99달러)'],['Supabase','Google Play Console(최초 1회 25달러)']]);
  assert.match(mobile.at(-1)?.detail ?? '', /원하실 때.*심사를 신청/);
  assert.deepEqual(nextSteps({...plan,form:'mobile'})[1].accounts,['아이폰용 Apple Developer(연 99달러)']);
  assert.match(nextSteps({...web,form:'desktop'})[1].accounts.join(),/Mac.*Windows/);
});

test('client diagnosis routes by connection lease without saved samples', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'diagnosis-'));
  async function inspect(lease, name = 'codex-mcp-client') {
    const extensions = {'io.modelcontextprotocol/ui':{mimeTypes:['text/html;profile=mcp-app']}, 'openai/elicitation':{}, 'openai/form':{}};
    if (lease) extensions['codex/connection-lease'] = {};
    const client = new Client({name, version:'0.0.0'}, {capabilities:{extensions}});
    try {
      await client.connect(new StdioClientTransport({command:process.execPath,args:['dist/server/server.js'],env:{...process.env,FLOW_STATE_DIR:dir}}));
      const result = await client.callTool({name:'diagnose_client', arguments:{}});
      assert.ok(!result.isError, result.content[0].text);
      return JSON.parse(result.content[0].text);
    } finally { await client.close(); }
  }
  try {
    assert.equal((await inspect(false)).matchedTab,'chatgpt');
    assert.equal((await inspect(true)).matchedTab,'codex');
    assert.equal((await inspect(false,'other')).matchedTab,null);
    assert.deepEqual(await readdir(dir),[]);
  } finally { await rm(dir,{recursive:true,force:true}); }
});
