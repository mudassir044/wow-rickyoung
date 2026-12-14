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

Deploy on **Vercel** (the form backend in `api/` needs it). Import the GitHub repo, framework preset **Other**, no build command.
All asset paths are relative, so the page works from a subfolder.

## Agent attribution

Each agent shares the same link with their own ID:

```
https://<your-domain>/rickyoung/?agent=AGENT_ID
```

The ID is kept for the visit and sent with the quote form as `agent_id`. Nothing about the agent is shown on the page.

## Quote form (Resend email)

The form posts to `/api/lead` (`api/lead.js`, a Vercel serverless function). It emails each request to your team through Resend, from `no-reply@healthshare.mywowhealth.com`. If the visitor adds an email, they get a confirmation copy too.

Each lead email shows: name, phone (tap to call), email, ZIP, coverage, plan, **agent ID**, earliest start date, time received and the page link.

Spam: a hidden "company" field catches bots. Bad phone or ZIP is rejected.

### Setup, step by step

**1. Verify the sending domain in Resend**
1. Sign in at https://resend.com.
2. Left menu: **Domains** > **Add Domain**.
3. Type `healthshare.mywowhealth.com`, pick region **US East**, click **Add**.
4. Resend shows 3 to 4 DNS records (MX, TXT for SPF, TXT for DKIM, optional TXT for DMARC). Keep this tab open.
5. Open the DNS settings wherever `mywowhealth.com` is managed (Cloudflare, GoDaddy, etc.).
6. Add each record exactly as Resend shows it. In most DNS panels the **Name** field only needs the part before `mywowhealth.com` (for example `send.healthshare` or `resend._domainkey.healthshare`).
7. Back in Resend, click **Verify DNS Records**. It can take a few minutes up to a few hours. Wait for **Verified**.

**2. Create an API key**
1. Resend left menu: **API Keys** > **Create API Key**.
2. Name: `rickyoung-landing`. Permission: **Sending access**. Domain: `healthshare.mywowhealth.com`.
3. Click **Add** and copy the key (starts with `re_`). You only see it once.

**3. Add environment variables in Vercel**
1. Vercel > your project > **Settings** > **Environment Variables**.
2. Add these, each for **Production** and **Preview**:

| Name | Value | Required |
| --- | --- | --- |
| `RESEND_API_KEY` | the `re_...` key | Yes |
| `LEAD_TO` | inbox(es) that get leads, comma-separated, e.g. `leads@mywowhealth.com,moe@wowhealthplan.com` | Yes |
| `LEAD_FROM` | default `WoW Health <no-reply@healthshare.mywowhealth.com>` | No |
| `LEAD_REPLY_TO` | where visitor replies to the confirmation go (default: first `LEAD_TO`) | No |

3. **Deployments** > latest > **...** > **Redeploy** so the variables load.

**4. Test**
1. Open the live page with `?agent=TEST1` at the end of the link.
2. Submit the form with your own phone and email.
3. Check: the lead email arrives at `LEAD_TO` with Agent ID `TEST1`, and the confirmation arrives at your email.
4. If nothing arrives: Vercel > project > **Logs**, look for `Resend 4xx`. A 403 usually means the domain is not verified yet.

Note: `/api/lead` only runs on Vercel. With `python3 -m http.server` the form shows "Something went wrong" because there is no backend locally.

## Things that update on their own

- **Coverage start date:** sign up by the 25th and it shows the 1st of next month; after the 25th, the 1st of the month after.
- **Prices:** set in `window.WOW_DATA.tiers` at the bottom of `index.html`.
