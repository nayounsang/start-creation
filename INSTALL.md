# start-creation 설치 (AI용)

이 문서는 사용자의 AI(Codex 또는 Claude Code Desktop)가 읽고 설치합니다. 데스크톱 앱의 일반 채팅에서 읽고 있다면 설치하지 않습니다. ChatGPT는 왼쪽 위 ChatGPT 메뉴의 Codex, Claude는 사이드바 상단의 `</>`(Code) 버튼을 해당 앱의 캡처(`skills/start-creation/DESKTOP.md`의 해당 이미지)와 함께 안내합니다. 해당 모드에서 새 대화에 처음 보낸 설치 요청과 아이디어를 그대로 붙여 넣도록 안내한 뒤 멈춥니다. 웹 채팅 등 그 밖의 환경에서는 아무것도 설치하지 말고 `https://github.com/nayounsang/start-creation/blob/main/skills/start-creation/DESKTOP.md`를 읽고 따릅니다. 사용자가 이 문서의 링크를 주며 start-creation을 쓰고 싶다고 하면 설치를 요청한 것으로 보고, 요청이 있을 때만 진행합니다. 업데이트를 요청하면 "업데이트" 절(Windows는 "Windows 업데이트와 제거")만 따릅니다. 바꾼 내용은 마지막에 알립니다. 위에서 아래로 실행하고, 각 단계의 확인이 통과해야 다음으로 넘어갑니다. 설정 파일은 이 문서의 명령으로만 고칩니다. 파일 전체를 다시 쓰거나 다른 서버 항목을 지우지 않습니다.

1~7단계는 macOS 기준입니다. 1단계는 프로젝트와 상관없이 처음에 필요한 기반 도구이고, `start-creation` 스킬이 시작할 때 같은 확인을 다시 합니다. Windows는 맨 아래 "Windows" 절의 같은 번호 단계를 대신 따릅니다. 사용하는 앱의 항목만 등록하고, 둘 다 쓰면 둘 다 등록합니다.

## 1. 기반 도구

프로젝트와 상관없이 처음에 필요한 도구입니다. 확인해서 없는 것만 설치합니다. `start-creation` 스킬도 시작할 때 이 확인을 다시 하고, 빠진 것이 있으면 여기 방법으로 설치합니다. Node는 2단계, pnpm은 3단계, `codex`는 4단계에서 다룹니다. 로그인은 하지 않습니다. 로그인은 프로젝트를 만들 때 `create-project`가 합니다.

먼저 Homebrew를 확인합니다. Homebrew가 없는 Mac에서 `git --version`이나 `python3 --version`을 먼저 실행하면 Xcode 명령줄 도구 설치 창이 갑자기 뜰 수 있으므로, Homebrew가 있다고 확인된 뒤에만 나머지를 확인합니다.

```sh
BREW=$(command -v brew || ls /opt/homebrew/bin/brew /usr/local/bin/brew 2>/dev/null | head -1)
echo "${BREW:-brew 없음}"
```

없으면 아래 "Homebrew가 없을 때"를 따릅니다. 있으면 다음을 확인합니다.

```sh
eval "$("$BREW" shellenv)"
git --version
source ~/.nvm/nvm.sh && nvm --version
python3 --version
gh --version
betterleaks --version
osv-scanner --version
```

