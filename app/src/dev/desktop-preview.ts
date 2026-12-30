import { readFile } from 'node:fs/promises';
import { aside, message, radios, sectionBlocks, shell, turn, user, work } from './preview-kit.js';

// DESKTOP.md is read on every request, so edits show up on reload.
export const desktopFile = '../skills/start-creation/DESKTOP.md';

const apps = [['all', '둘 다 보임'], ['Claude', 'Claude만'], ['Codex', 'Codex만']];
const systems = [['all', '둘 다 보임'], ['macOS', 'macOS'], ['Windows', 'Windows']];
const pick = (value: string | null, list: string[][]) => list.find(item => item[0] === value)?.[0] ?? list[0][0];

// The two filters mirror the rules at the top of DESKTOP.md: drop the app the user did not name, and the other system's line.
function dropApp(raw: string, app: string) {
  if (app === 'all') return raw;
  let skipping = false;
  return raw.split('\n').filter(line => {
    if (line.startsWith('## ')) { const name = line.match(/^## (Claude|Codex)$/)?.[1]; skipping = Boolean(name) && name !== app; }
    return !skipping;
  }).join('\n');
}
// A dropped system line takes its deeper-indented sub-lines with it.
function dropSystem(raw: string, system: string) {
  if (system === 'all') return raw;
  let skipFrom = -1;
  return raw.split('\n').filter(line => {
    const indent = line.length - line.trimStart().length;
    if (skipFrom >= 0) { if (line.trim() === '' || indent > skipFrom) return false; skipFrom = -1; }
    const name = line.match(/^\s+- (macOS|Windows):/)?.[1];
    if (name && name !== system) { skipFrom = indent; return false; }
    return true;
  }).join('\n');
}

export async function desktopPage(params: URLSearchParams, nav: string) {
  const app = pick(params.get('app'), apps), system = pick(params.get('os'), systems);
  const controls = `<form class="controls" method="get" onchange="this.submit()">
    <fieldset><legend>사용자가 말한 앱</legend>${radios('app', apps, app)}</fieldset>
    <fieldset><legend>사용자가 말한 운영체제</legend>${radios('os', systems, system)}</fieldset>
  </form>`;
  const head = `<style>.md img{max-width:100%;height:auto}</style><h1>앱 설치 안내</h1><p class="lede">웹 채팅처럼 Codex·Claude Code 밖에서 시작한 사용자에게 보내는 메시지예요. DESKTOP.md의 D1을 마크다운으로 렌더링한 화면이고, 파일을 저장하면 자동으로 새로고침돼요. 위 선택은 사용자가 이미 앱이나 운영체제를 말했을 때 AI가 줄이는 부분을 보여줘요.</p>`;
  const d1 = sectionBlocks(await readFile(desktopFile, 'utf8'), /^## (D\d+)\./).D1?.[0];
  if (!d1) return shell('앱 설치 안내 미리보기', nav, head, `${controls}<p class="warn">DESKTOP.md에서 D1 메시지(\`\`\`\`markdown 블록)를 찾지 못했어요.</p>`);
  const m = message('D1', '앱 설치와 시작 (한 메시지)', () => dropSystem(dropApp(d1, app), system));
  const chat = [
    user('https://github.com/nayounsang/start-creation/blob/main/INSTALL.md 이거 쓰고 싶어요. 퇴근 후 5분 안에 할 일을 정리하는 서비스를 만들래요.'),
    turn(1, [m.html, work('웹 채팅의 AI는 여기까지만 해요. 이 메시지는 한 번만 보내요. 아이디어는 묻지 않아요.')]),
    aside('사용자가 앱을 설치하고 처음 보낸 메시지를 앱에 다시 보내면, 앱 안의 AI가 INSTALL.md로 이어서 설치하고 안내해요.')
  ].join('');
  return shell('앱 설치 안내 미리보기', nav, head, `${controls}<main class="chat">${chat}</main>`);
}
