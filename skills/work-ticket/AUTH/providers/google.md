# Google

## Development

Register a project and OAuth consent screen, then create the web client with the callback `http://127.0.0.1:54321/auth/v1/callback`. Read Google's current official setup page and Supabase's Google provider guide first. Complete all fields and leave the create button unpressed until the user turn in `../turns/L2-get-secrets.md`. Never view a created secret. The user creates it and downloads the JSON file in one turn. Transfer it with `node ~/.start-creation/scripts/put-login-secret.mjs google <the new client_secret_*.json in Downloads> supabase/.env`. The tool removes the downloaded file. If it cannot, remove only that file.

## Production

Register a separate production app with callback `https://<project-ref>.supabase.co/auth/v1/callback` and the production site address. Transfer the new download directly with `node ~/.start-creation/scripts/put-login-secret.mjs google <file> supabase:<project ref>`. In Codex run it outside the sandbox. Move the app from testing to production on its audience screen after checking Google's current rules. Before reporting deployment complete, test sign-in on the production address.

## If no value was transferred

Use `../turns/L3-retry-missing-values.md` and have the user enter the value directly in the appropriate Supabase provider settings. Never ask them to send the value in chat.
