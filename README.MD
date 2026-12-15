# Personal Portfolio Website

A personal portfolio showcasing selected software projects, technical skills, learning and professional development as an AI/ML Engineer in Training.

## Overview

The site is a cinematic, responsive portfolio with an interactive Three.js neural-network hero, a React-powered content experience, and a custom content-management workflow.

## Architecture

- **Public site:** static React modules, Three.js, HTML and CSS under `docs/`.
- **Content:** `docs/content/site.json` is the structured source for public profile and portfolio content.
- **CMS:** `docs/admin/` contains the React-based Architect CMS dashboard.
- **Publishing API:** `worker/index.js` is a Cloudflare Worker that handles GitHub OAuth sessions and validated content publishing.
- **Hosting:** GitHub Pages serves the public site from the `main` branch and `/docs` directory.

## CMS capabilities

The Architect CMS supports:

- Profile and professional links
- Projects and case studies
- Skill groups and learning path
- Experience and education
- Certifications
- Articles and technical notes
- Local draft saving and a draft preview
- Authenticated publishing to the GitHub content file

Open the dashboard at `/portfolio/admin/`. Publishing requires the one-time Cloudflare and GitHub OAuth configuration described in [CMS-SETUP.md](CMS-SETUP.md). The dashboard remains in local preview mode until that setup is complete.

## Privacy and security

The CMS keeps OAuth secrets on the Cloudflare Worker, restricts sign-in to the configured GitHub account, validates content before publishing and applies request limits. Published content is public because this site is hosted on a public GitHub Pages repository. Do not publish private information.

Media uploads and private server-side drafts are not enabled.

## Deployment

The portfolio is hosted with GitHub Pages using the `main` branch and `/docs` directory. The publishing Worker is deployed separately on Cloudflare Workers.

## Author

**Chris Bram Koranteng**  
AI/ML Engineer in Training · Computer Science Student
