# macOS·Windows 환경 진단 설계

2026-12-31 조사. 대상은 로컬 Codex와 Claude Code Desktop이다. [사전 검사기](../scripts/check-environment.mjs)는 파일 위치와 실행 중인 Node 버전만 확인한다. 파일 후보(candidate)는 실행 검증 전 상태다. [진단 명세](../skills/shared/agents/environment-checker.md)와 SETUP에서 확정 후 나머지를 확인한다. 검사 전체 제한은 4초다. [검증 워크플로](../.github/workflows/check-environment.yml)는 PR 또는 수동 실행 시 네 환경에서 모의 테스트와 CLI 검사를 실행한다. 도구 목록은 [프로젝트 생성](PROJECT_CREATION.md#시작-환경-준비), 설치 절차는 [INSTALL](../INSTALL.md), 사용자 안내 순서는 [SETUP](../skills/create-project/SETUP.md)이 관리한다.

## 먼저 내릴 결정

검사 단위는 **어떤 컴퓨터에서 어떤 사용자와 셸이 어떤 작업을 할 수 있는가**다. 같은 컴퓨터에서도 앱이 실행한 셸, 사용자가 연 터미널, MCP 서버의 절대 경로가 서로 다를 수 있다. 도구 하나에 컴퓨터 전체의 정상 여부를 매기지 않는다.

- 초안 중에는 로컬에서 빠르게 끝나고 창이 뜨지 않는 확인만 허용한다. 검사 완료를 초안 표시 조건에 넣지 않는다. 기존 기획·UI 조사·디자인 작업이 우선이다. 호스트가 턴 종료 후 작업 지속을 보장하지 않으면 미완료 결과는 버린다.
- 생성 확정 후 메인이 실제 대상과 필요한 도구를 다시 계산한다. 초안 때 없던 항목과 변경된 조건만 추가 확인한다. 사전 결과가 없어도 P1을 진행할 수 있어야 한다.
- OS별 읽기 전용 검사기가 사실을 수집한다. 모순이나 불명확한 오류가 있을 때만 환경 진단 에이전트가 근거와 다음 확인 방법을 반환한다. 공통 명세 하나로 충분하다. 모델 호출이 없어도 확정 가능한 판정은 유지한다.
- 설치, 로그인, 권한 요청, 설정 변경, 앱 실행, 기기 생성, 재부팅은 메인이 기존 단계에서 처리한다. 검사기가 새 패키지를 내려받거나 라이선스에 동의하지 않는다.

## 실행 위치를 먼저 확인한다

| 상황 | 판별 근거 | 처리 |
|---|---|---|
| 로컬 Mac | Darwin, OS 버전, CPU, 현재 프로세스의 번역 여부, 실제 셸 | macOS 검사기를 사용한다. 로그인 셸과 현재 셸을 구분한다. |
| 로컬 Windows | Windows 버전·빌드, 네이티브 CPU와 프로세스 CPU, PowerShell 종류·버전 | Windows PowerShell 5.1과 PowerShell 7을 구분한다. 공통 명령을 우선하고 지원되지 않는 API는 미확인으로 둔다. |
| Git Bash·MSYS | Windows 호스트와 POSIX 경로가 섞임 | 같은 사용자와 호스트임을 확인하고 Windows 검사기는 네이티브 PowerShell에서 실행한다. Git 훅은 실제 Git Bash에서도 확인한다. |
| WSL | Linux 커널 및 WSL 표식, Windows 상호 운용 가능 여부 | 배포판의 Node·Docker·홈을 Windows 결과로 쓰지 않는다. 동일 로컬 호스트의 Windows 셸을 확인할 수 없으면 Windows 검사를 보류한다. Docker의 WSL 백엔드와 검사 셸은 별개다. |
| 원격·컨테이너·다른 사용자 | 호스트 제공 실행 위치, 작업 폴더와 대상 장치의 관계 | 원격 결과로 사용자 PC의 설치를 결정하지 않는다. 로컬 접근이 필요한 항목만 보류한다. 셸 환경 변수 하나로 로컬을 확정하지 않는다. |
| 샌드박스·관리형 장치 | 접근 거부, 정책 차단, 파일·네트워크·키체인 접근 범위 | 권한 부족과 미설치를 분리한다. 필요한 단계에서 허용된 범위로 재확인한다. 정책을 완화하지 않는다. |

근거는 [Windows 네이티브 CPU 확인](https://learn.microsoft.com/en-us/windows/win32/api/wow64apiset/nf-wow64apiset-iswow64process2), [WSL 상태와 버전](https://learn.microsoft.com/en-us/windows/wsl/basic-commands), [PowerShell 명령 탐색 순서](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_command_precedence)에서 확인할 수 있다.

## macOS

| 상황 | 검사와 후속 조치 |
|---|---|
| Apple Silicon·Rosetta·Intel | `sw_vers -productVersion`, `uname -m`, `sysctl -n hw.optional.arm64`, `sysctl -n sysctl.proc_translated`를 함께 본다. 키가 없으면 해당 근거만 미확인이다. 호스트와 Node의 `process.arch`를 분리한다. 혼합 환경이면 네이티브 경로부터 검증한다. |
| Homebrew가 둘이거나 PATH에 없음 | 현재 해석 경로와 `/opt/homebrew/bin/brew`, `/usr/local/bin/brew`를 비교한다. Intel용 설치를 ARM용으로 덮어쓰지 않는다. Intel은 공식 지원 등급과 해당 패키지 제공 여부를 먼저 확인한다. |
| 개발 도구 미설치 | 기존 INSTALL 순서를 지킨다. Homebrew 및 개발 도구 확인 전에는 설치 창을 띄울 수 있는 시스템 Git·Python 실행을 피한다. `xcode-select -p`로 선택 경로를 확인한다. CLI 도구만 있는 경우와 전체 Xcode를 구분한다. |
| zsh·bash·비대화형 셸 | 실제 셸과 사용자 기본 셸, nvm 로딩 및 경로 우선순위를 비교한다. 사전 검사에서 사용자 설정 파일을 실행하지 않는다. P2 직전에 실제 사용자 셸에서 필요한 명령만 재확인한다. bash 사용자에게 zsh 설정을 적용하지 않는다. |
| Xcode가 있지만 iOS 실행 불가 | 선택된 개발자 경로와 개별 실행의 DEVELOPER_DIR, Xcode·macOS 호환성, 초기 설정, 설치된 런타임과 사용 가능한 시뮬레이터를 순서대로 구분한다. Xcode 설치 중에는 기존 X1 규칙에 따라 Android로 진행한다. |
| 앱·폴더 접근 제한 | 앱 번들 존재와 실행 가능 여부, 실제 Desktop 접근 가능 여부를 구분한다. 접근 거부를 빈 폴더로 판단하지 않는다. 보호 설정을 해제하거나 임의의 다른 폴더에 생성하지 않는다. |

공식 근거는 [Homebrew 경로와 Rosetta](https://docs.brew.sh/FAQ), [지원 등급](https://docs.brew.sh/Support-Tiers), [Apple 개발 도구 선택](https://developer.apple.com/library/archive/technotes/tn2339/_index.html), [Xcode 호환표](https://developer.apple.com/support/xcode/)다.

## Windows

| 상황 | 검사와 후속 조치 |
|---|---|
| x64·ARM64·에뮬레이션 | OS 네이티브 아키텍처를 우선한다. x64 PowerShell이 실행돼도 ARM64 장치일 수 있다. 조사 시점에 Android Studio는 Windows ARM을 지원하지 않는다. 해당 로컬 Android 경로만 지원 불가로 표시하고 설치 재시도나 가속 설정 안내를 하지 않는다. |
| WinGet이 검색되지 않음 | `Get-Command winget -All`, App Installer 등록, 첫 로그인, 사용자 PATH와 조직 정책을 구분한다. 등록 대기나 차단이면 도구 설치를 반복하지 않는다. |
| 설치 후 이전 버전이 실행됨 | `Get-Command <이름> -All`과 `where.exe`로 별칭·함수·스크립트·실행 파일 충돌을 확인한다. 현재 프로세스와 사용자·시스템 PATH의 관련 항목만 비교한다. 오래된 부모 앱이 환경을 상속했다면 새 앱 세션에서 재확인한다. |
| PowerShell 정책·관리자 권한 | 실행 정책으로 .ps1이 차단된 경우와 실행 파일 부재를 구분한다. 승인된 실행 경로를 확인하고 정책 변경, 자동 권한 상승, 보안 기능 해제는 하지 않는다. |
| nvm-windows·기존 Node 충돌 | 설치된 관리 도구 버전과 실제 Node 경로를 확인한다. INSTALL W2의 버전별 경로는 존재할 때만 사용한다. 전역 전환 없이 대상 버전을 별도 프로세스에서 검증한다. 설치 폴더나 기존 링크를 지우지 않는다. |
| Python·Git | Store 실행 별칭만 있는 Python을 설치 완료로 보지 않는다. 기존 W1의 `py -3`와 실제 Python 경로를 대조한다. Git 본체와 Git Bash를 별도 확인한다. |
| OneDrive·공백·한글·긴 경로·링크 | 실제 Desktop은 `[Environment]::GetFolderPath('Desktop')`으로 구한다. 빈 경로, 오프라인 파일, 권한 거부, 기존 동명 폴더를 분리한다. 경로는 인자로 전달한다. 기존 junction과 일반 폴더를 구분하고 W5 및 예제 복사 규칙을 따른다. |
| 재부팅이 필요한 기능 | 설치 프로그램 결과와 재부팅 후 재검사로 확인한다. 재부팅 전 같은 기능을 반복 활성화하지 않는다. |

근거는 [WinGet 등록](https://learn.microsoft.com/en-us/windows/package-manager/winget/), [환경 변수 상속](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_environment_variables), [실행 정책](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies), [Windows용 nvm](https://github.com/coreybutler/nvm-windows), [Android Studio 시스템 요구사항](https://developer.android.com/studio/install)이다.

## 프로젝트별 검사 범위

| 조건 | 필요한 확인과 복구 시점 |
|---|---|
| 모든 프로젝트 | INSTALL의 기반 도구와 예제의 .nvmrc, package.json의 packageManager를 대조한다. 앱 내장 Node, 셸 기본 Node, 프로젝트 Node, MCP 등록 경로를 구분한다. 버전 확인이 다운로드를 유발하는 패키지 관리자 프록시는 사전 검사에서 실행하지 않는다. |
| 서버 사용 | Supabase CLI, Docker CLI, 실제 로컬 엔진, Linux 컨테이너 가능 여부를 분리한다. Docker context와 DOCKER_HOST·DOCKER_CONTEXT 덮어쓰기를 먼저 확인한다. 원격 대상이면 엔진에 접속하지 않는다. Windows에서는 실제 백엔드를 확인한 뒤 WSL 2를 쓰는 경우에만 WSL 상태·버전과 가상화를 본다. Mac은 칩에 맞는 Desktop 설치를 확인한다. |
| 웹·데스크톱 | 예제 선택 후 브라우저 의존성을 결정한다. Playwright 패키지와 해당 버전의 브라우저 설치를 분리한다. Next.js는 예제의 agent-browser 경로, 데스크톱은 Electron 실행을 프로젝트 설치 후 확인한다. 공개 웹은 Vercel CLI만 생성 때 준비한다. |
| 모바일 공통 | Java 17 실행 경로와 JAVA_HOME, Android Studio, 실제 SDK 위치와 ANDROID_HOME, platform-tools, emulator, 시스템 이미지, AVD, 가속, Maestro, Expo 도구를 단계별로 확인한다. SDK 경로를 기본값으로 덮어쓰지 않는다. AVD가 없으면 P2 이후에만 생성한다. |
| Android 가속 | emulator 실행 파일이 있는 경우에만 `emulator -accel-check`를 사용한다. CPU·가상화 펌웨어·하이퍼바이저·중첩 가상화·정책 문제를 구분한다. Windows 기능 부족이 확인된 경우에만 기존 A1을 보낸다. |
| iOS | Mac만 로컬 실행을 확인한다. Windows에서는 iOS 시뮬레이터를 검사 대상에서 빼고 기존 번들 검증은 유지한다. |
| 계정 | 사전 진단에서는 검사하지 않는다. 생성 때 GitHub와 모바일 Expo만, Supabase와 Vercel은 기존 설치·배포 조건에 따라 메인이 확인한다. 기존 P1·P2 전후 연결 확인을 캐시로 대체하지 않는다. |

근거는 [Docker context](https://docs.docker.com/engine/manage-resources/contexts/), [Windows 백엔드](https://docs.docker.com/desktop/setup/install/windows-install/), [Mac 설치](https://docs.docker.com/desktop/setup/install/mac-install/), [Supabase 로컬 개발](https://supabase.com/docs/guides/local-development/cli/getting-started), [Android SDK 변수](https://developer.android.com/tools/variables), [에뮬레이터 가속](https://developer.android.com/studio/run/emulator-acceleration), [Playwright 브라우저](https://playwright.dev/docs/browsers)다.

## 결과와 재검사

각 항목은 대상 작업, 실행 위치, 판정, 최소 근거, 다음 조치, 재검사 시점을 반환한다. 사용자 조치 필요 여부는 판정과 별도다. 예를 들어 설치된 프로그램도 초기 설정에 사용자 동의가 필요할 수 있다.

| 판정 | 처리 |
|---|---|
| ready | 같은 실행 위치에서 요구 버전과 필요한 동작을 확인했다. |
| missing | 올바른 호스트에서 실행 경로와 알려진 설치 위치를 모두 확인했고 부재가 확실하다. 설치 후보에 넣는다. |
| incomplete | 설치됐지만 버전·PATH·실행 상태·초기 설정에 문제가 있다. 해당 원인만 교정한다. |
| blocked | 권한·정책·접근 범위 때문에 확인 또는 실행할 수 없다. 해당 단계에서 처리한다. |
| unsupported | 공식 호환 조건을 충족하지 않는다. 해당 경로를 중단하고 가능한 범위와 제약을 설명한다. |
| unknown | 시간 초과, 상충하는 근거, 해석할 수 없는 출력이다. 필요한 단계에서 한정 재검사한다. |
| skipped | 현재 기획이나 OS에 적용되지 않는다. 누락 목록에서 제외한다. |

초기 구현에서는 같은 대화에서 완료된 요약만 재사용한다. 결과가 없거나 세션·호스트·사용자·셸이 바뀌면 다시 확인한다. 기획 변경 시 영향받는 도구만 재계산하고 설치·재시작 후에는 해당 항목을 다시 확인한다. 비밀값, 전체 환경 변수, 계정명, 원본 로그, 개인 경로를 세션이나 프로젝트에 저장하지 않는다. 검사에는 항목별 시간 제한을 두고 명령 실패 하나로 나머지 결과를 버리지 않는다.

## 도입 전 검증

현재 Mac 한 대에서 읽기 전용으로 확인한 결과는 macOS 26.6.2, ARM64 네이티브, 기본 Node 24.24.0, 별도 설치된 프로젝트 Node 26.14.0이다. 이 경우 기본 셸의 버전 불일치만으로 재설치하면 오진이다. 아래 항목은 검증 계획이며 통과 기록이 아니다.

- 자동 테스트에서는 경로 없음·권한 거부·시간 초과·버전 충돌·비영어 출력·누락된 CPU API를 모의 입력으로 넣고 판정과 후속 조치를 검증한다. 모든 결과에서 민감 정보가 제거되는지 검사한다.
- 실제 기기에서는 두 클라이언트 각각에서 Apple Silicon 네이티브와 Rosetta, Intel Mac, Windows x64의 PowerShell 5.1과 7, Windows ARM64를 확인한다. Windows는 Git Bash·WSL 진입도 추가한다.
- 각 OS에서 새 계정, 기존 설치, 관리자 권한 없음, 네트워크 차단, 사용자 터미널과 다른 PATH, 공백·한글 경로를 확인한다. 서버 없는 웹, 서버 있는 웹, 데스크톱, 모바일을 포함한다.
- 초안 생성 중에는 설치 창·로그인 창·권한 창이 뜨지 않아야 한다. 검사 지연·실패·세션 종료가 카드 표시를 막지 않아야 한다. 기획 변경 후 불필요한 설치를 하지 않아야 한다.
- 실기기에서 회귀 검증할 기존 충돌은 INSTALL W2와 NODE.md의 Windows Node 선택 방식, SETUP의 zsh 전용 터미널 확인과 고정 SDK 경로, Windows 가속 실패 시 일괄 A1 안내다. 실제 검증 전에는 지원 완료로 표시하지 않는다.
