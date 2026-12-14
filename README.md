# WoW Health x Rick Young Insurance landing page

A single static page (HTML, CSS, vanilla JS) for Rick Young Insurance agents to share with clients. It has no build step and no dependencies.

## Files

- `index.html`: the page (desktop and mobile in one responsive file)
- `assets/app.js`: plan picker, "Who's this for?" tabs, FAQ, start date, agent ID, video, quote form
- `assets/img/`: logos, photos and press logos
- `assets/fonts/`: Satoshi (WoW body font). Crimson Pro loads from Google Fonts.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

Any static host works (Vercel, Cloudflare Pages, or a folder on mywowhealth.com such as `/rickyoung`).
All asset paths are relative, so the page works from a subfolder.

## Agent attribution

Each agent shares the same link with their own ID:

```
https://<your-domain>/rickyoung/?agent=AGENT_ID
```

The ID is kept for the visit and sent with the quote form as `agent_id`. Nothing about the agent is shown on the page.

## Quote form (needs one setting before launch)

The form posts JSON to the URL in the form's `data-endpoint` attribute. Add it in `index.html`:

```html
<form id="quote-form" data-endpoint="https://your-crm-or-webhook-url" ...>
```

Fields sent: `name`, `phone`, `zip`, `coverage`, `plan`, `agent_id`, `page`.
Until an endpoint is set, the form tells people to call 844-969-4325.

## Things that update on their own

- **Coverage start date:** sign up by the 25th and it shows the 1st of next month; after the 25th, the 1st of the month after.
- **Prices:** set in `window.WOW_DATA.tiers` at the bottom of `index.html`.
