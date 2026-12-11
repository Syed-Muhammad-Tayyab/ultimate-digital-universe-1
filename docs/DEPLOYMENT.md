# ▲ Deployment guide

**Ultimate Digital Universe — Developed by Syed Muhammad Tayyab**

## Vercel (recommended)
1. Push this repository to GitHub.
2. Vercel → **Add New → Project → Import** the repo. Leave build settings as detected — `vercel.json` sets them:
   - Install: `npm install` · Build: `npm run build` · Output: `client/dist`
   - API: `api/index.js` runs the Express app as one serverless function
3. **Storage → Create Database → Neon (Postgres)** → connect. `DATABASE_URL` is added automatically.
4. **Settings → Environment Variables**

   | Variable | Required | Notes |
   |---|---|---|
   | `JWT_SECRET` | ✅ | 48+ random bytes: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
   | `ADMIN_EMAIL` | ✅ | First super-admin, created automatically |
   | `ADMIN_PASSWORD` | ✅ | Use a strong password |
   | `PUBLIC_SITE_URL` | optional | Your custom domain (otherwise the Vercel URL is used) |
   | `BLOB_READ_WRITE_TOKEN` | optional | Added when you connect **Storage → Blob**; enables admin image uploads |
   | `CLOUDINARY_URL` | optional | Alternative image storage |

5. **Redeploy.** On the first request the API creates tables, seeds 335 resources and applies brand logos.

> Without `DATABASE_URL` the deployment runs in **demo mode** on an in-memory database that resets on cold starts.

## Docker / VPS
```bash
docker compose up --build     # app + PostgreSQL on http://localhost:5000
```
Or build the `Dockerfile` on Render, Railway, Fly.io or any VPS and set the same variables.

## Node.js server
```bash
npm install
DATABASE_URL=postgres://… JWT_SECRET=… npm start   # builds the site and serves site + API on :5000
```
