#!/usr/bin/env node

/**
 * Test TikTok Credentials
 * Verifies that stored credentials are valid
 */

const { PrismaClient } = require('@prisma/client');
const axios = require('axios');

const prisma = new PrismaClient();

async function testTikTokCredentials() {
  try {
    console.log('\n🎵 TikTok Credentials Verification');
    console.log('===================================\n');

    console.log('📝 Step 1: Fetching credentials from database...\n');

    // Get all TikTok credentials
    const credentials = await prisma.config.findMany({
      where: {
        key: {
          startsWith: 'tiktok_'
        }
      }
    });

    if (credentials.length === 0) {
      console.error('❌ No TikTok credentials found in database');
      console.log('   Run: npm run seed:tiktok');
      return false;
    }

    // Build credentials object
    const creds = {};
    credentials.forEach(cred => {
      creds[cred.key] = cred.value;
      const display = cred.value.substring(0, 15) + (cred.value.length > 15 ? '...' : '');
      console.log(`✅ ${cred.key}: ${display}`);
    });

    // Check if tokens are placeholder values
    const isPending = 
      creds.tiktok_access_token?.includes('PENDING') ||
      creds.tiktok_client_id?.includes('PENDING');

    if (isPending) {
      console.log('\n⚠️  Credentials are placeholder values');
      console.log('   Run OAuth setup from TIKTOK_OAUTH_SETUP.md');
      return false;
    }

    console.log('\n📝 Step 2: Testing API connection...\n');

    // Test if access token is valid
    const testResponse = await axios.get(
      'https://open.tiktokapis.com/v1/user/info/',
      {
        headers: {
          'Authorization': `Bearer ${creds.tiktok_access_token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (testResponse.data.data) {
      console.log('✅ API Connection Successful!');
      console.log(`   User: ${testResponse.data.data.display_name}`);
      console.log(`   User ID: ${testResponse.data.data.open_id}`);
      console.log(`   Avatar: ${testResponse.data.data.avatar_url}\n`);
      return true;
    }

  } catch (error) {
    if (error.response?.status === 401) {
      console.error('❌ Invalid or Expired Token');
      console.log('   Token needs to be refreshed or re-authenticated');
    } else if (error.response?.status === 429) {
      console.error('⚠️  Rate Limit Exceeded');
      console.log('   Try again in a few moments');
    } else {
      console.error('❌ Error:', error.message);
    }
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
testTikTokCredentials()
  .then(success => {
    if (success) {
      console.log('🎉 All checks passed! TikTok is ready to use.\n');
      process.exit(0);
    } else {
      console.log('❌ Setup incomplete. See steps above.\n');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
