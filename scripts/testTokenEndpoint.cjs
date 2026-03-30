#!/usr/bin/env node

/**
 * Test TikTok Token Exchange Directly
 * Debug token endpoint without needing browser
 */

const axios = require('axios');

async function testTokenEndpoint() {
  try {
    console.log('\n🎵 Testing TikTok Token Endpoint');
    console.log('==================================\n');

    const clientId = 'awaq79ytkfnjltwf7';
    const clientSecret = 'YRZkdzqAuf9snvxmMl8GfEa5lmYuMU1k';
    const testCode = 'test_invalid_code_12345';
    const redirectUri = 'http://localhost:3001/api/tiktok/auth/callback';

    console.log('📝 Testing with:');
    console.log(`   Client Key: ${clientId}`);
    console.log(`   Redirect URI: ${redirectUri}\n`);

    // Test with client_key (correct parameter)
    console.log('Test 1: Using client_key parameter...');
    try {
      const params = new URLSearchParams();
      params.append('client_key', clientId);
      params.append('client_secret', clientSecret);
      params.append('code', testCode);
      params.append('grant_type', 'authorization_code');
      params.append('redirect_uri', redirectUri);

      const response = await axios.post(
        'https://open.tiktokapis.com/v1/oauth/token/',
        params,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          validateStatus: () => true
        }
      );

      console.log(`   Status: ${response.status}`);
      console.log(`   Response: ${JSON.stringify(response.data).substring(0, 200)}\n`);

      if (response.status === 400) {
        console.log('   ✅ Endpoint is working! (400 = invalid code, which is expected)\n');
      } else if (response.status === 404) {
        console.log('   ❌ Endpoint not found (404)\n');
        console.log('   This might be a sandbox/API access issue.\n');
      }
    } catch (err) {
      console.log(`   ❌ Error: ${err.message}\n`);
    }

    // Test without trailing slash
    console.log('Test 2: Trying without trailing slash...');
    try {
      const params = new URLSearchParams();
      params.append('client_key', clientId);
      params.append('client_secret', clientSecret);
      params.append('code', testCode);
      params.append('grant_type', 'authorization_code');
      params.append('redirect_uri', redirectUri);

      const response = await axios.post(
        'https://open.tiktokapis.com/v1/oauth/token',
        params,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          validateStatus: () => true
        }
      );

      console.log(`   Status: ${response.status}`);
      if (response.status !== 404) {
        console.log(`   Response: ${JSON.stringify(response.data).substring(0, 200)}\n`);
      }
    } catch (err) {
      console.log(`   ❌ Error: ${err.message}\n`);
    }

    console.log('════════════════════════════════════════\n');
    console.log('IMPORTANT: Next steps\n');
    console.log('1. Visit this URL in your browser (with VPN):');
    console.log('   https://open.tiktokapis.com/v1/oauth/authorize?client_id=awaq79ytkfnjltwf7&redirect_uri=http%3A%2F%2Flocalhost%3A3001%2Fapi%2Ftiktok%2Fauth%2Fcallback&response_type=code&scope=user.info.basic%2Cvideo.upload\n');
    console.log('2. Sign in with:');
    console.log('   Email: mediaoasiseducation@gmail.com');
    console.log('   Password: Bk%6$fXQLWv]Zp\n');
    console.log('3. Click Authorize');
    console.log('4. You will be redirected to: http://localhost:3001/api/tiktok/auth/callback?code=XXX&state=XXX\n');
    console.log('5. Copy the CODE value from the URL\n');
    console.log('6. Run: node scripts/testExchangeCode.cjs CODE_HERE\n');

  } catch (error) {
    console.error('Error:', error.message);
  }
}

testTokenEndpoint();
