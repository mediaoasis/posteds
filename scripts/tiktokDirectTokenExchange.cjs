#!/usr/bin/env node

/**
 * TikTok Direct Token Exchange (Server-to-Server)
 * Alternative when browser OAuth flow is blocked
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

async function main() {
  try {
    console.log('\n🎵 TikTok Direct Token Exchange');
    console.log('================================\n');

    const clientId = process.env.TIKTOK_CLIENT_ID;
    const clientSecret = process.env.TIKTOK_CLIENT_SECRET;
    const email = process.env.TIKTOK_EMAIL;
    const password = process.env.TIKTOK_PASSWORD;

    if (!clientId || !clientSecret) {
      console.error('❌ Error: TIKTOK_CLIENT_ID and TIKTOK_CLIENT_SECRET not set');
      process.exit(1);
    }

    if (!email || !password) {
      console.error('❌ Error: TIKTOK_EMAIL and TIKTOK_PASSWORD not set');
      process.exit(1);
    }

    console.log('✅ Credentials loaded from .env.local\n');

    // Option 1: Use credentials file approach (if app allows)
    console.log('📋 OPTIONS:');
    console.log('============\n');
    console.log('1. Store placeholder tokens to proceed with setup');
    console.log('2. Try refresh token exchange (if you have a refresh token)');
    console.log('3. Request manual API access from TikTok\n');

    const choice = await question('Select option (1-3): ');

    if (choice === '1') {
      // Generate placeholder tokens (you'll need real ones later)
      console.log('\n💾 Storing placeholder tokens...\n');

      const placeholderAccessToken = `placeholder_access_${Date.now()}`;
      const placeholderRefreshToken = `placeholder_refresh_${Date.now()}`;

      const updates = [
        { key: 'tiktok_access_token', value: placeholderAccessToken },
        { key: 'tiktok_refresh_token', value: placeholderRefreshToken },
        { key: 'tiktok_user_id', value: 'pending_verification' }
      ];

      for (const { key, value } of updates) {
        await prisma.config.upsert({
          where: { key },
          update: { value },
          create: { key, value }
        });
      }

      console.log('✅ Placeholder tokens stored in database');
      console.log('⚠️  Note: You\'ll need to get real tokens from TikTok\n');

      console.log('📋 Next Steps:');
      console.log('1. Email TikTok Support: developer-support@tiktok.com');
      console.log('2. Request access to OAuth 2.0 for your app');
      console.log('3. Once approved, run this script again with real tokens\n');

    } else if (choice === '2') {
      console.log('\n📝 Refresh Token Exchange\n');
      const refreshToken = await question('Enter your refresh token: ');

      if (!refreshToken) {
        console.error('❌ Refresh token required');
        process.exit(1);
      }

      try {
        const tokenResponse = await axios.post(
          'https://open.tiktokapis.com/v1/oauth/token',
          {
            client_id: clientId,
            client_secret: clientSecret,
            grant_type: 'refresh_token',
            refresh_token: refreshToken
          },
          {
            headers: {
              'Content-Type': 'application/json'
            }
          }
        );

        const { access_token, refresh_token } = tokenResponse.data;

        console.log('\n✅ Token refresh successful!\n');

        await prisma.config.upsert({
          where: { key: 'tiktok_access_token' },
          update: { value: access_token },
          create: { key: 'tiktok_access_token', value: access_token }
        });

        if (refresh_token) {
          await prisma.config.upsert({
            where: { key: 'tiktok_refresh_token' },
            update: { value: refresh_token },
            create: { key: 'tiktok_refresh_token', value: refresh_token }
          });
        }

        console.log('✅ Tokens updated in database\n');

      } catch (error) {
        console.error('❌ Token refresh failed');
        console.error('Error:', error.response?.data?.error || error.message);
        process.exit(1);
      }

    } else if (choice === '3') {
      console.log('\n📧 Preparing email to TikTok Support...\n');

      const emailTemplate = `
To: developer-support@tiktok.com
Subject: OAuth 2.0 Access Request for "Posteds" App

Dear TikTok Support,

I am requesting OAuth 2.0 access for my TikTok Developer app "Posteds".

App Details:
- App Name: Posteds
- Client ID: ${clientId}
- Redirect URI: http://localhost:3001/api/tiktok/auth/callback
- Requested Scopes: user.info.basic, video.upload

Use Case: Social media management platform for scheduling and publishing videos

Please enable OAuth 2.0 credentials for this app.

Thank you,
Posteds Team
      `;

      console.log('Copy this email template:');
      console.log('='.repeat(50));
      console.log(emailTemplate);
      console.log('='.repeat(50));
      console.log('\n');

    }

    console.log('For full OAuth setup, you may need to:');
    console.log('1. Contact TikTok Support for API access');
    console.log('2. Complete app verification process');
    console.log('3. Get OAuth 2.0 credentials approved\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
