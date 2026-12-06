# Signing messages for a desktop app

Used by `deploy-service` step 5D. Same rules as `STORE.md`: plain Korean (해요체), one idea per sentence, each service in its own `##` section, buttons named from the current screen, never a password, key or certificate in chat, no promise of when you will ask again. Replace every `{...}`.

Before sending a message, read the current official pages for the facts in it and fix the message if they changed. Facts as of 2026-12:

- Mac: the Apple Developer Program (about USD 99 a year, individuals in Korea can join) gives the Developer ID certificate for signing and notarization. It is the same account the iPhone install of `install-service` and the store steps use.
- Windows, organization (a business registration): Azure Artifact Signing, Basic about USD 9.99 a month, for organizations in Korea among other countries. Needs a paid Azure subscription (not a free trial) and identity validation of the organization.
- Windows, individual in Korea: Azure Artifact Signing is for individuals only in the USA and Canada. Use an OV code signing certificate from a public certificate authority that offers cloud signing (the key stays in the authority's cloud, so GitHub Actions can sign). Usually a few hundred US dollars a year, with identity validation. Pick the authority yourself from the current official pages by price and cloud signing support, and record it as an assumption.
- A signed app may still show a Windows SmartScreen notice for a while until enough people download it. Say so; do not promise it disappears at once.

## D1. Cost and choice

Send once, when step 5D starts. Fill in the Windows line for the user's case: ask "사업자등록이 있나요?" only if `docs/legal/operator.md` does not answer it.

````markdown
다른 사람 컴퓨터에 경고 없이 설치되게 하려면 "서명"이 필요해요. 서명은 돈이 들고 본인만 신청할 수 있어요.

## 맥
애플 개발자 계정이 필요해요. 1년에 {Apple 비용}이 들어요.

## 윈도우
{사업자: 마이크로소프트 서명 서비스를 써요. 한 달에 {Azure 비용}이 들어요. | 개인: 서명 인증서를 사야 해요. 1년에 {인증서 비용} 정도 들어요.}
서명해도 처음 한동안은 윈도우가 안내 창을 띄울 수 있어요. 받는 사람이 늘면 사라져요.

어느 컴퓨터용으로 배포할까요? "맥", "윈도우", "둘 다" 중에서 알려 주세요.
````

## D2. Mac signing

Send when the user chose Mac. Skip the sign-up part if they already have the account.

````markdown
## 애플 개발자 계정
1. [Apple Developer](https://developer.apple.com/programs/enroll/)에서 가입해 주세요. 승인까지 하루 넘게 걸릴 수 있어요.

## 서명 열쇠 만들기
{Developer ID 인증서와 App Store Connect API 키를 만드는 단계를 현재 화면 기준으로 번호를 매겨 적어요. 내려받은 파일은 바탕화면의 `{name}-서명` 폴더에 두게 해요.}

다 하면 "다 했어요"라고 알려 주세요. 파일 내용은 채팅에 붙여 넣지 마세요.
````

After the reply, store the files as GitHub Actions secrets with `gh secret set` from that folder without printing them, then ask the user to delete the folder.

## D3. Windows signing

Send when the user chose Windows. Write the steps for the chosen service from its current official pages, one screen at a time: sign-up, identity validation (it can take days; say so), and the access the GitHub workflow needs. Files and keys go to the same Desktop folder as D2 and never into chat. After the reply, store them as GitHub Actions secrets the same way and ask the user to delete the folder.
