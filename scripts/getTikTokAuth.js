#!/usr/bin/env node

/**
 * TikTok Authentication Script
 * Uses login credentials to extract OAuth tokens and user info
 * Stores credentials in PostgreSQL Config table
 */

const { PrismaClient } = require('@prisma/client');
const axios = require('axios');

const prisma = new PrismaClient();

// TikTok API endpoints
const TIKTOK_LOGIN_URL = 'https://www.tiktok.com/api/auth/login/';
const TIKTOK_PROFILE_URL = 'https://www.tiktok.com/api/user/detail/';
const TIKTOK_OAUTH_URL = 'https://open.tiktokapis.com/v1/oauth/token';

// Your TikTok credentials
const TIKTOK_EMAIL = process.env.TIKTOK_EMAIL || 'mediaoasiseducation@gmail.com';
const TIKTOK_PASSWORD = process.env.TIKTOK_PASSWORD || 'Bk%6$fXQLWv]Zp';

// TikTok OAuth app credentials (you need to create these on TikTok Developer)
const TIKTOK_CLIENT_ID = process.env.TIKTOK_CLIENT_ID || '';
const TIKTOK_CLIENT_SECRET = process.env.TIKTOK_CLIENT_SECRET || '';
const REDIRECT_URI = 'http://localhost:3001/api/tiktok/auth/callback';

async function getTikTokAuthTokens() {
  console.log('\n🎵 TikTok Authentication Script');
  console.log('================================\n');

  try {
    // Step 1: Create axios instance with proper headers
    const client = axios.create({
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json, text/plain, */*',
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      withCredentials: true
    });

    console.log('📝 Step 1: Authenticating with TikTok...');
    console.log(`   Email: ${TIKTOK_EMAIL}`);

    // Step 2: Attempt login via TikTok web API
    const loginPayload = {
      username: TIKTOK_EMAIL,
      password: TIKTOK_PASSWORD,
      captcha: '',
      remember_me: 1
    };

    let authToken = null;
    let userId = null;
    let refreshToken = null;

    try {
      const loginResponse = await client.post(TIKTOK_LOGIN_URL, loginPayload);
      if (loginResponse.data && loginResponse.data.data) {
        authToken = loginResponse.data.data.session_key || loginResponse.data.data.access_token;
        userId = loginResponse.data.data.user_id;
        console.log('✅ Login successful!');
        console.log(`   User ID: ${userId}`);
      }
    } catch (loginError) {
      console.warn('⚠️  Web API login failed, trying alternative method...');
    }

    // Step 3: If web login fails, provide instructions for OAuth setup
    if (!authToken) {
      console.log('\n📋 OAuth 2.0 Setup Required');
      console.log('===============================\n');
      console.log('TikTok requires OAuth 2.0 for official API access.');
      console.log('Please follow these steps to get credentials:\n');

      console.log('1. Go to: https://developer.tiktok.com/');
      console.log('2. Create a new app in your Developer Console');
      console.log('3. Select: "TikTok Content Posting API" or "TikTok Commerce API"\n');

      console.log('4. In your app settings, you\'ll find:');
      console.log('   - Client ID');
      console.log('   - Client Secret\n');

      console.log('5. Set Redirect URI to:');
      console.log(`   ${REDIRECT_URI}\n`);

      console.log('6. Once you have Client ID & Secret, store them in .env.local:');
      console.log('   TIKTOK_CLIENT_ID=your_client_id');
      console.log('   TIKTOK_CLIENT_SECRET=your_client_secret\n');

      console.log('7. Then authorize your account at:');
      console.log(`   https://open.tiktokapis.com/oauth/authorize?client_id=YOUR_CLIENT_ID&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=code&scope=user.info.basic,video.upload\n`);

      return null;
    }

    // Step 4: Extract business account info
    console.log('\n📊 Step 2: Fetching user profile...');

    try {
      const profileResponse = await client.get(TIKTOK_PROFILE_URL, {
        params: { user_id: userId }
      });

      if (profileResponse.data && profileResponse.data.data) {
        const userData = profileResponse.data.data;
        console.log('✅ Profile fetched successfully!');
        console.log(`   Username: ${userData.unique_id}`);
        console.log(`   Display Name: ${userData.nickname}`);
        console.log(`   Followers: ${userData.follower_count}`);
      }
    } catch (profileError) {
      console.warn('⚠️  Could not fetch profile info');
    }

    // Step 5: Create and store credentials in database
    console.log('\n💾 Step 3: Storing credentials in database...\n');

    const credentials = {
      tiktok_access_token: authToken || 'PENDING_OAUTH_TOKEN',
      tiktok_client_id: TIKTOK_CLIENT_ID || 'PENDING',
      tiktok_client_secret: TIKTOK_CLIENT_SECRET || 'PENDING',
      tiktok_refresh_token: refreshToken || 'PENDING_OAUTH_REFRESH',
      tiktok_business_account_id: 'PENDING',
      tiktok_user_id: userId || 'PENDING'
    };

    let credentialsAdded = 0;

    for (const [configKey, value] of Object.entries(credentials)) {
      await prisma.config.upsert({
        where: { key: configKey },
        update: { value },
        create: { key: configKey, value }
      });
      console.log(`✅ Stored: ${configKey} = ${value.substring(0, 20)}${value.length > 20 ? '...' : ''}`);
      credentialsAdded++;
    }

    console.log(`\n✅ Successfully stored ${credentialsAdded} TikTok credentials\n`);

    // Step 6: Provide next steps
    console.log('📌 Next Steps:');
    console.log('==============\n');
    console.log('1. Complete OAuth 2.0 setup (see instructions above)');
    console.log('2. Update these environment variables:');
    console.log('   - TIKTOK_CLIENT_ID');
    console.log('   - TIKTOK_CLIENT_SECRET');
    console.log('3. Run: npm run seed:tiktok');
    console.log('4. Authorize your app at the OAuth URL');
    console.log('5. The callback will store your access tokens\n');

    console.log('📄 For more info, visit:');
    console.log('   https://developers.tiktok.com/doc/login-kit-oauth\n');

    return credentials;

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('   Response:', error.response.status, error.response.statusText);
      console.error('   Data:', error.response.data);
    }
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
getTikTokAuthTokens()
  .then(creds => {
    if (creds) {
      console.log('🎉 TikTok authentication setup complete!\n');
      process.exit(0);
    } else {
      console.log('⚠️  Manual OAuth setup required. See instructions above.\n');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
