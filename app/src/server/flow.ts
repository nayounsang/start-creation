import { registerAppTool, registerAppResource, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';
import { z } from 'zod';
import { readFile, writeFile, mkdir, rename, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { randomUUID, randomBytes, createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { once } from 'node:events';

const stages = ['audience', 'audience_confirm', 'features', 'features_confirm', 'identity', 'mood', 'elements', 'operator', 'summary'];
const flowStages = ['audience', 'features', 'identity', 'mood', 'elements', 'operator', 'summary'];
const maxFields = 30;
const session = z.uuid();
const field = z.object({ id: z.string().regex(/^[a-z][a-z0-9_]{0,39}$/), label: z.string().min(1).max(200), kind: z.enum(['text', 'textarea', 'choice']), placeholder: z.string().max(300).optional(), hint: z.string().max(300).optional(), value: z.string().max(2000).optional(), required: z.boolean().optional(), group: z.string().max(60).optional(), show_when: z.object({ field: z.string().regex(/^[a-z][a-z0-9_]{0,39}$/), equals: z.string().min(1).max(200) }).optional(), options: z.array(z.object({ value: z.string().min(1).max(200), label: z.string().min(1).max(300), photo: z.enum(['cafe', 'minimal', 'nature', 'blue', 'soft', 'city']).optional(), colors: z.array(z.string().regex(/^#[0-9a-fA-F]{6}$/)).length(3).optional() })).max(6).optional() }).refine(f => f.kind !== 'choice' || (f.options?.length > 0 && new Set(f.options.map(o => o.value)).size === f.options.length));
function desktopDir() {
  if (process.platform === 'win32') {
    try {
      const folder = execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', '[Environment]::GetFolderPath("Desktop")'], { encoding: 'utf8', timeout: 5000, windowsHide: true }).trim();
      if (folder) return folder;
    } catch {}
  }
  return join(homedir(), 'Desktop');
}
const dir = process.env.FLOW_STATE_DIR || join(desktopDir(), 'start-creation', '.sessions');
const uri = 'ui://start-creation/flow.html';
const designDir = fileURLToPath(new URL('../../.generated/', import.meta.url));
async function read(id) {
  try { return JSON.parse(await readFile(join(dir, `${id}.json`), 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return { answers: {}, needs_review: [] }; throw error; }
}
async function save(session_id, stage, answers, image, design, file) {
  const state = await read(session_id);
  if (state.answers[stage] && JSON.stringify(state.answers[stage]) !== JSON.stringify(answers)) {
    const later = stages.slice(stages.indexOf(stage) + 1).filter(key => state.answers[key]);
    state.needs_review = [...new Set([...state.needs_review, ...later])];
  }
  state.answers[stage] = answers;
  if (image) state.answers[stage].image_path = image;
  if (design) state.answers[stage].design_path = design;
  if (file) state.answers[stage].file_path = file;
  state.needs_review = state.needs_review.filter(key => key !== stage);
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const path = join(dir, `${session_id}.json`), temp = `${path}.${randomUUID()}.tmp`;
  await writeFile(temp, JSON.stringify(state, null, 2), { mode: 0o600 });
  await rename(temp, path);
}
// Rough position of a step in the flow for the progress bar. The operator step exists only for public services.
async function withProgress(step) {
  const purpose = (await read(step.session_id)).answers.audience?.purpose;
  const list = flowStages.filter(key => key !== 'operator' || purpose === 'public');
  const index = list.indexOf(step.stage);
  return index < 0 ? step : { ...step, progress: { index: index + 1, total: list.length } };
}
// Saves an attachment sent as a data URL into the session folder and returns its path. `pdf` also allows PDF files.
async function storeFile(session_id, dataUrl, pdf) {
  const match = /^data:(image\/(?:png|jpeg|webp)|application\/pdf);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
  if (!match || (!pdf && match[1] === 'application/pdf')) throw new Error(pdf ? 'PNG, JPEG, WebP 이미지나 PDF를 선택해 주세요.' : 'PNG, JPEG 또는 WebP 이미지를 선택해 주세요.');
  const kind = match[1].split('/')[1];
  const bytes = Buffer.from(match[2], 'base64');
  const valid = kind === 'png' ? bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')) : kind === 'jpeg' ? bytes.subarray(0,3).equals(Buffer.from('ffd8ff','hex')) : kind === 'pdf' ? bytes.subarray(0,5).toString() === '%PDF-' : bytes.subarray(0,4).toString() === 'RIFF' && bytes.subarray(8,12).toString() === 'WEBP';
  if (!valid || bytes.length > 5_000_000) throw new Error(pdf ? '파일은 5MB 이하의 PNG, JPEG, WebP 또는 PDF여야 합니다.' : '이미지는 5MB 이하의 PNG, JPEG 또는 WebP여야 합니다.');
  const folder = join(dir, session_id); await mkdir(folder, { recursive: true, mode: 0o700 });
  const path = join(folder, `${randomUUID()}.${kind}`); await writeFile(path, bytes, { mode: 0o600, flag: 'wx' });
  return path;
}
const answerRecord = z.record(z.string().regex(/^[a-z][a-z0-9_]{0,39}$/), z.string().trim().min(1).max(2000)).refine(v => Object.keys(v).length <= maxFields);
const answersSchema = answerRecord.refine(v => Object.keys(v).length > 0);
const stepSchema = z.object({ session_id: session, stage: z.enum(stages), title: z.string().min(1).max(200), description: z.string().max(4000), colors: z.array(z.string().regex(/^#[0-9a-fA-F]{6}$/)).length(3).optional(), next: z.string().max(200).optional(), fields: z.array(field).min(1).max(maxFields).refine(fs => new Set(fs.map(f => f.id)).size === fs.length) });
const pages = new Map();
let http;
const OPEN_NEXT = "NEXT, in this same turn: (1) Open the URL above in the host's in-app browser yourself. Showing the link in the chat is not enough. (2) Call wait_browser_step with this exact URL and call it again each time it returns pending. Do not end your turn until it returns submitted. Details: start-creation skill, Browser steps.";
const PENDING_NEXT = 'Call wait_browser_step again now with the same url. Do not end your turn and do not ask the user to tell you when they are done.';

async function browserPage(step) {
  if (!http) {
    http = createServer(async (req, res) => {
      res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Content-Type-Options', 'nosniff');
      const parts = (req.url || '').split('/'); const entry = pages.get(parts[1]);
      if (!entry) { res.writeHead(404).end(); return; }
      const route = parts[2] || '';
      try {
        if (req.method === 'GET' && !route) { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Referrer-Policy': 'no-referrer' }); res.end(await readFile(new URL('../../dist/client/browser.html', import.meta.url))); return; }
        if (req.method === 'GET' && route === 'preview' && entry.preview) { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: https:; font-src data: https:" }); res.end(entry.preview); return; }
        if (req.method === 'GET' && route === 'step') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(entry.step)); return; }
        if (req.method !== 'POST' || route !== 'submit' || entry.done || req.headers.origin !== `http://127.0.0.1:${http.address().port}` || !req.headers['content-type']?.startsWith('application/json')) { res.writeHead(403).end(); return; }
        let body = ''; for await (const chunk of req) { body += chunk; if (body.length > 8_000_000) { res.writeHead(413).end(); return; } }
        const data = JSON.parse(body), answers = answersSchema.parse(data.answers);
        for (const field of entry.step.fields) {
          if (field.required !== false && !answers[field.id]) throw new Error('필수 항목을 입력해 주세요.');
          if (field.kind === 'choice' && answers[field.id] && !field.options.some(option => option.value === answers[field.id])) throw new Error('선택 항목이 올바르지 않습니다.');
        }
        if (Object.keys(answers).some(key => !entry.step.fields.some(field => field.id === key))) throw new Error('입력 항목이 올바르지 않습니다.');
        const image = data.image ? await storeFile(entry.step.session_id, data.image, false) : undefined;
        let design;
        if (entry.preview && answers.decision === 'accept') {
          const designPath = join(dir, entry.step.session_id, 'design', entry.revision);
          await mkdir(designPath, { recursive: true, mode: 0o700 });
          for (const [name, contents] of Object.entries(entry.designFiles)) await writeFile(join(designPath, name), contents as Buffer, { mode: 0o600 });
          design = designPath;
        }
        await save(entry.step.session_id, entry.step.stage, answers, image, design, undefined); entry.done = true;
        res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: true }));
      } catch (error) { res.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: error.message })); }
    });
    http.listen(0, '127.0.0.1'); await once(http, 'listening'); http.unref();
  }
  let designFiles;
  if (step.stage === 'elements') {
    try {
      designFiles = Object.fromEntries(await Promise.all(['Preview.tsx', 'preview.css', 'preview.html', 'preview.sha256'].map(async name => [name, await readFile(join(designDir, step.session_id, name))])));
      const hash = createHash('sha256').update(designFiles['Preview.tsx']).update(designFiles['preview.css']).digest('hex');
      if (hash !== designFiles['preview.sha256'].toString().trim()) throw new Error('시안을 다시 빌드해 주세요.');
      delete designFiles['preview.sha256'];
    }
    catch { throw new Error('화면 시안이 없습니다. prepare_design으로 준비하고 시안을 빌드해 주세요.'); }
  }
  const token = randomBytes(24).toString('hex'); pages.set(token, { step: await withProgress(step), done: false, preview: designFiles?.['preview.html'], designFiles, revision: randomUUID() });
  return `http://127.0.0.1:${http.address().port}/${token}/`;
}
export function registerFlow(server) {
  registerAppTool(server, 'show_step', {
    description: 'Show one planning step. Use read_flow after the user submits.',
    inputSchema: stepSchema,
    _meta: { ui: { resourceUri: uri } },
  }, async args => ({ content: [{ type: 'text', text: '사용자의 제출을 기다려 주세요.' }], structuredContent: await withProgress(args) }));
  server.registerTool('submit_step', {
    description: 'Save a planning step submitted by the widget.',
    inputSchema: z.object({ session_id: session, stage: z.enum(stages), answers: answerRecord, file: z.string().max(7_000_000).optional() }).refine(({ stage, answers }) => stage === 'operator' || Object.keys(answers).length > 0).refine(({ stage, file }) => !file || stage === 'features' || stage === 'mood'),
  }, async ({ session_id, stage, answers, file }) => {
    // The features card takes a reference file (image or PDF); the mood card takes one image.
    const reference = stage === 'features';
    const stored = file ? await storeFile(session_id, file, reference) : undefined;
    await save(session_id, stage, answers, reference ? undefined : stored, undefined, reference ? stored : undefined);
    return { content: [{ type: 'text', text: '저장했습니다.' }] };
  });
  server.registerTool('prepare_design', { description: 'Prepare a session-specific folder for the agent to create a Base UI React preview. Write Preview.tsx and preview.css there, then build and inspect it before opening the elements step.', inputSchema: z.object({ session_id: session }) }, async ({ session_id }) => {
    const path = join(designDir, session_id); await mkdir(path, { recursive: true, mode: 0o700 });
    return { content: [{ type: 'text', text: JSON.stringify({ path, build: `${process.execPath} ${fileURLToPath(new URL('../../dist/tools/scripts/build-design.js', import.meta.url))} ${session_id}` }) }] };
  });
  server.registerTool('open_browser_step', { description: "Prepare a private local page for the elements step. After this call you must open the returned URL in the host's in-app browser yourself (see the start-creation skill, Browser steps), then call wait_browser_step with that URL until it returns submitted. Do not only show the link. Do not end your turn before the submission.", inputSchema: stepSchema.refine(step => ['mood', 'elements'].includes(step.stage)) }, async step => ({ content: [{ type: 'text', text: await browserPage(step) }, { type: 'text', text: OPEN_NEXT }] }));
  server.registerTool('wait_browser_step', { description: "Wait up to 20 seconds for the user's browser submission. While it returns pending, call it again immediately with the same url. Never end your turn while waiting.", inputSchema: z.object({ url: z.string().url() }) }, async ({ url }) => {
    const token = new URL(url).pathname.split('/')[1], entry = pages.get(token);
    if (!entry || new URL(url).origin !== `http://127.0.0.1:${http?.address()?.port}`) throw new Error('화면을 찾을 수 없습니다.');
    const end = Date.now() + 20000;
    while (!entry.done && Date.now() < end) await new Promise(resolve => setTimeout(resolve, 250));
    return { content: [{ type: 'text', text: entry.done ? JSON.stringify({ status: 'submitted', session_id: entry.step.session_id, stage: entry.step.stage, next: 'Call read_flow with this session_id.' }) : JSON.stringify({ status: 'pending', next: PENDING_NEXT }) }] };
  });
  server.registerTool('list_flows', { description: 'List saved planning sessions, newest first, so an earlier idea can be continued in a new conversation. Each entry has session_id, updated, the audience and name answers when present, the answered stages, needs_review and done (the summary was confirmed).', inputSchema: z.object({}) }, async () => {
    const files = await readdir(dir).catch(error => { if (error.code === 'ENOENT') return []; throw error; });
    const flows = [];
    for (const file of files.filter(name => /^[0-9a-f-]{36}\.json$/.test(name))) {
      try {
        const id = file.slice(0, -5), state = await read(id), { mtime } = await stat(join(dir, file));
        flows.push({ session_id: id, updated: mtime.toISOString(), audience: state.answers.audience?.audience, name: state.answers.identity?.name, answered: Object.keys(state.answers), needs_review: state.needs_review, done: Boolean(state.answers.summary) });
      } catch {}
    }
    flows.sort((a, b) => b.updated.localeCompare(a.updated));
    return { content: [{ type: 'text', text: JSON.stringify(flows.slice(0, 10)) }] };
  });
  server.registerTool('read_flow', { description: 'Read saved answers and steps requiring reconfirmation for a planning session.', inputSchema: z.object({ session_id: session }) }, async ({ session_id }) => ({ content: [{ type: 'text', text: JSON.stringify(await read(session_id)) }] }));
  // The card's sandbox blocks every outside image unless the resource names the origin. The mood cards show Pexels photos.
  registerAppResource(server, 'flow', uri, { mimeType: RESOURCE_MIME_TYPE }, async () => ({ contents: [{ uri, mimeType: RESOURCE_MIME_TYPE, text: await readFile(new URL('../../dist/client/flow.html', import.meta.url), 'utf8'), _meta: { ui: { csp: { resourceDomains: ['https://images.pexels.com'] } } } }] }));
}
