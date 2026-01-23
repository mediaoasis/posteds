# Vercel + Express Deployment Guide

## Setup Complete! ✅

Your Express backend is now configured to run as Vercel serverless functions.

## What Changed:

1. **Created `api/index.js`** - Vercel serverless wrapper for Express
2. **Updated `vercel.json`** - Routes configuration:
   - `/api/*` → Express serverless function
   - Static files → `dist/` folder
   - SPA fallback → `index.html`
3. **Modified `server.js`** - Conditional server start (only local, not Vercel)

## Vercel Environment Variables Required:

Go to Vercel Dashboard → Your Project → Settings → Environment Variables and add:

### Database (Supabase)
```
DATABASE_URL=postgres://postgres.wtrpoukkjlutjgggqjxs:oNyZQJnhkxQR9Owi@aws-1-us-east-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true
POSTGRES_PRISMA_URL=postgres://postgres.wtrpoukkjlutjgggqjxs:oNyZQJnhkxQR9Owi@aws-1-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connect_timeout=15
POSTGRES_URL_NON_POOLING=postgres://postgres.wtrpoukkjlutjgggqjxs:oNyZQJnhkxQR9Owi@aws-1-us-east-1.pooler.supabase.com:5432/postgres?sslmode=require
```

### API Keys
```
GEMINI_API_KEY=your_gemini_key
JWT_SECRET=your_jwt_secret
SESSION_SECRET=your_session_secret
```

### Social Media (from .env.credentials)
```
TWITTER_CLIENT_ID
TWITTER_CLIENT_SECRET
FACEBOOK_APP_ID
FACEBOOK_APP_SECRET
INSTAGRAM_APP_ID
INSTAGRAM_APP_SECRET
```

### Payment (HyperPay)
```
HYPERPAY_ENTITY_ID
HYPERPAY_ACCESS_TOKEN
HYPERPAY_TEST_MODE=true
```

### Email (Nodemailer)
```
EMAIL_HOST
EMAIL_PORT
EMAIL_USER
EMAIL_PASSWORD
```

### Optional
```
NODE_ENV=production
CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
```

## Deploy Steps:

1. **Add all environment variables to Vercel Dashboard**
2. **Commit and push changes:**
   ```bash
   git add .
   git commit -m "Configure Express for Vercel serverless"
   git push
   ```
3. **Vercel will auto-deploy** - Watch the build logs

## Important Notes:

- **File uploads**: Vercel serverless is read-only. You'll need:
  - Cloudinary for images (already configured)
  - Or move to Vercel Blob Storage
- **Database**: Already using Supabase (cloud) ✅
- **Sessions**: Using database sessions ✅
- **Cold starts**: First request may be slow (~1-2s)

## Testing Locally:

```bash
# Install Vercel CLI
npm i -g vercel

# Test serverless locally
vercel dev

# Or continue using:
node server.js
```

## After Deployment:

Your app will be available at:
- Frontend: `https://posteds.vercel.app`
- API: `https://posteds.vercel.app/api/*`

No need to set `VITE_BACKEND_API_URL` - API routes are relative!
