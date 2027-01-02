# Project ready

Send the template once as the final regular chat message in the original conversation after step 9. Verify docs/PRODUCT.md, the saved design preview and MASTER.md, and successful starter setup and launch first. If any is missing, resolve it or explain the blocker instead of claiming completion. Report any unresolved optional setup (such as a skipped push) separately before this message.

Keep the wording fixed in Korean, translating for other user languages. Replace only the placeholders:
- Use the actual folder location in familiar words (e.g. 바탕화면 → 여행지갑) and the confirmed project name.
- From the confirmed brief, write two distinct short feature requests and two realistic screen changes in the user's voice. For a single feature use two aspects of it. These are examples, not instructions to execute. Do not invent unrelated features.
- Encode the absolute project folder once with encodeURIComponent. Use `codex://new?path=<folder>` for Codex or `claude://code/new?folder=<folder>` for Claude Code Desktop. Include only the folder parameter. Do not open it automatically, prefill a command, invoke a skill, or add any text after the link.

````markdown
### 🎉 프로젝트 준비가 끝났어요!

✅ 기획서 저장\
✅ 디자인 저장\
✅ 개발 환경 구성

📁 저장 위치: **{저장 위치}**

### 이제 AI와 자유롭게 만들어 봐요.

**무엇부터 만들어야 할지 모르겠다면**

> 지금 구현할 거 뭐 있지?

> 기획서를 보고 먼저 만들면 좋을 기능을 추천해 줘.

**만들고 싶은 기능이 있다면**

> {기능 요청 1}

> {기능 요청 2}

**만들어진 화면을 보면서 바꾸고 싶다면**

> {화면 수정 1}

> {화면 수정 2}

로그인부터 배포까지, 막히는 부분은 AI가 도와줄 거예요.

[새 대화에서 {프로젝트 이름} 만들기 →]({링크})
````
