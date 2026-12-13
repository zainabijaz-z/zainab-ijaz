# Portfolio + Admin panel

Files: index.html (portfolio), admin/ (panel), netlify/ (secure login + GitHub proxy functions),
data/content.json (all text), assets/uploads/ (pictures), tools/setup.js (one-time setup).

## One-time setup (Netlify)
Best way: GitHub repo -> Netlify > Add new project > Import from Git (then every admin save redeploys the site by itself).
Drag-and-drop also works for the first publish, but then admin saves go to GitHub and will NOT update the Netlify site
until you connect the repo or drop the folder again.
1. GitHub > Settings > Developer settings > Fine-grained tokens: new token, ONLY this repository,
   Contents = Read and write, with an expiry. (It stays on the server only.)
2. On your computer run:  node tools/setup.js "a-long-strong-password"
   It prints ADMIN_PASSWORD_HASH, ADMIN_TOTP_SECRET and SESSION_SECRET.
   Add the secret to Google/Microsoft Authenticator (add key manually).
3. Netlify > Project configuration > Environment variables, add (scope: Functions):
   ADMIN_PASSWORD_HASH, ADMIN_TOTP_SECRET, SESSION_SECRET, GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH (main).
   Then trigger a new deploy.
4. Open https://zainabijaz.online/admin/ and sign in with password + 6-digit code.

Security: password is stored only as a salted scrypt hash, 2FA code required, session cookie is
HttpOnly/Secure/SameSite=Strict (8 hours), failed logins are rate-limited, and the server only allows
writing data/content.json and assets/uploads/. Never commit the env values to GitHub.
Local preview of /admin needs `netlify dev`.
