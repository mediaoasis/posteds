// Seed script to populate TikTok credentials from environment variables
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

const tiktokCredentials = {
  tiktok_client_id: 'TIKTOK_CLIENT_ID',
  tiktok_client_secret: 'TIKTOK_CLIENT_SECRET',
  tiktok_access_token: 'TIKTOK_ACCESS_TOKEN',
  tiktok_refresh_token: 'TIKTOK_REFRESH_TOKEN',
  tiktok_business_account_id: 'TIKTOK_BUSINESS_ACCOUNT_ID',
  tiktok_user_id: 'TIKTOK_USER_ID'
};

async function seedTikTokCredentials() {
  console.log('🎵 Seeding TikTok credentials...');
  
  let credentialsAdded = 0;
  
  for (const [configKey, envKey] of Object.entries(tiktokCredentials)) {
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
    console.warn('⚠️  No TikTok credentials found in environment variables');
    console.log('   Set these environment variables to configure TikTok:');
    Object.values(tiktokCredentials).forEach(key => console.log(`   - ${key}`));
  } else {
    console.log(`✅ Added ${credentialsAdded} TikTok credentials`);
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

seedTikTokCredentials().catch(error => {
  console.error('❌ Error seeding TikTok credentials:', error);
  process.exit(1);
});
