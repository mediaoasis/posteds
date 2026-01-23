// Script to seed initial page content for Posteds
// Run this with: node scripts/seedPageContent.cjs

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const homePageContent = [
  // Hero Section
  {
    pageId: 'home',
    section: 'hero',
    contentKey: 'title',
    contentValue: 'Your AI-Powered Social Media Autopilot',
    contentType: 'text',
    language: 'en'
  },
  {
    pageId: 'home',
    section: 'hero',
    contentKey: 'subtitle',
    contentValue: 'From strategy to execution, Posteds handles everything. Get a 30-day content calendar, automated posting, and AI-driven insights—all while you focus on growing your business.',
    contentType: 'text',
    language: 'en'
  },
  {
    pageId: 'home',
    section: 'hero',
    contentKey: 'cta_primary',
    contentValue: 'Start Free Trial',
    contentType: 'text',
    language: 'en'
  },
  {
    pageId: 'home',
    section: 'hero',
    contentKey: 'cta_secondary',
    contentValue: 'Watch Demo',
    contentType: 'text',
    language: 'en'
  },
  
  // Stats Section
  {
    pageId: 'home',
    section: 'stats',
    contentKey: 'stats_data',
    contentValue: JSON.stringify([
      { value: '10,000+', label: 'Active Users' },
      { value: '1M+', label: 'Posts Generated' },
      { value: '50K+', label: 'Campaigns Automated' },
      { value: '99.9%', label: 'Uptime' }
    ]),
    contentType: 'json',
    language: 'en'
  },
  
  // Features Section
  {
    pageId: 'home',
    section: 'features',
    contentKey: 'title',
    contentValue: 'Everything You Need to Dominate Social Media',
    contentType: 'text',
    language: 'en'
  },
  {
    pageId: 'home',
    section: 'features',
    contentKey: 'features_list',
    contentValue: JSON.stringify([
      {
        title: 'Brand DNA Analysis',
        description: 'AI analyzes your brand to create a unique voice and strategy that resonates with your audience.',
        icon: 'Fingerprint'
      },
      {
        title: '30-Day Content Calendar',
        description: 'Get a complete month of content planned, scheduled, and ready to post automatically.',
        icon: 'Calendar'
      },
      {
        title: 'Multi-Platform Publishing',
        description: 'Post simultaneously to Instagram, Facebook, and Twitter with optimized formatting for each.',
        icon: 'Share2'
      },
      {
        title: 'AI Content Generation',
        description: 'Generate engaging posts, captions, and hashtags powered by advanced AI technology.',
        icon: 'Sparkles'
      },
      {
        title: 'Performance Analytics',
        description: 'Track engagement, reach, and growth with comprehensive analytics and insights.',
        icon: 'BarChart3'
      },
      {
        title: 'Media Library',
        description: 'Store and organize your images, videos, and logos in one centralized location.',
        icon: 'Image'
      }
    ]),
    contentType: 'json',
    language: 'en'
  },
  
  // How It Works Section
  {
    pageId: 'home',
    section: 'how_it_works',
    contentKey: 'title',
    contentValue: 'How It Works',
    contentType: 'text',
    language: 'en'
  },
  {
    pageId: 'home',
    section: 'how_it_works',
    contentKey: 'steps',
    contentValue: JSON.stringify([
      {
        number: '1',
        title: 'Create Your Brand DNA',
        description: 'Answer a few questions about your brand, and our AI builds your unique voice and strategy.'
      },
      {
        number: '2',
        title: 'Connect Your Accounts',
        description: 'Link your social media accounts securely through our platform.'
      },
      {
        number: '3',
        title: 'Generate Content',
        description: 'AI creates a 30-day content calendar tailored to your brand and audience.'
      },
      {
        number: '4',
        title: 'Sit Back & Grow',
        description: 'Content posts automatically while you monitor performance and engagement.'
      }
    ]),
    contentType: 'json',
    language: 'en'
  },
  
  // Pricing Section
  {
    pageId: 'home',
    section: 'pricing',
    contentKey: 'title',
    contentValue: 'Choose Your Plan',
    contentType: 'text',
    language: 'en'
  },
  {
    pageId: 'home',
    section: 'pricing',
    contentKey: 'subtitle',
    contentValue: 'Start free and scale as you grow',
    contentType: 'text',
    language: 'en'
  }
];

async function seedPageContent() {
  console.log('🌱 Starting to seed page content...');
  
  try {
    let created = 0;
    let skipped = 0;
    
    for (const content of homePageContent) {
      try {
        await prisma.pageContent.upsert({
          where: {
            pageId_section_contentKey_language: {
              pageId: content.pageId,
              section: content.section,
              contentKey: content.contentKey,
              language: content.language
            }
          },
          update: {
            contentValue: content.contentValue,
            contentType: content.contentType
          },
          create: content
        });
        created++;
        console.log(`✓ Created/Updated: ${content.pageId} > ${content.section} > ${content.contentKey}`);
      } catch (error) {
        console.error(`✗ Error with ${content.pageId} > ${content.section} > ${content.contentKey}:`, error.message);
        skipped++;
      }
    }
    
    console.log(`\n✅ Seeding completed!`);
    console.log(`   Created/Updated: ${created}`);
    console.log(`   Skipped: ${skipped}`);
    
  } catch (error) {
    console.error('❌ Error seeding page content:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedPageContent()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
