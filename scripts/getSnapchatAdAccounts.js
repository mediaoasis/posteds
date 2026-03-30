import { PrismaClient } from '@prisma/client';
import fetch from 'node-fetch';
import readline from 'readline';
import crypto from 'crypto';

const prisma = new PrismaClient();

/**
 * Get Snapchat Ad Accounts after OAuth authentication
 */

async function getAdAccounts() {
  try {
    console.log('\n🔐 Starting Snapchat OAuth Flow...\n');

    // Get credentials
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
    const state = crypto.randomBytes(16).toString('hex');

    // Save state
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

    console.log('📋 Please follow these steps:\n');
    console.log('1. Open this URL in your browser:');
    console.log(`   ${authUrl}\n`);
    console.log('2. Log in with MediaOasisNews account');
    console.log('3. Authorize the app');
    console.log('4. You will be redirected to: http://localhost:3001/api/snapchat/auth/callback');
    console.log('5. The access token will be saved to the database\n');

    // Check if token was saved (wait up to 2 minutes)
    console.log('⏳ Waiting for authorization (max 2 minutes)...');
    const accessToken = await waitForToken(120000);

    if (!accessToken) {
      console.log('\n⏱️  Timeout waiting for authorization.');
      console.log('   Make sure to complete the OAuth flow in your browser.');
      process.exit(1);
    }

    console.log('\n✅ Authorization successful!\n');

    // Get ad accounts
    console.log('📊 Fetching your Snapchat Ad Accounts...\n');

    const orgId = (await prisma.config.findUnique({
      where: { key: 'snapchat_organization_id' }
    }))?.value;

    const adAccountsResponse = await fetch(
      `https://adsapi.snapchat.com/v1/organizations/${orgId}/adaccounts`,
      {
        headers: { Authorization: `Bearer ${accessToken}` }
      }
    );

    if (!adAccountsResponse.ok) {
      console.error('❌ Failed to fetch ad accounts:', await adAccountsResponse.text());
      process.exit(1);
    }

    const adAccountsData = await adAccountsResponse.json();
    const adAccounts = adAccountsData.adaccounts || [];

    if (adAccounts.length === 0) {
      console.error('❌ No ad accounts found for this organization.');
      process.exit(1);
    }

    console.log('Available Ad Accounts:\n');
    adAccounts.forEach((acc, i) => {
      console.log(`${i + 1}. ${acc.name}`);
      console.log(`   ID: ${acc.id}`);
      console.log(`   Status: ${acc.status}\n`);
    });

    // Ask user to select
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    rl.question('Select account number (1-' + adAccounts.length + '): ', async (answer) => {
      const index = parseInt(answer) - 1;
      if (index < 0 || index >= adAccounts.length) {
        console.error('❌ Invalid selection');
        rl.close();
        process.exit(1);
      }

      const selectedAccount = adAccounts[index];
      console.log(`\n✅ Selected: ${selectedAccount.name}`);
      console.log(`   ID: ${selectedAccount.id}\n`);

      // Save to database
      await prisma.config.upsert({
        where: { key: 'snapchat_ad_account_id' },
        update: { value: selectedAccount.id },
        create: { key: 'snapchat_ad_account_id', value: selectedAccount.id }
      });

      console.log('💾 Ad Account ID saved to database!\n');
      console.log('🎉 Snapchat is now fully configured.');
      console.log('   You can now post content: node scripts/postSnapchatStory.js\n');

      rl.close();
      await prisma.$disconnect();
      process.exit(0);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

async function waitForToken(maxWait) {
  const startTime = Date.now();
  const checkInterval = 5000; // Check every 5 seconds

  return new Promise((resolve) => {
    const interval = setInterval(async () => {
      const token = await prisma.config.findUnique({
        where: { key: 'snapchat_access_token' }
      });

      if (token) {
        clearInterval(interval);
        resolve(token.value);
        return;
      }

      if (Date.now() - startTime > maxWait) {
        clearInterval(interval);
        resolve(null);
      }
    }, checkInterval);
  });
}

getAdAccounts();
