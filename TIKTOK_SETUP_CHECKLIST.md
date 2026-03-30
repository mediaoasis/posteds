# TikTok API Setup - India Region-Blocked - Checklist

## Current Situation
- ❌ TikTok.com is blocked in India
- ❌ developer.tiktok.com is blocked in India  
- ⏳ **ACTION NEEDED**: You must use a VPN

---

## PATH 1: VPN Method (Recommended - 15 minutes total)

### Step 1: Get a VPN ⏱️ (5 minutes)
- [ ] Choose a VPN from the list (ProtonVPN recommended)
- [ ] Download: https://protonvpn.com/download (or your choice)
- [ ] Install VPN
- [ ] Create free account
- [ ] Connect to USA/UK server
- [ ] Verify working by visiting any website

### Step 2: Create TikTok App ⏱️ (5 minutes)
With VPN connected:
- [ ] Go to: https://developer.tiktok.com/
- [ ] Sign in with: mediaoasiseducation@gmail.com
- [ ] Click "Create app" or "My Apps"
- [ ] Fill app details:
  - [ ] App name: `Posteds`
  - [ ] App category: `Social Media Management`
  - [ ] Use case: `Content Publishing`
- [ ] Click "Create"
- [ ] Go to app settings
- [ ] Find "OAuth 2.0" section
- [ ] Set Redirect URI: `http://localhost:3001/api/tiktok/auth/callback`
- [ ] Scopes: `user.info.basic`, `video.upload`

### Step 3: Get Credentials ⏱️ (2 minutes)
- [ ] In app dashboard, find:
  - [ ] **Client ID** → Copy this
  - [ ] **Client Secret** → Copy this
- [ ] Disable VPN (not needed anymore)
- [ ] Open your terminal

### Step 4: Save Credentials ⏱️ (2 minutes)
```bash
# Run these commands in terminal:

# Add to .env.local
echo 'TIKTOK_CLIENT_ID=YOUR_CLIENT_ID_HERE' >> .env.local
echo 'TIKTOK_CLIENT_SECRET=YOUR_CLIENT_SECRET_HERE' >> .env.local

# Verify
cat .env.local | grep TIKTOK
```

### Step 5: Generate OAuth Tokens ⏱️ (3 minutes)
```bash
# Run the OAuth handler
node scripts/directOAuthHandler.cjs

# It will:
# 1. Generate an authorization URL
# 2. Ask you to visit it
# 3. Ask for the authorization code you get back
# 4. Exchange code for access token
# 5. Store everything in database
```

### Step 6: Verify Setup
```bash
# Test your credentials
node scripts/testTikTokAuth.cjs

# Should show: ✅ API Connection Successful!
```

---

## PATH 2: Email Request Method (24-48 hours - Alternative)

If you can't/don't want to use VPN:

- [ ] Open: `TIKTOK_API_REQUEST_EMAIL.txt`
- [ ] Customize the email template
- [ ] Email to: **developer-support@tiktok.com**
- [ ] Wait for approval (usually 24-48 hours)
- [ ] They will send Client ID and Client Secret
- [ ] Then follow Step 4 above

---

## Credentials Status

### Current Status: ⏳ PENDING OAUTH CREDENTIALS

| Credential | Status | Value |
|-----------|--------|-------|
| Email | ✅ Ready | mediaoasiseducation@gmail.com |
| Client ID | ⏳ Needs VPN | - |
| Client Secret | ⏳ Needs VPN | - |
| Access Token | ⏳ Will generate | - |
| Refresh Token | ⏳ Will generate | - |
| User ID | ⏳ Will generate | - |

---

## Files Ready for You

| File | Purpose | Status |
|------|---------|--------|
| VPN_SETUP_GUIDE.md | Complete VPN guide | ✅ Ready |
| scripts/directOAuthHandler.cjs | OAuth handler | ✅ Ready |
| scripts/testTikTokAuth.cjs | Verify setup | ✅ Ready |
| TIKTOK_API_REQUEST_EMAIL.txt | Email template | ✅ Ready |

---

## Quick Decision Tree

```
Do you want to use VPN?
├─ YES → Follow PATH 1 above (15 min total)
└─ NO → Follow PATH 2 (24-48 hour wait)
```

---

## Recommended VPNs (Choose One)

| VPN | Free Data | Ease | Speed | Best For |
|-----|-----------|------|-------|----------|
| ProtonVPN | Unlimited | Medium | Fast | Reliability |
| TunnelBear | 500 MB | Easy | Medium | Simplicity |
| Windscribe | 10 GB | Medium | Fast | API work |
| Atlas VPN | Unlimited | Easy | Medium | Data allowance |
| Hotspot Shield | Limited | Easy | Very Fast | Speed |

**Recommendation**: ProtonVPN (most reliable)

---

## Troubleshooting

### VPN not working?
- [ ] Try different server (US, UK, Canada)
- [ ] Restart VPN app
- [ ] Try different VPN provider
- [ ] Check VPN is actually enabled

### developer.tiktok.com still not loading?
- [ ] Clear browser cache (Ctrl+Shift+Delete)
- [ ] Try incognito/private window
- [ ] Try different browser (Chrome, Firefox, Edge)
- [ ] Restart computer

### "Client ID" or "Client Secret" not found?
- [ ] Look in app dashboard > Settings
- [ ] Look for "OAuth" or "API Keys" section
- [ ] Screenshot might help - try again

### Authorization code expired?
- [ ] Code lasts 5 minutes
- [ ] Run `directOAuthHandler.cjs` again
- [ ] Get fresh code immediately

---

## Next Steps

1. **TODAY**: Download VPN and create app (15 minutes)
2. **TODAY**: Run setup scripts and verify
3. **TOMORROW**: Start posting to TikTok via Posteds! 🎉

---

## Support

- TikTok Developer Docs: https://developers.tiktok.com/
- Email Support: developer-support@tiktok.com
- This Guide: See VPN_SETUP_GUIDE.md

---

**Account**: mediaoasiseducation@gmail.com ✅
**Status**: Ready for VPN setup
**Time Needed**: 15 minutes (VPN path) or 24-48 hours (email path)
