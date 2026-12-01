# MyArk — Hostinger Business Hosting (Laravel 11 + MySQL) Setup Guide

This guide connects your React frontend (`dist/`), Laravel API (`backend/`), MySQL database on Hostinger, and the nightly Python scraper on GitHub Actions.

---

## 1. Create MySQL Database in Hostinger hPanel
1. Log into **Hostinger hPanel** → **Databases** → **Management**.
2. Create a database (e.g. `u123456_myark`), a user, and a strong password.
3. Open **phpMyAdmin** and import `backend/database/schema.sql` (or run `php artisan migrate` via SSH).

---

## 2. Create Laravel Project on Hostinger (via SSH)
Hostinger Business Hosting includes SSH & PHP 8.2+:
```bash
cd ~
composer create-project laravel/laravel myark-api
cd myark-api
composer require laravel/sanctum
php artisan install:api
```
Copy the files from `backend/` in this repo into `~/myark-api/`:
- `backend/app/Models/*` → `app/Models/`
- `backend/app/Http/Controllers/Api/*` → `app/Http/Controllers/Api/`
- `backend/database/migrations/*` → `database/migrations/`
- `backend/routes/api.php` → `routes/api.php`

Configure `.env` in `~/myark-api/.env`:
```env
APP_URL=https://api.myark.in
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=u123456_myark
DB_USERNAME=u123456_admin
DB_PASSWORD=YOUR_DB_PASSWORD
MYARK_SCRAPER_TOKEN=GENERATE_A_LONG_RANDOM_SECRET
```
Create an admin user via `php artisan tinker`:
```php
\App\Models\User::create([
  'name' => 'MyArk Admin',
  'email' => 'admin@myark.in',
  'password' => bcrypt('YOUR_STRONG_PASSWORD'),
]);
```

---

## 3. Point Subdomain `api.myark.in` & Build Frontend
1. In Hostinger hPanel → **Domains → Subdomains**, create `api.myark.in` pointing its document root to `~/myark-api/public`.
2. In your local repo, create `.env.production`:
   ```env
   VITE_API_BASE_URL=https://api.myark.in/api
   ```
3. Run `npm run build` and upload `dist/*` to `public_html/`.

---

## 4. Connect Nightly Python Scraper (GitHub Actions → Hostinger)
Add two repository secrets in GitHub (**Settings → Secrets → Actions**):
- `MYARK_INGEST_URL`: `https://api.myark.in/api/scraper/ingest`
- `MYARK_SCRAPER_TOKEN`: same secret from `.env`

In `.github/workflows/scrape.yml`:
```yaml
name: MyArk Nightly Scraper
on:
  schedule:
    - cron: '0 0 * * *' # 05:30 AM IST daily
  workflow_dispatch:
jobs:
  scrape:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - name: Run Live Multi-Hub Scraper
        env:
          MYARK_INGEST_URL: ${{ secrets.MYARK_INGEST_URL }}
          MYARK_SCRAPER_TOKEN: ${{ secrets.MYARK_SCRAPER_TOKEN }}
        run: python scripts/scraper_pipeline.py --states
```
Every morning at 05:30 AM IST, GitHub Actions crawls Central + State portals and pushes deduplicated candidates directly into your Hostinger MySQL `submissions` table for 1-click approval!
