# Sign-in screen design

Used by `work-ticket` for every screen with sign-in buttons: the option previews (step 2) and the built screen (step 3). Provider buttons are the one part of a screen that `MASTER.md` does not style, because a user must see at a glance which account a button signs in with. Build only the methods in `answers.summary` of `.start-creation/state.json` (`google`, `kakao`, `apple`). The values were read on 2026-12-09; open the linked rules page once while you build and follow it where it differs.

## 1. What to use

| Provider | Where | Use this | Design to follow |
| --- | --- | --- | --- |
| Google | web, app, option preview | A custom button with the values of section 2 and Google's own "G" file. | [G logo (PNG)](https://developers.google.com/static/identity/images/g-logo.png) · [all button files: PNG and SVG, 3 themes, 2 shapes (ZIP)](https://developers.google.com/static/identity/images/signin-assets.zip) · [Google Sans font](https://fonts.google.com/specimen/Google+Sans) · [rules](https://developers.google.com/identity/branding-guidelines) |
| Apple | iOS app | The native `AppleAuthenticationButton` of `expo-apple-authentication`. Draw nothing yourself. | [component](https://docs.expo.dev/versions/latest/sdk/apple-authentication/) · [native button](https://developer.apple.com/documentation/authenticationservices/asauthorizationappleidbutton) · [rules](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple) |
| Apple | web, Android, option preview | A custom button with the values of section 2 and Apple's own logo file (take the SVG out of the DMG). | [Apple logo: PNG, PDF, SVG (DMG)](https://devimages-cdn.apple.com/design/resources/download/Logo-Sign-in-with-Apple.dmg) · [Design Resources](https://developer.apple.com/design/resources/) · [rules](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple) |
| Kakao | web, app, option preview | Kakao's own button image; or a button built with the values of section 2 and Kakao's symbol. | Complete form: [Korean](https://developers.kakao.com/tool/images/resource/preview/login-complete-ko.svg) · [English](https://developers.kakao.com/tool/images/resource/preview/login-complete-en.svg). Short form: [Korean](https://developers.kakao.com/tool/images/resource/preview/login-simple-ko.svg) · [English](https://developers.kakao.com/tool/images/resource/preview/login-simple-en.svg). [All sizes: the "전체 다운로드" button](https://developers.kakao.com/tool/resource/login) · [rules](https://developers.kakao.com/docs/ko/kakaologin/design-guide) |

## 2. Values

### Google

| Item | Value |
| --- | --- |
| Title | `Sign in with Google`, `Sign up with Google` or `Continue with Google`. Translation is allowed. Never `Google` alone. |
| Light theme | fill `#FFFFFF`, stroke `#747775`, text `#1F1F1F` |
| Dark theme | fill `#131314`, stroke `#8E918F`, text `#E3E3E3` |
| Neutral theme | fill `#F2F2F2`, no stroke, text `#1F1F1F` |
| Stroke and text | 1 px stroke inside the button; Google Sans Medium 14/20 |
| Logo | The full-color "G" of the files above, unchanged in size and color. Never alone without the button and text; never on a color other than light, dark or neutral. |
| Padding | Android and web: 12 px before the G, 10 px after it, 12 px after the text. iOS: 16, 12 and 16 px. |
| Shape and size | Pill or rectangular, no pixel value stated. No minimum size; keep the aspect ratio. |

### Apple

| Item | Value |
| --- | --- |
| Native button (iOS) | `buttonType`: `SIGN_IN`, `CONTINUE` or `SIGN_UP`. `buttonStyle`: `WHITE`, `WHITE_OUTLINE` or `BLACK`. `cornerRadius`: match the other buttons. Give an explicit width and height (Expo's example: 200×44). Never set `backgroundColor` or `borderRadius` in `style`. iOS only. |
| Custom title | Only `Sign in with Apple`, `Sign up with Apple` or `Continue with Apple`. |
| Custom colors | Logo and title both black or both white. No other color. |
| Style on a white or light background | Black. |
| Style on a white or light background without contrast to white | White with outline. |
| Style on a dark background with enough contrast | White. Never black on dark; never the outline style on dark or saturated colors. |
| Size | At least 140 pt × 30 pt with a margin of a tenth of the height (Apple's guidance). |
| Logo | Only Apple's file. Never draw your own Apple logo. |
| May change | Title font, weight and size; corner radius; bezel; shadow. |
| Review | Apple says App Review evaluates every custom button. It names iOS, macOS and web for custom buttons and says nothing about Android. |

### Kakao

| Item | Value |
| --- | --- |
| Container | `#FEE500` |
| Symbol | `#000000` speech bubble from Kakao's files. Required, and its shape, ratio and color never change. A Kakao logo or function icon is not the symbol. |
| Label | `카카오 로그인` (English `Login with Kakao`), color `rgba(0, 0, 0, 0.85)`, the operating system's default font. |
| Corner radius | 12 px |
| Wider than standard | Stretch the container evenly to both sides; keep the symbol and label sizes. |
| Larger than standard | Scale symbol and label together; label height at most a third of the container height. |
| Smaller than standard | Use the short form (`로그인`, English `Login`); never squash the standard one. |
| Color | No color other than the three above. Always give the button its own color: the page says an unspecified color must not make other providers' buttons stand out. |

## 3. All providers on one screen

| Rule | Do | Do not |
| --- | --- | --- |
| Size | Stack the buttons vertically (Apple's 140 pt minimum width does not fit three side by side on a phone). Same height, width, corner radius and gap for every button (Google: "approximately the same size and similar visual weight"; Apple: no smaller than the others). | Make one button smaller or weaker. |
| Visible | All buttons visible without scrolling, also on a 360×640 screen (Apple). | Hide one behind scrolling or a "more" link. |
| Order | The order of the plan: `google`, `kakao`, `apple`. No provider fixes an order. | Put a provider first to push the others down. |
| Wording | The provider's own title, in the service's language: `Google로 계속하기`, `Apple로 계속하기` (our translation of the official titles; both providers allow translation), and Kakao's own `카카오 로그인`. Same verb for Google and Apple. | A bare provider name, or your own words such as `구글 로그인하기`. |
| Colors | The exact values of section 2. | Recolor a button to the design system, or invent a color. Switching between a provider's own themes is fine. |
| Theme by background | Pick the Google theme and the Apple style that fit the screen's background. Kakao stays yellow. | Put a provider's logo on a color it does not allow. |
| Logos | The files of section 1. | A stand-in: a letter G in a circle, a generic speech bubble, an apple emoji or an icon-library glyph. |
| Files | In option previews, inline the SVG or a data URI (previews cannot load from the network). In the app, keep the files in the project's assets. | Link to a provider's server from the screen. |
| No file available | Say in one line which button is a stand-in. | Pass a stand-in off as final. |

## 4. Check after you build

| Read in the project's browser or device tools | Expected |
| --- | --- |
| Fill, stroke and text color of each button | Exactly the values of section 2 |
| Label of each custom button | Exactly the wording of section 3 |
| Native Apple button | The `buttonType` you chose; its title is translated by the system, so do not compare it with the wording of section 3 |
| Height, width, corner radius and gap | Equal on every button |
| Screenshot at 390 px wide and at 360×640 | All buttons visible without scrolling, stacked vertically |
| Logo of each button | From a file of section 1 (or the native Apple button), not an icon-library glyph |
