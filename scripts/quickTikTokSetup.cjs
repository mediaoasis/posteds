#!/usr/bin/env node

/**
 * Quick Credential Entry & OAuth Flow
 * Run this after you get Client ID & Secret from TikTok
 */

const readline = require('readline');
const { execSync } = require('child_process');
const fs = require('fs');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (prompt) => new Promise(resolve => rl.question(prompt, resolve));

async function setupTikTok() {
  try {
    console.log('\n🎵 TikTok Credential Setup');
    console.log('===========================\n');

    console.log('✅ Did you:');
    console.log('   ✓ Download ProtonVPN?');
    console.log('   ✓ Connect to USA/UK server?');
    console.log('   ✓ Visit https://developer.tiktok.com/?');
    console.log('   ✓ Create an app called "Posteds"?');
    console.log('   ✓ Get your Client ID and Secret?\n');

    const ready = await question('Are you ready to enter credentials? (yes/no): ');

    if (ready.toLowerCase() !== 'yes' && ready.toLowerCase() !== 'y') {
      console.log('\n⏳ Come back when you have the credentials!');
      console.log('📖 See: PROTONVPN_SETUP_STEPS.md\n');
      rl.close();
      process.exit(0);
    }

    console.log('\n📝 Paste your credentials below:');
    console.log('(You can find these in TikTok Developer Console > Your App > Settings > OAuth 2.0)\n');

    const clientId = await question('Client ID: ');
    const clientSecret = await question('Client Secret: ');

    if (!clientId || !clientSecret) {
      console.error('\n❌ Both values are required!');
      rl.close();
      process.exit(1);
    }

    console.log('\n💾 Saving to .env.local...\n');

    // Read current .env.local
    let envContent = '';
    if (fs.existsSync('.env.local')) {
      envContent = fs.readFileSync('.env.local', 'utf8');
    }

    // Remove old values if they exist
    envContent = envContent.replace(/TIKTOK_CLIENT_ID=.*/g, '');
    envContent = envContent.replace(/TIKTOK_CLIENT_SECRET=.*/g, '');
    envContent = envContent.trim() + '\n';

    // Add new values
    envContent += `\nTIKTOK_CLIENT_ID=${clientId}\n`;
    envContent += `TIKTOK_CLIENT_SECRET=${clientSecret}\n`;

    // Write back
    fs.writeFileSync('.env.local', envContent);

    console.log('✅ Credentials saved to .env.local');
    console.log(`   Client ID: ${clientId.substring(0, 15)}...`);
    console.log(`   Secret: ${clientSecret.substring(0, 15)}...\n`);

    console.log('🎯 Now run this command:');
    console.log('   node scripts/directOAuthHandler.cjs\n');

    console.log('This will:');
    console.log('  1. Generate an authorization URL');
    console.log('  2. Ask you to authorize in browser');
    console.log('  3. Take your authorization code');
    console.log('  4. Exchange for access token');
    console.log('  5. Store everything in database\n');

    rl.close();

    const proceed = await new Promise(resolve => {
      rl.question('Ready to run OAuth handler? (yes/no): ', answer => {
        resolve(answer.toLowerCase() === 'yes' || answer.toLowerCase() === 'y');
      });
    });

    if (proceed) {
      console.log('\n🚀 Starting OAuth flow...\n');
      execSync('node scripts/directOAuthHandler.cjs', { stdio: 'inherit' });
    } else {
      console.log('\n⏳ Run later: node scripts/directOAuthHandler.cjs\n');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    rl.close();
    process.exit(1);
  }
}

setupTikTok();
