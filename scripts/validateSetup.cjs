const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Validate Setup - Check that all required configurations are present
 * Run this after npm run setup:fresh
 */
async function validateSetup() {
  console.log('🔍 Validating Posteds Setup...\n');
  console.log('═'.repeat(70));
  
  const issues = [];
  const warnings = [];
  let totalConfigs = 0;
  let configuredConfigs = 0;

  try {
    // Check database connection
    console.log('\n📦 Checking Database Connection...');
    await prisma.$connect();
    console.log('✅ Database connected');

    // Get all configs
    const configs = await prisma.config.findMany();
    totalConfigs = configs.length;
    
    console.log(`\n📊 Found ${totalConfigs} configuration entries`);

    // Required configurations
    const requiredConfigs = {
      'gemini_api_key': 'Gemini AI (content generation)',
    };

    // Optional but recommended
    const recommendedConfigs = {
      'google_cloud_credentials': 'Google Cloud JSON key (image generation)',
      'x_oauth2_access_token': 'Twitter OAuth 2.0',
      'facebook_token': 'Facebook API',
      'instagram_token': 'Instagram API',
      'cloudinary_cloud_name': 'Cloudinary (media storage)',
      'email_user': 'Email notifications',
      'hyperpay_entity_id': 'Payment processing'
    };

    // Check required configs
    console.log('\n🔴 Required Configuration:');
    console.log('-'.repeat(70));
    for (const [key, description] of Object.entries(requiredConfigs)) {
      const config = configs.find(c => c.key === key);
      if (config && config.value) {
        console.log(`✅ ${key.padEnd(30)} - ${description}`);
        configuredConfigs++;
      } else {
        console.log(`❌ ${key.padEnd(30)} - ${description} [MISSING]`);
        issues.push(`Missing required config: ${key} (${description})`);
      }
    }

    // Check recommended configs
    console.log('\n🟡 Recommended Configuration:');
    console.log('-'.repeat(70));
    for (const [key, description] of Object.entries(recommendedConfigs)) {
      const config = configs.find(c => c.key === key);
      if (config && config.value && !config.value.startsWith('your_')) {
        console.log(`✅ ${key.padEnd(30)} - ${description}`);
        configuredConfigs++;
      } else {
        console.log(`⚠️  ${key.padEnd(30)} - ${description} [NOT CONFIGURED]`);
        warnings.push(`Recommended config not set: ${key} (${description})`);
      }
    }

    // Check users
    console.log('\n👥 Checking Users...');
    console.log('-'.repeat(70));
    const users = await prisma.user.findMany();
    console.log(`Found ${users.length} user(s)`);
    
    const adminUsers = users.filter(u => u.role === 'admin');
    if (adminUsers.length > 0) {
      console.log(`✅ Admin user exists: ${adminUsers[0].email}`);
    } else {
      console.log('⚠️  No admin user found');
      warnings.push('No admin user - run: npm run setup:admin');
    }

    // Check CMS content
    console.log('\n📄 Checking CMS Content...');
    console.log('-'.repeat(70));
    
    let cmsCount = 0;
    try {
      // Query PageContent for header, home, policies, and FAQ
      const headerContent = await prisma.pageContent.findFirst({
        where: { pageId: 'header' }
      }).catch(() => null);
      
      const homeContent = await prisma.pageContent.findFirst({
        where: { pageId: 'home' }
      }).catch(() => null);
      
      const policyCount = await prisma.pageContent.count({
        where: { 
          pageId: { in: ['terms', 'privacy', 'cookies', 'gdpr', 'acceptable-use', 'security'] }
        }
      }).catch(() => 0);
      
      const faqCount = await prisma.pageContent.count({
        where: { pageId: 'faq' }
      }).catch(() => 0);
      
      if (headerContent) cmsCount++;
      if (homeContent) cmsCount++;
      if (policyCount > 0) cmsCount++;
      if (faqCount > 0) cmsCount++;
      
      console.log(`${headerContent ? '✅' : '⚠️ '} Header/Footer: ${headerContent ? 'configured' : 'missing'}`);
      console.log(`${homeContent ? '✅' : '⚠️ '} Home Page: ${homeContent ? 'configured' : 'missing'}`);
      console.log(`${policyCount > 0 ? '✅' : '⚠️ '} Policies: ${policyCount} policy item(s)`);
      console.log(`${faqCount > 0 ? '✅' : '⚠️ '} FAQ Items: ${faqCount} item(s)`);

      if (!headerContent || !homeContent || policyCount === 0 || faqCount === 0) {
        warnings.push('CMS content incomplete - some pages may not display correctly');
      }
    } catch (error) {
      console.log('⚠️  CMS tables not found (optional)');
      warnings.push('CMS content not seeded - run CMS seed scripts if needed');
    }

    // Check SEO content
    console.log('\n🔍 Checking SEO Configuration...');
    console.log('-'.repeat(70));
    
    try {
      const seoCount = await prisma.pageContent.count({
        where: { 
          section: 'seo',
          seoTitle: { not: null }
        }
      }).catch(() => 0);
      
      const languages = await prisma.pageContent.findMany({
        where: { section: 'seo' },
        select: { language: true },
        distinct: ['language']
      }).catch(() => []);
      
      const uniquePages = await prisma.pageContent.findMany({
        where: { section: 'seo' },
        select: { pageId: true },
        distinct: ['pageId']
      }).catch(() => []);
      
      console.log(`${seoCount > 0 ? '✅' : '⚠️ '} SEO Entries: ${seoCount} (${uniquePages.length} pages × ${languages.length} languages)`);
      console.log(`${languages.length >= 3 ? '✅' : '⚠️ '} Languages: ${languages.map(l => l.language).join(', ')}`);
      
      if (seoCount === 0) {
        warnings.push('SEO content not seeded - run: npm run db:seed:seo');
      }
    } catch (error) {
      console.log('⚠️  SEO data not found');
      warnings.push('SEO content not seeded - run: npm run db:seed:seo');
    }

    // Check Analytics Configuration
    console.log('\n📊 Checking Analytics Configuration...');
    console.log('-'.repeat(70));
    
    try {
      const gaId = configs.find(c => c.key === 'GA_MEASUREMENT_ID');
      const gaEnabled = configs.find(c => c.key === 'GA_ENABLED');
      
      if (gaId && gaId.value && gaId.value !== '') {
        console.log(`✅ Google Analytics: Configured (${gaId.value})`);
        console.log(`${gaEnabled?.value !== 'false' ? '✅' : '⚠️ '} GA Status: ${gaEnabled?.value !== 'false' ? 'Enabled' : 'Disabled'}`);
      } else {
        console.log('⚠️  Google Analytics: Not configured');
        warnings.push('Google Analytics not configured - use Analytics Manager in admin panel');
      }
    } catch (error) {
      console.log('⚠️  Analytics configuration not found');
    }

    // Summary
    console.log('\n' + '═'.repeat(70));
    console.log('\n📋 VALIDATION SUMMARY:\n');
    
    console.log(`Total Configs: ${totalConfigs}`);
    console.log(`Configured: ${configuredConfigs}`);
    console.log(`Users: ${users.length} (${adminUsers.length} admin)`);
    console.log(`CMS Content: ${cmsCount}/4 sections`);

    if (issues.length === 0 && warnings.length === 0) {
      console.log('\n🎉 ✅ SETUP COMPLETE - All systems ready!\n');
      console.log('Next steps:');
      console.log('  1. Start server: node server.js');
      console.log('  2. Start frontend: npm run dev');
      console.log('  3. Login at: http://localhost:5173\n');
      return true;
    }

    if (issues.length > 0) {
      console.log('\n❌ CRITICAL ISSUES:\n');
      issues.forEach((issue, i) => console.log(`  ${i + 1}. ${issue}`));
      console.log('\nSetup incomplete. Please resolve critical issues.\n');
    }

    if (warnings.length > 0) {
      console.log('\n⚠️  WARNINGS:\n');
      warnings.forEach((warning, i) => console.log(`  ${i + 1}. ${warning}`));
      console.log('\nSetup usable but some features may not work.\n');
    }

    if (issues.length === 0) {
      console.log('✅ Core setup complete. You can start the application.');
      console.log('⚠️  Some optional features are not configured.\n');
      return true;
    }

    return false;

  } catch (error) {
    console.error('\n❌ Validation Error:', error.message);
    console.error('\nPlease check:');
    console.error('  1. Database is running');
    console.error('  2. DATABASE_URL in .env is correct');
    console.error('  3. Run: npm run db:push\n');
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

// Run validation
if (require.main === module) {
  validateSetup()
    .then(success => process.exit(success ? 0 : 1))
    .catch(error => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { validateSetup };
