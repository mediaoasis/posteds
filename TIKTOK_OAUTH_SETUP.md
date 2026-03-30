# TikTok OAuth Setup Guide

## Overview
This guide walks you through setting up TikTok API integration with Posteds using your login credentials.

**Note**: If TikTok is blocked in your region, see [Region-Blocked Access Section](#region-blocked-access)

## What You've Done So Far
✅ Provided TikTok login credentials (email: `mediaoasiseducation@gmail.com`)
✅ Created authentication scripts
✅ Seeded placeholder credentials to the database

## Next Steps: Get OAuth Credentials

TikTok requires OAuth 2.0 for official API access. Here's how to set it up:

### Step 1: Create a TikTok Developer App

1. Go to: **https://developer.tiktok.com/**
2. Sign in with your TikTok account (use `mediaoasiseducation@gmail.com`)
3. Click **"Create app"** in your Developer Console
4. Fill in the app details:
   - **App name**: Posteds (or your choice)
   - **Application category**: Social Media Management
   - **Use case**: Content Publishing
   - **Description**: AI-powered social media content creation

### Step 2: Configure OAuth Settings

1. In your app settings, find the **"OAuth 2.0"** section
2. Configure these fields:
   - **Redirect URI**: `http://localhost:3001/api/tiktok/auth/callback`
   - **Scopes needed**:
     - `user.info.basic` (access user profile)
     - `video.upload` (upload videos)

3. Copy your credentials:
   - **Client ID**: `xxxxxxxxxxxxx`
   - **Client Secret**: `xxxxxxxxxxxxx`

### Step 3: Store Credentials in .env.local

Update your `.env.local` file with:

```env
TIKTOK_CLIENT_ID=your_client_id_here
TIKTOK_CLIENT_SECRET=your_client_secret_here
TIKTOK_EMAIL=mediaoasiseducation@gmail.com
TIKTOK_PASSWORD=Bk%6$fXQLWv]Zp
```

### Step 4: Get Authorization Code

1. Open this URL in your browser (replace YOUR_CLIENT_ID):
```
https://open.tiktokapis.com/oauth/authorize?client_id=YOUR_CLIENT_ID&redirect_uri=http://localhost:3001/api/tiktok/auth/callback&response_type=code&scope=user.info.basic,video.upload
```

2. TikTok will ask you to authorize - click **"Allow"**

3. You'll be redirected to: `http://localhost:3001/api/tiktok/auth/callback?code=XXXXXX`

4. **Copy the code value** (the part after `code=`)

### Step 5: Exchange Code for Access Token

Run this command with the code you copied:

```bash
node scripts/exchangeOAuthCode.cjs YOUR_CODE_HERE
```

Example:
```bash
node scripts/exchangeOAuthCode.cjs abc123def456ghi789
```

This will:
- ✅ Exchange the code for an access token
- ✅ Store the token in your PostgreSQL database
- ✅ Authorize your app to post on TikTok

### Step 6: Verify Setup

Check the Credentials panel in Posteds:
1. Go to your dashboard
2. Navigate to **"Credentials"** 
3. Click the **"TikTok"** tab
4. You should see your tokens populated ✅

## Troubleshooting

### "Invalid Client ID" Error
- Verify `TIKTOK_CLIENT_ID` is correct in `.env.local`
- Make sure the app is activated in TikTok Developer Console

### "Redirect URI Mismatch" Error
- Check that redirect URI is exactly: `http://localhost:3001/api/tiktok/auth/callback`
- Ensure backend is running on port 3001

### "Invalid Code" Error
- The authorization code expires quickly (5 minutes)
- Get a fresh code and try again

### Tokens Not Saved
- Check that Prisma is connected to the correct database
- Run: `npm run db:studio` to verify Config table

## API Endpoints Used

The following TikTok API endpoints are integrated:

- **OAuth**: `https://open.tiktokapis.com/v1/oauth/authorize`
- **Token Exchange**: `https://open.tiktokapis.com/v1/oauth/token`
- **Video Upload**: `https://open.tiktokapis.com/v1/video/upload/`
- **User Info**: `https://open.tiktokapis.com/v1/user/info/`

## Credentials Stored in Database

Once complete, these fields are populated in PostgreSQL Config table:

```
tiktok_client_id           → Your OAuth Client ID
tiktok_client_secret       → Your OAuth Client Secret
tiktok_access_token        → Active access token
tiktok_refresh_token       → Refresh token (auto-renewal)
tiktok_user_id             → Your TikTok User ID
tiktok_business_account_id → Business account ID (if applicable)
```

## Auto-Refresh Tokens

The backend automatically refreshes expired tokens using the refresh token, so you don't need to re-authenticate.

## Testing

Once set up, you can test posting to TikTok from:
1. **Content Engine** → Create post → Select TikTok
2. **Credentials** → TikTok tab → "Test Connection"

## Support

For TikTok API docs, visit:
- https://developers.tiktok.com/doc/tiktok-api-overview/
- https://developers.tiktok.com/doc/content-posting-api/

---

## Region-Blocked Access

### Issue: TikTok is blocked in India (and some other regions)

If you cannot access TikTok.com or related services from your region, follow these options:

### OPTION 1: Use TikTok Developer Console (Recommended) ⭐
**Usually NOT blocked in India**

1. Go to: https://developer.tiktok.com/
2. Sign in with your account: `mediaoasiseducation@gmail.com`
3. Go to "My Apps" → "Create an app"
4. Select app type: "TikTok Content Posting API" or "TikTok Commerce API"
5. Fill in app details:
   - App name: `Posteds`
   - Application category: Social Media Management
   - Use case: Content Publishing
6. In OAuth Settings:
   - Redirect URI: `http://localhost:3001/api/tiktok/auth/callback`
   - Scopes: `user.info.basic`, `video.upload`
7. Copy **Client ID** and **Client Secret**

### OPTION 2: Use VPN (If Developer Console is also blocked)

1. Install a free VPN:
   - **ProtonVPN** (free tier, no logs)
   - **TunnelBear** (fast, easy to use)
   - **Windscribe** (good for API work)

2. Connect to a country where TikTok is NOT blocked (US, UK, Singapore, etc.)

3. Follow OPTION 1 steps

4. **Important**: Once you have Client ID/Secret, you can DISABLE the VPN
   - The OAuth API endpoints usually aren't blocked
   - Only the website is typically blocked

### OPTION 3: Use Business Account / Creator Marketplace

1. Create a TikTok Business Account
2. Apply for Creator Marketplace program
3. You'll get direct API access (sometimes without OAuth complexity)

### OPTION 4: Request via Email (Official - Takes 24-48 hours)

1. Email: **developer-support@tiktok.com**
2. Request: Creator API or Business API access
3. Include:
   - Your account: `mediaoasiseducation@gmail.com`
   - Use case: Content Publishing / Social Media Management
   - App name: Posteds
4. Wait for approval

### PRO TIP 💡

Even if you can't access tiktok.com from your region, the **OAuth API endpoints** are usually accessible:

```
https://open.tiktokapis.com/oauth/authorize
https://open.tiktokapis.com/v1/oauth/token
```

These endpoints handle the technical OAuth flow and are often NOT region-blocked.

### Import Credentials Script

Once you've obtained Client ID and Secret through any method above:

```bash
# Method 1: Interactive prompt
node scripts/importTikTokCreds.cjs

# Method 2: Edit template file
nano TIKTOK_CREDENTIALS_TEMPLATE.json
# Then save and run above script

# Method 3: Update .env.local directly
TIKTOK_CLIENT_ID=your_id
TIKTOK_CLIENT_SECRET=your_secret
npm run seed:tiktok
```

### Verify Setup Works

Once you've entered credentials:

```bash
node scripts/testTikTokAuth.cjs
```

This will verify your credentials work without needing to access tiktok.com again.
