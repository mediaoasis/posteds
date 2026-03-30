#!/usr/bin/env node

/**
 * Direct OAuth Endpoint Handler
 * For use when you have Client ID/Secret but can't access tiktok.com
 * Makes direct HTTP requests to OAuth endpoints
 */

require('dotenv').config({ path: '.env.local' });

const { PrismaClient } = require('@prisma/client');
const axios = require('axios');
const readline = require('readline');

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (prompt) => new Promise(resolve => rl.question(prompt, resolve));

async function generateOAuthURL() {
  try {
    console.log('\n🔐 TikTok Direct OAuth Handler');
    console.log('===============================\n');

    // Get Client ID
    const clientId = process.env.TIKTOK_CLIENT_ID;
    
    if (!clientId) {
      console.error('❌ Error: TIKTOK_CLIENT_ID not set in .env.local');
      rl.close();
      return false;
    }

    const redirectUri = 'http://localhost:3001/api/tiktok/auth/callback';
    const scopes = 'user.info.basic,video.upload';

    // Generate OAuth URL
    const oauthUrl = `https://open.tiktokapis.com/v1/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scopes}&state=security_token_${Date.now()}`;

    console.log('📋 STEP 1: Authorization URL Generated');
    console.log('======================================\n');
    console.log('Copy this URL and paste in your browser:\n');
    console.log(oauthUrl);
    console.log('\n');

    console.log('✅ The URL should work even if tiktok.com is blocked');
    console.log('   (OAuth endpoints are separate from the website)\n');

    console.log('📋 STEP 2: Authorize Your App');
    console.log('=============================\n');
    console.log('1. Open the URL above in your browser');
    console.log('2. Sign in with: mediaoasiseducation@gmail.com');
    console.log('3. Click "Authorize" when prompted');
    console.log('4. You\'ll be redirected to:');
    console.log('   http://localhost:3001/api/tiktok/auth/callback?code=XXXXXX\n');

    console.log('📋 STEP 3: Extract Authorization Code');
    console.log('=====================================\n');

    const authCode = await question('Paste the authorization code here: ');
    
    if (!authCode || authCode.length < 5) {
      console.error('❌ Invalid authorization code');
      rl.close();
      return false;
    }

    rl.close();

    console.log('\n💾 Exchanging code for access token...\n');

    // Get Client Secret
    const configs = await prisma.config.findMany({
      where: { key: { in: ['tiktok_client_secret'] } }
    });

    let clientSecret = process.env.TIKTOK_CLIENT_SECRET;
    if (!clientSecret && configs.length > 0) {
      clientSecret = configs[0].value;
    }

    if (!clientSecret || clientSecret.includes('PENDING')) {
      console.error('❌ Error: TIKTOK_CLIENT_SECRET not configured');
      console.log('   Add to .env.local: TIKTOK_CLIENT_SECRET=your_secret');
      return false;
    }

    // Exchange code for token
    const tokenResponse = await axios.post(
      'https://open.tiktokapis.com/v1/oauth/token',
      {
        client_id: clientId,
        client_secret: clientSecret,
        code: authCode,
        grant_type: 'authorization_code'
      },
      {
        headers: { 'Content-Type': 'application/json' }
      }
    );

    if (!tokenResponse.data || !tokenResponse.data.data) {
      console.error('❌ Failed to get token from TikTok');
      console.error('Response:', tokenResponse.data);
      return false;
    }

    const { access_token, refresh_token, open_id } = tokenResponse.data.data;

    console.log('✅ Token exchange successful!\n');

    // Store in database
    const credentials = {
      tiktok_access_token: access_token,
      tiktok_refresh_token: refresh_token,
      tiktok_user_id: open_id
    };

    for (const [key, value] of Object.entries(credentials)) {
      await prisma.config.upsert({
        where: { key },
        update: { value },
        create: { key, value }
      });
      console.log(`✅ Stored: ${key}`);
    }

    console.log('\n🎉 TikTok OAuth setup complete!');
    console.log('   Your access token is valid for 2 hours');
    console.log('   System will auto-refresh using refresh token\n');

    return true;

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.response?.data) {
      console.error('TikTok Response:', error.response.data);
    }
    rl.close();
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

generateOAuthURL()
  .then(success => {
    process.exit(success ? 0 : 1);
  });
