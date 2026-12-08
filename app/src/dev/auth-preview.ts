import { readFile } from 'node:fs/promises';
import { aside, fill, message, radios, sectionBlocks, shell, turn, user, work } from './preview-kit.js';

// The dev server runs from the app folder. AUTH.md is read on every request, so edits show up on reload.
export const authFile = '../skills/work-ticket/AUTH.md';

const methods = [['google', '구글', '구글'], ['apple', '애플', '애플'], ['kakao', '카카오', '카카오']];
const systems = [['macOS', 'macOS'], ['Windows', 'Windows']];
const clients = [['claude', 'Claude Code 데스크톱'], ['codex', 'ChatGPT 앱(Codex)']];
const kakaoStates = [['pending', '카카오 승인 대기 중'], ['approved', '카카오 승인됨'], ['refused', '카카오 승인 거절']];
const pick = (value: string | null, list: string[][]) => list.find(item => item[0] === value)?.[0] ?? list[0][0];

// Keeps only the `##` sections of the chosen methods; the text outside sections always stays.
function keepSections(raw: string, chosen: string[]) {
  const names = Object.fromEntries(methods.map(([id, , title]) => [title, id]));
  let keep = true;
  return raw.split('\n').filter(line => {
    const title = line.match(/^## (.+)$/)?.[1];
    if (title) keep = !(title in names) || chosen.includes(names[title]);
    else if (!line.startsWith(' ') && !/^\d+\./.test(line) && line !== '' && !line.startsWith('```')) keep = true;
    return keep;
  }).join('\n');
}

export async function authPage(params: URLSearchParams, nav: string) {
  const md = await readFile(authFile, 'utf8');
  const [l0, l1, l2, l3] = sectionBlocks(md, /^## (Development)$/).Development ?? [];
  const chosen = methods.map(m => m[0]).filter(id => params.has('m') ? params.getAll('m').includes(id) : id === 'google' || id === 'kakao');
  const system = pick(params.get('os'), systems);
  const kakao = pick(params.get('kakao'), kakaoStates);
  const mac = system === 'macOS';
  const client = pick(params.get('client'), clients);
  const off = params.get('off') === '1';
  const failed = params.get('fail') === '1';

  const checks = methods.map(([id, label]) => `<label><input type="checkbox" name="m" value="${id}"${chosen.includes(id) ? ' checked' : ''}>${label}</label>`).join('');
  const controls = `<form class="controls" method="get" onchange="this.submit()">
    <fieldset><legend>고른 로그인</legend>${checks}</fieldset>
    <fieldset><legend>사용 중인 앱</legend>${radios('client', clients, client)}</fieldset>
    <fieldset><legend>운영체제</legend>${radios('os', systems, system)}</fieldset>
    <fieldset><legend>중간에 생기는 일</legend><label><input type="checkbox" name="off" value="1"${off ? ' checked' : ''}>앱 안 브라우저 기능이 꺼져 있음</label><label><input type="checkbox" name="fail" value="1"${failed ? ' checked' : ''}>파일이나 복사한 값을 못 받음</label></fieldset>
    <fieldset><legend>카카오 상태</legend>${radios('kakao', kakaoStates, kakao)}</fieldset>
  </form>`;
  const head = `<h1>로그인 앱 등록 안내</h1><p class="lede">로그인 티켓을 작업할 때 AI가 보내는 메시지예요. AUTH.md의 "Development" 메시지 L0(브라우저 기능이 꺼져 있을 때), L1(콘솔 로그인), L2(비밀 값 받기), L3(값을 못 받았을 때)를 렌더링했어요. 앱 등록 자체는 AI가 브라우저에서 해요. 파일을 저장하면 자동으로 새로고침돼요. 노란 글자는 값이 채워진 자리, 빨간 글자는 채워지지 않은 자리예요. 회색 상자는 AUTH.md에 문구가 없는 AI의 작업이나 예시예요.</p>`;
  const wrap = (body: string) => shell('로그인 앱 등록 미리보기', nav, head, body);
  if (!l0 || !l1 || !l2 || !l3) return wrap(`${controls}<p class="warn">AUTH.md의 "Development"에서 L0~L3 메시지(\`\`\`\`markdown 블록)를 찾지 못했어요.</p>`);
  if (!chosen.length) return wrap(`${controls}<p class="warn">로그인 방식을 하나 이상 골라 주세요.</p>`);

  const values: Record<string, string> = {
    'Codex: 설정 → \'Computer Use\'를 켜는 순서 / Claude Code 데스크톱: 브라우저 창을 보이게 하는 키(맥 Command+Shift+B, 윈도우 Ctrl+Shift+B) 또는 옆 창의 지구본 버튼': client === 'codex' ? "Codex 설정에서 'Computer Use'를 켜 주세요." : `${mac ? 'Command+Shift+B' : 'Ctrl+Shift+B'}를 누르거나, 옆 창의 지구본 버튼을 눌러 브라우저 창이 보이게 해 주세요.`,
    '허용 버튼 이름': '허용',
    '편집기 이름': mac ? '텍스트 편집기' : '메모장',
    '파일 위치': '바탕화면 → {프로젝트} → supabase → .env',
    '붙여넣기 키': mac ? '`Command` + `V`' : '`Ctrl` + `V`',
    '저장 키': mac ? '`Command` + `S`' : '`Ctrl` + `S`',
  };
  const m0 = message('L0', '앱 안 브라우저 켜기', mode => fill(l0, values, mode));
  const m1 = message('L1', '콘솔 로그인', mode => fill(keepSections(l1, chosen), values, mode));
  const m2 = message('L2', '비밀 값 받기', mode => fill(keepSections(l2, chosen), values, mode));
  // The variable name sits inside backticks, where the fill highlight would show as text.
  const variable = `SUPABASE_AUTH_EXTERNAL_${(chosen.includes('kakao') ? 'kakao' : chosen[0]).toUpperCase()}_CLIENT_SECRET`;
  const m3 = message('L3', '값을 못 받았을 때', mode => fill(l3.replace('{변수 이름}', variable), values, mode));
  const names = chosen.map(id => methods.find(x => x[0] === id)![1]);
  const ready = names.filter(n => n !== '카카오' || kakao !== 'pending');
  const doneLine = kakao === 'refused' && chosen.includes('kakao')
    ? `예시) 이제 ${names.join(', ')}로 로그인할 수 있어요. 카카오가 이메일 제공을 승인하지 않아서, 카카오로 가입하면 처음 한 번 이메일을 직접 입력받아요.`
    : `예시) 이제 ${ready.join(', ')}로 로그인할 수 있어요.${chosen.includes('kakao') && kakao === 'pending' ? ' 카카오는 승인이 끝나면 바로 켤게요. 그동안 다른 로그인부터 쓸 수 있어요.' : ''}`;
  const transfers = [
    ...(chosen.some(id => id !== 'kakao') ? [work('비밀 값 파일을 내려받아 supabase/.env에 넣기 (값은 보지 않음)')] : []),
    ...(chosen.includes('kakao') ? [work('복사한 카카오 값을 supabase/.env에 넣고 클립보드 비우기 (값은 보지 않음)')] : []),
  ];
  const chat = [
    ...(off ? [turn(0, [work('앱 안 브라우저 도구 확인 → 쓸 수 없음'), m0.html]), user('다 했어요')] : []),
    turn(1, [work('앱 안 브라우저 도구 확인 → 쓸 수 있음'), work('supabase/config.toml에 고른 로그인 설정 추가, 빈 supabase/.env 만들기 (AI가 직접 실행)'), work(`앱 안의 브라우저에 ${names.join(', ')} 콘솔 열기 (AI가 직접 실행)`), m1.html]),
    user('다 했어요'),
    turn(2, [work(`브라우저에서 ${names.join(', ')} 앱 등록, 콜백 주소 입력 (AI가 직접 실행)`), ...(chosen.includes('kakao') ? [work('카카오 개인 개발자 비즈 앱 전환 신청 (AI가 직접 실행)')] : []), ...(chosen.includes('kakao') ? [work('카카오 REST API 키 창에 주소를 저장한 뒤, 화면을 보지 않고 창 다시 열기 (AI가 직접 실행)')] : []), work('비밀 값이 나오기 직전 화면에서 멈춤'), m2.html]),
    user('다 했어요'),
    ...(failed ? [turn(3, [...transfers, work('값을 받지 못함'), work(`supabase/.env를 ${mac ? '텍스트 편집기로' : '메모장으로'} 열기 (AI가 직접 실행)`), m3.html]), user('다 했어요')] : []),
    turn(failed ? 4 : 3, [
      ...(failed ? [] : transfers),
      work('값이 모두 들어갔는지 확인, 로컬 Supabase 다시 시작'), work(`실행 중인 앱에서 ${ready.join(', ')} 로그인 직접 확인`), ...(chosen.includes('kakao') && kakao === 'pending' ? [work('카카오 코드는 넣어 두고 승인 대기로 티켓에 기록')] : []), aside(doneLine)]),
  ].join('');
  const missing = [...(off ? [m0] : []), m1, m2, ...(failed ? [m3] : [])].reduce((n, m) => n + (m.rendered.match(/class="missing"/g)?.length ?? 0), 0);
  return wrap(`${controls}${missing ? `<p class="warn">채워지지 않은 자리가 ${missing}개 있어요. 빨간 글자는 AI가 보낼 때 각 서비스의 공식 화면을 보고 채우는 자리예요.</p>` : ''}<main class="chat">${chat}</main>`);
}
