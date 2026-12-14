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

Any static host works (Cloud Run, Vercel, Cloudflare Pages, or a folder on mywowhealth.com). No database or backend needed.
All asset paths are relative, so the page works from a subfolder.

## Things that update on their own

- **Coverage start date:** sign up by the 25th and it shows the 1st of next month; after the 25th, the 1st of the month after.
- **Prices:** set in `window.WOW_DATA.tiers` at the bottom of `index.html`.
