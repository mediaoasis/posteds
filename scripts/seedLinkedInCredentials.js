// Seed script to populate LinkedIn credentials from environment variables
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

const linkedinCredentials = {
  linkedin_client_id: 'LINKEDIN_CLIENT_ID',
  linkedin_client_secret: 'LINKEDIN_CLIENT_SECRET',
  linkedin_access_token: 'LINKEDIN_ACCESS_TOKEN',
  linkedin_refresh_token: 'LINKEDIN_REFRESH_TOKEN',
  linkedin_user_id: 'LINKEDIN_USER_ID',
  linkedin_urn: 'LINKEDIN_URN'
};

async function seedLinkedInCredentials() {
  console.log('🔗 Seeding LinkedIn credentials...');
  
  let credentialsAdded = 0;
  
  for (const [configKey, envKey] of Object.entries(linkedinCredentials)) {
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
    console.warn('⚠️  No LinkedIn credentials found in environment variables');
    console.log('   Set these environment variables to configure LinkedIn:');
    Object.values(linkedinCredentials).forEach(key => console.log(`   - ${key}`));
  } else {
    console.log(`✅ Added ${credentialsAdded} LinkedIn credentials`);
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

seedLinkedInCredentials().catch(error => {
  console.error('❌ Error seeding LinkedIn credentials:', error);
  process.exit(1);
});
