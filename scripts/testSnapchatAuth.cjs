const fetch = require('node-fetch');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config({ path: './.env.local' });

const prisma = new PrismaClient();

/**
 * Test Snapchat Authentication
 * This script attempts to authenticate with Snapchat using OAuth 2.0
 * and get an access token for posting content.
 */

async function getSnapchatOAuthUrl() {
  try {
    // Get credentials from database
    const clientIdConfig = await prisma.config.findUnique({
      where: { key: 'snapchat_client_id' }
    });

    if (!clientIdConfig) {
      console.error('❌ Snapchat Client ID not found in config');
      process.exit(1);
    }

    const clientId = clientIdConfig.value;
    const redirectUri = process.env.BACKEND_URL || 'http://localhost:3001/api/snapchat/auth/callback';
    const scope = 'snapchat-marketing-api';
    const state = require('crypto').randomBytes(16).toString('hex');

    // Save state for verification
    await prisma.config.upsert({
      where: { key: 'snapchat_oauth_state' },
      update: { value: state },
      create: { key: 'snapchat_oauth_state', value: state }
    });

    const authUrl = `https://accounts.snapchat.com/oauth2/authorize?` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=${scope}&` +
      `state=${state}&` +
      `response_type=code`;

    console.log('\n🔐 Snapchat OAuth URL:');
    console.log(authUrl);
    console.log('\n📋 Steps to authenticate:');
    console.log('1. Open the URL above in your browser');
    console.log('2. Log in with your Snapchat account (MediaOasisNews)');
    console.log('3. Authorize the app');
    console.log('4. You will be redirected to the callback URL');
    console.log('5. Tokens will be saved to the database automatically\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

getSnapchatOAuthUrl();
