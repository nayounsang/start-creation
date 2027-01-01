## P2. The user's own installs and sign-in (turn 2)

Send this one message. Give each install the user does and each service that is not connected its own `##` section, in this order: Xcode, Android Studio, Docker, Java, other password installs, GitHub, Supabase, Expo, Vercel. Xcode and Android Studio are mobile only; Xcode and Java are macOS only. Drop the section of what is already set up, and "터미널 열기" when no section below it uses the terminal. Drop the Docker section when the plan needs no server, Docker already runs, or the computer runs Windows. The user does the sections one after another in the same terminal and replies once at the end. Skip P2 when there are no installs or sign-ins left. Omit the sign-in reminder when no sign-in is needed. Never include the repository question here.

````markdown
이제 직접 해 주셔야 할 일이 남았어요. 위에서부터 차례로 해 주세요.

## Xcode
Xcode는 아이폰 화면을 컴퓨터에서 확인할 때 써요. 커서 받는 데 오래 걸려요.
1. App Store에서 Xcode를 찾아 '{받기 버튼 이름}' 버튼을 눌러 주세요.
2. 애플 계정을 물으면 로그인해 주세요.
3. 내려받기가 시작되면 기다리지 말고 다음으로 넘어가 주세요. 다 받지 않아도 괜찮아요.

## Android Studio
Android Studio는 컴퓨터 안에 가상 휴대폰을 띄울 때 써요.
1. 열려 있는 Android Studio 창에서 'Next' 버튼을 눌러 주세요.
2. 'Standard'를 고르고 'Next' 버튼을 눌러 주세요. 다음 화면에서도 'Next' 버튼을 눌러 주세요.
3. [이용 약관](https://developer.android.com/studio/terms) 화면에서 'Accept'를 골라 동의하고 'Next' 버튼을 눌러 주세요. 약관이 여러 개면 하나씩 모두 골라 주세요.
4. 내려받기가 끝나면 'Finish' 버튼을 눌러 주세요. 받는 동안 다음 일을 해도 돼요.

## 터미널 열기
터미널은 글자만 나오는 창이에요. 아래부터는 같은 터미널에서 이어서 해 주세요.
1. {터미널 여는 안내}

## Docker
Docker는 앱의 저장 기능을 내 컴퓨터에서 시험할 때 써요.
1. 아래 한 줄을 복사해서 터미널에 붙여 넣고({붙여넣기 키}) Enter를 눌러 주세요.
   ```
   {brew 경로} install --cask docker-desktop && open -a Docker
   ```
2. 컴퓨터 암호를 물으면 직접 입력하고 Enter를 눌러 주세요. 입력해도 화면에 아무것도 안 보이는 게 맞아요.
3. Docker 창이 열리면 이용 약관에 동의하는 'Accept' 버튼을 눌러 주세요.

## Java
Java는 앱 화면을 자동으로 확인할 때 써요.
1. 아래 한 줄을 복사해서 터미널에 붙여 넣고({붙여넣기 키}) Enter를 눌러 주세요.
   ```
   {brew 경로} install --cask zulu@17
   ```
2. 컴퓨터 암호를 물으면 직접 입력하고 Enter를 눌러 주세요. 입력해도 화면에 아무것도 안 보이는 게 맞아요.

## GitHub
1. 아래 한 줄을 복사해서 터미널에 붙여 넣고({붙여넣기 키}) Enter를 눌러 주세요.
   ```
   gh auth login --hostname github.com --git-protocol https --scopes repo,workflow --web --skip-ssh-key --clipboard
   ```
2. "Authenticate Git with your GitHub credentials? (Y/n)"라고 물으면 영어로 y를 입력하고 Enter를 눌러 주세요.
3. 터미널에 확인 코드가 나오고, 코드는 자동으로 복사돼요. Enter를 한 번 더 누르면 브라우저가 열려요.
4. 브라우저의 입력칸에 확인 코드를 붙여 넣어 주세요({붙여넣기 키}).
5. GitHub 화면의 안내를 따라 '{허용 버튼 이름}' 버튼까지 눌러 주세요.
6. 터미널에 "Logged in as" 뒤로 내 GitHub 아이디가 나오면 성공이에요.

## Supabase
1. 같은 터미널에 아래 한 줄을 붙여 넣고 Enter를 눌러 주세요.
   ```
   supabase login --agent no
   ```
2. 터미널에 "Press Enter to open browser…"라고 나오면 Enter를 한 번 더 눌러 주세요.
3. 브라우저가 열리면 Supabase에 로그인해 주세요.
4. 브라우저 화면에 '확인 코드'가 나와요. 그 코드를 복사해서 터미널의 "Enter your verification code" 자리에 붙여 넣고({붙여넣기 키}) Enter를 눌러 주세요.

## Expo
1. 같은 터미널에 아래 한 줄을 붙여 넣고 Enter를 눌러 주세요.
   ```
   eas login --browser
   ```
2. 브라우저가 저절로 열려요. 열리지 않으면 터미널에 나온 "visit this link" 뒤의 주소를 브라우저에 붙여 넣어 주세요.
3. Expo에 로그인해 주세요. 터미널에 글자를 입력할 필요는 없어요.

## Vercel
1. 같은 터미널에 아래 한 줄을 붙여 넣고 Enter를 눌러 주세요.
   ```
   vercel login
   ```
2. 터미널에 "Press [ENTER] to open the browser"라고 나오면 Enter를 한 번 더 눌러 주세요. 브라우저가 열려요. 열리지 않으면 터미널의 "Visit" 뒤에 나온 주소를 브라우저에 붙여 넣어 주세요.
3. Vercel에 로그인하고 '{허용 버튼 이름}' 버튼을 눌러 주세요. 터미널에 글자를 입력할 필요는 없어요.

모두 끝나면 “다 했어요”라고 알려 주세요. 로그인이 안 되는 서비스가 있어도 괜찮아요.
````
