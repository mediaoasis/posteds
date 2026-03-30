# 🎵 TikTok Sandbox OAuth - Setup Required

## Issue Found
Your TikTok app is in **Draft** status in the TikTok Developer Portal. The OAuth token endpoint is returning **404 nginx errors**, which means the app isn't properly activated for OAuth.

## Solution: Submit App for Review

### Step 1: Go to TikTok Developer Portal
Visit: https://developers.tiktok.com/app/demoab/production

### Step 2: Check App Status
- You should see your app "demoab" with status: **Draft**
- You need to move it to **Production** or enable **Sandbox Testing**

### Step 3: Enable Sandbox/Testing
Look for options like:
- "Sandbox Mode" or "Test Mode"
- "Enable for Testing" 
- "Request Production Access"

### Step 4: Verify Scopes
Make sure these scopes are enabled:
- ✅ `user.info.basic` - Get basic user info
- ✅ `video.upload` - Upload videos

### Step 5: Set Redirect URIs
In app settings, add this redirect URI:
```
http://localhost:3001/api/tiktok/auth/callback
```

### Step 6: Alternative - Use TikTok Web Sandbox
If the app won't activate, try using:
```
https://www.tiktok.com/v1/oauth/authorize (production)
```
Instead of:
```
https://open.tiktokapis.com/v1/oauth/authorize (sandbox)
```

## Quick Action Items
1. [ ] Log into TikTok Developer Portal
2. [ ] Click on "demoab" app
3. [ ] Look for "Submit for Review" or "Activate Sandbox"
4. [ ] Fill out any required information
5. [ ] Wait for approval (usually instant for sandbox)
6. [ ] Then run: `node scripts/tiktokOAuthSimple.cjs`

## If That Doesn't Work
Try using these alternative endpoints:
```bash
# Production OAuth (might work without approval)
Authorization URL: https://www.tiktok.com/v1/oauth/authorize
Token URL: https://www.tiktok.com/v1/oauth/token/
```

Or check the TikTok API docs for your specific app tier requirements.
