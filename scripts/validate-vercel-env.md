# Vercel Environment Variables Validation Guide

## Project 1: postedsfe (Frontend)
**URL**: https://postedsfe.vercel.app
**Purpose**: Static React frontend

### Required Variables:
```bash
# Frontend needs only ONE variable to know where backend is
VITE_BACKEND_API_URL=https://posted-gules.vercel.app
```

**That's it!** Frontend only needs to know the backend URL at build time.

---

## Project 2: posted (Backend API)
**URL**: https://posted-gules.vercel.app
**Purpose**: Node.js/Express API serverless functions

### Critical Variables (MUST HAVE):

#### 1. Database (REQUIRED)
```bash
DATABASE_URL=postgresql://postgres.wtrpoukkjlutjgggqjxs:oNyZQJnhkxQR9Owi@aws-1-us-east-1.pooler.supabase.com:5432/postgres?sslmode=require
```

#### 2. Node Environment
```bash
NODE_ENV=production
```

#### 3. AI Services (REQUIRED for content generation)
```bash
GEMINI_API_KEY=AIzaSyDil-IO-pGe__qfjb__5JADHwJiGFqsJoY
```

#### 4. Twitter/X API (REQUIRED for Twitter posting)
```bash
X_OAUTH2_CLIENT_ID=N1lYOHQtOEVrZG5GQ1J0S3ZWLTQ6MTpjaQ
X_OAUTH2_CLIENT_SECRET=4hEajwKQFtwHwtP31DQzTfuE0E7-YHhAOuWv_-jwbg19EKvBtP
X_OAUTH2_ACCESS_TOKEN=dVYyNGtORVVOdFY1a2FDNVdCdUEydVZXUVdoakFvd21ScHRYM25SY3lwbDgyOjE3Njg2NjY1MjM5OTE6MToxOmF0OjE
X_OAUTH2_REFRESH_TOKEN=aERydUZ5UE1hSEowU2lYTnhROXBLNzFCd3VxTXE1eVRCbzY2T0FYU1htSlJzOjE3Njg2NjY1MjM5OTE6MToxOnJ0OjE
TWITTER_AUTH_METHOD=oauth2
```

#### 5. Facebook API (REQUIRED for Facebook posting)
```bash
FACEBOOK_TOKEN=EAAM3MBgT7s4BQf5VLgZBRUPgk2TvgZCGZBflAgSb13kclCNoXPjTdx0KFKW4pbF2UoOzfbZBMgSoJcXWwdbZAiGrJZApz37wxSyIYHWaovoktPKI2TtHhxUnl7ZBqFkmPdZAwM6lVY1ezgxLXBSjPUnC5laLQChbe9Jy2wVZAtMhcOcVZC4JKGcEDFZCUWy0verHBO7NS7b
FACEBOOK_APP_ID=905104632049358
FACEBOOK_APP_SECRET=0b018e0f8887b45b650d95c533ff8b47
FACEBOOK_PAGE_ID=767683059766101
```

#### 6. Instagram API (REQUIRED for Instagram posting)
```bash
INSTAGRAM_TOKEN=EAAM3MBgT7s4BQUqEw1CvKXxMZAkN2JVeiA3I36TrW9Ny0zWpNlFsEFSOeqeu93sCnKZC7c80NXyZBjekpcNaE0xTWJ10fAZCi3cXvnyVl9bmhJxl6ZB3iRiyhjHTkjDa777JNS3HwdaHUdYSFBZCkPw6TQaR9WWZAgVs47OSqT8t8rCwcgXrwIZAg09YewiI1shYYwZDZD
INSTAGRAM_BUSINESS_ID=17841478383986099
```

#### 7. Cloudinary (REQUIRED for image/video uploads)
```bash
CLOUDINARY_CLOUD_NAME=dbcobjgkv
CLOUDINARY_API_KEY=576315971575224
CLOUDINARY_API_SECRET=ICth7Yh-oC11z0mF6afINmPwchs
CLOUDINARY_UPLOAD_PRESET=Posteds
```

#### 8. Email Service (REQUIRED for notifications)
```bash
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=ankit19787@gmail.com
EMAIL_PASS=rcnl hetl qyph wuxd
EMAIL_FROM=noreply@posteds.net
```

#### 9. HyperPay Payment (REQUIRED for monetization)
```bash
HYPERPAY_ENTITY_ID=8ac7a4c994aeea4d0194b1e58b280403
HYPERPAY_ACCESS_TOKEN=OGFjN2E0Yzk5NGFlZWE0ZDAxOTRiMWU0NWI2ZTAzZmZ8eDlqWjNxMkNOVUxOPVAlSG9waiU=
HYPERPAY_MODE=eu-test
```

---

## Validation Checklist

### For postedsfe (Frontend):
- [ ] Has `VITE_BACKEND_API_URL` set to `https://posted-gules.vercel.app`
- [ ] No other variables needed
- [ ] Build completes successfully
- [ ] Can access https://postedsfe.vercel.app

### For posted (Backend):
- [ ] Has `DATABASE_URL` (Supabase connection)
- [ ] Has `NODE_ENV=production`
- [ ] Has `GEMINI_API_KEY`
- [ ] Has all Twitter OAuth 2.0 credentials (4 variables)
- [ ] Has all Facebook credentials (4 variables)
- [ ] Has all Instagram credentials (2 variables)
- [ ] Has all Cloudinary credentials (4 variables)
- [ ] Has all Email credentials (5 variables)
- [ ] Has all HyperPay credentials (3 variables)
- [ ] **Total: ~25 variables**

---

## Common Issues

### Issue 1: Backend 404 on API routes
**Symptom**: https://posted-gules.vercel.app/api/pages/home returns 404
**Cause**: `api/index.js` not deployed or `vercel.json` routes not working
**Fix**: 
1. Ensure `api/` folder is committed to git
2. Check `.gitignore` doesn't block `api/` or `vercel.json`
3. Redeploy with `vercel --prod`

### Issue 2: Function crashes with 500 error
**Symptom**: API returns 500 Internal Server Error
**Cause**: Missing environment variables or Prisma Client not generated
**Fix**:
1. Verify all 25+ variables are set in Vercel dashboard
2. Check that `package.json` has `"build": "npx prisma generate && vite build"`

### Issue 3: Database connection fails
**Symptom**: "Can't reach database server" error
**Cause**: Wrong DATABASE_URL or missing sslmode
**Fix**: Use port 5432 (non-pooling) with `?sslmode=require` suffix

---

## Testing Commands

Run these after setting variables:

```bash
# Test backend API
node scripts/test-vercel-backend.js

# Test frontend build
npm run build

# Test full integration
node scripts/test-vercel-integration.js
```
