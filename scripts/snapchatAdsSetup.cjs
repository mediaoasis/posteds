#!/usr/bin/env node

/**
 * SNAPCHAT ADS SETUP GUIDE
 * Steps to enable Snapchat Ads and get Ad Account ID
 */

console.log(`
╔════════════════════════════════════════════════════════════════════╗
║          SNAPCHAT ADS SETUP - GET AD ACCOUNT ID                    ║
╚════════════════════════════════════════════════════════════════════╝

📋 STEPS TO ENABLE SNAPCHAT ADS:

1️⃣  GO TO SNAPCHAT BUSINESS ACCOUNT
   URL: https://business.snapchat.com/
   Login: MediaOasisNews

2️⃣  NAVIGATE TO ADS MANAGER
   - Click "Ads" in the left menu
   - Or go directly: https://ads.snapchat.com/

3️⃣  CREATE/ACCESS AD ACCOUNT
   - If you see "Create Ad Account" button:
     → Click it
     → Fill in business details
     → Accept terms
     → You'll get Ad Account ID
   
   - If you already have an account:
     → Go to Settings
     → Look for "Account Settings" or "Organization Settings"

4️⃣  FIND YOUR AD ACCOUNT ID
   Location options:
   a) Settings → Account Info → Copy "Ad Account ID"
   b) Dashboard → Account selector (top left) → Shows account ID
   c) URL: https://ads.snapchat.com/accounts/[YOUR_ID_HERE]
   
   The ID typically looks like: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx

5️⃣  COPY THE AD ACCOUNT ID
   Example ID: 12345678-1234-1234-1234-123456789012

═══════════════════════════════════════════════════════════════════════

🔗 QUICK LINKS:

✅ Snapchat Business Login: https://business.snapchat.com/
✅ Snapchat Ads Manager: https://ads.snapchat.com/
✅ Snapchat Settings: https://business.snapchat.com/settings

═══════════════════════════════════════════════════════════════════════

⏭️  NEXT STEPS:

1. Complete the steps above
2. Copy your Ad Account ID (XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX)
3. Come back and share the ID
4. Run: 

   SNAPCHAT_AD_ACCOUNT_ID=your_id_here npm run seed:snapchat

5. Then post via API:

   node scripts/postSnapchatViaAPI.js

═══════════════════════════════════════════════════════════════════════
`);
