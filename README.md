# WoW Health x Rick Young Insurance landing page

A single static page (HTML, CSS, vanilla JS) for Rick Young Insurance agents to share with clients. It has no build step and no dependencies.

## Files

- `index.html`: the page (desktop and mobile in one responsive file)
- `assets/app.js`: plan picker, "Who's this for?" tabs, FAQ, start date, video
- `assets/img/`: logos, photos and press logos
- `assets/fonts/`: Satoshi (WoW body font). Crimson Pro loads from Google Fonts.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

No database or backend needed. All asset paths are relative, so the page works from a subfolder.

### Google Cloud Run

The `Dockerfile` serves the page with nginx on port 8080. From the repo folder:

```bash
gcloud run deploy wow-rickyoung --source . --region us-central1 --allow-unauthenticated
```

Cloud Run builds the Dockerfile for you. When it finishes it prints the live URL.

To use your own domain: Cloud Run > the service > **Manage custom domains** > **Add mapping**, then add the DNS record it shows.

Other hosts (Vercel, Cloudflare Pages) can serve the files as-is and ignore the Dockerfile.

## Things that update on their own

- **Coverage start date:** sign up by the 25th and it shows the 1st of next month; after the 25th, the 1st of the month after.
- **Prices:** set in `window.WOW_DATA.tiers` at the bottom of `index.html`.
