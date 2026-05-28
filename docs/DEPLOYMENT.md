# Deployment Guide — Village Development Management Platform

This guide covers production deployment using **MongoDB Atlas**, **Cloudinary**, **Vercel** (frontend), and **Render / DigitalOcean / EC2** (backend), plus a Docker Compose path for self-hosted deployments.

---

## 1. Prerequisites

- Domain name (e.g. `villageportal.org`) with DNS access
- MongoDB Atlas cluster (M0 free tier works for prototypes)
- Cloudinary account for media storage
- SMTP credentials (optional — for email notifications)
- Node.js 20+ locally for build verification

---

## 2. MongoDB Atlas Setup

1. Create a cluster, then create a DB user with `readWrite` on `vdmp_prod`.
2. Whitelist `0.0.0.0/0` (or restrict to your backend host IPs).
3. Copy the connection string into `MONGO_URI` in `backend/.env`.

Example: `mongodb+srv://vdmp:<password>@cluster0.xxxx.mongodb.net/vdmp_prod?retryWrites=true&w=majority`

---

## 3. Backend Deployment (Render example)

1. Push the repo to GitHub.
2. On Render: **New > Web Service**, point to the `backend/` directory.
3. Build command: `npm ci && npm run build`
4. Start command: `npm run start`
5. Add environment variables from `backend/.env.example`. Mark `JWT_SECRET`, `JWT_REFRESH_SECRET`, `MONGO_URI`, and Cloudinary keys as **secret**.
6. Configure health check path: `/api/v1/health`.

**EC2 / DigitalOcean alternative:** Install Node 20, clone, run `npm ci && npm run build`, then start under PM2:

```bash
pm2 start dist/server.js --name vdmp-api --time
pm2 startup && pm2 save
```

Put NGINX in front (see `nginx/nginx.conf`) and obtain TLS via Let's Encrypt:

```bash
sudo certbot --nginx -d api.villageportal.org
```

---

## 4. Frontend Deployment (Vercel)

1. Import the GitHub repo on Vercel; set **Root Directory** to `frontend/`.
2. Build command: `npm run build`. Output dir: `dist`.
3. Environment variable: `VITE_API_URL=https://api.villageportal.org/api/v1`.
4. Add the custom domain in Vercel project settings.

**Alternative:** Build locally and deploy `frontend/dist` to any static host (Netlify, S3 + CloudFront, GitHub Pages).

---

## 5. Self-hosted with Docker Compose

```bash
# 1. Create production env files
cp backend/.env.example backend/.env   # edit values

# 2. Build and start
docker compose up -d --build

# 3. View logs
docker compose logs -f backend
```

NGINX listens on `:80`; add `:443` certificates under `nginx/certs/` and uncomment the HTTPS server block in `nginx/nginx.conf`.

---

## 6. Cloudinary Setup

1. Create account at cloudinary.com.
2. Copy *Cloud name*, *API Key*, *API Secret* into `backend/.env`:

```
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

3. (Optional) Create an upload preset named `vdmp_uploads` for client-side signed uploads.

---

## 7. Initial Super Admin

After first deploy, register a user normally, then connect to MongoDB Atlas and run:

```js
db.users.updateOne(
  { email: "founder@villageportal.org" },
  { $set: { role: "super_admin", isVerified: true } }
);
```

Alternatively, set `BOOTSTRAP_SUPERADMIN_EMAIL` in env — the first registration with that email is auto-elevated.

---

## 8. Production Checklist

- [ ] `NODE_ENV=production` on backend
- [ ] All secrets stored in secret manager (not Git)
- [ ] HTTPS enforced (TLS 1.2+)
- [ ] CORS `FRONTEND_URL` restricted to your domain
- [ ] Rate-limit zones tuned to your traffic
- [ ] MongoDB backups enabled on Atlas (free tier: daily snapshots)
- [ ] Cloudinary signed uploads only
- [ ] Refresh-token cookies set with `Secure`, `HttpOnly`, `SameSite=Lax`
- [ ] Winston logs shipped to log aggregator (Logtail, Datadog, etc.)
- [ ] Sentry / error tracker configured
- [ ] Sitemap and robots.txt reachable at root
- [ ] Lighthouse score > 90 (perf, a11y, SEO)

---

## 9. CI/CD (GitHub Actions sketch)

```yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  push: { branches: [main] }
jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: cd backend && npm ci && npm run build && npm test
      # then deploy to Render via API / SSH / etc.
  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: cd frontend && npm ci && npm run build
      # then deploy to Vercel via vercel-action
```
