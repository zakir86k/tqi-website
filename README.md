# TQI — Marketing Site

Static marketing site for the Teacher Quality Institute (TQI). Plain HTML/CSS/JS,
trilingual (EN / RU / KZ). No build step — it deploys exactly as-is.

`index.html` is the entry point. All links are relative; fonts load from Google Fonts CDN.

---

## Deploy to Vercel (recommended)

### 1. Put this folder in a GitHub repo

In a terminal, from inside this folder:

```bash
git init
git add .
git commit -m "TQI marketing site"
git branch -M main
git remote add origin https://github.com/<your-username>/tqi-website.git
git push -u origin main
```

(Create the empty `tqi-website` repo first at github.com/new — don't add a README there,
this folder already has one.)

### 2. Import into Vercel

1. Go to **vercel.com → Add New → Project**.
2. Pick the `tqi-website` repo you just pushed.
3. Framework Preset: **Other** (it's a static site — no build command needed).
4. Leave Build Command and Output Directory **empty**.
5. Click **Deploy**.

You'll get a live `*.vercel.app` URL in ~30 seconds. Every `git push` redeploys automatically.

### 3. Custom domain (optional)

Vercel project → **Settings → Domains** → add your domain and follow the DNS steps.

---

## Editing

Open any `.html` file directly. Shared pieces:

- `homepage-i18n.js` — the EN→RU→KZ translation dictionary (shared by all pages)
- `site-i18n.js` — the language-switcher logic
- `framework-data.js`, `psa-10.3.js`, `materials-10.3.js`, `portfolio-*.js` — page data
- `image-slot.js`, `correction-widget.js` — UI helpers

## Pages

`index` · `standards` · `standard-detail` · `assessment` · `self-assessment` ·
`certification` · `learning` · `library` · `module` · `schools` · `research` ·
`about` · `legal` · `teacher-portfolio`

---

## What's NOT here

The interactive, account-based product (teacher login, saved assessment results,
portfolios, admin dashboard) is being built separately as a **Lovable + Supabase**
React app. This repo is the public-facing marketing layer only. Link from here to the
app once it's live (e.g. point the **Login** / **Join** buttons at the app URL).
