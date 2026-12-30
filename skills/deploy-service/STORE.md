# Store messages for a mobile app

Used by `deploy-service` step 5. Same rules as `create-project`'s `SETUP.md`: plain Korean (해요체), one idea per sentence, each service in its own `##` section, buttons named from the current screen, never a password or a key in chat, no promise of when you will ask again. Replace every `{...}`.

Before sending a message, read the current official pages for the facts in it (fees, tester rules, review rules) and fix the message if they changed. The facts below were written from knowledge as of 2026-12 and are not yet verified against the official pages:

- Apple Developer Program: about USD 99 a year. TestFlight internal testers (members of the team, up to 100) need no review. External testers need a beta review. Store review needs a demo account when the app has sign-in.
- Google Play developer account: one-time USD 25. A personal account created after November 13, 2023 needs a closed test with at least 12 testers who stay opted in for 14 days in a row before it can apply for production. Organization accounts do not. The first Android upload must be done in Play Console by hand.

## S1. Store accounts

Send once, when step 5 starts. Drop a section if the user already has that account.

````markdown
앱을 휴대폰에 설치해 보려면 앱스토어 개발자 계정이 필요해요. 계정은 돈이 들고 본인만 만들 수 있어요. 그동안 저는 앱 파일을 만들어 둘게요.

## Apple (아이폰)
1. [Apple Developer](https://developer.apple.com/programs/enroll/)에서 가입해 주세요. 1년에 {Apple 비용}이 들어요.
2. 승인 메일이 오기까지 하루 넘게 걸릴 수 있어요.

## Google Play (안드로이드)
1. [Play Console](https://play.google.com/console/signup)에서 가입해 주세요. 한 번 {Google 비용}이 들어요.
2. 본인 확인을 마쳐 주세요. 며칠 걸릴 수 있어요.

가입을 마치면 "다 했어요"라고 알려 주세요. 한쪽만 먼저 해도 돼요.
````

## S2. Connect and install

Send after the accounts exist. Keep only the parts that are still needed: the first Android upload, the Expo GitHub connection, and installing from internal testing. Each part is a `##` section with numbered steps written from the screen you see.

````markdown
앱을 올릴 준비가 됐어요. 아래를 차례로 해 주세요.

## Google Play에 첫 앱 올리기
1. {Play Console에서 앱을 만들고 내부 테스트에 파일을 올리는 화면 순서}
2. 올릴 파일은 제가 여기에 받아 두었어요: {파일 위치}

## Expo와 GitHub 연결
1. {expo.dev 프로젝트 화면에서 GitHub 저장소를 연결하는 버튼 순서}
2. 연결하면 기능을 고칠 때마다 앱이 자동으로 새로워져요.

## 내 휴대폰에 설치하기
1. {아이폰: TestFlight 앱 설치와 초대 메일 열기 / 안드로이드: 테스트 참여 링크 열기}
2. 앱을 열고 {핵심 기능 한 가지}를 해 보세요.

모두 끝나면 "다 했어요"라고 알려 주세요.
````

## S3. Testers and store review

Send after the app runs from internal testing. Check the Play Console account type and creation date first. Omit the tester recruitment section unless the closed test is required. For TestFlight external testing only, explain that the first build needs beta approval separately from App Store review. This message ends the deployment work for mobile; do not wait for the user to finish the 14 days. When the user comes back later, check the state in Play Console and App Store Connect with them and continue from there.

````markdown
이제 친구나 지인이 앱을 미리 써 볼 수 있어요. 누구나 앱스토어에서 받으려면 심사를 통과해야 해요. 심사 전에 할 일이에요.

## 테스터 모으기
1. 앱을 미리 써 줄 사람을 모아 주세요. 12명 이상이 비공개 테스트에 14일 연속 참여해야 정식 출시 권한을 신청할 수 있어요.
2. 그분들의 이메일 주소를 Play Console의 '{테스터 목록 버튼 이름}'에 넣어 주세요.
3. 제가 만든 참여 링크를 그분들께 보내 주세요: {참여 링크}

## 심사 준비
1. 앱 소개 글, 개인정보 답변, 화면 사진은 제가 초안을 만들어 두었어요: {초안 위치}
2. 로그인이 있는 앱이라 심사용 계정을 만들어 두었어요. {로그인이 없으면 이 줄을 지운다}

## 심사 제출
1. 준비가 끝나면 저를 다시 불러 "심사 내 주세요"라고 말해 주세요. 제출 전에 한 번 더 확인할게요.
````
