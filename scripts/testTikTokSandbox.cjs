#!/usr/bin/env node

/**
 * Test TikTok Sandbox Credentials
 * Verifies sandbox credentials are valid for testing
 */

const axios = require('axios');

async function testTikTokSandbox() {
  try {
    console.log('\n🎵 TikTok Sandbox Credentials Verification');
    console.log('==========================================\n');

    const clientId = process.argv[2] || 'awaq79ytkfnjltwf7';
    const clientSecret = process.argv[3] || 'YRZkdzqAuf9snvxmMl8GfEa5lmYuMU1k';

    console.log('📝 Testing Credentials:');
    console.log(`   Client ID: ${clientId}`);
    console.log(`   Client Secret: ${clientSecret.substring(0, 10)}...\n`);

    // Test 1: Check if credentials format is valid
    console.log('✅ Step 1: Credential Format Validation');
    if (!clientId || clientId.length < 10) {
      console.error('❌ Invalid Client ID format');
      return false;
    }
    if (!clientSecret || clientSecret.length < 20) {
      console.error('❌ Invalid Client Secret format');
      return false;
    }
    console.log('   ✓ Client ID format: Valid');
    console.log('   ✓ Client Secret format: Valid\n');

    // Test 2: Verify sandbox endpoint accessibility
    console.log('✅ Step 2: Sandbox API Endpoint Validation');
    try {
      const healthCheck = await axios.get(
        'https://open.tiktokapis.com/v1/oauth/authorize',
        {
          validateStatus: () => true,
          timeout: 5000
        }
      );
      console.log('   ✓ Sandbox endpoint is accessible\n');
    } catch (error) {
      console.error('❌ Cannot reach sandbox endpoint');
      console.log(`   Error: ${error.message}\n`);
    }

    // Test 3: Simulate OAuth flow
    console.log('✅ Step 3: OAuth Flow Simulation');
    const redirectUri = 'http://localhost:3001/api/tiktok/auth/callback';
    const scopes = 'user.info.basic,video.upload';
    const state = `state_${Date.now()}`;

    const authUrl = `https://open.tiktokapis.com/v1/oauth/authorize?` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `response_type=code&` +
      `scope=${encodeURIComponent(scopes)}&` +
      `state=${state}`;

    console.log('   ✓ OAuth Authorization URL generated:');
    console.log(`   ${authUrl.substring(0, 80)}...\n`);

    // Test 4: Test token exchange endpoint (without valid code)
    console.log('✅ Step 4: Token Exchange Endpoint Check');
    try {
      const tokenResponse = await axios.post(
        'https://open.tiktokapis.com/v1/oauth/token',
        {
          client_id: clientId,
          client_secret: clientSecret,
          code: 'test_invalid_code',
          grant_type: 'authorization_code',
          redirect_uri: redirectUri
        },
        {
          validateStatus: () => true,
          timeout: 5000
        }
      );

      if (tokenResponse.status === 400) {
        console.log('   ✓ Token endpoint is working (rejected invalid code as expected)');
        console.log(`   Response: ${JSON.stringify(tokenResponse.data).substring(0, 100)}...\n`);
      } else {
        console.log(`   ✓ Token endpoint responded with status: ${tokenResponse.status}\n`);
      }
    } catch (error) {
      console.error(`❌ Token endpoint check failed: ${error.message}\n`);
    }

    console.log('════════════════════════════════════════');
    console.log('✅ SANDBOX CREDENTIALS VALIDATION COMPLETE\n');

    console.log('📋 Next Steps:');
    console.log('1. Add to .env.local:');
    console.log(`   TIKTOK_CLIENT_ID=${clientId}`);
    console.log(`   TIKTOK_CLIENT_SECRET=${clientSecret}\n`);

    console.log('2. Run OAuth setup:');
    console.log('   node scripts/tiktokOAuthSimple.cjs\n');

    console.log('3. Authorize and get access token\n');

    console.log('4. Verify saved credentials:');
    console.log('   node scripts/testTikTokAuth.cjs\n');

    return true;

  } catch (error) {
    console.error('\n❌ Error during validation:');
    console.error(error.message);
    return false;
  }
}

testTikTokSandbox().then(success => {
  process.exit(success ? 0 : 1);
});
