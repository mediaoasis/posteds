// Seed script to populate Snapchat credentials from environment variables
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
const prisma = new PrismaClient();

// Read from .env.local
let envFile = '';
try {
  envFile = fs.readFileSync('./.env.local', 'utf-8');
} catch (error) {
  console.log('⚠️  .env.local not found, checking .env');
  try {
    envFile = fs.readFileSync('./.env', 'utf-8');
  } catch (innerError) {
    console.error('❌ No .env or .env.local file found');
    process.exit(1);
  }
}

const snapchatCredentials = {
  snapchat_email: 'SNAPCHAT_EMAIL',
  snapchat_password: 'SNAPCHAT_PASSWORD',
  snapchat_client_id: 'SNAPCHAT_CLIENT_ID',
  snapchat_client_secret: 'SNAPCHAT_CLIENT_SECRET',
  snapchat_access_token: 'SNAPCHAT_ACCESS_TOKEN',
  snapchat_refresh_token: 'SNAPCHAT_REFRESH_TOKEN',
  snapchat_ad_account_id: 'SNAPCHAT_AD_ACCOUNT_ID',
  snapchat_organization_id: 'SNAPCHAT_ORGANIZATION_ID'
};

async function seedSnapchatCredentials() {
  console.log('📸 Seeding Snapchat credentials...');
  
  let credentialsAdded = 0;
  
  for (const [configKey, envKey] of Object.entries(snapchatCredentials)) {
    const value = process.env[envKey] || extractEnvValue(envFile, envKey);
    
    if (value && value.trim()) {
      await prisma.config.upsert({
        where: { key: configKey },
        update: { value },
        create: { key: configKey, value },
      });
      console.log(`✅ Seeded: ${configKey}`);
      credentialsAdded++;
    } else {
      console.log(`⏭️  Skipped: ${configKey} (not configured in environment)`);
    }
  }
  
  if (credentialsAdded === 0) {
    console.warn('⚠️  No Snapchat credentials found in environment variables');
    console.log('   Set these environment variables to configure Snapchat:');
    Object.values(snapchatCredentials).forEach(key => console.log(`   - ${key}`));
  } else {
    console.log(`✅ Added ${credentialsAdded} Snapchat credentials`);
  }
  
  await prisma.$disconnect();
}

function extractEnvValue(envContent, key) {
  const match = envContent.match(new RegExp(`^\\s*${key}=(.*)$`, 'm'));
  if (match) {
    return match[1].trim().replace(/^"|"$/g, '');
  }
  return '';
}

seedSnapchatCredentials().catch(error => {
  console.error('❌ Error seeding Snapchat credentials:', error);
  process.exit(1);
});
