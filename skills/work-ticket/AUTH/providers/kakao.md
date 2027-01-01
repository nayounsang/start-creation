# Kakao

## Development

Register an app and Kakao Login with callback `http://127.0.0.1:54321/auth/v1/callback`. Request `account_email` with the profile items. Read Kakao's current official setup page and Supabase's Kakao provider guide first. In the REST API key's edit window, save the callback and note the REST API key, which is public. The secret appears only after reopening the window. As the final browser action, reopen it by name without a snapshot or screenshot and leave it for the user. The user copies the client secret in the L2 turn. Transfer it with `node ~/.start-creation/scripts/put-kakao-secret.mjs supabase/.env --client-id <REST API key>`. In Codex run it outside the sandbox. It empties the clipboard. Never read the clipboard.

Start the business app conversion after the user's identity check. It can take days, so finish with other providers and keep Kakao behind its config. After approval, make email consent required and test again. If refused, set "Allow users without an email" in Kakao provider settings. Ask for email on first sign-in only if the service needs it, and record that assumption.

## Production

Register a separate production app with callback `https://<project-ref>.supabase.co/auth/v1/callback` and the production site address. Transfer with `node ~/.start-creation/scripts/put-kakao-secret.mjs supabase:<project ref> --client-id <production REST API key>`, outside the sandbox in Codex. This turns "Allow users without an email" off, so turn it back on if the development decision requires it. Complete the production business app conversion and test sign-in on the production address.

## If no value was transferred

Use `../turns/L3-retry-missing-values.md` and have the user enter the value directly in the Supabase provider settings. Never ask them to send the value in chat.
