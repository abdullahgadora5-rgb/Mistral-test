# My Website

A static landing page ready to deploy with Netlify.

## Structure

- `site/` — the static site (`index.html` with embedded CSS, no dependencies)
- `netlify.toml` — Netlify configuration: publishes the `site/` folder with no build step

## Deploy to Netlify

1. In Netlify, choose **Add new site → Import an existing project**.
2. Connect this GitHub repository and select the branch to deploy (`main`).
3. Netlify reads `netlify.toml` automatically — no build settings needed.
4. Every push to the repository triggers a new deploy.

## Editing the site

Edit `site/index.html` and push. The page is plain HTML/CSS — no build tools required.
