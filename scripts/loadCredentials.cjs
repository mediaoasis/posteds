const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

/**
 * Load credentials from .env.credentials file and store in database
 * This script is part of the fresh setup process
 */
async function loadCredentialsToDatabase() {
  console.log('🔐 Loading credentials from .env.credentials file...\n');
  
  try {
    const credentialsPath = path.join(__dirname, '..', '.env.credentials');
    
    if (!fs.existsSync(credentialsPath)) {
      console.log('⚠️  .env.credentials file not found');
      console.log('📝 This is optional - you can configure credentials later via:');
      console.log('   1. Admin panel: http://localhost:3001/admin/config');
      console.log('   2. Prisma Studio: npm run db:studio');
      console.log('   3. Manual scripts in scripts/ folder\n');
      return;
    }
    
    // Read .env.credentials file
    const fileContent = fs.readFileSync(credentialsPath, 'utf8');
    const lines = fileContent.split('\n');
    
    const credentials = {};
    
    // Parse credentials (simple key=value parser)
    for (const line of lines) {
      const trimmed = line.trim();
      
      // Skip comments and empty lines
      if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('=')) {
        continue;
      }
      
      // Parse key=value
      const equalIndex = trimmed.indexOf('=');
      if (equalIndex === -1) {
        continue;
      }
      
      const key = trimmed.substring(0, equalIndex).trim();
      const value = trimmed.substring(equalIndex + 1).trim();
      
      // Skip placeholder values
      if (value && !value.startsWith('your_') && value !== 'true' && value !== 'false') {
        credentials[key] = value;
      }
    }
    
    console.log('📋 Found', Object.keys(credentials).length, 'configured credentials\n');
    
    // Mapping from .env.credentials keys to database config keys
    // This maps ALL keys from seedAllConfig.js
    const keyMapping = {
      // AI Services
      'GEMINI_API_KEY': 'gemini_api_key',
      'GOOGLE_CLOUD_PROJECT_ID': 'google_cloud_project_id',
      'GOOGLE_CLOUD_REGION': 'google_cloud_region',
      'GOOGLE_CLOUD_CLIENT_EMAIL': 'google_cloud_client_email',
      
      // Twitter/X OAuth 1.0a
      'X_API_KEY': 'x_api_key',
      'X_API_SECRET': 'x_api_secret',
      'X_ACCESS_TOKEN': 'x_access_token',
      'X_ACCESS_SECRET': 'x_access_secret',
      
      // Twitter/X OAuth 2.0
      'X_OAUTH2_CLIENT_ID': 'x_oauth2_client_id',
      'X_OAUTH2_CLIENT_SECRET': 'x_oauth2_client_secret',
      'X_OAUTH2_ACCESS_TOKEN': 'x_oauth2_access_token',
      'X_OAUTH2_REFRESH_TOKEN': 'x_oauth2_refresh_token',
      
      // Twitter Configuration
      'TWITTER_AUTH_METHOD': 'twitter_auth_method',
      'X_BEARER_TOKEN': 'x_bearer_token',
      'TWITTER_API_URL': 'twitter_api_url',
      
      // Facebook
      'FACEBOOK_TOKEN': 'facebook_token',
      'FACEBOOK_APP_ID': 'facebook_app_id',
      'FACEBOOK_APP_SECRET': 'facebook_app_secret',
      'FACEBOOK_PAGE_ID': 'facebook_page_id',
      'FACEBOOK_API_URL': 'facebook_api_url',
      'FACEBOOK_API_VERSION': 'facebook_api_version',
      
      // Instagram
      'INSTAGRAM_TOKEN': 'instagram_token',
      'INSTAGRAM_BUSINESS_ID': 'instagram_business_id',
      'INSTAGRAM_API_URL': 'instagram_api_url',
      'INSTAGRAM_CAPTION_LENGTH': 'instagram_caption_length',
      
      // Cloudinary
      'CLOUDINARY_CLOUD_NAME': 'cloudinary_cloud_name',
      'CLOUDINARY_API_KEY': 'cloudinary_api_key',
      'CLOUDINARY_API_SECRET': 'cloudinary_api_secret',
      'CLOUDINARY_UPLOAD_PRESET': 'cloudinary_upload_preset',
      'CLOUDINARY_API_URL': 'cloudinary_api_url',
      'CLOUDINARY_API_VERSION': 'cloudinary_api_version',
      
      // Email
      'EMAIL_HOST': 'email_host',
      'EMAIL_PORT': 'email_port',
      'EMAIL_SECURE': 'email_secure',
      'EMAIL_USER': 'email_user',
      'EMAIL_PASS': 'email_pass',
      'EMAIL_FROM': 'email_from',
      
      // HyperPay
      'HYPERPAY_ENTITY_ID': 'hyperpay_entity_id',
      'HYPERPAY_ACCESS_TOKEN': 'hyperpay_access_token',
      'HYPERPAY_MODE': 'hyperpay_mode',
      'HYPERPAY_BRANDS': 'hyperpay_brands',
      
      // Application
      'APP_NAME': 'app_name',
      'APP_URL': 'app_url',
      'BACKEND_URL': 'backend_url',
      'AUTO_POST_ENABLED': 'auto_post_enabled',
      'AUTO_POST_INTERVAL': 'auto_post_interval',
      
      // Rate Limiting
      'RATE_LIMIT_WINDOW': 'rate_limit_window',
      'RATE_LIMIT_MAX_REQUESTS': 'rate_limit_max_requests',
      
      // Database
      'DATABASE_URL': 'database_url',
      
      // Analytics
      'ANALYTICS_ENABLED': 'analytics_enabled',
      'ANALYTICS_SYNC_INTERVAL': 'analytics_sync_interval'
    };
    
    let stored = 0;
    let skipped = 0;
    
    // Store each credential in database
    for (const [envKey, dbKey] of Object.entries(keyMapping)) {
      if (credentials[envKey]) {
        await prisma.config.upsert({
          where: { key: dbKey },
          create: { 
            key: dbKey, 
            value: credentials[envKey]
          },
          update: { 
            value: credentials[envKey]
          }
        });
        console.log(`✅ ${dbKey}`);
        stored++;
      } else {
        skipped++;
      }
    }
    
    console.log(`\n🎉 Successfully stored ${stored} credentials in database`);
    if (skipped > 0) {
      console.log(`⏭️  Skipped ${skipped} unconfigured credentials (placeholders)`);
    }
    
    console.log('\n💡 Next steps:');
    console.log('   1. Store Google Cloud JSON key: node scripts/storeImagenCredentials.cjs');
    console.log('   2. Verify configuration: npm run db:studio');
    console.log('   3. Start server: node server.js');
    
  } catch (error) {
    console.error('❌ Error loading credentials:', error.message);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run if called directly
if (require.main === module) {
  loadCredentialsToDatabase()
    .catch(error => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { loadCredentialsToDatabase };
