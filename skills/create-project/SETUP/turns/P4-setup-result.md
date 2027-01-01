## P4. Result (after the choice)

Before P3 check what the user installed in P2 (Docker: `docker info` only after confirming a local endpoint and checking overrides; Java: verify version 17; Android Studio: verify the app, configured SDK, adb, emulator and AVD separately). Xcode is not checked here as a required install. A required install that does not work is handled at the end of this section. Then check every service on the list as described above. A sign-in that does not work is not a reason to wait: fix only what needs nothing from the user, then send this message after P3. It names every service on the list, also those connected from the start. Drop "터미널은 닫아도 돼요." when no terminal was needed.

````markdown
준비가 끝났어요. 터미널은 닫아도 돼요.

- GitHub: 연결됐어요. {계정 이름} 계정으로 확인했어요.
- Expo: 연결됐어요.

이제 프로젝트를 만들게요. 몇 분 걸려요.
기능을 만들 때 화면 시안을 보여 드리려고 다시 부를게요.
````

For a service the user skipped, write its line as `- {서비스 이름}: 지금은 건너뛰었어요. ({P1에 쓴 용도 한 줄}) 필요할 때 다시 요청드릴 수 있어요.` instead of "연결됐어요". For a service that is still not connected, use `- {서비스 이름}: 아직 연결되지 않았어요. ({P1에 쓴 용도 한 줄}) 필요할 때 다시 요청드릴 수 있어요.`.

For a mobile app, add one line about the iPhone screen under the services: on a Mac while Xcode is not ready `- 아이폰 화면: Xcode를 받는 중이에요. 다 받으면 마저 설정할게요.`, on Windows `- 아이폰 화면: Windows에서는 확인할 수 없어서, 안드로이드 화면으로 확인해요. 아이폰에서 직접 보고 싶다면 [안내(영어)](https://docs.expo.dev/get-started/set-up-your-environment/?platform=ios&device=physical&mode=expo-go)를 보세요. 유료 애플 개발자 계정이 필요해요.` This is the only time you say it: do not repeat it after each task

This message is not a stopping point. Do not end the turn after it and do not wait for the user to answer it (no "알겠습니다" needed). Start `SKILL.md` step 3 right away, in the same turn.

**A required install does not work.** Find the cause from your own check and fix what you can. If your check shows which step is missing, say in plain words which step to do again. If you cannot tell what is wrong, send:

````markdown
아직 {프로그램 이름} 설치가 끝나지 않은 것 같아요.
지금 화면에 무엇이 보이는지 알려 주세요. 터미널에 어떤 말이 나오는지 말로 설명해 주셔도 돼요.
````

This message ends the turn. After the user answers, fix it, check again and resume at P3. Never ask the user to copy terminal text or read logs. Do not paste raw error text into the message.
