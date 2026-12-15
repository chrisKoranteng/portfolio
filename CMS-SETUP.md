# Portfolio Studio — secure publishing setup

Portfolio Studio is served from the existing GitHub Pages site at:

- Dashboard: `https://chriskoranteng.github.io/portfolio/admin/`
- Public portfolio: `https://chriskoranteng.github.io/portfolio/`

The dashboard supports profile, projects, skills, learning path, experience, education, certifications and articles. Drafts are stored in the current browser session until you publish. Published content is committed to `docs/content/site.json`; GitHub Pages then serves the updated portfolio.

## Security model

- GitHub credentials and the OAuth client secret stay on the Cloudflare Worker.
- Only the configured GitHub username can sign in.
- The Worker accepts API requests only from the portfolio's GitHub Pages origin.
- OAuth state is random, short-lived and single-use.
- Sessions are random, hashed before storage, short-lived (8 hours) and held in Cloudflare KV.
- Publishing is rate-limited and the complete content document is validated server-side.
- The repository is public. Anything published in `docs/content/site.json` is public. Do not store private drafts, personal secrets or private contact details there.
- The OAuth App requests `public_repo`, which is broader than repository-only access. The account allowlist reduces who can use the CMS, but the token itself can write to public repositories available to that GitHub account. A GitHub App installed only on this repository is the preferred least-privilege upgrade.

## 1. Create a GitHub OAuth App

In GitHub: **Settings → Developer settings → OAuth Apps → New OAuth App**.

Use these values:

- Application name: `Portfolio Studio`
- Homepage URL: `https://chriskoranteng.github.io/portfolio/`
- Authorization callback URL: `https://YOUR-WORKER.workers.dev/auth/callback`

Copy the Client ID. Keep the Client Secret private; never commit it or paste it into the dashboard.

## 2. Create the Cloudflare Worker and KV namespace

Create a Worker named `architect-cms` and a KV namespace named `ARCHITECT_CMS_SESSIONS`. Bind the KV namespace to the Worker using the binding name `SESSIONS`.

Set these Worker variables:

- `GITHUB_CLIENT_ID` — OAuth App client ID
- `GITHUB_CALLBACK_URL` — full Worker URL ending in `/auth/callback`
- `GITHUB_REPOSITORY` — `chrisKoranteng/portfolio`
- `GITHUB_BRANCH` — `main`
- `ADMIN_GITHUB_LOGIN` — your exact GitHub username
- `ADMIN_RETURN_URL` — `https://chriskoranteng.github.io/portfolio/admin/`

Add `GITHUB_CLIENT_SECRET` as a **Worker secret**, not a plain-text variable.

The Worker should be deployed to a dedicated `workers.dev` URL. Do not reuse the Quicklist Worker or its KV namespace.

## 3. Connect the dashboard

Edit `docs/admin/config.js` and set `window.CMS_API_URL` to the deployed Worker origin, for example:

```js
window.CMS_API_URL = "https://architect-cms.YOUR-SUBDOMAIN.workers.dev";
```

Do not add a trailing slash and do not put secrets in this file. Deploy the updated GitHub Pages site.

## 4. Sign in and publish

1. Open `/portfolio/admin/`.
2. Choose **Connect publishing**.
3. Sign in using the GitHub account listed in `ADMIN_GITHUB_LOGIN`.
4. Edit content, save a local draft and use Preview to inspect it.
5. Choose **Publish** when ready.

Publishing creates a commit to `main`. GitHub Pages then updates the public portfolio. The Worker only writes the validated content JSON; it does not upload media or change site code.

## Current boundaries

- Media uploads are not enabled.
- Drafts remain in the current browser session and are not stored as private server-side content.
- Published content is public by design.
- The dashboard uses the existing static React/ES-module approach, so the public portfolio remains a static GitHub Pages site.
