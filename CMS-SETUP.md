# Portfolio Studio — password-only secure setup

Portfolio Studio is served from the existing GitHub Pages site:

- Dashboard: `https://chriskoranteng.github.io/portfolio/admin/`
- Public portfolio: `https://chriskoranteng.github.io/portfolio/`

The admin login is a single password that you choose and set as a Cloudflare Worker secret. There is no GitHub OAuth, GitHub sign-in button, or local-workspace bypass.

## How authentication works

- You enter your password on the Portfolio Studio login page.
- The Cloudflare Worker verifies it server-side. The password is never embedded in the website, sent to GitHub, or stored in browser storage.
- A random session token is issued after successful login. It is held only in page memory, and its hash is stored in Cloudflare KV.
- Sessions expire after 8 hours. Refreshing the admin page clears the in-memory token, so you must enter the password again.
- Login attempts are rate-limited per IP. The publishing API also checks the exact portfolio origin, validates the complete content document, and rate-limits publishing.
- The GitHub publishing token stays in Cloudflare Worker secrets. It is not exposed to the browser.

## 1. Configure the Cloudflare Worker

Use the existing Portfolio Studio Worker:

- Worker name: `architect-cms`
- Worker URL: `https://architect-cms.quicklist-preview.workers.dev`
- KV binding: `SESSIONS` (the existing Portfolio Studio session namespace)

Do not point this dashboard at the Quicklist application or its database.

In Cloudflare, open **Workers & Pages → architect-cms → Settings → Variables and Secrets**.

### Add these plain-text variables

- `GITHUB_REPOSITORY` — `chrisKoranteng/portfolio`
- `GITHUB_BRANCH` — `main`

### Add these as Worker secrets

**`ADMIN_PASSWORD`**

- Set this to a unique passphrase that only you know.
- Use at least 8 characters. Because this is a shorter minimum for an account that can publish to your public site, choose a unique password that is difficult to guess and keep login rate-limiting enabled.
- Do not reuse your GitHub password or another important account password.
- Do not paste it into ChatGPT, source files, GitHub commits, or the public dashboard.

**`GITHUB_TOKEN`**

Create a GitHub fine-grained personal access token for the `chrisKoranteng/portfolio` repository only:

- Repository access: **Only select repositories** → `portfolio`
- Repository permissions: **Contents: Read and write**
- Do not grant unrelated permissions.
- Give the token an expiry and rotate it when it expires.

Add the token as the Worker secret named `GITHUB_TOKEN`. The token is only used by the Worker to read and publish `docs/content/site.json`; it is never sent to the browser.

You do not need to create a GitHub OAuth App or configure OAuth callback URLs, client IDs, client secrets, or an authorised GitHub username.

## 2. Confirm the Worker configuration

The Worker needs all of the following before the login button is enabled:

- `ADMIN_PASSWORD` secret
- `GITHUB_TOKEN` secret
- `GITHUB_REPOSITORY` set to `chrisKoranteng/portfolio`
- `SESSIONS` KV binding

The existing Worker URL is already referenced in `docs/admin/config.js`. Do not put either secret in that file.

## 3. Sign in and publish

1. Open `/portfolio/admin/`.
2. Enter the password you configured as `ADMIN_PASSWORD`.
3. Edit your portfolio content and use Preview.
4. Choose **Publish** when you are ready.

Publishing updates only `docs/content/site.json` on the configured branch. GitHub Pages then deploys the updated public portfolio.

## Security and privacy boundaries

- The admin interface is a static page, so its HTML, CSS, and JavaScript are publicly downloadable. The password does not make those files private; the Worker independently protects every read/write publishing API request.
- The admin password and GitHub token must remain Worker secrets.
- The session token is kept in memory only, not localStorage or sessionStorage. Signing out revokes it; refreshing the page requires signing in again.
- Drafts saved in this browser are not a private server-side backup. Anything published in `docs/content/site.json` is public.
- Do not put private notes, passwords, API keys, or sensitive personal details in portfolio content.
- Keep the Worker and KV namespace dedicated to Portfolio Studio. Do not reuse Quicklist credentials or storage.
