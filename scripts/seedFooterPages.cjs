const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedFooterPages() {
  console.log('🌱 Seeding Footer Pages content...\n');

  try {
    // ==================== ABOUT US PAGE ====================
    console.log('📄 Seeding About Us Page...');
    
    const aboutContent = [
      {
        pageId: 'about',
        section: 'hero',
        contentKey: 'title',
        contentValue: 'About Posteds',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'about',
        section: 'hero',
        contentKey: 'subtitle',
        contentValue: 'Empowering brands with AI-driven social media management since 2024',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'about',
        section: 'mission',
        contentKey: 'title',
        contentValue: 'Our Mission',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'about',
        section: 'mission',
        contentKey: 'description',
        contentValue: 'To democratize social media management by providing powerful AI tools that help businesses of all sizes create, schedule, and optimize their content across multiple platforms.',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'about',
        section: 'vision',
        contentKey: 'title',
        contentValue: 'Our Vision',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'about',
        section: 'vision',
        contentKey: 'description',
        contentValue: 'To become the world\'s most trusted AI-powered social media management platform, helping millions of brands tell their stories and connect with their audiences.',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'about',
        section: 'team',
        contentKey: 'title',
        contentValue: 'Our Team',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'about',
        section: 'team',
        contentKey: 'description',
        contentValue: 'We\'re a diverse team of engineers, designers, marketers, and social media experts passionate about helping brands succeed online.',
        contentType: 'text',
        language: 'en',
        isActive: true
      }
    ];

    // ==================== BLOG PAGE ====================
    console.log('📄 Seeding Blog Page...');
    
    const blogContent = [
      {
        pageId: 'blog',
        section: 'hero',
        contentKey: 'title',
        contentValue: 'Posteds Blog',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'blog',
        section: 'hero',
        contentKey: 'subtitle',
        contentValue: 'Tips, insights, and best practices for social media management',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'blog',
        section: 'content',
        contentKey: 'empty_state',
        contentValue: 'New blog posts coming soon! Stay tuned for expert insights on social media marketing, AI automation, and content strategy.',
        contentType: 'text',
        language: 'en',
        isActive: true
      }
    ];

    // ==================== CAREERS PAGE ====================
    console.log('📄 Seeding Careers Page...');
    
    const careersContent = [
      {
        pageId: 'careers',
        section: 'hero',
        contentKey: 'title',
        contentValue: 'Join Our Team',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'careers',
        section: 'hero',
        contentKey: 'subtitle',
        contentValue: 'Help us build the future of social media management',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'careers',
        section: 'culture',
        contentKey: 'title',
        contentValue: 'Why Work With Us',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'careers',
        section: 'culture',
        contentKey: 'benefits',
        contentValue: JSON.stringify([
          'Remote-first culture',
          'Competitive salary and equity',
          'Health, dental, and vision insurance',
          'Unlimited PTO',
          'Professional development budget',
          'Latest tech and tools',
          'Collaborative team environment'
        ]),
        contentType: 'json',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'careers',
        section: 'openings',
        contentKey: 'title',
        contentValue: 'Open Positions',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'careers',
        section: 'openings',
        contentKey: 'empty_state',
        contentValue: 'We don\'t have any open positions at the moment, but we\'re always interested in hearing from talented individuals. Send your resume to careers@posteds.net',
        contentType: 'text',
        language: 'en',
        isActive: true
      }
    ];

    // ==================== PRESS KIT PAGE ====================
    console.log('📄 Seeding Press Kit Page...');
    
    const pressContent = [
      {
        pageId: 'press',
        section: 'hero',
        contentKey: 'title',
        contentValue: 'Press Kit',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'press',
        section: 'hero',
        contentKey: 'subtitle',
        contentValue: 'Resources for journalists and media professionals',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'press',
        section: 'about',
        contentKey: 'title',
        contentValue: 'About Posteds',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'press',
        section: 'about',
        contentKey: 'description',
        contentValue: 'Posteds is an AI-powered social media management platform that helps businesses create, schedule, and optimize content across multiple social platforms including Facebook, Instagram, Twitter, LinkedIn, and more.',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'press',
        section: 'contact',
        contentKey: 'title',
        contentValue: 'Media Contact',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'press',
        section: 'contact',
        contentKey: 'email',
        contentValue: 'press@posteds.net',
        contentType: 'text',
        language: 'en',
        isActive: true
      }
    ];

    // ==================== HELP CENTER PAGE ====================
    console.log('📄 Seeding Help Center Page...');
    
    const helpContent = [
      {
        pageId: 'help',
        section: 'hero',
        contentKey: 'title',
        contentValue: 'Help Center',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'help',
        section: 'hero',
        contentKey: 'subtitle',
        contentValue: 'Find answers to common questions and get support',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'help',
        section: 'categories',
        contentKey: 'title',
        contentValue: 'Browse by Category',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'help',
        section: 'categories',
        contentKey: 'list',
        contentValue: JSON.stringify([
          { name: 'Getting Started', icon: 'rocket', count: 12 },
          { name: 'Account Management', icon: 'user', count: 8 },
          { name: 'Content Creation', icon: 'edit', count: 15 },
          { name: 'Scheduling Posts', icon: 'calendar', count: 10 },
          { name: 'Analytics', icon: 'bar-chart', count: 7 },
          { name: 'Billing & Plans', icon: 'credit-card', count: 9 },
          { name: 'Integrations', icon: 'link', count: 11 },
          { name: 'Troubleshooting', icon: 'alert-circle', count: 14 }
        ]),
        contentType: 'json',
        language: 'en',
        isActive: true
      }
    ];

    // ==================== DOCUMENTATION PAGE ====================
    console.log('📄 Seeding Documentation Page...');
    
    const docsContent = [
      {
        pageId: 'docs',
        section: 'hero',
        contentKey: 'title',
        contentValue: 'Documentation',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'docs',
        section: 'hero',
        contentKey: 'subtitle',
        contentValue: 'Complete guides and API references for developers',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'docs',
        section: 'sections',
        contentKey: 'list',
        contentValue: JSON.stringify([
          { title: 'Getting Started', description: 'Quick start guide for new users', link: '#getting-started' },
          { title: 'API Reference', description: 'Complete API documentation', link: '#api' },
          { title: 'SDKs & Libraries', description: 'Official SDKs and integration libraries', link: '#sdks' },
          { title: 'Webhooks', description: 'Real-time event notifications', link: '#webhooks' },
          { title: 'Authentication', description: 'OAuth 2.0 and API keys', link: '#auth' },
          { title: 'Rate Limits', description: 'API usage limits and best practices', link: '#limits' }
        ]),
        contentType: 'json',
        language: 'en',
        isActive: true
      }
    ];

    // ==================== TUTORIALS PAGE ====================
    console.log('📄 Seeding Tutorials Page...');
    
    const tutorialsContent = [
      {
        pageId: 'tutorials',
        section: 'hero',
        contentKey: 'title',
        contentValue: 'Video Tutorials',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'tutorials',
        section: 'hero',
        contentKey: 'subtitle',
        contentValue: 'Learn how to make the most of Posteds with step-by-step video guides',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'tutorials',
        section: 'content',
        contentKey: 'empty_state',
        contentValue: 'Video tutorials coming soon! Subscribe to our YouTube channel to be notified when new tutorials are available.',
        contentType: 'text',
        language: 'en',
        isActive: true
      }
    ];

    // ==================== PARTNERS PAGE ====================
    console.log('📄 Seeding Partners Page...');
    
    const partnersContent = [
      {
        pageId: 'partners',
        section: 'hero',
        contentKey: 'title',
        contentValue: 'Partner Program',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'partners',
        section: 'hero',
        contentKey: 'subtitle',
        contentValue: 'Grow your business with Posteds',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'partners',
        section: 'benefits',
        contentKey: 'title',
        contentValue: 'Partner Benefits',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'partners',
        section: 'benefits',
        contentKey: 'list',
        contentValue: JSON.stringify([
          'Revenue sharing opportunities',
          'Co-marketing initiatives',
          'Priority support',
          'Early access to new features',
          'Partner portal and resources',
          'Dedicated partner manager'
        ]),
        contentType: 'json',
        language: 'en',
        isActive: true
      }
    ];

    // ==================== AFFILIATES PAGE ====================
    console.log('📄 Seeding Affiliates Page...');
    
    const affiliatesContent = [
      {
        pageId: 'affiliates',
        section: 'hero',
        contentKey: 'title',
        contentValue: 'Affiliate Program',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'affiliates',
        section: 'hero',
        contentKey: 'subtitle',
        contentValue: 'Earn recurring commission by promoting Posteds',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'affiliates',
        section: 'commission',
        contentKey: 'title',
        contentValue: 'Commission Structure',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'affiliates',
        section: 'commission',
        contentKey: 'rate',
        contentValue: '30% recurring commission on all referrals',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'affiliates',
        section: 'features',
        contentKey: 'list',
        contentValue: JSON.stringify([
          'Easy-to-use referral dashboard',
          'Custom tracking links',
          'Real-time reporting',
          'Monthly payouts',
          'Marketing materials provided',
          'Dedicated affiliate support'
        ]),
        contentType: 'json',
        language: 'en',
        isActive: true
      }
    ];

    // ==================== COMMUNITY PAGE ====================
    console.log('📄 Seeding Community Page...');
    
    const communityContent = [
      {
        pageId: 'community',
        section: 'hero',
        contentKey: 'title',
        contentValue: 'Join Our Community',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'community',
        section: 'hero',
        contentKey: 'subtitle',
        contentValue: 'Connect with other Posteds users, share tips, and get help',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'community',
        section: 'platforms',
        contentKey: 'title',
        contentValue: 'Where to Find Us',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'community',
        section: 'platforms',
        contentKey: 'list',
        contentValue: JSON.stringify([
          { name: 'Discord Server', icon: 'message-circle', link: '#', members: '5,000+' },
          { name: 'Facebook Group', icon: 'facebook', link: '#', members: '3,000+' },
          { name: 'Twitter Community', icon: 'twitter', link: '#', members: '10,000+' },
          { name: 'LinkedIn Group', icon: 'linkedin', link: '#', members: '2,500+' }
        ]),
        contentType: 'json',
        language: 'en',
        isActive: true
      }
    ];

    // ==================== CASE STUDIES PAGE ====================
    console.log('📄 Seeding Case Studies Page...');
    
    const caseStudiesContent = [
      {
        pageId: 'case-studies',
        section: 'hero',
        contentKey: 'title',
        contentValue: 'Success Stories',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'case-studies',
        section: 'hero',
        contentKey: 'subtitle',
        contentValue: 'See how brands are growing with Posteds',
        contentType: 'text',
        language: 'en',
        isActive: true
      },
      {
        pageId: 'case-studies',
        section: 'content',
        contentKey: 'empty_state',
        contentValue: 'Case studies coming soon! We\'re working with our customers to share their success stories.',
        contentType: 'text',
        language: 'en',
        isActive: true
      }
    ];

    // Combine all content
    const allContent = [
      ...aboutContent,
      ...blogContent,
      ...careersContent,
      ...pressContent,
      ...helpContent,
      ...docsContent,
      ...tutorialsContent,
      ...partnersContent,
      ...affiliatesContent,
      ...communityContent,
      ...caseStudiesContent
    ];

    // Create all content items
    for (const item of allContent) {
      await prisma.pageContent.upsert({
        where: {
          pageId_section_contentKey_language: {
            pageId: item.pageId,
            section: item.section,
            contentKey: item.contentKey,
            language: item.language
          }
        },
        update: {
          contentValue: item.contentValue,
          contentType: item.contentType,
          isActive: item.isActive
        },
        create: item
      });
    }

    console.log('\n✅ Footer Pages content seeded successfully!');
    console.log(`   📄 About Us: ${aboutContent.length} items`);
    console.log(`   📄 Blog: ${blogContent.length} items`);
    console.log(`   📄 Careers: ${careersContent.length} items`);
    console.log(`   📄 Press Kit: ${pressContent.length} items`);
    console.log(`   📄 Help Center: ${helpContent.length} items`);
    console.log(`   📄 Documentation: ${docsContent.length} items`);
    console.log(`   📄 Tutorials: ${tutorialsContent.length} items`);
    console.log(`   📄 Partners: ${partnersContent.length} items`);
    console.log(`   📄 Affiliates: ${affiliatesContent.length} items`);
    console.log(`   📄 Community: ${communityContent.length} items`);
    console.log(`   📄 Case Studies: ${caseStudiesContent.length} items`);
    console.log(`   📊 Total: ${allContent.length} content items\n`);

  } catch (error) {
    console.error('❌ Error seeding footer pages content:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedFooterPages()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
