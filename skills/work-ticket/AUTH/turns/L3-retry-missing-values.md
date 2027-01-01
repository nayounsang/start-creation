### L3. Only when a tool got no value

Google and Kakao only. Apple has no value to copy, because its secret is made from the key file: ask the user to press the key's download button themselves and run the tool on that file. A key can be downloaded once; if the file is lost, have them create a new key.

First open `supabase/.env` in the system text editor (`open -e` on macOS, `notepad` on Windows). In Codex run that command outside the sandbox (ask for that permission): inside it, it fails. Check that it succeeded. A file path alone is not an instruction: if the editor did not open, open the folder with the file selected instead (`open -R <full path>` on macOS, `explorer /select,<full path>` on Windows; in Codex outside the sandbox too) and use the by-hand lines. Repeat lines 1 and 3 for each value that is still empty.

````markdown
비밀 값을 직접 넣어 주세요. AI에게는 보내지 마세요.

1. 브라우저에서 '{비밀 값 이름}'을 복사해 주세요.
2. 제가 {편집기 이름}에 빈칸을 열어 두었어요: {파일 위치}
3. `{변수 이름}=` 뒤에 붙여 넣고 저장해 주세요({붙여넣기 키}, 저장은 {저장 키}). 이 파일은 이 컴퓨터에만 있고 인터넷에 올라가지 않아요.

끝나면 "다 했어요"라고 알려 주세요.
````

By hand, only when the editor did not open: put these in place of the "제가 … 열어 두었어요" line and renumber. If the folder did not open either, write the first line as "Finder를 열고 Command+Shift+G를 누른 뒤 `{supabase 폴더 위치}`를 붙여 넣고 Enter를 눌러 주세요." On macOS a double click opens `.env` in 텍스트 편집기 (its default app, checked on macOS 26.6.2). On Windows write 파일 탐색기, and as the second line "`.env` 파일을 두 번 누르고, 무엇으로 열지 물으면 '메모장'을 골라 주세요." (not verified).

````markdown
1. 제가 파일이 있는 폴더를 열었어요.
2. `.env` 파일을 두 번 눌러 열어 주세요. 파일이 안 보이면 Command+Shift+. 을 먼저 눌러 주세요.
````