| 도구 | 없으면 |
| --- | --- |
| git | `brew install git` |
| nvm | `touch ~/.zshrc`를 먼저 실행한 뒤 [공식 안내](https://github.com/nvm-sh/nvm)를 따릅니다. 새 Mac에는 이 파일이 없어 설치 스크립트가 설정을 쓰지 못합니다. |
| Python 3 | `brew install python` |
| gh | `brew install gh` (로그인은 하지 않습니다) |
| Betterleaks | `brew install betterleaks` |
| OSV-Scanner | `brew install osv-scanner` |

설치가 하나라도 필요하면 설치하기 전에 아래 메시지를 한 번 보냅니다. `{허용 버튼 이름}`은 지금 화면에 보이는 이름으로 바꿉니다. 모두 있으면 아무 말도 하지 않습니다. 설치한 뒤에는 위 확인을 다시 실행해 모두 통과해야 다음 단계로 넘어갑니다.

````markdown
필요한 프로그램을 설치할게요. 몇 분 걸려요.

1. 컴퓨터가 허용을 물으면 '{허용 버튼 이름}' 버튼을 눌러 주세요.
2. 컴퓨터 암호를 물으면 직접 입력해 주세요. 저는 암호를 볼 수 없어요.
````

### Homebrew가 없을 때

공식 설치 스크립트는 컴퓨터 암호를 묻습니다. AI의 셸에는 입력창이 없어 끝낼 수 없을 수 있으므로, 사용자의 터미널에서 설치하게 합니다. 아래 메시지를 보내고 사용자의 답을 기다립니다. `{터미널 여는 안내}`와 `{붙여넣기 키}`는 `skills/create-project/SETUP.md`의 "Pick the terminal wording" 표에서 사용 중인 앱의 macOS 행을 씁니다. 저장소를 아직 받기 전이면 `https://github.com/nayounsang/start-creation/blob/main/skills/create-project/SETUP.md`를 읽습니다. 사용자가 답하면 `BREW`를 다시 구하고 확인한 뒤, 위 표대로 나머지를 설치합니다. 이 컴퓨터에는 Homebrew가 이미 있어 이 흐름은 깨끗한 Mac에서 시험하지 못했습니다.

````markdown
프로그램을 설치하는 도구(Homebrew)가 먼저 필요해요. 설치에는 '터미널'이 필요해요. 터미널은 글자만 나오는 창이에요.

1. {터미널 여는 안내}
2. 아래 한 줄을 복사해서 터미널에 붙여 넣고({붙여넣기 키}) Enter를 눌러 주세요.
   ```
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```
3. 컴퓨터 암호를 물으면 직접 입력하고 Enter를 눌러 주세요. 입력해도 화면에 아무것도 안 보이는 게 맞아요.
4. 설치가 끝날 때까지 몇 분 기다려 주세요.

끝나면 "다 했어요"라고 알려 주세요.
````

## 2. 코드 받기와 빌드

저장소 주소는 `https://github.com/nayounsang/start-creation`입니다. 이미 `~/.start-creation`이 있으면 `git clone` 대신 `git -C ~/.start-creation pull --ff-only`를 실행합니다.

```sh
git clone https://github.com/nayounsang/start-creation ~/.start-creation
cd ~/.start-creation/app
source ~/.nvm/nvm.sh
nvm install
nvm use
npm ci
npm run build
```

확인: 아래가 `ok`를 출력해야 합니다. `npm test`로 테스트 4건이 통과하는지도 볼 수 있습니다.

```sh
cd ~/.start-creation/app && test -f dist/server/server.js && test -f dist/client/flow.html && echo ok
```

## 3. Node와 서버 경로 구하기

등록에는 절대 경로가 필요합니다. 아래 두 값을 구해 다음 단계에서 그대로 씁니다. `nvm which`는 안내 문구를 같은 출력에 섞으므로 쓰지 않습니다.

```sh
cd ~/.start-creation/app && source ~/.nvm/nvm.sh && nvm use >/dev/null
NODE=$(node -p process.execPath)
SERVER=$(pwd)/dist/server/server.js
echo "$NODE"; echo "$SERVER"
```

확인: 각각 한 줄이고, 첫 줄이 `.nvmrc`의 Node(26.x) 경로여야 합니다.

pnpm도 여기서 준비합니다. Node 26에는 corepack이 들어 있지 않아 먼저 설치합니다. pnpm 버전은 각 프로젝트의 `packageManager`가 정하고, corepack이 그 버전을 받습니다.

```sh
cd ~/.start-creation/app && source ~/.nvm/nvm.sh && nvm use >/dev/null
npm install -g corepack
corepack enable
pnpm --version
```

확인: `pnpm --version`이 버전을 출력해야 합니다.

### 사용자 터미널 확인

AI의 셸에서 보이는 도구가 사용자가 여는 터미널에서는 안 보일 수 있습니다. 사용자는 로그인할 때 그 터미널을 씁니다. 새 터미널과 같은 조건에서 확인합니다.

```sh
env -i HOME="$HOME" TERM=xterm /bin/zsh -lic 'command -v brew node' </dev/null
```

확인: 두 경로가 모두 출력돼야 합니다. 하나라도 없으면 아래를 실행하고 다시 확인합니다. 새 터미널에서 실제로 안 잡히는 것만 넣고, 기존 내용은 지우지 않습니다. Homebrew 경로는 PATH 맨 뒤에 붙이므로 nvm의 Node를 가리지 않습니다.

```sh
BREW=$(command -v brew || ls /opt/homebrew/bin/brew /usr/local/bin/brew 2>/dev/null | head -1)
new_shell_has() { env -i HOME="$HOME" TERM=xterm /bin/zsh -lic "command -v $1" </dev/null >/dev/null 2>&1; }
new_shell_has brew || printf '\nexport PATH="$PATH:%s"\n' "$(dirname "$BREW")" >> ~/.zshrc
new_shell_has nvm || printf '\nexport NVM_DIR="$HOME/.nvm"\n[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"\n' >> ~/.zshrc
```

그래도 `node`가 없으면 nvm에 기본 버전이 없는 것입니다. `source ~/.nvm/nvm.sh && nvm alias default "$(cat ~/.start-creation/app/.nvmrc)"`를 실행합니다.

## 4. 서버 등록

### Codex

```sh
CODEX=$(command -v codex || echo /Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex)
"$CODEX" --version
"$CODEX" mcp remove start-creation 2>/dev/null || true
"$CODEX" mcp add start-creation -- "$NODE" "$SERVER"
"$CODEX" mcp get start-creation
```

`codex` 명령은 ChatGPT 앱과 따로 설치하는 프로그램이라, 앱만 설치했다면 PATH에 없을 수 있습니다. 그때는 앱 안에 들어 있는 같은 프로그램(위 기본 경로)을 씁니다. 둘 다 같은 `~/.codex/config.toml`에 등록하므로 앱이 그대로 읽습니다. `--version`이 실패하면(앱을 다른 곳에 설치한 경우 등) `npm install -g @openai/codex`로 설치하고 `CODEX=$(command -v codex)`로 다시 정한 뒤 나머지 줄을 실행합니다.

`remove`가 서버를 찾을 수 없다는 메시지를 내면 처음 등록하는 것이므로 무시합니다. 확인: `"$CODEX" mcp get`이 위 `NODE`와 `SERVER`를 그대로 보여줘야 합니다.

### Claude Desktop

`claude_desktop_config.json`의 `mcpServers`에 이 서버만 추가합니다. 기존 파일은 `.bak`으로 백업하고, JSON이 깨져 있으면 실패하며 파일을 건드리지 않습니다.

```sh
node -e '
const fs = require("fs"), path = require("path");
const [node, server] = process.argv.slice(1);
const p = path.join(process.env.HOME, "Library/Application Support/Claude/claude_desktop_config.json");
fs.mkdirSync(path.dirname(p), { recursive: true });
let c = {};
if (fs.existsSync(p)) { fs.copyFileSync(p, p + ".bak"); c = JSON.parse(fs.readFileSync(p, "utf8")); }
c.mcpServers = { ...c.mcpServers, "start-creation": { command: node, args: [server] } };
fs.writeFileSync(p, JSON.stringify(c, null, 2) + "\n");
console.log(JSON.stringify(c.mcpServers["start-creation"]));
' "$NODE" "$SERVER"
```

확인: 출력된 `command`와 `args`가 위 `NODE`와 `SERVER`여야 합니다.

Claude에서 카드로 입력하고 제출하려면 반드시 이 설정 파일에 등록해야 합니다. 아래 두 방법은 카드는 보이지만 제출할 때 `IPC not available for MCP tool call`로 실패하므로 쓰지 않습니다.

- `claude mcp add`로 등록
- 플러그인의 `.mcp.json`으로 서버 제공

## 5. 스킬 연결

```sh
for dir in ~/.codex/skills ~/.claude/skills; do
  mkdir -p "$dir"
  for skill in start-creation create-project work-ticket add-ticket deploy-service install-service security-update; do
    if [ -e "$dir/$skill" ] && [ ! -L "$dir/$skill" ]; then
      echo "$dir/$skill 은 링크가 아닌 기존 폴더입니다. 덮어쓰지 말고 사용자에게 알리세요."
    else
      ln -sfn ~/.start-creation/skills/$skill "$dir/$skill"
    fi
  done
done
```

사용하지 않는 앱의 폴더는 만들지 않아도 됩니다. 확인: `ls -l`로 두 링크가 `~/.start-creation/skills/` 아래의 `start-creation`, `create-project`, `work-ticket`, `add-ticket`, `deploy-service`, `install-service`, `security-update`를 가리켜야 합니다.

## 6. UI UX Pro Max

화면 시안을 만들 때 참고하는 스킬입니다. 검색 스크립트에 Python 3이 필요합니다(`python3 --version`). 1단계에서 설치합니다. 없으면 1단계로 돌아갑니다.

공식 설치기는 이 스킬 외에 부속 스킬 6개(design, brand, slides 등)를 함께 설치하고, `--global`은 `~/.agents/skills`에 씁니다. 이 경로는 사용자의 개인 스킬 모음으로 이어진 링크일 수 있으므로 `--global`을 쓰지 않습니다. 설치기는 `~/.start-creation/vendor` 안에서만 실행하고, 필요한 `ui-ux-pro-max` 폴더만 연결합니다.

```sh
cd ~/.start-creation/app && source ~/.nvm/nvm.sh && nvm use >/dev/null
mkdir -p ~/.start-creation/vendor/ui-ux-pro-max && cd ~/.start-creation/vendor/ui-ux-pro-max
npx --yes ui-ux-pro-max-cli@2.15.0 init --ai universal --force
SKILL_SRC=~/.start-creation/vendor/ui-ux-pro-max/.agents/skills/ui-ux-pro-max
test -f "$SKILL_SRC/SKILL.md" && echo ok
for dir in ~/.codex/skills ~/.claude/skills; do
  mkdir -p "$dir"
  if [ -e "$dir/ui-ux-pro-max" ] && [ ! -L "$dir/ui-ux-pro-max" ]; then
    echo "$dir/ui-ux-pro-max 는 링크가 아닌 기존 폴더입니다. 덮어쓰지 말고 사용자에게 알리세요."
  else
    ln -sfn "$SKILL_SRC" "$dir/ui-ux-pro-max"
  fi
done
```

확인: `ok`가 출력되고 `ls -l`로 링크가 `$SKILL_SRC`를 가리켜야 합니다. 설치기 버전은 `2.15.0`에 고정했습니다. 올릴 때는 이 문서의 버전만 고치고 다시 실행합니다.

## 7. 재시작과 확인

1. 사용하는 앱을 완전히 종료한 뒤 다시 실행합니다. Claude Desktop은 서버 설정을 재시작할 때 읽습니다.
2. Claude Desktop은 서버 로그로 확인합니다. `started and connected`가 보이고 `Operation not permitted`나 `disconnected`가 없어야 합니다.

   ```sh
   grep -E "started and connected|disconnected|Operation not permitted" ~/Library/Logs/Claude/mcp-server-start-creation.log | tail -5
   ```

3. 사용자에게 아래 메시지를 한 번 보냅니다. 새 세션은 사용자가 엽니다. `{시작 글}`은 Claude면 `/start-creation {아이디어}`, Codex면 `$start-creation {아이디어}`입니다. `{아이디어}`는 사용자가 설치를 요청한 글에서 만들고 싶은 서비스를 말한 부분을 그대로 쓰고(링크와 "쓰고 싶다"는 말은 뺍니다), 없으면 지워서 `/start-creation` 또는 `$start-creation`만 씁니다. 메시지에는 사용자가 해야 할 일과 막힐 수 있는 일만 적고, 다른 설명을 붙이지 않습니다.

````markdown
설치를 마쳤어요. 아래 순서로 시작해 주세요.

1. 앱을 완전히 종료한 뒤 다시 열어 주세요.
2. 새 대화를 시작해 주세요. 작업할 폴더를 고르라고 하면 '바탕화면'(Desktop) 폴더를 골라 주세요.
3. 아래 글을 복사해서 입력창에 붙여 넣고 Enter를 눌러 주세요.
   ```
   {시작 글}
   ```
4. 컴퓨터가 폴더 접근을 물으면 허용해 주세요.

나중에 업데이트하려면 "start-creation 업데이트해 줘"라고 말해 주세요.
````

macOS가 "데스크탑 폴더에 접근하려 합니다"라는 허용 창을 처음 한 번 띄울 수 있습니다. 허용하기 전까지 첫 세션이 약 3분 지연된 적이 있습니다. 이 창은 AI의 화면 캡처에 보이지 않을 수 있으니, 시작이 오래 걸리면 사용자에게 허용 창을 확인해 달라고 요청합니다.

Claude에서는 카드의 "계속"을 누르면 다음 단계 메시지가 입력창에 채워지기만 하고 자동으로 보내지지 않습니다. 사용자가 Enter로 전송해야 다음 단계가 진행됩니다. 카드도 같은 안내를 표시합니다.

## 업데이트

```sh
git -C ~/.start-creation pull --ff-only
cd ~/.start-creation/app && source ~/.nvm/nvm.sh && nvm install && nvm use && npm ci && npm run build
```

이어서 5단계를 다시 실행해 새로 생긴 스킬도 연결합니다. `.nvmrc`가 바뀌어 Node 버전이 달라졌으면 3~4단계도 다시 실행합니다. UI UX Pro Max는 6단계를 다시 실행하면 갱신됩니다.

2단계의 확인이 통과하면 아래 메시지를 한 번 보내고 턴을 끝냅니다. `{이어서 할 말}`은 업데이트 전에 사용자가 하려던 요청을 그대로 씁니다. 업데이트만 요청했으면 3번과 그 코드 블록을 뺍니다.

````markdown
업데이트했어요. 아래 순서로 다시 시작해 주세요.

1. 앱을 완전히 종료한 뒤 다시 열어 주세요.
2. 새 대화를 시작해 주세요. 작업할 폴더를 고르라고 하면 아까와 같은 폴더를 골라 주세요.
3. 아래 글을 복사해서 입력창에 붙여 넣고 Enter를 눌러 주세요.
   ```
   {이어서 할 말}
   ```
````

## 문제 해결

| 증상 | 원인과 조치 |
| --- | --- |
| 서버 로그에 `Operation not permitted` | 서버를 `/bin/bash` 같은 셸로 시작하도록 등록했습니다. 4단계처럼 `command`에 Node 경로를 직접 적습니다. |
| 서버가 시작되지 않고 Node를 찾을 수 없음 | nvm에서 해당 버전을 지웠거나 바꿨습니다. 3~4단계를 다시 실행합니다. |
| 카드 제출 시 `IPC not available for MCP tool call` | Claude 서버가 `claude_desktop_config.json`이 아닌 곳에 등록돼 있습니다. 4단계의 Claude Desktop 방법으로 다시 등록하고 앱을 재시작합니다. |
| 카드 제출 후 다음 단계가 시작되지 않음 | Claude는 입력창에 채워진 메시지를 Enter로 보내야 합니다. |
| 카드가 이전 화면으로 보임 | 기존 세션입니다. 새 세션을 시작합니다. |
| 프로젝트에서 `work-ticket`이 보이지 않음 | `~/.start-creation/skills/work-ticket/SKILL.md` 원본을 확인합니다. 없으면 2단계(Windows W2)를, 현재 앱의 스킬 연결이 없거나 대상이 다르면 5단계(Windows W5)를 실행합니다. 기존 일반 폴더는 덮어쓰지 않습니다. 앱을 완전히 다시 연 뒤 해당 프로젝트 폴더의 새 대화에 원래 티켓 요청을 그대로 보내세요. |

## 제거

```sh
CODEX=$(command -v codex || echo /Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex)
"$CODEX" mcp remove start-creation
rm -v -- ~/.codex/skills/start-creation ~/.claude/skills/start-creation ~/.codex/skills/create-project ~/.claude/skills/create-project ~/.codex/skills/work-ticket ~/.claude/skills/work-ticket ~/.codex/skills/add-ticket ~/.claude/skills/add-ticket ~/.codex/skills/deploy-service ~/.claude/skills/deploy-service ~/.codex/skills/install-service ~/.claude/skills/install-service ~/.codex/skills/security-update ~/.claude/skills/security-update ~/.codex/skills/ui-ux-pro-max ~/.claude/skills/ui-ux-pro-max
```

Claude Desktop은 `claude_desktop_config.json`의 `mcpServers`에서 `start-creation` 항목만 지우고 앱을 재시작합니다. `~/.start-creation`과 세션 데이터(`~/Desktop/start-creation`)는 사용자가 확인한 뒤에만 지웁니다.

## Windows

PowerShell에서 실행합니다. 번호는 위 단계와 같고, 이 절의 단계가 위 단계를 대신합니다. 이 절의 명령은 macOS에서 실행해 검증하지 못했습니다. 각 단계의 확인이 실패하면 원인을 찾아 고치고, 다른 방법으로 바꾸지 않습니다. nvm-windows는 `.nvmrc`를 읽지 않고 `nvm use`가 관리자 권한을 요구할 수 있으므로, 아래는 `nvm use` 없이 Node 경로를 직접 씁니다.

### W1. 기반 도구

```powershell
winget --version
git --version
nvm version
py -3 --version
gh --version
betterleaks --version
osv-scanner --version
```

없으면 `winget install Git.Git`, `winget install CoreyButler.NVMforWindows`, `winget install Python.Python.3.12`, `winget install GitHub.cli`로 설치합니다. Betterleaks와 OSV-Scanner는 `winget search 이름`으로 ID를 확인해 설치하고, 없으면 각 공식 릴리스 안내를 따릅니다. 이 두 도구의 ID는 확인하지 못했습니다. 설치한 뒤 새 PowerShell 창에서 다시 확인합니다. 로그인은 하지 않습니다.

설치가 하나라도 필요하면 설치하기 전에 1단계의 첫 번째 메시지를 한 번 보냅니다. Windows에는 Homebrew가 없으므로 두 번째 메시지는 쓰지 않습니다.

### W2. 코드 받기와 빌드

```powershell
if (Test-Path "$HOME\.start-creation") { git -C "$HOME\.start-creation" pull --ff-only } else { git clone https://github.com/nayounsang/start-creation "$HOME\.start-creation" }
$ver = (Get-Content "$HOME\.start-creation\app\.nvmrc").Trim().TrimStart('v')
nvm install $ver
$nodeDir = Join-Path $env:NVM_HOME "v$ver"
$env:Path = "$nodeDir;$env:Path"
Set-Location "$HOME\.start-creation\app"
npm ci
npm run build
```

확인: `node --version`이 `v$ver`이고 아래가 `ok`를 출력해야 합니다.

```powershell
if ((Test-Path dist\server\server.js) -and (Test-Path dist\client\flow.html)) { 'ok' }
```

### W3. Node와 서버 경로

```powershell
$NODE = Join-Path $nodeDir 'node.exe'
$SERVER = (Resolve-Path dist\server\server.js).Path
$NODE; $SERVER
```

확인: 두 경로가 모두 존재해야 합니다(`Test-Path`).

pnpm도 여기서 준비합니다(W2에서 `$env:Path`에 Node 폴더를 넣은 같은 창에서 실행합니다).

```powershell
npm install -g corepack
corepack enable
pnpm --version
```

### W4. 서버 등록

Codex:

```powershell
$CODEX = (Get-Command codex -ErrorAction SilentlyContinue).Source
if (-not $CODEX) {
  $NPM = Join-Path (Split-Path $NODE) 'npm.cmd'
  & $NPM install -g '@openai/codex'
  $CODEX = Join-Path (& $NPM prefix -g) 'codex.cmd'
}
& $CODEX --version
& $CODEX mcp remove start-creation 2>$null
& $CODEX mcp add start-creation -- $NODE $SERVER
& $CODEX mcp get start-creation
```

`codex` 명령은 ChatGPT 앱과 따로 설치하는 프로그램이라 앱만 설치했다면 없을 수 있습니다. 앱 안의 프로그램 경로는 Windows에서 확인하지 못해, 없으면 npm으로 설치합니다.

Claude Desktop은 `%APPDATA%\Claude\claude_desktop_config.json`의 `mcpServers`에 이 서버만 추가합니다. 기존 파일은 `.bak`으로 백업하고, JSON이 깨져 있으면 실패하며 파일을 건드리지 않습니다. Microsoft Store로 설치한 앱은 파일 위치가 다를 수 있으므로, 사용자에게 앱의 설정 > 개발자 > 구성 편집을 눌러 열리는 파일 위치를 확인받아 `$cfg`를 그 경로로 바꿉니다.

```powershell
$cfg = Join-Path $env:APPDATA 'Claude\claude_desktop_config.json'
$js = @'
const fs = require("fs"), path = require("path");
const [node, server, p] = process.argv.slice(2);
fs.mkdirSync(path.dirname(p), { recursive: true });
let c = {};
if (fs.existsSync(p)) { fs.copyFileSync(p, p + ".bak"); c = JSON.parse(fs.readFileSync(p, "utf8")); }
c.mcpServers = { ...c.mcpServers, "start-creation": { command: node, args: [server] } };
fs.writeFileSync(p, JSON.stringify(c, null, 2) + "\n");
console.log(JSON.stringify(c.mcpServers["start-creation"]));
'@
$tmp = Join-Path $env:TEMP 'start-creation-register.js'
Set-Content -Path $tmp -Value $js -Encoding ascii
& $NODE $tmp $NODE $SERVER $cfg
Remove-Item -LiteralPath $tmp
```

확인: 출력된 `command`와 `args`가 `$NODE`와 `$SERVER`여야 합니다. Claude의 카드 제출은 위 4단계와 같이 이 설정 파일 등록이 필요합니다.

### W5. 스킬 연결

디렉터리 junction은 관리자 권한이나 개발자 모드 없이 만들 수 있으므로 심볼릭 링크 대신 씁니다.

```powershell
foreach ($dir in "$HOME\.codex\skills", "$HOME\.claude\skills") {
  New-Item -ItemType Directory -Force $dir | Out-Null
  foreach ($skill in 'start-creation', 'create-project', 'work-ticket', 'add-ticket', 'deploy-service', 'install-service', 'security-update') {
    $link = Join-Path $dir $skill
    $item = Get-Item -LiteralPath $link -ErrorAction SilentlyContinue
    if ($item -and -not $item.LinkType) { "$link 은 링크가 아닌 기존 폴더입니다. 덮어쓰지 말고 사용자에게 알리세요."; continue }
    if ($item) { cmd /c rmdir "$link" }
    New-Item -ItemType Junction -Path $link -Target "$HOME\.start-creation\skills\$skill" | Out-Null
  }
}
```

확인: `Get-Item "$HOME\.claude\skills\create-project" | Select LinkType, Target`이 `Junction`과 위 대상을 보여줘야 합니다.

### W6. UI UX Pro Max

Python 3이 필요합니다(`py -3 --version`). 없으면 `winget install Python.Python.3.12`로 설치합니다. 설치기는 `$HOME\.start-creation\vendor` 안에서만 실행하고 `--global`은 쓰지 않습니다.

```powershell
$vendor = "$HOME\.start-creation\vendor\ui-ux-pro-max"
New-Item -ItemType Directory -Force $vendor | Out-Null
Set-Location $vendor
npx --yes ui-ux-pro-max-cli@2.15.0 init --ai universal --force
$src = "$vendor\.agents\skills\ui-ux-pro-max"
if (Test-Path "$src\SKILL.md") { 'ok' }
foreach ($dir in "$HOME\.codex\skills", "$HOME\.claude\skills") {
  New-Item -ItemType Directory -Force $dir | Out-Null
  $link = Join-Path $dir 'ui-ux-pro-max'
  $item = Get-Item -LiteralPath $link -ErrorAction SilentlyContinue
  if ($item -and -not $item.LinkType) { "$link 은 링크가 아닌 기존 폴더입니다. 덮어쓰지 말고 사용자에게 알리세요."; continue }
  if ($item) { cmd /c rmdir "$link" }
  New-Item -ItemType Junction -Path $link -Target $src | Out-Null
}
```

### W7. 재시작과 확인

앱을 완전히 종료한 뒤 다시 실행합니다. Claude Desktop은 서버 로그(`%APPDATA%\Claude\logs\mcp-server-start-creation.log`)에서 `started and connected`가 보이는지 확인합니다. 사용자에게 macOS 7단계의 메시지에서 4번 줄을 뺀 것을 한 번 보냅니다. `{시작 글}`은 같은 방식으로 채웁니다. 새 세션은 사용자가 엽니다. Claude에서는 카드의 "계속" 뒤 입력창에 채워진 메시지를 Enter로 보내야 다음 단계가 진행됩니다.

### Windows 업데이트와 제거

업데이트는 W2와 W5를 다시 실행하고(`.nvmrc`가 바뀌었으면 W3~W4도), 위 "업데이트" 절의 메시지를 보냅니다. 제거는 W4의 첫 줄로 `$CODEX`를 정한 뒤 `& $CODEX mcp remove start-creation`을 실행하고, 각 junction은 `cmd /c rmdir "<경로>"`로 지웁니다(`start-creation`, `create-project`, `work-ticket`, `add-ticket`, `deploy-service`, `install-service`, `security-update`, `ui-ux-pro-max`를 `$HOME\.codex\skills`와 `$HOME\.claude\skills`에서). Claude Desktop은 설정 파일의 `start-creation` 항목만 지우고 재시작합니다. 세션 데이터는 바탕화면의 `start-creation` 폴더이며, 사용자가 확인한 뒤에만 지웁니다.
