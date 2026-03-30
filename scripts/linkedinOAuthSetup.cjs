#!/usr/bin/env node

/**
 * LinkedIn OAuth Setup Helper
 * Gets authorization code and exchanges for access token
 */

require('dotenv').config({ path: '.env.local' });

const readline = require('readline');
const fetch = require('node-fetch');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (prompt) => new Promise(resolve => rl.question(prompt, resolve));

async function main() {
  try {
    console.log('\n🔗 LinkedIn OAuth Setup');
    console.log('========================\n');

    // Step 1: Get Client ID and Secret
    console.log('📋 STEP 1: Enter LinkedIn App Credentials');
    console.log('========================================\n');
    
    const clientId = await question('Enter LinkedIn Client ID (from LinkedIn Developer Console): ');
    const clientSecret = await question('Enter LinkedIn Client Secret: ');

    if (!clientId || !clientSecret) {
      console.error('❌ Client ID and Secret are required');
      rl.close();
      process.exit(1);
    }

    const redirectUri = 'http://localhost:3001/api/linkedin/auth/callback';
    const scope = 'r_liteprofile%20w_member_social%20r_emailaddress';
    const state = `state_${Date.now()}`;

    // Step 2: Generate authorization URL
    console.log('\n📋 STEP 2: Authorize Your LinkedIn App');
    console.log('====================================\n');

    const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}&scope=${scope}`;

    console.log('Open this URL in your browser:\n');
    console.log(authUrl);
    console.log('\nSteps:');
    console.log('1. Click the link above');
    console.log('2. Sign in with: mediaoasiseducation@gmail.com / Media@2026$');
    console.log('3. Click "Authorize" / "Allow"');
    console.log('4. You\'ll be redirected to localhost:3001/api/linkedin/auth/callback?code=XXXX\n');

    // Step 3: Get authorization code
    const authCode = await question('Paste the authorization code here: ');

    if (!authCode || authCode.length < 10) {
      console.error('❌ Invalid authorization code');
      rl.close();
      process.exit(1);
    }

    rl.close();

    console.log('\n💾 Exchanging code for access token...\n');

    // Step 4: Exchange code for tokens
    const tokenResponse = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: authCode,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri
      })
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      console.error('❌ Token exchange failed:', tokenData);
      process.exit(1);
    }

    console.log('✅ Token exchange successful!\n');
    console.log('Access Token:', tokenData.access_token.substring(0, 30) + '...');
    console.log('Expires In:', Math.floor(tokenData.expires_in / 3600), 'hours\n');

    // Step 5: Display results
    console.log('📋 Update Your .env.local with:');
    console.log('================================\n');
    console.log(`LINKEDIN_CLIENT_ID=${clientId}`);
    console.log(`LINKEDIN_CLIENT_SECRET=${clientSecret}`);
    console.log(`LINKEDIN_ACCESS_TOKEN=${tokenData.access_token}`);
    console.log(`LINKEDIN_USER_ID=<will be fetched>`);
    console.log(`LINKEDIN_URN=<will be fetched>\n`);

    console.log('🎉 LinkedIn OAuth setup complete!');

  } catch (error) {
    console.error('❌ Error:', error.message);
    rl.close();
    process.exit(1);
  }
}

main();
