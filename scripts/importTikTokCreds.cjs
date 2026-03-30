#!/usr/bin/env node

/**
 * Import TikTok Credentials Manually
 * Use this when you've obtained credentials outside of Posteds
 * For region-blocked access scenarios
 */

const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (prompt) => new Promise(resolve => rl.question(prompt, resolve));

async function importTikTokCredentials() {
  try {
    console.log('\n🎵 TikTok Credentials Import Tool');
    console.log('==================================\n');

    // Check for template file
    const templatePath = path.join(process.cwd(), 'TIKTOK_CREDENTIALS_TEMPLATE.json');
    let credentials = {};

    if (fs.existsSync(templatePath)) {
      console.log('📋 Found TIKTOK_CREDENTIALS_TEMPLATE.json');
      const templateData = fs.readFileSync(templatePath, 'utf8');
      credentials = JSON.parse(templateData);
      console.log('   Loaded template data\n');
    }

    console.log('📝 Enter Your TikTok Credentials');
    console.log('(Press Enter to skip or use existing value)\n');

    const fields = [
      { key: 'tiktok_client_id', label: 'Client ID' },
      { key: 'tiktok_client_secret', label: 'Client Secret' },
      { key: 'tiktok_access_token', label: 'Access Token (optional)' },
      { key: 'tiktok_refresh_token', label: 'Refresh Token (optional)' },
      { key: 'tiktok_user_id', label: 'User ID (optional)' },
      { key: 'tiktok_business_account_id', label: 'Business Account ID (optional)' }
    ];

    for (const field of fields) {
      const current = credentials[field.key] || '';
      const display = current && current.length > 20 ? current.substring(0, 20) + '...' : current;
      const prompt = display ? `${field.label} [${display}]: ` : `${field.label}: `;
      
      const input = await question(prompt);
      if (input) {
        credentials[field.key] = input;
      } else if (!current || current.includes('PENDING')) {
        credentials[field.key] = '';
      }
    }

    rl.close();

    console.log('\n💾 Storing credentials in database...\n');

    let stored = 0;
    for (const [key, value] of Object.entries(credentials)) {
      if (value && !value.includes('PENDING') && value !== 'PASTE_YOUR') {
        await prisma.config.upsert({
          where: { key },
          update: { value },
          create: { key, value }
        });
        const display = value.length > 20 ? value.substring(0, 20) + '...' : value;
        console.log(`✅ ${key}: ${display}`);
        stored++;
      }
    }

    if (stored === 0) {
      console.log('⚠️  No credentials were stored');
      return false;
    }

    console.log(`\n✅ Successfully stored ${stored} credentials\n`);

    // Save updated template
    fs.writeFileSync(templatePath, JSON.stringify(credentials, null, 2));
    console.log('📄 Updated: TIKTOK_CREDENTIALS_TEMPLATE.json\n');

    console.log('🎉 TikTok credentials imported!');
    console.log('   Test with: node scripts/testTikTokAuth.cjs\n');

    return true;

  } catch (error) {
    console.error('❌ Error:', error.message);
    rl.close();
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

importTikTokCredentials()
  .then(success => {
    process.exit(success ? 0 : 1);
  });
