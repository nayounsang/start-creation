# Apple

## Development

For web, register an identifier with Sign in with Apple. For mobile, use the app's bundle identifier as `client_id` in `supabase/config.toml`. Mobile Apple sign-in needs no secret, key file or `.env` line, so omit it from L2. Read Apple's current official setup page and Supabase's Apple provider guide first.

For web, the user creates and downloads the signing key in one L2 turn. Transfer it with `node ~/.start-creation/scripts/put-login-secret.mjs apple <the new AuthKey_*.p8> supabase/.env --team-id <Team ID> --client-id <Services ID>`, then move the key file out of Downloads to a folder outside the project. The secret expires after six months. Write the date printed by the tool in docs/agent/backend.md and tell the user. This has not been verified with a real Apple account.

## Production

Register a separate production app with callback `https://<project-ref>.supabase.co/auth/v1/callback`. For web, add the production domain and callback to the Services ID. The user downloads the production key in L2. Transfer it directly with `node ~/.start-creation/scripts/put-login-secret.mjs apple <file> supabase:<project ref> --team-id <Team ID> --client-id <Services ID>`. In Codex run it outside the sandbox. Mobile store builds use the same app identifier. Test sign-in on the production address.

## If no value was transferred

Apple has no secret to copy. If the key file is missing, ask the user to download it again or create a new key, then run the transfer tool without opening the file. Never ask them to send the key in chat.
