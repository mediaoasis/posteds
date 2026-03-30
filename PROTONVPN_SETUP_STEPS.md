# ProtonVPN Setup Guide - Windows

## Step 1: Download ProtonVPN

1. Open your browser
2. Go to: **https://protonvpn.com/download**
3. Click **"Download for Windows"** (should auto-detect)
4. Save the installer file

## Step 2: Install ProtonVPN

1. Find the downloaded file (usually in Downloads folder)
2. Double-click the installer
3. Click **"Install"** when prompted
4. Wait for installation to complete (about 1 minute)
5. Click **"Finish"** when done
6. ProtonVPN should open automatically

## Step 3: Create Free Account

When ProtonVPN opens:

1. Click **"Create Account"** 
2. Enter an email (any email works)
3. Create a password (remember this!)
4. Check the box: "I agree to Terms of Service"
5. Click **"Create Account"**
6. Verify your email (check inbox, click verification link)
7. Login with your new account

## Step 4: Connect to VPN

1. ProtonVPN app should now be open
2. On the left side, you'll see countries
3. Click **"United States"** (or UK, Canada)
4. Click the large **"Quick Connect"** button in the center
5. Wait for connection (shows "Connected" with green checkmark)
6. You should see: **"Connected to [Country]"**

## Step 5: Verify VPN is Working

1. Open your browser
2. Go to: **https://www.whatismyipaddress.com/**
3. It should show a US/UK/Canada IP address (not your Indian IP)
4. ✅ VPN is working!

## Step 6: Access TikTok Developer Console

With VPN connected:

1. Go to: **https://developer.tiktok.com/**
2. Sign in with: **mediaoasiseducation@gmail.com**
3. Password: (your TikTok password)
4. You should now see the Developer Console! ✅

## Step 7: Create Your App

1. Look for **"My Apps"** or **"Create App"** button
2. Click **"Create"**
3. Fill in the form:
   - **App Name**: Posteds
   - **App Category**: Social Media Management / Content Creator Tools
   - **Use Case**: Content Publishing / Content Management
4. Click **"Create"**
5. Wait for app to be created (usually instant)

## Step 8: Get Your Credentials

1. In the app dashboard, look for **"Settings"** or **"Credentials"**
2. Find the **"OAuth 2.0"** section
3. Copy these two values:
   - **Client ID** (looks like: abc123def456ghi)
   - **Client Secret** (looks like: xyz789uvw456)
4. **PASTE THEM SOMEWHERE SAFE** (text file, notepad, etc.)

## Step 9: Set Redirect URI (Important!)

1. Still in OAuth settings:
2. Find **"Redirect URI"** field
3. Paste this exact URL:
   ```
   http://localhost:3001/api/tiktok/auth/callback
   ```
4. Make sure **Scopes** include:
   - ☑ user.info.basic
   - ☑ video.upload
5. Click **"Save"** or **"Update"**

## Step 10: Disable VPN (Optional but Recommended)

1. Go back to ProtonVPN app
2. Click the **"Disconnect"** button
3. You should see "Not Connected"
4. ✅ VPN is now off (but you have your credentials!)

---

## ✅ You Now Have:
- Client ID
- Client Secret
- Authorization to use TikTok API

---

## Next Steps: Back in Terminal

Once you have the two values (Client ID & Secret):

```bash
# In your terminal, run this:
node scripts/directOAuthHandler.cjs

# It will:
# 1. Ask for your credentials
# 2. Generate an OAuth URL
# 3. Ask you to authorize
# 4. Take your auth code
# 5. Get and store your access token
```

---

## 🆘 Troubleshooting

### "ProtonVPN won't install"
- Restart computer
- Try downloading again
- Make sure you're admin user

### "Can't connect to VPN"
- Close and reopen ProtonVPN
- Try a different country (US → UK)
- Restart your internet router

### "developer.tiktok.com still blocked even with VPN"
- Clear browser cache: Ctrl+Shift+Delete
- Try incognito/private window: Ctrl+Shift+N
- Try different browser (Chrome, Firefox, Edge)
- Try different VPN server

### "Can't find Client ID/Secret"
- Look under app **Settings** → **OAuth 2.0**
- Might be under **Credentials** or **Keys**
- If not there, create a new app

### "Got Client ID/Secret but can't find Redirect URI field"
- Look in OAuth section again
- Might be named "Callback URL"
- Create it if needed

---

## ⏱️ Time Breakdown

- Download: 2 minutes
- Install: 2 minutes  
- Create account: 2 minutes
- Connect VPN: 1 minute
- Create app: 2 minutes
- Get credentials: 1 minute
- **Total: ~10 minutes**

---

## Remember

✅ **Keep your Client Secret safe!**
- Don't share it
- Don't post it online
- Don't commit to GitHub

✅ **VPN can be turned off after getting credentials**
- API calls usually work without VPN
- But keep ProtonVPN for future access if needed

---

**Questions? See: VPN_SETUP_GUIDE.md**
