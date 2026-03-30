# TikTok Setup - India Region-Blocked Solutions

Since TikTok is blocked in India, here are your options:

## ✅ BEST SOLUTION: Use TikTok Developer Console

The **TikTok Developer Console** (https://developer.tiktok.com/) is usually **NOT blocked** in India.

### Steps:
1. Open: https://developer.tiktok.com/
2. Sign in with: `mediaoasiseducation@gmail.com`
3. Create new app
4. Get Client ID and Client Secret
5. Run: `node scripts/directOAuthHandler.cjs`

## 📋 Available Scripts for Your Situation

### Script 1: Region-Blocked Helper
```bash
node scripts/getTikTokCredsRegionBlocked.cjs
```
**Use this**: To see all your options and create credential template

### Script 2: Direct OAuth Handler (RECOMMENDED) ⭐
```bash
node scripts/directOAuthHandler.cjs
```
**Use this**: When you have Client ID/Secret but can't access tiktok.com
- Generates OAuth URL
- Handles authorization code
- Stores tokens automatically
- Works without accessing tiktok.com website

### Script 3: Manual Credential Import
```bash
node scripts/importTikTokCreds.cjs
```
**Use this**: To manually enter credentials or import from template file

### Script 4: Test Your Setup
```bash
node scripts/testTikTokAuth.cjs
```
**Use this**: To verify credentials work

## 🚀 Quick Start (Fastest Path)

### Step 1: Get Developer Credentials
```
1. Open: https://developer.tiktok.com/
2. Sign in with: mediaoasiseducation@gmail.com
3. Create app → Copy Client ID and Secret
```

### Step 2: Store in Environment
Update `.env.local`:
```
TIKTOK_CLIENT_ID=your_client_id_from_step_1
TIKTOK_CLIENT_SECRET=your_client_secret_from_step_1
```

### Step 3: Run OAuth Handler
```bash
node scripts/directOAuthHandler.cjs
```

### Step 4: Authorize App
When prompted, paste the authorization code you receive

### Step 5: Verify
```bash
node scripts/testTikTokAuth.cjs
```

## 🌍 If Developer Console is Also Blocked

Use a free VPN:
- **ProtonVPN** (https://protonvpn.com) - No logs, free tier
- **TunnelBear** (https://www.tunnelbear.com) - Very easy to use
- **Windscribe** (https://windscribe.com) - Good data limits

Then follow the Quick Start steps above.

**Key Point**: Once you have Client ID/Secret, you can disable VPN. The API endpoints usually work without VPN.

## 📁 Files Created

- `scripts/getTikTokCredsRegionBlocked.cjs` - Shows all options
- `scripts/directOAuthHandler.cjs` - Main OAuth handler
- `scripts/importTikTokCreds.cjs` - Manual import tool
- `scripts/testTikTokAuth.cjs` - Verification script
- `TIKTOK_CREDENTIALS_TEMPLATE.json` - Template for manual entry
- `TIKTOK_OAUTH_SETUP.md` - Full documentation

## 💡 Why This Works

Even though tiktok.com is blocked in India:
- OAuth endpoints (`open.tiktokapis.com`) are often NOT blocked
- Developer console (`developer.tiktok.com`) is usually NOT blocked
- Once authorized, API calls work from anywhere

## ❓ Troubleshooting

### "Developer Console not accessible"
→ Use a VPN to access it once, then disable VPN for API calls

### "Authorization code failed"
→ Code expires in 5 minutes. Get a fresh code and try immediately

### "API returns 401 Unauthorized"
→ Token expired. Run `directOAuthHandler.cjs` again to refresh

### "Still can't access OAuth endpoints"
→ Your ISP may have additional restrictions. Use VPN for all TikTok API calls

## 📞 Support

- TikTok API Docs: https://developers.tiktok.com/
- Email: developer-support@tiktok.com
- Status: If blocked everywhere, request API access via email (24-48 hour approval)

---

**Account Ready**: mediaoasiseducation@gmail.com ✅
**Status**: Awaiting OAuth credentials
