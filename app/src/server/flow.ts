import { registerAppTool, registerAppResource, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';
import { z } from 'zod';
import { readFile, writeFile, mkdir, rm, rename, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { randomUUID, randomBytes, createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { ideaStep, checkIdea, draftSchema, attachmentSchema } from './idea.js';
import { once } from 'node:events';
import { registerClientDiagnosis } from './clientDiagnosis.js';
import { draftSettings, serviceIntro } from './draftSettings.js';
import { previewStyle } from './previewStyle.js';
import { ticketNext } from './flows/ticket.js';

const stages = ['audience', 'audience_confirm', 'features', 'features_confirm', 'identity', 'mood', 'elements', 'operator', 'login', 'summary'];
const flowStages = ['audience', 'features', 'identity', 'mood', 'elements', 'operator', 'login', 'summary'];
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
// Login methods (the login card and the summary): only social login, at least one method when login is needed,
// and Apple added on mobile whenever another social login is chosen (App Store guideline 4.8).
const providers = ['google', 'kakao', 'apple'];
function normalizeLogin(answers, form) {
  if (!('login' in answers)) return;
  if (!['needed', 'none'].includes(answers.login) || providers.some(key => key in answers && answers[key] !== 'yes')) throw new Error('선택 항목이 올바르지 않습니다.');
  if (answers.login === 'none') { for (const key of providers) delete answers[key]; return; }
  if (!providers.some(key => answers[key])) throw new Error('로그인 방식을 하나 이상 골라 주세요.');
  if (form === 'mobile' && (answers.google || answers.kakao)) answers.apple = 'yes';
}
async function save(session_id, stage, answers, image, design, file) {
  const state = await read(session_id);
  if (stage === 'idea') {
    if (state.answers.summary) throw new Error('이미 확정된 기획입니다.');
    delete state.draft;
    delete state.answers.draft;
  }
  if (stage === 'login') normalizeLogin(answers, state.answers.summary?.form ?? state.answers.identity?.form);
  if (stage === 'summary') normalizeLogin(answers, answers.form);
  if (state.answers[stage] && JSON.stringify(state.answers[stage]) !== JSON.stringify(answers)) {
    const later = stages.slice(stages.indexOf(stage) + 1).filter(key => state.answers[key]);
    state.needs_review = [...new Set([...state.needs_review, ...later])];
  }
  state.answers[stage] = answers;
  if (image) state.answers[stage].image_path = image;
  if (design) state.answers[stage].design_path = design;
  if (file) state.answers[stage].file_path = file;
  state.needs_review = state.needs_review.filter(key => key !== stage);
  await write(session_id, state);
}
async function write(session_id, state) {
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const path = join(dir, `${session_id}.json`), temp = `${path}.${randomUUID()}.tmp`;
  await writeFile(temp, JSON.stringify(state, null, 2), { mode: 0o600 });
  await rename(temp, path);
}
// Rough position of a step in the flow for the progress bar. The operator step exists only for public services.
// The login card also gets the chosen form, so it can lock Apple login for mobile apps.
// The identity card gets the saved purpose, so it can warn that a public desktop app cannot go online yet.
async function withProgress(step) {
  const { answers } = await read(step.session_id);
  const list = flowStages.filter(key => key !== 'operator' || answers.audience?.purpose === 'public');
  const index = list.indexOf(step.stage);
  const form = step.stage === 'login' ? answers.summary?.form ?? answers.identity?.form : undefined;
  const purpose = step.stage === 'identity' ? answers.summary?.purpose ?? answers.audience?.purpose : undefined;
  return { ...step, ...(index < 0 ? {} : { progress: { index: index + 1, total: list.length } }), ...(form ? { form } : {}), ...(purpose ? { purpose } : {}) };
}
// Only the initial idea accepts videos. Storage paths never include the original name.
async function storeFile(session_id, dataUrl, pdf, allowVideo = false) {
  const match = /^data:(image\/(?:png|jpeg|webp)|application\/pdf|video\/(?:mp4|quicktime|webm));base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
  if (!match || (!pdf && match[1] === 'application/pdf') || (!allowVideo && match[1].startsWith('video/')))
    throw new Error('지원하지 않는 첨부 파일 형식입니다.');
  const kind = match[1] === 'video/quicktime' ? 'mov' : match[1].split('/')[1];
  const video = match[1].startsWith('video/');
  const bytes = Buffer.from(match[2], 'base64');
  if (bytes.length > (video ? 25_000_000 : 5_000_000)) throw new Error(video ? '동영상은 25MB 이하여야 합니다.' : '파일은 5MB 이하여야 합니다.');
  const valid = () => {
    switch (kind) {
      case 'png': return bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'));
      case 'jpeg': return bytes.subarray(0,3).equals(Buffer.from('ffd8ff','hex'));
      case 'pdf': return bytes.subarray(0,5).toString() === '%PDF-';
      case 'webp': return bytes.subarray(0,4).toString() === 'RIFF' && bytes.subarray(8,12).toString() === 'WEBP';
      case 'webm': return bytes.subarray(0,4).equals(Buffer.from('1a45dfa3','hex')) && bytes.subarray(0,256).includes('webm');
      case 'mp4':
      case 'mov': return bytes.length >= 16 && bytes.subarray(4,8).toString() === 'ftyp' &&
        /^(isom|iso[2-9]|mp4[12]|avc1|qt  |M4V |MSNV|dash)$/.test(bytes.subarray(8,12).toString());
    }
  };
  if (!valid()) throw new Error('파일 내용과 형식이 맞지 않습니다.');
  const folder = join(dir, session_id); await mkdir(folder, { recursive: true, mode: 0o700 });
  const path = join(folder, `${randomUUID()}.${kind}`); await writeFile(path, bytes, { mode: 0o600, flag: 'wx' });
  return path;
}
// Ticket designs: up to three built options (a, b, c) per ticket, each in its own folder under .generated.
const ticketId = z.string().regex(/^\d{3}$/);
const optionIds = ['a', 'b', 'c'] as const;
const previewPolicy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: https:; font-src data: https:";
const ticketStepSchema = z.object({ session_id: session, ticket: ticketId, title: z.string().min(1).max(200), next: z.string().max(200).optional(), options: z.array(z.object({ id: z.enum(optionIds), name: z.string().min(1).max(60), summary: z.string().min(1).max(200), revised: z.boolean().optional() })).min(1).max(3).refine(list => new Set(list.map(option => option.id)).size === list.length).refine(list => list.some(option => option.id === 'a')) });
// Reads a built preview folder and checks that the build matches its sources.
async function loadBuild(folder) {
  const files = Object.fromEntries(await Promise.all(['Preview.tsx', 'preview.css', 'preview.html', 'preview.sha256'].map(async name => [name, await readFile(join(folder, name))])));
  const hash = createHash('sha256').update(files['Preview.tsx']).update(files['preview.css']).digest('hex');
  if (hash !== files['preview.sha256'].toString().trim()) throw new Error('시안을 다시 빌드해 주세요.');
  delete files['preview.sha256'];
  return files;
}
async function ticketBuild(session_id, ticket, option) {
  try { return await loadBuild(join(designDir, session_id, `ticket-${ticket}`, option)); }
  catch (error) { throw error.code === 'ENOENT' ? new Error(`${option.toUpperCase()}안 시안이 없습니다. prepare_ticket_design으로 준비하고 시안을 빌드해 주세요.`) : error; }
}
// The card's fields: the decision, the option being looked at, and one opinion box (the user names the options in it).
function ticketStep(args) {
  // `title` is the feature the ticket is about. The card always asks the same question and names that feature.
  // Option A is the one the AI recommends most: it comes first and is selected when the card opens.
  const options = [...args.options].sort((x, y) => x.id.localeCompare(y.id));
  return { ...args, options, title: '어떤 화면으로 구현할까요?', description: `${args.title} 기능의 화면이에요.`, stage: 'ticket_design', fields: [
    { id: 'decision', label: '시안', kind: 'choice', value: 'accept', options: [{ value: 'accept', label: '지금 선택한 안이 좋아요' }, { value: 'change', label: '맘에 드는 게 없어요' }] },
    // `choice` is used only when the user accepts. For "맘에 드는 게 없어요" it is dropped: the open tab says nothing about which options the opinion is about.
    { id: 'choice', label: '고른 안', kind: 'choice', required: false, value: 'a', options: options.map(option => ({ value: option.id, label: option.name })) },
    { id: 'feedback', label: '의견을 알려주세요', kind: 'textarea', required: false, hint: '특정 안만 말하려면 "A안"처럼 적어 주세요. 안을 적지 않으면 모든 안에 대한 의견으로 받아요.' }] };
}
function checkTicketAnswers(answers, hasImage) {
  if (Object.keys(answers).some(key => !/^(decision|choice|feedback)$/.test(key))) throw new Error('입력 항목이 올바르지 않습니다.');
  if (!['accept', 'change'].includes(answers.decision) || (answers.decision === 'accept' && !optionIds.includes(answers.choice))) throw new Error('선택 항목이 올바르지 않습니다.');
  if (answers.decision === 'change' && !hasImage && !answers.feedback) throw new Error('의견을 적거나 이미지를 첨부해 주세요.');
}
// Saves the decision under answers.tickets[ticket]. Accepting copies the chosen option's sources and build to a new revision folder.
async function submitTicket(session_id, ticket, answers, image) {
  checkTicketAnswers(answers, Boolean(image));
  let design;
  if (answers.decision === 'accept') {
    const files = await ticketBuild(session_id, ticket, answers.choice);
    design = join(dir, session_id, 'design', `ticket-${ticket}`, randomUUID());
    await mkdir(design, { recursive: true, mode: 0o700 });
    for (const [name, contents] of Object.entries(files)) await writeFile(join(design, name), contents as Buffer, { mode: 0o600 });
  }
  const state = await read(session_id);
  state.answers.tickets = { ...state.answers.tickets, [ticket]: { decision: answers.decision, ...(answers.decision === 'accept' ? { choice: answers.choice } : {}), ...(answers.decision === 'change' && answers.feedback ? { feedback: answers.feedback } : {}), ...(image ? { image_path: image } : {}), ...(design ? { design_path: design } : {}) } };
  await write(session_id, state);
}
const answerRecord = z.record(z.string().regex(/^[a-z][a-z0-9_]{0,39}$/), z.string().trim().min(1).max(2000)).refine(v => Object.keys(v).length <= maxFields);
const answersSchema = answerRecord.refine(v => Object.keys(v).length > 0);
const stepSchema = z.object({ session_id: session, stage: z.enum(stages), title: z.string().min(1).max(200), description: z.string().max(4000), colors: z.array(z.string().regex(/^#[0-9a-fA-F]{6}$/)).length(3).optional(), next: z.string().max(200).optional(), fields: z.array(field).min(1).max(maxFields).refine(fs => new Set(fs.map(f => f.id)).size === fs.length) });
// What the model must do after a submission, in words, so it never has to guess whether a revision was asked for.
function submittedNext(decision) {
  if (decision === 'accept') return 'The user ACCEPTED the design. It is approved and holds no revision request: do not edit, rebuild or reopen it. Call read_flow with this session_id and go on to the next step.';
  if (decision === 'change') return 'The user asked for CHANGES. Call read_flow with this session_id, apply the feedback text and image of this answer, then run the browser steps again.';
  return 'Call read_flow with this session_id.';
}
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
        if (req.method === 'GET' && route === 'preview' && entry.options && Object.hasOwn(entry.options, parts[3] || '')) { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': previewPolicy }); res.end(entry.options[parts[3]]); return; }
        if (req.method === 'GET' && route === 'preview' && entry.preview) { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': previewPolicy }); res.end(entry.preview); return; }
        if (req.method === 'GET' && route === 'step') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(entry.step)); return; }
        if (req.method !== 'POST' || route !== 'submit' || req.headers.origin !== `http://127.0.0.1:${http.address().port}` || !req.headers['content-type']?.startsWith('application/json')) { res.writeHead(403).end(); return; }
        if (entry.done) { res.writeHead(409, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: '이미 제출한 화면이에요. 이 탭을 닫고 대화로 돌아가 주세요.' })); return; }
        let body = ''; for await (const chunk of req) { body += chunk; if (body.length > 8_000_000) { res.writeHead(413).end(); return; } }
        const data = JSON.parse(body), answers = answersSchema.parse(data.answers);
        for (const field of entry.step.fields) {
          if (field.required !== false && !answers[field.id]) throw new Error('필수 항목을 입력해 주세요.');
          if (field.kind === 'choice' && answers[field.id] && !field.options.some(option => option.value === answers[field.id])) throw new Error('선택 항목이 올바르지 않습니다.');
        }
        if (Object.keys(answers).some(key => !entry.step.fields.some(field => field.id === key))) throw new Error('입력 항목이 올바르지 않습니다.');
        if (entry.step.stage === 'elements' && answers.decision === 'change' && !data.image && !answers.feedback) throw new Error('바꾸고 싶은 점을 적거나 이미지를 첨부해 주세요.');
        const image = data.image ? await storeFile(entry.step.session_id, data.image, false) : undefined;
        if (entry.step.stage === 'ticket_design') await submitTicket(entry.step.session_id, entry.step.ticket, answers, image);
        else {
          let design;
          if (entry.preview && answers.decision === 'accept') {
            const designPath = join(dir, entry.step.session_id, 'design', entry.revision);
            await mkdir(designPath, { recursive: true, mode: 0o700 });
            for (const [name, contents] of Object.entries(entry.designFiles)) await writeFile(join(designPath, name), contents as Buffer, { mode: 0o600 });
            design = designPath;
          }
          await save(entry.step.session_id, entry.step.stage, answers, image, design, undefined);
        }
        entry.done = true;
        entry.decision = answers.decision;
        res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: true }));
      } catch (error) { res.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: error.message })); }
    });
    http.listen(0, '127.0.0.1'); await once(http, 'listening'); http.unref();
  }
  let designFiles, options;
  if (step.stage === 'elements') {
    const decision = step.fields.find(field => field.id === 'decision');
    const values = decision?.options?.map(option => option.value) ?? [];
    if (values.length !== 2 || !values.includes('accept') || !values.includes('change')) throw new Error('elements 화면에는 값이 accept와 change인 decision 선택 필드가 필요합니다.');
    try { designFiles = await loadBuild(join(designDir, step.session_id)); }
    catch { throw new Error('화면 시안이 없습니다. prepare_design으로 준비하고 시안을 빌드해 주세요.'); }
  }
  if (step.stage === 'ticket_design') options = Object.fromEntries(await Promise.all(step.options.map(async option => [option.id, (await ticketBuild(step.session_id, step.ticket, option.id))['preview.html']])));
  const token = randomBytes(24).toString('hex'); pages.set(token, { step: await withProgress(step), done: false, preview: designFiles?.['preview.html'], designFiles, options, revision: randomUUID() });
  return `http://127.0.0.1:${http.address().port}/${token}/`;
}
const cardPrompt = 'End this turn now. Do not claim the card is visible or tell the user to click a button. The card sends a new message on submission. Do not call read_flow, ask questions or open a native questionnaire this turn.';
export function registerFlow(server) {
  registerClientDiagnosis(server);
  registerAppTool(server, 'show_idea', {
    description: 'Start a new idea. Prefill only the original user text and explicit purpose.',
    inputSchema: z.object({ session_id: session, idea: z.string().max(2000).optional(), purpose: z.enum(['personal', 'public']).optional() }),
    _meta: { ui: { resourceUri: uri } },
  }, async ({ session_id, ...values }) => ({
    content: [{ type: 'text', text: cardPrompt }],
    structuredContent: { session_id, ...ideaStep, fields: ideaStep.fields.map(f => ({ ...f, value: values[f.id] })) }
  }));
  registerAppTool(server, 'show_draft', {
    description: 'Present a draft based on read_flow answers.idea. Reflect all stated visual preferences in style and every design. Empty providers means no login.',
    inputSchema: z.object({ session_id: session, draft: draftSchema }),
    _meta: { ui: { resourceUri: uri } },
  }, async ({ session_id, draft }) => {
    const state = await read(session_id);
    if (!state.answers.idea || state.answers.summary) throw new Error('검토할 아이디어가 없습니다.');
    const revision = randomUUID();
    if (!state.answers.draft) Object.assign(draft, serviceIntro(draft, state.answers.idea));
    state.draft = { ...draft, ...draftSettings(draft), purpose: state.answers.idea.purpose, revision };
    if (state.answers.draft) {
      state.draft.section = state.answers.draft.section;
      if (draft.designs[state.answers.draft.choice]) state.draft.choice = Number(state.answers.draft.choice);
    }
    await write(session_id, state);
    return { content: [{ type: 'text', text: cardPrompt }], structuredContent: {
      session_id, stage: 'draft', title: draft.name, description: '', fields: [], draft: state.draft,
    } };
  });
  registerAppTool(server, 'show_step', {
    description: 'Show one planning step. Use read_flow after the user submits.',
    inputSchema: stepSchema,
    _meta: { ui: { resourceUri: uri } },
  }, async args => ({ content: [{ type: 'text', text: '사용자의 제출을 기다려 주세요.' }], structuredContent: await withProgress(args) }));
  server.registerTool('submit_step', {
    description: 'Save a planning step submitted by the widget.',
    inputSchema: z.object({ session_id: session, stage: z.enum([...stages, 'idea', 'draft', 'ticket_design']), ticket: ticketId.optional(), answers: answerRecord,
      file: z.string().max(33_333_400).optional(), attachments: z.array(attachmentSchema).optional()
    }).refine(({stage, file, attachments}) => !attachments || (stage === 'idea' && !file)).refine(({ stage, answers }) => stage === 'operator' || Object.keys(answers).length > 0).refine(({ stage, file }) => !file || stage === 'idea' || stage === 'features' || stage === 'mood' || stage === 'ticket_design').refine(({ stage, ticket }) => (stage === 'ticket_design') === Boolean(ticket)),
  }, async ({ session_id, stage, ticket, answers, file, attachments }) => {
    if (stage === 'ticket_design') {
      checkTicketAnswers(answers, Boolean(file));
      await submitTicket(session_id, ticket, answers, file ? await storeFile(session_id, file, false) : undefined);
      return { content: [{ type: 'text', text: '저장했습니다.' }] };
    }
    if (stage === 'draft') {
      const state = await read(session_id);
      const d = state.draft;
      const { decision, section, revision, feedback, choice } = answers;
      const hasDesign = section === 'design' || section === 'next';
      const saved = state.answers.draft;
      const success = { content: [{ type: 'text', text: '저장했습니다.' }] };
      // The conversation handoff can fail after the submission was committed.
      if (d && d.revision === revision && saved?.revision === revision &&
          saved.section === section && saved.decision === decision && saved.feedback === feedback &&
          (!hasDesign || saved.choice === choice) &&
          (decision === 'accept') === Boolean(state.answers.summary)) return success;
      if (!d || d.revision !== revision || state.answers.summary || saved?.revision === revision)
        throw new Error('최신 초안에서 다시 시도해 주세요.');
      if (!['overview', 'features', 'design', 'next'].includes(section) || !['change', 'accept'].includes(decision))
        throw new Error('초안 선택이 올바르지 않습니다.');
      if (hasDesign && (!/^[012]$/.test(choice) || !d.designs[Number(choice)])) throw new Error('디자인을 선택해 주세요.');
      if (decision === 'change') {
        if (!feedback) throw new Error('수정할 내용을 적어주세요.');
        state.answers.draft = { revision, section, decision, feedback, ...(hasDesign ? { choice } : {}) };
      } else {
        if (section !== 'next') throw new Error('다음 작업에서 프로젝트 만들기를 눌러 주세요.');
        const selected = d.designs[Number(choice)];
        const design = { ...selected, previewStyle: previewStyle(selected) };
        const path = join(dir, session_id, 'design', revision);
        await mkdir(path, { recursive: true, mode: 0o700 });
        const css = await readFile(new URL('../client/specimen.css', import.meta.url));
        await writeFile(join(path, 'specimen.css'), css, { mode: 0o600 });
        await writeFile(join(path, 'tokens.json'), JSON.stringify(design, null, 2), { mode: 0o600 });
        state.answers.draft = { revision, section, decision, choice };
        state.answers.elements = { decision, design_path: path };
        state.answers.summary = {
          name: d.name, description: d.description, keywords: d.keywords, purpose: d.purpose, audience: d.audience, problem: d.problem,
          form: d.form, form_reason: d.form_reason, persona: d.persona, mood: d.style, design,
          alternatives: d.alternatives, requirements: d.requirements,
          free_description: typeof d.requirements === 'string' ? d.requirements :
            d.requirements.map(group => [group.title, ...group.rules].join('\n')).join('\n\n'),
          features: d.features, needs_server: d.needs_server, login: d.providers.length ? 'needed' : 'none',
          ...Object.fromEntries(d.providers.map(provider => [provider, 'yes'])),
        };
      }
      await write(session_id, state);
      return success;
    }
    if (stage === 'idea') {
      checkIdea(answers, Boolean(file), attachments);
      if (attachments?.length) {
        const saved = [];
        try {
          for (const { data, ...meta } of attachments) {
            const file_path = await storeFile(session_id, data, true, true);
            saved.push({ ...meta, file_path });
          }
          await save(session_id, stage, { ...answers, attachments: saved }, undefined, undefined, undefined);
        } catch (error) {
          await Promise.all(saved.map(a => rm(a.file_path, { force: true })));
          throw error;
        }
        return { content: [{ type: 'text', text: '저장했습니다.' }] };
      }
    }
    const reference = stage === 'idea' || stage === 'features';
    const stored = file ? await storeFile(session_id, file, reference, stage === 'idea') : undefined;
    await save(session_id, stage, answers, reference ? undefined : stored, undefined, reference ? stored : undefined);
    return { content: [{ type: 'text', text: '저장했습니다.' }] };
  });
  server.registerTool('prepare_design', { description: 'Prepare a session-specific folder for the agent to create a Base UI React preview. Write Preview.tsx and preview.css there, build it with the returned command, then open the elements step without inspecting the page in a browser.', inputSchema: z.object({ session_id: session }) }, async ({ session_id }) => {
    const path = join(designDir, session_id); await mkdir(path, { recursive: true, mode: 0o700 });
    return { content: [{ type: 'text', text: JSON.stringify({ path, build: `${process.execPath} ${fileURLToPath(new URL('../../dist/tools/scripts/build-design.js', import.meta.url))} ${session_id}` }) }] };
  });
  registerAppTool(server, 'show_ticket_design', {
    description: 'Show up to three built UI options for one ticket as a card in the chat. Use read_flow after the user submits: answers.tickets[ticket] holds the decision (accept or change), the chosen option (only when accepted), feedback (one text; the user names the options in it, none named means all options), image_path, and design_path when accepted.',
    inputSchema: ticketStepSchema,
    _meta: { ui: { resourceUri: uri } },
  }, async args => {
    const step = ticketStep(args);
    for (const option of step.options) await ticketBuild(step.session_id, step.ticket, option.id);
    return { content: [{ type: 'text', text: '사용자의 제출을 기다려 주세요.' }], structuredContent: step };
  });
  // Called by the card to load one option. The built HTML is large, so the model never sees it.
  registerAppTool(server, 'read_ticket_option', {
    description: 'Used by the ticket design card to load one built option. Not for the model.',
    inputSchema: z.object({ session_id: session, ticket: ticketId, option: z.enum(optionIds) }),
    _meta: { ui: { resourceUri: uri, visibility: ['app'] } },
  }, async ({ session_id, ticket, option }) => ({ content: [{ type: 'text', text: JSON.stringify({ html: (await ticketBuild(session_id, ticket, option))['preview.html'].toString(), policy: previewPolicy }) }] }));
  server.registerTool('prepare_ticket_design', { description: 'Prepare one folder per option (a, b, c; at most three) for a ticket. Write Preview.tsx and preview.css in each folder, then run that option\'s build command before show_ticket_design. The build renders the preview once, so an empty screen fails there. Compare the options for fidelity and distinct layouts before presenting the card. To revise an option, edit its files in place and build again.', inputSchema: z.object({ session_id: session, ticket: ticketId, options: z.array(z.enum(optionIds)).min(1).max(3).refine(list => new Set(list).size === list.length) }) }, async ({ session_id, ticket, options }) => {
    const script = fileURLToPath(new URL('../../dist/tools/scripts/build-design.js', import.meta.url));
    const result = {};
    for (const option of options) {
      const path = join(designDir, session_id, `ticket-${ticket}`, option); await mkdir(path, { recursive: true, mode: 0o700 });
      result[option] = { path, build: `${process.execPath} ${script} ${session_id} ticket-${ticket}/${option}` };
    }
    return { content: [{ type: 'text', text: JSON.stringify(result) }] };
  });
  server.registerTool('open_browser_ticket_design', { description: "Fallback for hosts where the show_ticket_design card does not appear or cannot submit. Same arguments as show_ticket_design. Prepares a private local page, then follow the Browser steps procedure of the start-creation skill: open the URL in the in-app browser yourself and call wait_browser_step until it returns submitted.", inputSchema: ticketStepSchema }, async args => ({ content: [{ type: 'text', text: await browserPage(ticketStep(args)) }, { type: 'text', text: OPEN_NEXT }] }));
  server.registerTool('open_browser_step', { description: "Prepare a private local page for the elements step. After this call you must open the returned URL in the host's in-app browser yourself (see the start-creation skill, Browser steps), then call wait_browser_step with that URL until it returns submitted. Do not only show the link. Do not end your turn before the submission.", inputSchema: stepSchema.refine(step => ['mood', 'elements'].includes(step.stage)) }, async step => ({ content: [{ type: 'text', text: await browserPage(step) }, { type: 'text', text: OPEN_NEXT }] }));
  server.registerTool('wait_browser_step', { description: "Wait up to 20 seconds for the user's browser submission. While it returns pending, call it again immediately with the same url. Never end your turn while waiting.", inputSchema: z.object({ url: z.string().url() }) }, async ({ url }) => {
    const token = new URL(url).pathname.split('/')[1], entry = pages.get(token);
    if (!entry || new URL(url).origin !== `http://127.0.0.1:${http?.address()?.port}`) throw new Error('화면을 찾을 수 없습니다.');
    const end = Date.now() + 20000;
    while (!entry.done && Date.now() < end) await new Promise(resolve => setTimeout(resolve, 250));
    return { content: [{ type: 'text', text: entry.done ? JSON.stringify({ status: 'submitted', session_id: entry.step.session_id, stage: entry.step.stage, ticket: entry.step.ticket, decision: entry.decision, next: submittedNext(entry.decision) }) : JSON.stringify({ status: 'pending', next: PENDING_NEXT }) }] };
  });
  server.registerTool('list_flows', { description: 'List saved planning sessions, newest first, so an earlier idea can be continued in a new conversation. Each entry has session_id, updated, the audience and name answers when present, the answered stages, needs_review and done (the summary was confirmed).', inputSchema: z.object({}) }, async () => {
    const files = await readdir(dir).catch(error => { if (error.code === 'ENOENT') return []; throw error; });
    const flows = [];
    for (const file of files.filter(name => /^[0-9a-f-]{36}\.json$/.test(name))) {
      try {
        const id = file.slice(0, -5), state = await read(id), { mtime } = await stat(join(dir, file));
        flows.push({ session_id: id, updated: mtime.toISOString(), audience: state.answers.idea?.audience ?? state.answers.idea?.idea?.slice(0, 60) ?? state.answers.audience?.audience, name: state.draft?.name ?? state.answers.identity?.name, answered: Object.keys(state.answers), needs_review: state.needs_review, done: Boolean(state.answers.summary) });
      } catch {}
    }
    flows.sort((a, b) => b.updated.localeCompare(a.updated));
    return { content: [{ type: 'text', text: JSON.stringify(flows.slice(0, 10)) }] };
  });
  server.registerTool('read_flow', { description: 'Read saved answers and steps requiring reconfirmation for a planning session.', inputSchema: z.object({ session_id: session }) }, async ({ session_id }) => ({ content: [{ type: 'text', text: JSON.stringify(await read(session_id)) }] }));
  server.registerTool('next_ticket_step', {
    description: 'Choose the next macro step for the current ticket from facts read by work-ticket. Read the ticket, its dependencies and project login setup first. Never send paths, secret values, browser contents or credentials. Use the returned step to continue the Markdown instructions.',
    inputSchema: z.object({
      status: z.enum(['todo', 'doing', 'approved', 'done']),
      dependencies_done: z.boolean(),
      ui_change: z.boolean(),
      design_decision: z.enum(['missing', 'change', 'accept']),
      login_required: z.boolean(),
      login_registered: z.boolean(),
      verification_failed: z.boolean(),
      merged: z.boolean(),
    }),
  }, async facts => ({ content: [{ type: 'text', text: JSON.stringify(ticketNext({
    status: facts.status,
    dependenciesDone: facts.dependencies_done,
    uiChange: facts.ui_change,
    designDecision: facts.design_decision,
    loginRequired: facts.login_required,
    loginRegistered: facts.login_registered,
    verificationFailed: facts.verification_failed,
    merged: facts.merged,
  })) }] }));
  // The card's sandbox blocks every outside image unless the resource names the origin. The mood cards show Pexels photos.
  registerAppResource(server, 'flow', uri, { mimeType: RESOURCE_MIME_TYPE }, async () => ({ contents: [{ uri, mimeType: RESOURCE_MIME_TYPE, text: await readFile(new URL('../../dist/client/flow.html', import.meta.url), 'utf8'), _meta: { ui: { csp: { resourceDomains: ['https://images.pexels.com'] } } } }] }));
}
