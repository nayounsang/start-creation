## 4. Web on Vercel

1. Check `vercel whoami`. If it fails, ask for the sign-in with the terminal and Vercel parts of `create-project/SETUP/turns/P2-install-and-sign-in.md`, then continue.
2. Say this once, then go on without waiting: "Vercel 무료 요금제는 개인·비상업용이에요. 이 서비스로 돈을 번다면 유료 요금제로 바꿔야 해요." Check the current terms on Vercel's page first.
3. A project without `next.config.ts` (React SPA): add `vercel.json` with the security headers PROJECT_CREATION.md lists (CSP, HSTS, frame-ancestors, X-Content-Type-Options) and a rewrite of every path to `index.html` for the router. A project with `next.config.ts` (Next.js): add no `vercel.json`; the headers are already there. Put the preview image at `app/opengraph-image.png`.
4. `vercel link --yes`, then add only public values (`VITE_` or `NEXT_PUBLIC_` variables such as the Supabase URL and public key) with `vercel env add` for production. Get the public key only with `node ~/.start-creation/scripts/supabase-public-key.mjs <ref>`, never with `supabase projects api-keys` alone: that lists the secret keys too. Never add a server key to Vercel.
5. `vercel deploy --prod`. For Next.js, then set `NEXT_PUBLIC_SITE_URL` to the production address and deploy once more, so shared links, `robots.txt` and the sitemap use it. Open the production address with the project's browser tools and walk through every ticket's "how to check on screen" steps. Check the headers and the console. A failure is not done.
6. Automatic deployment: `vercel git connect`, production branch `main`. Turn preview deployments off: there is no preview database.
