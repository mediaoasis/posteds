#!/usr/bin/env node

/**
 * TikTok OAuth Simple Flow
 * Provides authorization URL and exchanges code for tokens
 */

require('dotenv').config({ path: '.env.local' });

const { PrismaClient } = require('@prisma/client');
const axios = require('axios');
const readline = require('readline');
const http = require('http');
const url = require('url');

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (prompt) => new Promise(resolve => rl.question(prompt, resolve));

async function main() {
  try {
    console.log('\n🎵 TikTok OAuth Setup - Simple Flow');
    console.log('====================================\n');

    const clientId = process.env.TIKTOK_CLIENT_ID;
    const clientSecret = process.env.TIKTOK_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      console.error('❌ Error: TIKTOK_CLIENT_ID and TIKTOK_CLIENT_SECRET not set');
      process.exit(1);
    }

    console.log('✅ Client ID found');
    console.log('✅ Client Secret found\n');

    // Step 1: Generate OAuth URL
    const redirectUri = 'http://localhost:3001/api/tiktok/auth/callback';
    const scopes = 'user.info.basic,video.upload';
    const state = `state_${Date.now()}`;

    const oauthUrl = `https://open.tiktokapis.com/v1/oauth/authorize?` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `response_type=code&` +
      `scope=${encodeURIComponent(scopes)}&` +
      `state=${state}`;

    console.log('📋 STEP 1: Get Authorization Code');
    console.log('==================================\n');
    console.log('Copy and paste this URL in your browser:\n');
    console.log(oauthUrl);
    console.log('\n');

    console.log('Instructions:');
    console.log('1. Open the URL above in your browser (while VPN is connected)');
    console.log('2. Sign in with: mediaoasiseducation@gmail.com');
    console.log('3. Click "Authorize" when prompted');
    console.log('4. You\'ll see a redirect URL with ?code=XXXX\n');

    // Step 2: Get authorization code from user
    console.log('📋 STEP 2: Enter Authorization Code');
    console.log('===================================\n');

    const authCode = await question('Enter the authorization code: ');

    if (!authCode || authCode.length < 10) {
      console.error('❌ Invalid authorization code');
      rl.close();
      process.exit(1);
    }

    rl.close();

    console.log('\n💾 Exchanging authorization code for access token...\n');

    // Step 3: Exchange code for tokens
    try {
      const params = new URLSearchParams();
      params.append('client_key', clientId);
      params.append('client_secret', clientSecret);
      params.append('code', authCode);
      params.append('grant_type', 'authorization_code');
      params.append('redirect_uri', redirectUri);

      const tokenResponse = await axios.post(
        'https://open.tiktokapis.com/v1/oauth/token/',
        params,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      const { access_token, refresh_token, expires_in } = tokenResponse.data;

      console.log('✅ Token exchange successful!\n');
      console.log('Access Token:', access_token.substring(0, 20) + '...');
      console.log('Refresh Token:', refresh_token ? refresh_token.substring(0, 20) + '...' : 'N/A');
      console.log('Expires In:', expires_in, 'seconds\n');

      // Step 4: Save tokens to database
      console.log('💾 Saving tokens to database...\n');

      const updates = [
        { key: 'tiktok_access_token', value: access_token },
      ];

      if (refresh_token) {
        updates.push({ key: 'tiktok_refresh_token', value: refresh_token });
      }

      for (const { key, value } of updates) {
        await prisma.config.upsert({
          where: { key },
          update: { value },
          create: { key, value }
        });
      }

      console.log('✅ Tokens saved to Config table\n');

      // Step 5: Get user info to verify
      console.log('🔍 Fetching user information...\n');

      try {
        const userResponse = await axios.get(
          'https://open.tiktokapis.com/v1/user/info/?fields=open_id,union_id,avatar_url,display_name',
          {
            headers: {
              'Authorization': `Bearer ${access_token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        const userData = userResponse.data?.data?.user || {};
        console.log('✅ User verified!');
        console.log('   Display Name:', userData.display_name || 'N/A');
        console.log('   Avatar:', userData.avatar_url ? '✓' : 'N/A');

        // Save user ID
        await prisma.config.upsert({
          where: { key: 'tiktok_user_id' },
          update: { value: userData.open_id || '' },
          create: { key: 'tiktok_user_id', value: userData.open_id || '' }
        });
      } catch (err) {
        console.log('⚠️  Could not fetch user info, but tokens are saved');
      }

      console.log('\n🎉 TikTok OAuth setup complete!');
      console.log('\nNext steps:');
      console.log('1. Verify tokens with: node scripts/testTikTokAuth.cjs');
      console.log('2. Start your backend: npm run dev');
      console.log('3. Go to Credentials tab to see TikTok is connected\n');

    } catch (error) {
      console.error('❌ Token exchange failed');
      console.error('Error:', error.response?.data?.error || error.message);
      console.error('\nPossible causes:');
      console.error('- Authorization code is invalid or expired');
      console.error('- Client ID/Secret are incorrect');
      console.error('- Network/VPN issues\n');
      process.exit(1);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
