# Development preview fixtures only

## Fields and saved answers

What each card shows (the input of `show_step`) and what `read_flow` returns for it (`answers.<stage>`). A test compares the field ids with the development preview.

| Stage | Fields, in order | Choice values (stored) | Saved under `answers.<stage>` |
| --- | --- | --- | --- |
| `audience` | `purpose`, `audience` | purpose: personal, public | `purpose`, `audience` |
| `features` | `problem`, `feature_1`, `feature_2`, `feature_3`, `free_description` | none | the same ids, `file_path` when a file was attached |
| `identity` | `name`, `form` | form: web, mobile, desktop | `name`, `form` |
| `mood` | `mood`, `custom_mood` | mood: the `photo` keys of "Mood styles" | `mood` (missing when the user chose direct input), `custom_mood`, `image_path` when an image was attached |
| `elements` | `decision`, `feedback` | decision: accept, change | `decision`, `feedback`, `image_path` when an image was attached, `design_path` |
| `operator` | `operator_email`, `operator_phone`, `operator_address`, `business_info` | none | the same ids; an empty answer when skipped |
| `login` | `login`, `google`, `kakao`, `apple` | login: needed, none | `login`, and each chosen method as `yes`; with `none` no method is kept, and on mobile `apple` is added when `google` or `kakao` is chosen |
| `summary` | `purpose`, `audience`, `problem`, `feature_1`, `feature_2`, `feature_3`, `free_description`, `name`, `form`, `mood`, `operator_email`, `operator_phone`, `operator_address`, `business_info`, `login`, `google`, `kakao`, `apple` | purpose, form and login as above | the same ids, as the user last edited them |

- A field left empty is not saved, so `read_flow` has no key for it.
- Choice values are what is stored. The user reads the labels; never show a stored key to the user.
- The four `operator_*`/`business_info` fields are always sent with `summary`, but the card shows them only while its `purpose` is `public`; hidden ones are not saved.
- `answers.summary` holds what the user last confirmed and wins over the earlier stages. In it, `mood` is a label or the user's own words, not a `photo` key.

## Mood styles

Use these rows as they are. `colors` are the background, text and button (accent) colors, in that order. The same colors are kept in `app/src/client/stages/moods.ts`, and a test fails when the two differ.

| `photo` | `label` | `colors` |
| --- | --- | --- |
| `cafe` | 따뜻하고 포근한 | #f5f0e8 #302820 #a64f28 |
| `minimal` | 차분한 미니멀 | #fafafa #171717 #171717 |
| `nature` | 싱그러운 자연 | #ffffff #4b4b4b #5cd602 |
| `blue` | 깔끔하고 시원한 | #f4f8fd #14233a #2563eb |
| `soft` | 귀엽고 말랑한 | #fff3f7 #3a2348 #6d4fcf |
| `city` | 밤의 도시 | #201c2d #eeeaf5 #ab417a |

`minimal` follows the light look of vercel.com (read from the live site on 2026-12-05). Use this when the design step builds screens in this style: page `#fafafa`; white `#ffffff` for cards and secondary buttons with a hairline `#ebebeb` border; primary text and the primary button `#171717` with white button text; secondary text `#4d4d4d`; blue `#0072f5` only for links; 6px corners; no other color.
