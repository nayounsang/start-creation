import { readFile } from 'node:fs/promises';
import { aside, fill, message, radios, sectionBlocks, shell, turn, user, work, type Mode } from './preview-kit.js';

// The dev server runs from the app folder. Setup rules and one file per user turn are read on every request.
export const setupFile = '../skills/create-project/SETUP.md';
const setupTurns = ['P1-install-and-sign-up', 'P2-install-and-sign-in', 'P3-repository-visibility', 'P4-setup-result'].map(turn => `../skills/create-project/SETUP/turns/${turn}.md`);

const forms = [['web-server', '웹 + 서버'], ['mobile-server', '모바일 + 서버'], ['web', '웹 (서버 없음)'], ['mobile', '모바일 (서버 없음)']];
const clients = [['Claude Code desktop', 'Claude Code 데스크톱'], ['ChatGPT app (Codex)', 'ChatGPT 앱(Codex)']];
const systems = [['macOS', 'macOS'], ['Windows', 'Windows']];
const pick = (value: string | null, list: string[][]) => list.find(item => item[0] === value)?.[0] ?? list[0][0];


function parseSetup(md: string) {
  const lines = md.split('\n');
  const blocks = sectionBlocks(md, /^## (P\d+)\./);
  const terminal: Record<string, { guide: string; paste: string }> = {};
  for (const line of lines) {
    const cells = line.split('|').map(c => c.trim());
    if (cells.length >= 6 && clients.some(c => c[0] === cells[1]) && systems.some(s => s[0] === cells[2])) terminal[`${cells[1]}|${cells[2]}`] = { guide: cells[3], paste: cells[4] };
  }
  const note = blocks.P1?.[0], p1 = blocks.P1?.[1], p2 = blocks.P2?.[0], visibility = blocks.P3?.[0], p4 = blocks.P4 ?? [];
  return {
    ok: Boolean(note && p1 && p2 && visibility && p4[0] && p4[1]),
    note, p1, p2, visibility, done: p4[0], fail: p4[1], terminal,
    skipLine: md.match(/write its line as `([^`]+)` instead/)?.[1] ?? '- {서비스 이름}: {P1에 쓴 용도 한 줄}',
    failLine: md.match(/still not connected, use `([^`]+)`/)?.[1] ?? '- {서비스 이름}: {P1에 쓴 용도 한 줄}',
    purpose: (name: string) => p1?.match(new RegExp(`\\[${name}\\]\\([^)]*\\): (.+)$`, 'm'))?.[1] ?? ''
  };
}


export async function setupPage(params: URLSearchParams, nav: string) {
  const s = parseSetup((await Promise.all([setupFile, ...setupTurns].map(file => readFile(file, 'utf8')))).join('\n'));
  const form = pick(params.get('form'), forms);
  const client = pick(params.get('client'), clients);
  const system = pick(params.get('os'), systems);
  const server = form.includes('server'), mobile = form.startsWith('mobile');
  const skip = mobile && params.getAll('skip').includes('Expo') ? ['Expo'] : [];
  const fail = params.get('fail') === '1';
  const docker = server && system === 'macOS';
  const broken = docker && params.get('broken') === '1';

  const check = (name: string, value: string, label: string, on: boolean, enabled = true) => `<label class="${enabled ? '' : 'off'}"><input type="checkbox" name="${name}" value="${value}"${on ? ' checked' : ''}${enabled ? '' : ' disabled'}>${label}</label>`;
  const controls = `<form class="controls" method="get" onchange="this.submit()">
    <fieldset><legend>기획 종류</legend>${radios('form', forms, form)}</fieldset>
    <fieldset><legend>사용 중인 앱</legend>${radios('client', clients, client)}</fieldset>
    <fieldset><legend>운영체제</legend>${radios('os', systems, system)}</fieldset>
    <fieldset><legend>중간에 생기는 일</legend>${check('skip', 'Expo', 'Expo 로그인을 건너뜀', skip.includes('Expo'), mobile)}${check('fail', '1', 'GitHub 연결이 안 됨', fail)}${check('broken', '1', 'Docker 설치가 한 번 실패', broken, docker)}</fieldset>
  </form>`;
  const head = `<h1>프로젝트 준비 안내</h1><p class="lede">AI 초안에서 프로젝트 만들기를 선택한 뒤 채팅에 나오는 안내 예시예요. 파일을 저장하면 자동으로 새로고침돼요. 노란 글자는 값이 채워진 자리, 빨간 글자는 채워지지 않은 자리예요.</p>`;
  const wrap = (body: string) => shell('프로젝트 준비 미리보기', nav, head, body);
  if (!s.ok) return wrap(`${controls}<p class="warn">SETUP.md에서 P1~P4 메시지(\`\`\`\`markdown 블록)를 찾지 못했어요.</p>`);

  const term = s.terminal[`${client}|${system}`];
  const values: Record<string, string> = {
    '허용 버튼 이름': '허용',
    '받기 버튼 이름': '받기',
    '붙여넣기 키': term?.paste ?? '',
    '터미널 여는 안내': term && /[가-힣]/.test(term.guide) ? term.guide : '(현재 화면을 보고 AI가 쓰는 터미널 여는 안내)',
    '계정 이름': 'example-user',
    '프로그램 이름': 'Docker'
  };
  const dropP1 = (raw: string) => raw.split('\n').filter(l => !((/^\s+- \[(Supabase|Vercel)\]|^\d+\. Supabase/.test(l)) || (!mobile && /^\s+- \[Expo\]/.test(l)))).join('\n');
  const dropP2 = (raw: string) => {
    const lines = raw.split('\n'), out: string[] = [];
    let skipping = false;
    lines.forEach((line, i) => {
      if (line.startsWith('## ')) { const mac = system === 'macOS'; skipping = ({ Docker: !docker, Supabase: true, Vercel: true, Expo: !mobile, 'Android Studio': !mobile, Xcode: !mobile || !mac, Java: !mobile || !mac } as Record<string, boolean>)[line.slice(3)] ?? false; }
      else if (skipping && line === '' && !/^(\d+\.|\s)/.test(lines[i + 1] ?? '')) skipping = false;
      if (!skipping) out.push(line);
    });
    return out.join('\n');
  };
  const result = (raw: string, mode: Mode) => raw.split('\n').flatMap(line => {
    const name = line.match(/^- (GitHub|Expo):/)?.[1];
    if (!name) return [line];
    if (name === 'Expo' && !mobile) return [];
    const other = skip.includes(name) ? s.skipLine : fail && name === 'GitHub' ? s.failLine : '';
    return other ? [fill(other, { '서비스 이름': name, 'P1에 쓴 용도 한 줄': s.purpose(name) }, mode)] : [line];
  }).join('\n');

  const compose = (raw: string, mode: Mode) => fill(raw, values, mode);
  const mNote = message('P1', '설치 안내', m => compose(s.note, m));
  const m1 = message('P1', '가입 안내', m => compose(dropP1(s.p1), m));
  // This placeholder sits inside a code block, where the highlight tag would show as text.
  const m2 = message('P2', '환경 설정과 로그인', m => compose(dropP2(s.p2).replaceAll('{brew 경로}', '/opt/homebrew/bin/brew'), m));
  const choice = message('P3', '코드 공개 범위', m => compose(s.visibility, m));
  const mFail = message('P2', '설치가 안 됐고 원인을 못 찾았을 때', m => compose(s.fail, m));
  const mDone = message('P4', '결과', m => compose(result(s.done, m), m));

  const start = work('프로젝트 만들기 시작: SKILL.md 3단계부터 (사용자 답을 기다리지 않고 같은 AI 턴에서 이어짐)');
  const chat = [
    turn(1, [mNote.html, work('필요한 프로그램 설치 (AI가 직접 실행)'), m1.html]),
    user('다 했어요'),
    turn(2, [m2.html]),
    skip.length ? user(`다 했어요. ${skip.join(', ')} 로그인은 지금 안 할래요`, true) : user('다 했어요'),
    ...(broken
      ? [turn(3, [work('설치 확인 (AI가 직접 실행) → Docker가 아직 실행되지 않음'), mFail.html]), user('터미널에 암호를 넣으라는 말이 그대로 있어요', true), turn(4, [aside('AI가 답을 보고 다음 안내를 이어감 (이 문구는 SETUP.md에 없음)'), work('설치와 로그인 확인 (AI가 직접 실행)'), choice.html])]
      : [turn(3, [work('설치와 로그인 확인 (AI가 직접 실행)'), choice.html])]),
    user('공개', true),
    turn(broken ? 5 : 4, [mDone.html, start])
  ].join('');
  const missing = [mNote, m1, m2, choice, mDone, ...(broken ? [mFail] : [])].reduce((n, m) => n + (m.rendered.match(/class="missing"/g)?.length ?? 0), 0);
  return wrap(`${controls}${missing ? `<p class="warn">채워지지 않은 자리가 ${missing}개 있어요. 빨간 글자를 확인해 주세요.</p>` : ''}<main class="chat">${chat}</main>`);
}
