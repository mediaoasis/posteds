#!/usr/bin/env node

/**
 * TikTok OAuth Flow Handler
 * Exchanges authorization code for access token
 * Use this after getting OAuth credentials from TikTok Developer Console
 */

const { PrismaClient } = require('@prisma/client');
const axios = require('axios');

const prisma = new PrismaClient();

const TIKTOK_OAUTH_TOKEN_URL = 'https://open.tiktokapis.com/v1/oauth/token';

async function exchangeCodeForToken(authCode) {
  try {
    console.log('\n🔐 TikTok OAuth Token Exchange');
    console.log('==============================\n');
    
    console.log('📝 Step 1: Getting credentials from environment...');
    
    const clientId = process.env.TIKTOK_CLIENT_ID;
    const clientSecret = process.env.TIKTOK_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      console.error('❌ Error: TIKTOK_CLIENT_ID or TIKTOK_CLIENT_SECRET not set');
      console.error('   Set these in .env.local first');
      return false;
    }

    console.log('✅ Client credentials found');

    console.log('\n📝 Step 2: Exchanging code for access token...');
    console.log(`   Code: ${authCode.substring(0, 20)}...`);

    const tokenResponse = await axios.post(TIKTOK_OAUTH_TOKEN_URL, {
      client_id: clientId,
      client_secret: clientSecret,
      code: authCode,
      grant_type: 'authorization_code'
    });

    if (!tokenResponse.data) {
      throw new Error('No response from TikTok');
    }

    const { access_token, refresh_token, user } = tokenResponse.data;

    console.log('✅ Token exchange successful!');
    console.log(`   User: ${user.display_name}`);
    console.log(`   Open ID: ${user.open_id}`);

    console.log('\n💾 Step 3: Storing tokens in database...\n');

    const updates = {
      tiktok_access_token: access_token,
      tiktok_refresh_token: refresh_token,
      tiktok_user_id: user.open_id
    };

    for (const [key, value] of Object.entries(updates)) {
      await prisma.config.upsert({
        where: { key },
        update: { value },
        create: { key, value }
      });
      console.log(`✅ Updated: ${key}`);
    }

    console.log('\n🎉 TikTok OAuth setup complete!');
    console.log('   Your app is now authorized to post to TikTok\n');

    return true;

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response?.data) {
      console.error('   Details:', error.response.data);
    }
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

// Get code from command line argument
const authCode = process.argv[2];

if (!authCode) {
  console.log('\n📖 Usage:');
  console.log('   node exchangeOAuthCode.cjs <authorization_code>\n');
  console.log('How to get authorization code:');
  console.log('1. Set TIKTOK_CLIENT_ID in .env.local');
  console.log('2. Go to OAuth URL:');
  console.log('   https://open.tiktokapis.com/oauth/authorize');
  console.log('3. Add params:');
  console.log('   client_id=YOUR_CLIENT_ID');
  console.log('   redirect_uri=http://localhost:3001/api/tiktok/auth/callback');
  console.log('   response_type=code');
  console.log('   scope=user.info.basic,video.upload\n');
  console.log('4. You\'ll be redirected with: ?code=XXXXXX');
  console.log('5. Copy that code and run:');
  console.log('   node exchangeOAuthCode.cjs XXXXXX\n');
  process.exit(1);
}

exchangeCodeForToken(authCode)
  .then(success => {
    process.exit(success ? 0 : 1);
  });
