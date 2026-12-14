# Architect CMS — publishing service setup

The dashboard is a static app under `docs/admin/`. Its editor can stage project and profile changes in the current browser session. Publishing is deliberately disabled until the server-side Worker is configured.

## Security model

- The GitHub credential is exchanged and held by the Worker, never shipped in browser JavaScript.
- GitHub OAuth is restricted to the configured administrator username.
- The Worker accepts requests only from the configured GitHub Pages origin.
- Sessions are random, short-lived (8 hours), and stored in Cloudflare KV.
- Content is validated before it is committed to `docs/content/site.json`.
- The repository is public: anything published there is public. Do not store private drafts or secrets in it.

## 1. Create a GitHub OAuth App

In GitHub Settings → Developer settings → OAuth Apps, create an OAuth App.

- Homepage URL: `https://chrisKoranteng.github.io/portfolio/`
- Authorization callback URL: your deployed Worker URL followed by `/auth/callback`
- Keep the Client Secret private.

The OAuth app requests the `public_repo` scope because this repository is public. This scope can write to public repositories available to the account; review that permission before enabling publishing. A GitHub App installed only on this repository would be a tighter long-term permission model.

## 2. Create a Cloudflare Worker and KV namespace

Create a KV namespace named `ARCHITECT_CMS_SESSIONS`, then deploy `worker/index.js` as a Worker. Bind that namespace as `SESSIONS`.

Set these Worker variables:

- `GITHUB_CLIENT_ID` — OAuth App client ID
- `GITHUB_CALLBACK_URL` — `https://YOUR-WORKER.workers.dev/auth/callback`
- `GITHUB_REPOSITORY` — `chrisKoranteng/portfolio`
- `GITHUB_BRANCH` — `main`
- `ADMIN_GITHUB_LOGIN` — your exact GitHub username
- `ADMIN_RETURN_URL` — `https://chrisKoranteng.github.io/portfolio/admin/`

Set `GITHUB_CLIENT_SECRET` as a Worker secret, not a plain variable. Bind the KV namespace as `SESSIONS`.

## 3. Connect the dashboard

Edit `docs/admin/config.js` and set `window.CMS_API_URL` to the deployed Worker origin, for example `https://your-worker.workers.dev` (no trailing slash). Commit and deploy the Pages site.

Open `/portfolio/admin/`, choose **Connect publishing**, and sign in with the authorised GitHub account. The browser receives a short-lived session token in the URL fragment; the dashboard keeps it in session memory and removes it from the address bar.

## 4. Publishing

After sign-in, the dashboard can load the current JSON and publish validated changes. Each publish creates a Git commit to `main`; GitHub Pages then deploys the updated static site from `docs/`.

## Current scope

The first release manages project entries and the profile fields in `site.json`. Media uploads, rich-text articles, skills editing, analytics, and a GitHub-App-based repository-only permission model are intentionally not represented as finished features yet. The public portfolio keeps its existing HTML/CSS/JS structure and falls back to its original project markup if the content JSON cannot load.
