import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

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
    const operator = await (await fetch(`${origin}/operator/step`)).json();
    assert.deepEqual(operator.fields.map(f => f.id), ['operator_email', 'operator_phone', 'operator_address', 'business_info']);
    assert.ok(operator.fields.every(f => f.required === false));
    const summaryStep = await (await fetch(`${origin}/summary/step`)).json();
    assert.ok(summaryStep.fields.length > 10);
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
