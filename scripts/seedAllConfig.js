/**
 * Comprehensive Config Seed Script
 * Seeds all configuration settings for Posteds into the Config table
 * 
 * Usage:
 *   node scripts/seedAllConfig.js
 * 
 * This script reads from .env.local and sets production defaults from posted database
 * All values can be updated later via admin UI or individual config scripts
 */

import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

// Load environment variables from .env.local if it exists
let envVars = {};
const envPath = path.join(process.cwd(), '.env.local');

if (fs.existsSync(envPath)) {
  const envFile = fs.readFileSync(envPath, 'utf-8');
  envFile.split('\n').forEach(line => {
    const match = line.match(/^#?\s*([A-Za-z0-9_]+)=(.*)$/);
    if (match) {
      let key = match[1].trim();
      let value = match[2].trim().replace(/^"|"$/g, '');
      envVars[key] = value;
    }
  });
  console.log('✅ Loaded environment variables from .env.local\n');
} else {
  console.log('⚠️  No .env.local file found. Using production defaults.\n');
}

/**
 * Complete configuration settings for Posteds
 * Organized by category with production defaults from posted database
 */
const allConfigs = [
  // ==================== GEMINI AI ====================
  {
    key: 'gemini_api_key',
    value: envVars.GEMINI_API_KEY || envVars.VITE_GEMINI_API_KEY || 'your_gemini_api_key_here',
    category: 'AI',
    description: 'Google Gemini AI API Key for content generation',
    required: true
  },

  // ==================== GOOGLE CLOUD / IMAGEN ====================
  {
    key: 'google_cloud_project_id',
    value: envVars.GOOGLE_CLOUD_PROJECT_ID || 'your_google_cloud_project_id',
    category: 'AI',
    description: 'Google Cloud Project ID for Imagen AI image generation',
    required: false
  },
  {
    key: 'google_cloud_region',
    value: envVars.GOOGLE_CLOUD_REGION || 'us-central1',
    category: 'AI',
    description: 'Google Cloud region for Vertex AI services',
    required: false
  },
  {
    key: 'google_cloud_client_email',
    value: envVars.GOOGLE_CLOUD_CLIENT_EMAIL || 'your_service_account@project.iam.gserviceaccount.com',
    category: 'AI',
    description: 'Google Cloud service account email',
    required: false
  },
  // Note: google_cloud_credentials (JSON key) should be set separately via storeImagenCredentials.cjs
  // It's too large and sensitive to include in this seed file

  // ==================== TWITTER/X API ====================
  // OAuth 1.0a Credentials
  {
    key: 'x_api_key',
    value: envVars.TWITTER_API_KEY || envVars.X_API_KEY || 'your_twitter_api_key',
    category: 'Twitter',
    description: 'Twitter API Key (Consumer Key) for OAuth 1.0a',
    required: false
  },
  {
    key: 'x_api_secret',
    value: envVars.TWITTER_API_SECRET || envVars.X_API_SECRET || 'your_twitter_api_secret',
    category: 'Twitter',
    description: 'Twitter API Secret (Consumer Secret) for OAuth 1.0a',
    required: false
  },
  {
    key: 'x_access_token',
    value: envVars.TWITTER_ACCESS_TOKEN || envVars.X_ACCESS_TOKEN || 'your_twitter_access_token',
    category: 'Twitter',
    description: 'Twitter Access Token for OAuth 1.0a',
    required: false
  },
  {
    key: 'x_access_secret',
    value: envVars.TWITTER_ACCESS_SECRET || envVars.X_ACCESS_SECRET || 'your_twitter_access_secret',
    category: 'Twitter',
    description: 'Twitter Access Token Secret for OAuth 1.0a',
    required: false
  },

  // OAuth 2.0 Credentials (higher rate limits)
  {
    key: 'x_oauth2_client_id',
    value: envVars.TWITTER_OAUTH2_CLIENT_ID || envVars.X_OAUTH2_CLIENT_ID || 'your_twitter_oauth2_client_id',
    category: 'Twitter',
    description: 'Twitter OAuth 2.0 Client ID',
    required: false
  },
  {
    key: 'x_oauth2_client_secret',
    value: envVars.TWITTER_OAUTH2_CLIENT_SECRET || envVars.X_OAUTH2_CLIENT_SECRET || 'your_twitter_oauth2_client_secret',
    category: 'Twitter',
    description: 'Twitter OAuth 2.0 Client Secret',
    required: false
  },
  {
    key: 'x_oauth2_access_token',
    value: envVars.TWITTER_OAUTH2_ACCESS_TOKEN || envVars.X_OAUTH2_ACCESS_TOKEN || 'your_twitter_oauth2_access_token',
    category: 'Twitter',
    description: 'Twitter OAuth 2.0 Access Token',
    required: false
  },
  {
    key: 'x_oauth2_refresh_token',
    value: envVars.TWITTER_OAUTH2_REFRESH_TOKEN || envVars.X_OAUTH2_REFRESH_TOKEN || 'your_twitter_oauth2_refresh_token',
    category: 'Twitter',
    description: 'Twitter OAuth 2.0 Refresh Token',
    required: false
  },

  // Twitter Configuration
  {
    key: 'twitter_auth_method',
    value: envVars.TWITTER_AUTH_METHOD || 'oauth2',
    category: 'Twitter',
    description: 'Twitter authentication method: oauth1 or oauth2',
    required: false
  },
  {
    key: 'x_bearer_token',
    value: envVars.X_BEARER_TOKEN || 'your_twitter_bearer_token',
    category: 'Twitter',
    description: 'Twitter Bearer Token for OAuth 2.0',
    required: false
  },
  {
    key: 'twitter_api_url',
    value: envVars.TWITTER_API_URL || 'https://api.twitter.com',
    category: 'Twitter',
    description: 'Twitter API base URL',
    required: false
  },

  // ==================== FACEBOOK API ====================
  {
    key: 'facebook_token',
    value: envVars.FACEBOOK_TOKEN || envVars.FACEBOOK_PRODUCTION_TOKEN || 'your_facebook_access_token',
    category: 'Facebook',
    description: 'Facebook Graph API Access Token',
    required: false
  },
  {
    key: 'facebook_app_id',
    value: envVars.FACEBOOK_APP_ID || 'your_facebook_app_id',
    category: 'Facebook',
    description: 'Facebook App ID',
    required: false
  },
  {
    key: 'facebook_app_secret',
    value: envVars.FACEBOOK_APP_SECRET || 'your_facebook_app_secret',
    category: 'Facebook',
    description: 'Facebook App Secret',
    required: false
  },
  {
    key: 'facebook_page_id',
    value: envVars.FACEBOOK_PAGE_ID || 'your_facebook_page_id',
    category: 'Facebook',
    description: 'Facebook Page ID for posting',
    required: false
  },
  {
    key: 'facebook_api_url',
    value: envVars.FACEBOOK_API_URL || 'https://graph.facebook.com',
    category: 'Facebook',
    description: 'Facebook Graph API base URL',
    required: false
  },
  {
    key: 'facebook_api_version',
    value: envVars.FACEBOOK_API_VERSION || 'v18.0',
    category: 'Facebook',
    description: 'Facebook Graph API version',
    required: false
  },

  // ==================== INSTAGRAM API ====================
  {
    key: 'instagram_token',
    value: envVars.INSTAGRAM_TOKEN || envVars.INSTAGRAM_WA_TOKEN || 'your_instagram_access_token',
    category: 'Instagram',
    description: 'Instagram WhatsApp Business API Token',
    required: false
  },
  {
    key: 'instagram_business_id',
    value: envVars.INSTAGRAM_BUSINESS_ID || envVars.INSTAGRAM_BUSINESS_ACCOUNT_ID || 'your_instagram_business_id',
    category: 'Instagram',
    description: 'Instagram Business Account ID',
    required: false
  },
  {
    key: 'instagram_api_url',
    value: envVars.INSTAGRAM_API_URL || 'https://graph.facebook.com',
    category: 'Instagram',
    description: 'Instagram Graph API base URL',
    required: false
  },
  {
    key: 'instagram_caption_length',
    value: envVars.INSTAGRAM_CAPTION_LENGTH || '300',
    category: 'Instagram',
    description: 'Maximum caption length for Instagram posts',
    required: false
  },

  // ==================== CLOUDINARY (Media Storage) ====================
  {
    key: 'cloudinary_cloud_name',
    value: envVars.CLOUDINARY_CLOUD_NAME || 'your_cloudinary_cloud_name',
    category: 'Media',
    description: 'Cloudinary Cloud Name for media uploads',
    required: false
  },
  {
    key: 'cloudinary_api_key',
    value: envVars.CLOUDINARY_API_KEY || 'your_cloudinary_api_key',
    category: 'Media',
    description: 'Cloudinary API Key',
    required: false
  },
  {
    key: 'cloudinary_api_secret',
    value: envVars.CLOUDINARY_API_SECRET || 'your_cloudinary_api_secret',
    category: 'Media',
    description: 'Cloudinary API Secret',
    required: false
  },
  {
    key: 'cloudinary_upload_preset',
    value: envVars.CLOUDINARY_UPLOAD_PRESET || 'Posteds',
    category: 'Media',
    description: 'Cloudinary upload preset',
    required: false
  },
  {
    key: 'cloudinary_api_url',
    value: envVars.CLOUDINARY_API_URL || 'https://api.cloudinary.com',
    category: 'Media',
    description: 'Cloudinary API base URL',
    required: false
  },
  {
    key: 'cloudinary_api_version',
    value: envVars.CLOUDINARY_API_VERSION || 'v1_1',
    category: 'Media',
    description: 'Cloudinary API version',
    required: false
  },

  // ==================== GOOGLE ANALYTICS ====================
  {
    key: 'GA_MEASUREMENT_ID',
    value: envVars.GA_MEASUREMENT_ID || envVars.VITE_GA_MEASUREMENT_ID || 'G-XXXXXXXXXX',
    category: 'Analytics',
    description: 'Google Analytics 4 Measurement ID',
    required: false
  },
  {
    key: 'GA_ENABLED',
    value: envVars.GA_ENABLED || 'true',
    category: 'Analytics',
    description: 'Enable/disable Google Analytics tracking',
    required: false
  },
  {
    key: 'GA_ANONYMIZE_IP',
    value: envVars.GA_ANONYMIZE_IP || 'true',
    category: 'Analytics',
    description: 'Anonymize user IP addresses (GDPR compliance)',
    required: false
  },
  {
    key: 'GA_COOKIE_FLAGS',
    value: envVars.GA_COOKIE_FLAGS || 'SameSite=None;Secure',
    category: 'Analytics',
    description: 'Cookie security flags for GA',
    required: false
  },

  // ==================== EMAIL SERVICE ====================
  {
    key: 'email_host',
    value: envVars.EMAIL_HOST || envVars.SMTP_HOST || 'smtp.gmail.com',
    category: 'Email',
    description: 'SMTP host for sending emails',
    required: false
  },
  {
    key: 'email_port',
    value: envVars.EMAIL_PORT || envVars.SMTP_PORT || '587',
    category: 'Email',
    description: 'SMTP port (587 for TLS, 465 for SSL)',
    required: false
  },
  {
    key: 'email_secure',
    value: envVars.EMAIL_SECURE || envVars.SMTP_SECURE || 'false',
    category: 'Email',
    description: 'Use SSL/TLS (true for port 465, false for 587)',
    required: false
  },
  {
    key: 'email_user',
    value: envVars.EMAIL_USER || envVars.SMTP_USER || 'your_email@example.com',
    category: 'Email',
    description: 'Email account username',
    required: false
  },
  {
    key: 'email_pass',
    value: envVars.EMAIL_PASS || envVars.SMTP_PASS || 'your_email_app_password',
    category: 'Email',
    description: 'Email account password or app password',
    required: false
  },
  {
    key: 'email_from',
    value: envVars.EMAIL_FROM || 'noreply@posteds.net',
    category: 'Email',
    description: 'From email address for notifications',
    required: false
  },

  // ==================== HYPERPAY PAYMENT ====================
  {
    key: 'hyperpay_entity_id',
    value: envVars.HYPERPAY_ENTITY_ID || 'your_hyperpay_entity_id',
    category: 'Payment',
    description: 'HyperPay Entity ID from dashboard',
    required: false
  },
  {
    key: 'hyperpay_access_token',
    value: envVars.HYPERPAY_ACCESS_TOKEN || 'your_hyperpay_access_token',
    category: 'Payment',
    description: 'HyperPay Access Token',
    required: false
  },
  {
    key: 'hyperpay_mode',
    value: envVars.HYPERPAY_MODE || 'eu-test',
    category: 'Payment',
    description: 'HyperPay mode: test, eu-test, or live',
    required: false
  },
  {
    key: 'hyperpay_brands',
    value: envVars.HYPERPAY_BRANDS || 'VISA,MADA',
    category: 'Payment',
    description: 'Supported payment brands (comma-separated)',
    required: false
  },

  // ==================== APPLICATION SETTINGS ====================
  {
    key: 'app_name',
    value: envVars.APP_NAME || 'Posteds',
    category: 'App',
    description: 'Application name',
    required: false
  },
  {
    key: 'app_url',
    value: envVars.APP_URL || envVars.VITE_BACKEND_API_URL || 'http://localhost:5173',
    category: 'App',
    description: 'Application frontend URL',
    required: false
  },
  {
    key: 'backend_url',
    value: envVars.BACKEND_URL || envVars.VITE_BACKEND_API_URL || 'http://localhost:3001',
    category: 'App',
    description: 'Backend API URL',
    required: false
  },
  {
    key: 'auto_post_enabled',
    value: envVars.AUTO_POST_ENABLED || 'false',
    category: 'App',
    description: 'Enable automatic post publishing',
    required: false
  },
  {
    key: 'auto_post_interval',
    value: envVars.AUTO_POST_INTERVAL || '60000',
    category: 'App',
    description: 'Auto-post check interval in milliseconds (60000 = 1 minute)',
    required: false
  },

  // ==================== RATE LIMITING ====================
  {
    key: 'rate_limit_window',
    value: envVars.RATE_LIMIT_WINDOW || '900000',
    category: 'RateLimit',
    description: 'Rate limit window in milliseconds (900000 = 15 minutes)',
    required: false
  },
  {
    key: 'rate_limit_max_requests',
    value: envVars.RATE_LIMIT_MAX_REQUESTS || '100',
    category: 'RateLimit',
    description: 'Maximum requests per window',
    required: false
  },

  // ==================== DATABASE ====================
  {
    key: 'database_url',
    value: envVars.DATABASE_URL || 'postgresql://user:password@localhost:5432/database_name',
    category: 'Database',
    description: 'PostgreSQL database connection URL',
    required: false
  },

  // ==================== ANALYTICS ====================
  {
    key: 'analytics_enabled',
    value: envVars.ANALYTICS_ENABLED || 'true',
    category: 'Analytics',
    description: 'Enable analytics tracking',
    required: false
  },
  {
    key: 'analytics_sync_interval',
    value: envVars.ANALYTICS_SYNC_INTERVAL || '3600000',
    category: 'Analytics',
    description: 'Analytics sync interval in milliseconds (3600000 = 1 hour)',
    required: false
  }
];

async function seedAllConfig() {
  console.log('🌱 Seeding Complete Configuration for Posteds\n');
  console.log('=' .repeat(70));

  const stats = {
    created: 0,
    updated: 0,
    skipped: 0,
    errors: 0,
    byCategory: {}
  };

  // Group configs by category for organized output
  const categories = [...new Set(allConfigs.map(c => c.category))];

  for (const category of categories) {
    console.log(`\n📦 ${category} Configuration`);
    console.log('-'.repeat(70));

    const categoryConfigs = allConfigs.filter(c => c.category === category);
    stats.byCategory[category] = { total: categoryConfigs.length, set: 0, empty: 0 };

    for (const config of categoryConfigs) {
      try {
        // Check if config already exists
        const existing = await prisma.config.findUnique({
          where: { key: config.key }
        });

        // Upsert the configuration
        await prisma.config.upsert({
          where: { key: config.key },
          update: { value: config.value },
          create: { 
            key: config.key, 
            value: config.value 
          }
        });

        // Determine display value (mask sensitive data)
        let displayValue = config.value;
        const sensitiveKeys = ['secret', 'token', 'pass', 'password', 'key'];
        const isSensitive = sensitiveKeys.some(k => config.key.toLowerCase().includes(k));
        
        if (isSensitive && config.value && config.value.length > 0) {
          displayValue = config.value.substring(0, 8) + '...' + config.value.slice(-4);
        }

        // Status icons and tracking
        let status = '';
        if (existing) {
          if (existing.value === config.value) {
            status = '⚪';
            stats.skipped++;
          } else {
            status = '🔄';
            stats.updated++;
          }
        } else {
          status = '✨';
          stats.created++;
        }

        // Track category stats
        if (config.value && config.value.length > 0) {
          stats.byCategory[category].set++;
        } else {
          stats.byCategory[category].empty++;
        }

        // Required indicator
        const requiredTag = config.required ? '⚠️  REQUIRED' : '';

        console.log(`${status} ${config.key}`);
        console.log(`   Value: ${displayValue || '(empty)'} ${requiredTag}`);
        console.log(`   ${config.description}`);

      } catch (error) {
        console.error(`❌ Error seeding ${config.key}:`, error.message);
        stats.errors++;
      }
    }
  }

  // Summary Report
  console.log('\n' + '='.repeat(70));
  console.log('📊 Configuration Summary');
  console.log('='.repeat(70));
  console.log(`✨ Created:    ${stats.created}`);
  console.log(`🔄 Updated:    ${stats.updated}`);
  console.log(`⚪ Unchanged:  ${stats.skipped}`);
  console.log(`❌ Errors:     ${stats.errors}`);
  console.log(`📝 Total:      ${allConfigs.length}`);

  console.log('\n📦 By Category:');
  for (const [category, catStats] of Object.entries(stats.byCategory)) {
    const percentage = ((catStats.set / catStats.total) * 100).toFixed(0);
    console.log(`   ${category}: ${catStats.set}/${catStats.total} configured (${percentage}%)`);
  }

  // Check for missing required configs
  const missingRequired = allConfigs.filter(c => 
    c.required && (!c.value || c.value.length === 0)
  );

  if (missingRequired.length > 0) {
    console.log('\n⚠️  Missing Required Configuration:');
    missingRequired.forEach(c => {
      console.log(`   ❌ ${c.key} - ${c.description}`);
    });
    console.log('\n   Please update these values in .env.local or via admin UI');
  } else {
    console.log('\n✅ All required configurations are set!');
  }

  console.log('\n💡 Next Steps:');
  console.log('   1. Update empty values via admin UI or .env.local');
  console.log('   2. Run individual config scripts for specific services:');
  console.log('      - node scripts/configureEmail.js');
  console.log('      - node scripts/configureTwitterOAuth2.js');
  console.log('      - node scripts/configureHyperPay.js');
  console.log('   3. Test services: npm run test:email, npm run test:twitter');
  console.log('   4. View/edit configs in Prisma Studio: npm run db:studio\n');

  await prisma.$disconnect();
}

// Run the seed function
seedAllConfig()
  .then(() => {
    console.log('✅ Configuration seeding completed!\n');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Fatal error during seeding:', error);
    process.exit(1);
  });
