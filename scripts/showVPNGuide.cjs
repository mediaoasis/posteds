#!/usr/bin/env node

/**
 * VPN Setup Helper for TikTok API Access
 * Since TikTok services are blocked in India, use this guide
 */

const fs = require('fs');
const path = require('path');

function showVPNGuide() {
  const guide = `
🌐 VPN Setup Guide - TikTok API Access from India
==================================================

Since developer.tiktok.com is also blocked, you MUST use a VPN.

✅ RECOMMENDED FREE VPNs (Tested for API Access):

1. **ProtonVPN** (BEST for India)
   - Download: https://protonvpn.com/download
   - Free tier: 1 server, unlimited data
   - Supports: Windows, Mac, Linux, Mobile
   - Why: No logs, fast, reliable
   - Steps:
     a) Download ProtonVPN
     b) Install and create account
     c) Connect to US or UK server
     d) Open: https://developer.tiktok.com/

2. **TunnelBear** (EASIEST to Use)
   - Download: https://www.tunnelbear.com
   - Free tier: 500 MB/month (enough for one app creation)
   - Why: Super intuitive UI
   - Steps:
     a) Download TunnelBear
     b) Create account (free)
     c) Click country button, select USA
     d) Toggle VPN on
     e) Open: https://developer.tiktok.com/

3. **Windscribe** (GOOD for API)
   - Download: https://windscribe.com
   - Free tier: 10 GB/month
   - Why: Good speed, supports many locations
   - Steps: Same as above

4. **Atlas VPN** (Simple)
   - Download: https://atlasvpn.com
   - Free tier: Unlimited data
   - Download and connect

5. **Hotspot Shield** (Fast)
   - Download: https://www.hotspotshield.com
   - Download and connect

⚡ QUICK START (Takes 5 minutes):

1. Download ProtonVPN: https://protonvpn.com/download
2. Install and create free account
3. Open ProtonVPN app
4. Click "Quick Connect" or select USA server
5. Once connected, open: https://developer.tiktok.com/
6. Create your app and get Client ID/Secret
7. Close VPN (not needed for API calls after this)

📋 WHAT YOU'LL DO WITH VPN:

1. Access TikTok Developer Console
2. Create an app called "Posteds"
3. Get Client ID and Client Secret
4. Copy those two values
5. PASTE them in your terminal

🔒 IMPORTANT SECURITY NOTES:

✓ Free VPN is safe for this task (short-term, low-risk activity)
✓ Only use VPN to access developer console ONCE
✓ Once you have Client ID/Secret, disable VPN
✓ API calls work without VPN (usually)
✓ Never share your Client Secret with anyone

📝 WHICH VPN TO CHOOSE:

- **Fastest**: Hotspot Shield
- **Most Reliable**: ProtonVPN
- **Easiest**: TunnelBear  
- **Best for API**: Windscribe
- **Most Data**: Atlas VPN

Any of these will work for this task!

💾 SAVE YOUR CREDENTIALS IMMEDIATELY:

Once you get Client ID and Secret:

Copy this into your terminal:

  TIKTOK_CLIENT_ID="your_client_id_here"
  TIKTOK_CLIENT_SECRET="your_client_secret_here"

Then run:

  echo "TIKTOK_CLIENT_ID=$TIKTOK_CLIENT_ID" >> .env.local
  echo "TIKTOK_CLIENT_SECRET=$TIKTOK_CLIENT_SECRET" >> .env.local

This saves them for next steps.

🚀 NEXT STEPS AFTER VPN:

1. Use VPN to get Client ID + Secret
2. Disable VPN
3. Run: node scripts/directOAuthHandler.cjs
4. Paste your authorization code when prompted
5. Done! Your credentials are now saved

✅ FREQUENTLY ASKED QUESTIONS:

Q: Do I need VPN forever?
A: No! Only to:
   - Create the app (5 minutes)
   - Get Client ID/Secret
   After that, it's optional for API calls

Q: Will using VPN break something?
A: No. Once credentials are saved to database,
   you can use the API from anywhere

Q: Which server in VPN should I choose?
A: US, UK, or Canada - anywhere TikTok is available

Q: Is free VPN safe?
A: Yes for this task. You're just accessing public
   developer console, not handling sensitive data yet

Q: What if API still doesn't work?
A: Try using VPN for API calls too. Some ISPs block
   TikTok API endpoints

═══════════════════════════════════════════════════

READY TO START?

1. Pick a VPN from the list above
2. Install it (5 min)
3. Connect to USA server
4. Go to: https://developer.tiktok.com/
5. Create app
6. Come back and run our scripts

Need help? Email: developer-support@tiktok.com
`;

  console.log(guide);

  // Save as file too
  const filePath = path.join(process.cwd(), 'VPN_SETUP_GUIDE.md');
  fs.writeFileSync(filePath, guide);
  console.log(`\n📄 Saved to: VPN_SETUP_GUIDE.md`);
}

showVPNGuide();
