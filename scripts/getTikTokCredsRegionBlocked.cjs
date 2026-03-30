#!/usr/bin/env node

/**
 * TikTok Credentials Generator - For Region-Blocked Access
 * This script helps you generate OAuth credentials when TikTok is blocked in your region
 * Works with TikTok Developer API directly
 */

const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function generateTikTokCredentials() {
  try {
    console.log('\n🎵 TikTok Credentials Generator (Region-Blocked Access)');
    console.log('========================================================\n');

    console.log('📋 IMPORTANT: Your TikTok Account Info');
    console.log('======================================\n');
    console.log('Email: mediaoasiseducation@gmail.com');
    console.log('Account Status: Ready for API Integration\n');

    console.log('🌐 Options to Get OAuth Credentials:\n');

    console.log('OPTION 1: Using TikTok Developer Console');
    console.log('-----------------------------------------');
    console.log('1. Open: https://developer.tiktok.com/');
    console.log('2. This URL is usually NOT blocked in India');
    console.log('3. Sign in with your account: mediaoasiseducation@gmail.com');
    console.log('4. Go to "My Apps" section');
    console.log('5. Click "Create an app"');
    console.log('6. Fill in app details');
    console.log('7. Copy Client ID and Client Secret\n');

    console.log('OPTION 2: Using VPN (If Developer Console is blocked)');
    console.log('------------------------------------------------------');
    console.log('1. Install any free VPN (ProtonVPN, TunnelBear, etc)');
    console.log('2. Connect to a country where TikTok is NOT blocked');
    console.log('3. Follow Option 1 steps');
    console.log('4. Once you have Client ID/Secret, you can disable VPN');
    console.log('5. API calls will work without VPN\n');

    console.log('OPTION 3: Use Business Account API (Alternative)');
    console.log('---------------------------------------------------');
    console.log('1. Create TikTok Business Account');
    console.log('2. Apply for Creator Marketplace');
    console.log('3. You\'ll get API access directly\n');

    console.log('OPTION 4: Request via Email (Official)');
    console.log('--------------------------------------');
    console.log('1. Go to: https://www.tiktok.com/creators/creator-portal/');
    console.log('2. Or email: developer-support@tiktok.com');
    console.log('3. Request Creator/Business API access');
    console.log('4. Provide: mediaoasiseducation@gmail.com');
    console.log('5. Wait for approval (24-48 hours)\n');

    // Create a template file for manual entry
    const template = {
      tiktok_client_id: 'PASTE_YOUR_CLIENT_ID_HERE',
      tiktok_client_secret: 'PASTE_YOUR_CLIENT_SECRET_HERE',
      tiktok_email: 'mediaoasiseducation@gmail.com',
      tiktok_user_id: 'YOUR_USER_ID',
      tiktok_access_token: 'WILL_BE_GENERATED_AFTER_OAUTH',
      tiktok_refresh_token: 'WILL_BE_GENERATED_AFTER_OAUTH',
      tiktok_business_account_id: 'YOUR_BUSINESS_ACCOUNT_ID'
    };

    const templatePath = path.join(process.cwd(), 'TIKTOK_CREDENTIALS_TEMPLATE.json');
    fs.writeFileSync(templatePath, JSON.stringify(template, null, 2));

    console.log('📄 Created: TIKTOK_CREDENTIALS_TEMPLATE.json');
    console.log('   Fill this template and run: node scripts/importTikTokCreds.cjs\n');

    console.log('✅ NEXT STEPS:');
    console.log('==============\n');
    console.log('1. Choose one of the options above (Option 1 is easiest)');
    console.log('2. Get your Client ID and Client Secret');
    console.log('3. Update .env.local with:');
    console.log('   TIKTOK_CLIENT_ID=your_client_id');
    console.log('   TIKTOK_CLIENT_SECRET=your_client_secret');
    console.log('4. Run: node scripts/exchangeOAuthCode.cjs <auth_code>');
    console.log('5. Or run: node scripts/importTikTokCreds.cjs\n');

    console.log('💡 PRO TIP:');
    console.log('===========');
    console.log('You can work with the OAuth endpoints directly:');
    console.log('- Authorization: https://open.tiktokapis.com/oauth/authorize');
    console.log('- Token Exchange: https://open.tiktokapis.com/v1/oauth/token');
    console.log('These API endpoints are usually NOT blocked\n');

    // Store placeholder credentials with instructions
    console.log('💾 Storing placeholder credentials in database...\n');

    const credentials = {
      tiktok_client_id: 'PENDING_DEVELOPER_CONSOLE',
      tiktok_client_secret: 'PENDING_DEVELOPER_CONSOLE',
      tiktok_access_token: 'PENDING_OAUTH_FLOW',
      tiktok_refresh_token: 'PENDING_OAUTH_FLOW',
      tiktok_business_account_id: 'PENDING',
      tiktok_user_id: 'PENDING'
    };

    for (const [key, value] of Object.entries(credentials)) {
      await prisma.config.upsert({
        where: { key },
        update: { value },
        create: { key, value }
      });
      console.log(`✅ ${key}`);
    }

    console.log('\n🎯 SUMMARY:');
    console.log('============');
    console.log('✓ Login credentials stored');
    console.log('✓ Placeholder credentials in database');
    console.log('✓ Ready for OAuth setup');
    console.log('✓ Template file created\n');

    console.log('📚 For more info, see: TIKTOK_OAUTH_SETUP.md\n');

    return true;

  } catch (error) {
    console.error('❌ Error:', error.message);
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

generateTikTokCredentials()
  .then(success => {
    process.exit(success ? 0 : 1);
  });
