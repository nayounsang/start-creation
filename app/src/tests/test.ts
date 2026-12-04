import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { moodPresets } from '../client/stages/moods.ts';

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
    assert.deepEqual(first.progress, { index: 1, total: 6 });
    assert.equal(first.fields[0].group, '누가 쓰나요');
    assert.deepEqual((await show('summary')).structuredContent.progress, { index: 6, total: 6 });
    await client.callTool({ name: 'submit_step', arguments: { session_id: id, stage: 'audience', answers: { purpose: 'public', audience: '직장인' } } });
    assert.deepEqual((await show('operator')).structuredContent.progress, { index: 6, total: 7 });
    assert.deepEqual((await show('summary')).structuredContent.progress, { index: 7, total: 7 });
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

test('the mood styles in the skill match the presets the card draws', async () => {
  const skill = await readFile('../skills/start-creation/SKILL.md', 'utf8');
  const rows = [...skill.matchAll(/^\| `(\w+)` \| (.+?) \| (#[0-9a-f]{6}) (#[0-9a-f]{6}) (#[0-9a-f]{6}) \|$/gm)].map(m => [m[1], m[2], [m[3], m[4], m[5]]]);
  assert.deepEqual(rows.map(row => row[0]), Object.keys(moodPresets));
  for (const [photo, name, colors] of rows) {
    assert.equal(moodPresets[photo].name, name, photo);
    assert.deepEqual(moodPresets[photo].colors, colors, photo);
  }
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
    const answers = Object.fromEntries(fields.map(f => [f.id, '값']));
    const saved = await client.callTool({ name: 'submit_step', arguments: { session_id: id, stage: 'summary', answers } });
    assert.notEqual(saved.isError, true);
    await client.callTool({ name: 'submit_step', arguments: { session_id: id, stage: 'audience', answers: { purpose: 'public' } } });
    await client.callTool({ name: 'submit_step', arguments: { session_id: id, stage: 'operator', answers: { operator_email: 'help@example.com' } } });
    await client.callTool({ name: 'submit_step', arguments: { session_id: id, stage: 'audience', answers: { purpose: 'team' } } });
    const state = JSON.parse((await client.callTool({ name: 'read_flow', arguments: { session_id: id } })).content[0].text);
    assert.deepEqual(state.answers.operator, { operator_email: 'help@example.com' });
    assert.deepEqual([...state.needs_review].sort(), ['operator', 'summary']);
  } finally { await client.close(); await rm(dir, { recursive: true, force: true }); }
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
    assert.equal((await post(new URL(url).origin)).status, 403);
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
    assert.deepEqual(summaryStep.progress, { index: 7, total: 7 });
    assert.deepEqual([...new Set(summaryStep.fields.map(f => f.group))], ['누가 쓰나요', '문제와 핵심 기능', '이름과 형태', '분위기', '운영자 정보']);
    const audienceStep = await (await fetch(`${origin}/audience/step`)).json();
    assert.deepEqual(audienceStep.progress, { index: 1, total: 7 });
    assert.match(audienceStep.description, /마지막 확인 화면에서 바꿀 수 있어요\./);
    const features = await (await fetch(`${origin}/features/step`)).json();
    assert.deepEqual(features.fields.map(f => f.id), ['problem', 'feature_1', 'feature_2', 'feature_3', 'free_description']);
    assert.equal(features.fields.find(f => f.id === 'free_description').required, false);
    assert.equal((await fetch(`${origin}/problem/step`)).status, 404);
    for (const stage of ['audience', 'features', 'identity', 'mood', 'elements', 'operator', 'summary']) assert.match((await (await fetch(`${origin}/${stage}/step`)).json()).next, /요\.$/, stage);
    const html = await (await fetch(`${origin}/summary/`)).text();
    assert.match(html, /화면 미리보기/);
    assert.match(html, /미리보기에서는 답변을 저장하지 않습니다/);
    assert.equal((await fetch(`${origin}/not-a-stage/`)).status, 404);
    const setup = await (await fetch(`${origin}/setup/`)).text();
    assert.match(setup, /<h2[^>]*>GitHub<\/h2>/);
    assert.doesNotMatch(setup, /class="missing"/);
    const desktop = await (await fetch(`${origin}/desktop/`)).text();
    assert.match(desktop, /<h2[^>]*>Claude<\/h2>/);
    assert.match(desktop, /<h2[^>]*>Codex<\/h2>/);
    assert.match(desktop, /chatgpt\.com\/download/);
    assert.match(desktop, /INSTALL\.md/);
    assert.match(desktop, /내 아이디어: 퇴근 후 5분/);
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
    const original = await readFile(join(design, 'Preview.tsx'));
    await writeFile(join(design, 'Preview.tsx'), 'changed');
    assert.equal((await client.callTool({ name: 'open_browser_step', arguments: args })).isError, true);
    const result = await fetch(new URL('submit', url), { method: 'POST', headers: { origin: new URL(url).origin, 'content-type': 'application/json' }, body: JSON.stringify({ answers: { decision: 'accept' } }) });
    assert.equal(result.status, 200);
    const state = JSON.parse((await client.callTool({ name: 'read_flow', arguments: { session_id: id } })).content[0].text);
    assert.deepEqual(await readFile(join(state.answers.elements.design_path, 'Preview.tsx')), original);
    assert.equal((await fetch(new URL('preview', url))).status, 200);
  } finally { await client.close(); await rm(dir, { recursive: true, force: true }); await rm(design, { recursive: true, force: true }); }
});
