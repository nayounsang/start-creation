import { makeDraftExamples } from './draftExamples.js';
import { createServer } from 'node:http';
import { readFile, stat, readdir, mkdir, copyFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import { desktopFile, desktopPage } from './desktop-preview.js';
import { setupFile, setupPage } from './setup-preview.js';
import { authFile, authPage } from './auth-preview.js';
import { ideaStep, draftSchema } from '../server/idea.js';
import { moodPresets } from '../client/stages/moods.js';

process.chdir(fileURLToPath(new URL('../../../', import.meta.url)));
const id = '5c576984-7502-48ed-9f2e-eb33d214b723';
const input = (id, label, value = '', required = true) => ({ id, label, kind: 'textarea', value, required });
const choice = (id, label, options, value) => ({ id, label, kind: 'choice', options: options.map(([value, label, photo, colors]) => ({ value, label, photo, colors })), value });
const grouped = (group, fields) => fields.map(f => ({ ...f, group }));
const whenPublic = fields => fields.map(f => ({ ...f, show_when: { field: 'purpose', equals: 'public' } }));
const purposeOptions = [['personal', '개인용 — 나만 사용'], ['public', '공개 서비스 — 누구나 사용']];
const formOptions = [['web','웹 — 링크로 열어 사용해요. 정보 탐색이나 예약처럼 설치 없이 사용하는 서비스에 적합해요.'], ['mobile','모바일 앱 — 휴대폰에 설치해요. 카메라 촬영이나 위치 알림 등 휴대폰 기능을 자주 사용할 때 적합해요.'], ['desktop','데스크톱 앱 — 컴퓨터에 설치해요. 컴퓨터 내 파일이나 하드웨어를 제어할 때 적합해요.']];
const loginOptions = [['needed', '필요해요'], ['none', '필요 없어요']];
const check = (id, label, hint, value = '') => ({ id, label, kind: 'choice', required: false, hint, value, options: [{ value: 'yes', label }], show_when: { field: 'login', equals: 'needed' } });
const loginMethods = [check('google', '구글', '가장 많이 쓰여요.', 'yes'), check('kakao', '카카오', '카카오의 승인이 필요해서, 쓸 수 있을 때까지 며칠 걸릴 수 있어요.'), check('apple', '애플', '애플 개발자 계정(연 99달러)이 필요해요.')];
const colors = ['#f5f0e8', '#302820', '#a64f28'];
const ticketOptions = [{ id: 'a', name: '목록 중심', summary: '한 줄씩 빠르게 훑어봐요.' }, { id: 'b', name: '카드 중심', summary: '큰 카드로 한눈에 봐요.', revised: true }, { id: 'c', name: '표 중심', summary: '많은 항목을 비교해요.' }];
const draftExamples = makeDraftExamples(id);
const examples = {
  idea: { ...ideaStep, next: '미리보기에서는 입력을 저장하지 않고 서비스 예시를 보여드려요.' },
  draft: { title: draftExamples[0].name, description: '', fields: [], draft: draftExamples[0], debug: draftExamples },
  audience: { title: '이 서비스를 가장 먼저 써봤으면 하는 사람은 누구인가요?', description: '답변은 마지막 확인 화면에서 바꿀 수 있어요.', next: '다음은 문제와 핵심 기능을 정해요.', fields: [{ ...choice('purpose', '용도', purposeOptions, 'personal'), hint: '이 서비스를 나만 쓸지, 누구나 쓸 수 있게 할지 골라 주세요.' }, { ...input('audience', '대상'), hint: '누가 쓰는지 알면 그 사람에게 맞게 만들 수 있어요.', placeholder: '예: 강원도에 거주하는 30대 남성 게임 기획자' }] },

  features: { title: '그 사람의 문제와 해결 방법을 알려주세요', description: '먼저 그 사람이 겪는 문제를 적고, 그 문제를 해결할 핵심 기능을 적어주세요.\n\n비슷한 서비스:\n- [Todoist](https://todoist.com): 할 일을 모아 관리해요.\n- [TickTick](https://ticktick.com): 할 일과 습관을 함께 기록해요.', next: '다음은 서비스 이름과 형태를 정해요.', fields: [{ ...input('problem', '그 사람이 어떤 문제를 겪고 있나요?', ''), placeholder: '예: 해야 할 일을 정리하기 어려워요.' }, ...[1, 2, 3].map(n => input(`feature_${n}`, `핵심 기능 ${n}`, '', false)), { ...input('free_description', '자유 설명 (선택)', '', false), placeholder: '서비스에 대해 자유롭게 설명해 주세요. 만들게 된 계기, 참고하는 서비스, 꼭 지키고 싶은 조건(예: 가입 없이 쓰고 싶어요)처럼 제가 알아 두면 좋은 배경을 적어 주세요.' }] },
  mood: { title: '서비스 화면은 어떤 분위기였으면 하나요?', description: '카드는 색감과 분위기를 고르는 참고 자료입니다. 따뜻하고 포근한 스타일을 추천해요. 편안한 느낌을 줄 수 있어요.', next: '다음은 화면 요소를 확인해요.', fields: [{ ...choice('mood', '마음에 드는 분위기', Object.entries(moodPresets).map(([photo, p]) => [photo, p.name, photo, p.colors]), 'cafe'), required: false }, { ...input('custom_mood', '맘에 안드나요? 원하는 분위기를 직접 설명해 주세요', '', false), placeholder: '말로 설명해 주시거나 레퍼런스 서비스 링크를 줘도 좋습니다.' }] },
  elements: { title: '이런 화면 요소는 어떠세요?', description: '이런 느낌의 화면이 나올 거예요. 기능이 아닌 시각적 감성을 확인해 주세요.', next: '다음은 서비스를 공개할 때 쓸 연락처를 입력해요.', colors, fields: [choice('decision', '화면 요소', [['accept', '좋아요'], ['change', '바꾸고 싶어요']], 'accept'), input('feedback', '의견을 알려주세요', '', false)] },
  ticket_design: { ticket: '001', title: '어떤 화면으로 구현할까요?', description: '할 일 기록하기 기능의 화면이에요.', next: '다음은 고른 안으로 화면을 만들어요.', options: ticketOptions, fields: [choice('decision', '시안', [['accept', '지금 선택한 안이 좋아요'], ['change', '맘에 드는 게 없어요']], 'accept'), { ...choice('choice', '고른 안', ticketOptions.map(o => [o.id, o.name]), 'a'), required: false }, { ...input('feedback', '의견을 알려주세요', '', false), hint: '특정 안만 말하려면 "A안"처럼 적어 주세요. 안을 적지 않으면 모든 안에 대한 의견으로 받아요.' }] },
  identity: { purpose: 'public', title: '서비스 이름과 형태를 정해볼까요?', description: '링크로 열 수 있는 웹을 추천해요. 설정만 하면 모든 개발은 AI가 할 수 있어요.', next: '다음은 서비스의 분위기를 골라요.', fields: [{ id:'name', label:'서비스 이름', kind:'text', value:'하루 한 걸음' }, choice('form', '서비스 형태', formOptions, 'web')] },
  operator: { title: '서비스를 공개할 때 쓸 연락처를 알려주세요', description: '서비스 이용자가 직접 연락할 때 쓰는 정보예요.', next: '다음은 로그인 방식을 정해요.', fields: [{ id: 'operator_email', label: '문의 이메일', kind: 'text', required: false, placeholder: 'help@example.com' }, { id: 'operator_phone', label: '문의 전화번호', kind: 'text', required: false, placeholder: '02-1234-5678' }, { id: 'operator_address', label: '사업장 또는 연락용 주소', kind: 'text', required: false }, { id: 'business_info', label: '사업자 정보', kind: 'textarea', required: false, placeholder: '상호, 대표자, 사업자등록번호 등' }] },
  login: { title: '로그인 방식을 정해요', description: '로그인은 핵심 기능으로 만들어요.', next: '다음은 만들 내용을 최종 확인해요.', form: 'mobile', fields: [{ ...choice('login', '로그인이 필요한가요?', loginOptions, 'needed'), hint: '회원이 필요하거나 특정 유저만 사용 가능하거나 다른 서비스의 유저 정보를 얻으려면 필요해요.\n제 판단은 로그인이 필요해 보여요.' }, ...loginMethods] },
  summary: { title: '이런 서비스를 만들게요', description: '내용을 살펴보고 필요하면 수정해 주세요.', next: '다음은 프로젝트에 필요한 준비를 해요.', fields: [...grouped('누가 쓰나요', [choice('purpose','용도',purposeOptions,'public'),input('audience','대상','할 일을 정리하고 싶은 사람')]),...grouped('문제와 핵심 기능', [input('problem','문제','할 일을 정리하기 어려움'),input('feature_1','핵심 기능 1','오늘 할 일을 기록'),input('feature_2','핵심 기능 2','',false),input('feature_3','핵심 기능 3','',false),input('free_description','자유 설명 (선택)','퇴근 후 5분 안에 쓸 수 있어야 해요.',false)]),...grouped('이름과 형태', [input('name','이름','하루 한 걸음'),choice('form','형태',formOptions,'web')]),...grouped('분위기', [input('mood','분위기',moodPresets.cafe.name)]),...grouped('운영자 정보', whenPublic([input('operator_email','문의 이메일','help@example.com',false),input('operator_phone','문의 전화번호','',false),input('operator_address','사업장 또는 연락용 주소','',false),input('business_info','사업자 정보','',false)])),...grouped('로그인', [choice('login','로그인',loginOptions,'needed'),...loginMethods])] },
};
const labels = { audience:'대상', features:'문제와 핵심 기능', identity:'이름과 형태', mood:'무드보드', elements:'화면 요소', operator:'운영자 정보', login:'로그인', summary:'최종 확인' };
const sourceFiles = async dir => (await Promise.all((await readdir(dir, { withFileTypes: true })).map(entry => entry.isDirectory() ? sourceFiles(`${dir}/${entry.name}`) : `${dir}/${entry.name}`))).flat();
const version = async () => (await Promise.all(['src/index.html', setupFile, authFile, desktopFile, ...await sourceFiles('src/client'), ...await sourceFiles('design-example')].map(f => stat(f)))).map(s => s.mtimeMs).join('-');
const nav = `<nav aria-label="미리보기 단계"><strong>화면 미리보기</strong> <a href="/desktop/">앱 설치 안내</a> <a href="/idea/">사용자 요청 질문지</a> <a href="/draft/">AI 초안</a> <a href="/setup/">프로젝트 준비</a> <a href="/ticket_design/">기능별 시안</a> <a href="/auth/">로그인 앱 등록</a></nav><style>body>nav{display:flex;align-items:center;gap:6px;flex-wrap:wrap;border-bottom:1px solid #dce1dd;padding-bottom:20px;margin-bottom:40px}body>nav strong{margin-right:12px;color:#626b65;font-size:.8rem}body>nav a{padding:7px 10px;border-radius:8px;color:#56635b;font-size:.85rem;text-decoration:none}body>nav a:hover{background:#e9eeea;color:#202321}body>nav a[aria-current=page]{background:#e3ede6;color:#315e4b;font-weight:650}</style><script>document.querySelectorAll('nav a').forEach(a=>{if(a.pathname===location.pathname)a.setAttribute('aria-current','page')});let version; setInterval(async()=>{try{const next=await (await fetch('/version')).text(); if(version && next!==version) location.reload(); version=next;}catch{}},1500)</script>`;
let builtVersion, previewVersion, ticketVersion;
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/version') { res.end(await version()); return; }
    if (req.method === 'GET' && url.pathname === '/') { res.writeHead(302, { Location: '/idea/' }).end(); return; }
    if (req.method === 'GET' && url.pathname === '/desktop') { res.writeHead(302, { Location: '/desktop/' }).end(); return; }
    if (req.method === 'GET' && url.pathname === '/desktop/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }).end(await desktopPage(url.searchParams, nav)); return; }
    if (req.method === 'GET' && url.pathname === '/auth') { res.writeHead(302, { Location: '/auth/' }).end(); return; }
    if (req.method === 'GET' && url.pathname === '/auth/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }).end(await authPage(url.searchParams, nav)); return; }
    if (req.method === 'GET' && url.pathname === '/setup') { res.writeHead(302, { Location: '/setup/' }).end(); return; }
    if (req.method === 'GET' && url.pathname === '/setup/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }).end(await setupPage(url.searchParams, nav)); return; }
    const [, stage, route = '', option = ''] = url.pathname.split('/');
    if (!examples[stage]) { res.writeHead(404).end(); return; }
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'GET' && stage === 'ticket_design' && route === 'preview' && /^[abc]$/.test(option)) {
      // Each option is built from its own sample screen in design-example/ticket.
      const current = await version();
      if (ticketVersion !== current) {
        for (const key of ['a', 'b', 'c']) {
          const path = `.generated/${id}/ticket-001/${key}`; await mkdir(path, { recursive: true });
          await Promise.all(['Preview.tsx', 'preview.css'].map(name => copyFile(`design-example/ticket/${key}/${name}`, `${path}/${name}`)));
          const result = spawnSync(process.execPath, ['dist/tools/scripts/build-design.js', id, `ticket-001/${key}`], { encoding: 'utf8' });
          if (result.status !== 0) throw new Error(result.stderr);
        }
        ticketVersion = current;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: https:; font-src data: https:" }).end(await readFile(`.generated/${id}/ticket-001/${option}/preview.html`)); return;
    }
    if (req.method === 'GET' && stage === 'elements' && route === 'preview') {
      const current = await version();
      if (previewVersion !== current) {
        const path = `.generated/${id}`; await mkdir(path, { recursive: true });
        await Promise.all(['Preview.tsx', 'preview.css'].map(name => copyFile(`design-example/${name}`, `${path}/${name}`)));
        const result = spawnSync(process.execPath, ['dist/tools/scripts/build-design.js', id], { encoding: 'utf8' });
        if (result.status !== 0) throw new Error(result.stderr);
        previewVersion = current;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: https:; font-src data: https:" }).end(await readFile(`.generated/${id}/preview.html`)); return;
    }
    if (req.method === 'GET' && route === 'step') { const order = Object.keys(labels); res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ session_id: id, stage, ...examples[stage], ...(stage === 'ticket_design' || ['idea', 'draft'].includes(stage) ? {} : { progress: { index: order.indexOf(stage) + 1, total: order.length } }) })); return; }
    if (req.method === 'POST' && stage === 'draft' && route === 'validate') {
      res.setHeader('Content-Type', 'application/json');
      let body = '';
      req.setEncoding('utf8');
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 500000) { res.writeHead(413).end(JSON.stringify({error:'초안이 너무 커요.'})); return; }
      }
      let value;
      try { value = JSON.parse(body); }
      catch { res.writeHead(400).end(JSON.stringify({error:'JSON 문법을 확인해 주세요.'})); return; }
      const result = draftSchema.safeParse(value);
      if (!result.success || !['personal','public'].includes(value.purpose)) {
        const field = result.success ? 'purpose' : result.error.issues[0].path.join('.');
        res.writeHead(400).end(JSON.stringify({error:field+' 값을 확인해 주세요.'})); return;
      }
      res.end(JSON.stringify({...result.data, purpose:value.purpose, revision:id})); return;
    }
    if (req.method === 'POST' && route === 'submit') { res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"ok":true}'); return; }
    if (req.method === 'GET' && !route) {
      const current = await version();
      if (builtVersion !== current) { const result = spawnSync(process.execPath, ['dist/tools/scripts/build.js'], { encoding: 'utf8' }); if (result.status !== 0) throw new Error(result.stderr); builtVersion = current; }
      const html = (await readFile('dist/client/browser.html', 'utf8')).replace('<body>', ['idea', 'draft'].includes(stage) ? '<body>' : `<body>${nav}`).replace('답변을 저장했어요', '미리보기 제출 완료').replace('이 탭을 닫고 대화로 돌아가 주세요. 다음 단계를 준비하고 있어요.', '미리보기에서는 답변을 저장하지 않습니다. 위 메뉴에서 다른 화면을 열 수 있어요.');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html); return;
    }
    res.writeHead(404).end();
  } catch (error) { res.writeHead(500, { 'Content-Type': 'text/plain' }).end(error.message); }
});
server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => console.log(`미리보기: http://127.0.0.1:${(server.address() as import('node:net').AddressInfo).port}/`));
