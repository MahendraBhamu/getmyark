# MyArk — Zero-Cost Production Deployment Guide

Follow this 5-minute guide to deploy **MyArk** to the web with **zero hosting cost**:

---

## 1. Deploy Frontend to Vercel (Recommended & 100% Free)

1. Push this folder to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "feat: complete MyArk opportunity discovery platform"
   git branch -M main
   git remote add origin https://github.com/<your-username>/myark.git
   git push -u origin main
   ```
2. Go to [vercel.com](https://vercel.com) and log in with GitHub.
3. Click **"Add New Project"** and select your `myark` repository.
4. Framework Preset will auto-detect as **Vite**.
5. Build Command: `npm run build`
6. Output Directory: `dist`
7. Click **"Deploy"**. Your platform will be live globally on `https://myark.vercel.app` in ~30 seconds!

---

## 2. Connect Your Custom `.in` Domain (Cost: ~₹499/year)

1. In your Vercel Project Dashboard, navigate to **Settings ➔ Domains**.
2. Enter your domain (e.g. `myark.in` or `pratibha.org.in`).
3. Add the two DNS records shown by Vercel into your domain registrar (GoDaddy, Namecheap, or Porkbun):
   - **Type A Record:** `@` pointing to `76.76.21.21`
   - **CNAME Record:** `www` pointing to `cname.vercel-dns.com`
4. SSL certificates are provisioned automatically at zero charge.

---

## 3. Alternative: Deploy to Cloudflare Pages (Also 100% Free)

1. Go to [dash.cloudflare.com](https://dash.cloudflare.com) ➔ **Workers & Pages**.
2. Click **Create Application ➔ Pages ➔ Connect to Git**.
3. Select the `myark` repo.
4. Build settings:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Build output directory: `dist`
5. Click **"Save and Deploy"**.

---

## 4. Setting Up the Automated Nightly Scraper on GitHub Actions ($0)

Inside your GitHub repository, create `.github/workflows/scrape.yml`:

```yaml
name: Nightly Opportunity Crawler

on:
  schedule:
    # Runs at 00:00 UTC (05:30 AM IST) every night
    - cron: '0 0 * * *'
  workflow_dispatch: # Allows manual trigger

jobs:
  crawl:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'

      - name: Install dependencies
        run: |
          pip install requests beautifulsoup4

      - name: Run Scraper
        run: |
          python scripts/scraper_pipeline.py
          python scripts/build_opportunities_data.py

      - name: Commit and Push if changes detected
        run: |
          git config --global user.name 'MyArk Bot'
          git config --global user.email 'bot@myark.in'
          git add src/data/opportunities.json
          git diff --quiet && git diff --staged --quiet || (git commit -m "chore: auto-update opportunities dataset" && git push)
```

Whenever this runs, GitHub Actions will crawl the monitored portals, regenerate the static dataset, push to `main`, and Vercel will automatically redeploy the site in seconds with zero human intervention!

---

## 5. Setting up the Zero-Cost WhatsApp Broadcast Channel

1. Open WhatsApp on your phone or WhatsApp Web.
2. Go to **Updates ➔ Channels ➔ Create Channel**.
3. Name it: **"MyArk India — Daily Student Opportunities & Deadlines"**.
4. Set description: *"Daily 8:00 AM alerts for Olympiads, Scholarships, Debates, Dance, and Hackathons for school students (Classes 1-12) across India."*
5. Copy your invite link and paste it into `src/components/WhatsAppAlertModal.jsx`!
