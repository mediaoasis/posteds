const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// SEO Configuration (matching seo.config.ts)
const seoConfig = {
  // Public Pages
  home: {
    title: 'Posteds - AI-Powered Social Media Management Platform',
    description: 'Transform your social media presence with Posteds. AI-powered content generation, scheduling, and analytics for Twitter, Facebook, and Instagram. Start your 7-day free trial today.',
    keywords: 'social media management, AI content generation, Twitter automation, Instagram scheduler, Facebook posts, brand management, content strategy, social media analytics, post scheduling',
    ogType: 'website',
    twitterCard: 'summary_large_image',
    ogImage: '/og-image.png'
  },
  
  about: {
    title: 'About Posteds - Our Mission & Vision',
    description: 'Learn about Posteds, the AI-powered platform revolutionizing social media management. Discover our mission to empower brands with intelligent automation and data-driven insights.',
    keywords: 'about Posteds, company mission, AI social media, platform vision, brand automation, team',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  pricing: {
    title: 'Pricing Plans - Posteds',
    description: 'Choose the perfect plan for your brand. From free tier to enterprise solutions. Transparent pricing with AI-powered features, unlimited scheduling, and premium analytics.',
    keywords: 'pricing plans, subscription, free trial, pro plan, business plan, enterprise, social media pricing, affordable automation',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  features: {
    title: 'Features - AI-Powered Social Media Tools',
    description: 'Explore Posteds features: AI content generation, multi-platform scheduling, brand DNA analysis, performance analytics, media library, and automated posting.',
    keywords: 'features, AI content tools, social media features, automation tools, analytics dashboard, content calendar, brand strategy',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  contact: {
    title: 'Contact Us - Get in Touch with Posteds',
    description: 'Have questions? Contact Posteds support team. Get help with setup, billing, features, or partnerships. We\'re here to help you succeed.',
    keywords: 'contact support, customer service, help desk, email support, get in touch, support team',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  faq: {
    title: 'FAQ - Frequently Asked Questions',
    description: 'Find answers to common questions about Posteds. Learn about features, pricing, integrations, security, and how to get started with AI-powered social media management.',
    keywords: 'FAQ, frequently asked questions, help, support, how to, tutorials, troubleshooting, guides',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  languages: {
    title: 'Multi-Language Support - Posteds',
    description: 'Posteds supports 12+ languages including English, Spanish, Arabic, French, German, and more. Manage your global social media presence with localized AI content generation.',
    keywords: 'multi-language, language support, localization, international, global, translation, multilingual platform',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  // Policy Pages
  terms: {
    title: 'Terms of Service - Posteds',
    description: 'Read Posteds Terms of Service. Understand your rights and responsibilities when using our AI-powered social media management platform.',
    keywords: 'terms of service, user agreement, legal terms, platform rules, conditions',
    ogType: 'article',
    ogImage: '/og-image.png'
  },

  privacy: {
    title: 'Privacy Policy - How We Protect Your Data',
    description: 'Posteds Privacy Policy. Learn how we collect, use, and protect your personal data and social media credentials. GDPR and CCPA compliant.',
    keywords: 'privacy policy, data protection, GDPR, CCPA, security, data privacy, user data',
    ogType: 'article',
    ogImage: '/og-image.png'
  },

  cookies: {
    title: 'Cookie Policy - Posteds',
    description: 'Understand how Posteds uses cookies and tracking technologies to enhance your experience and provide personalized services.',
    keywords: 'cookie policy, cookies, tracking, analytics, consent, privacy',
    ogType: 'article',
    ogImage: '/og-image.png'
  },

  gdpr: {
    title: 'GDPR Compliance - Data Rights & Protection',
    description: 'Posteds is GDPR compliant. Learn about your data rights, how we process EU user data, and our commitment to data protection.',
    keywords: 'GDPR, data protection, EU compliance, data rights, privacy rights, user rights',
    ogType: 'article',
    ogImage: '/og-image.png'
  },

  'acceptable-use': {
    title: 'Acceptable Use Policy - Platform Guidelines',
    description: 'Posteds Acceptable Use Policy. Learn about prohibited activities, content guidelines, and responsible platform usage.',
    keywords: 'acceptable use, platform guidelines, content policy, prohibited content, usage rules',
    ogType: 'article',
    ogImage: '/og-image.png'
  },

  security: {
    title: 'Security Policy - Protecting Your Data',
    description: 'Learn about Posteds security measures. Enterprise-grade encryption, secure API connections, and best practices for protecting your social media accounts.',
    keywords: 'security policy, data security, encryption, protection, cybersecurity, safe platform',
    ogType: 'article',
    ogImage: '/og-image.png'
  },

  // Authentication Pages
  login: {
    title: 'Login - Access Your Posteds Dashboard',
    description: 'Sign in to your Posteds account. Access your dashboard, scheduled posts, analytics, and AI-powered content generation tools.',
    keywords: 'login, sign in, access account, dashboard login, user login',
    ogType: 'website',
    ogImage: '/login-og.png'
  },

  signup: {
    title: 'Sign Up - Start Your Free Trial Today',
    description: 'Create your Posteds account and start your 7-day free trial. No credit card required. Get instant access to AI-powered social media management.',
    keywords: 'sign up, register, create account, free trial, get started, new account',
    ogType: 'website',
    ogImage: '/signup-og.png'
  },

  // Dashboard Pages
  dashboard: {
    title: 'Dashboard - Overview & Analytics',
    description: 'Your Posteds dashboard. View post performance, upcoming schedules, credit usage, and key metrics across all social media platforms.',
    keywords: 'dashboard, overview, analytics, performance metrics, social media stats',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  'brand-dna': {
    title: 'Brand DNA - Define Your Brand Identity',
    description: 'Configure your Brand DNA to power AI content generation. Define your brand voice, values, target audience, and content style for personalized posts.',
    keywords: 'brand DNA, brand identity, brand voice, content strategy, brand guidelines, AI personalization',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  'content-strategist': {
    title: 'Content Strategist - AI-Powered Ideas',
    description: 'Generate strategic content ideas with AI. Get topic suggestions, content pillars, and campaign strategies tailored to your brand and audience.',
    keywords: 'content strategy, content ideas, AI strategist, content planning, topic generation, campaign ideas',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  'content-engine': {
    title: 'Content Engine - Create AI Posts',
    description: 'Create engaging social media posts with AI. Generate text, images, and hashtags optimized for Twitter, Facebook, and Instagram.',
    keywords: 'content creation, AI posts, generate content, social media posts, AI writing, image generation',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  calendar: {
    title: 'Content Calendar - Schedule & Manage Posts',
    description: 'Visualize and manage your content calendar. Schedule posts across platforms, drag-and-drop rescheduling, and calendar view of your social media strategy.',
    keywords: 'content calendar, post scheduling, schedule posts, calendar view, content planning, social media calendar',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  media: {
    title: 'Media Library - Manage Your Assets',
    description: 'Organize and manage your media assets. Upload images, videos, and GIFs. Access your content library for quick post creation.',
    keywords: 'media library, image library, video storage, media assets, content assets, file management',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  analytics: {
    title: 'Analytics - Performance Insights',
    description: 'Track your social media performance. View engagement metrics, follower growth, post analytics, and ROI insights across all platforms.',
    keywords: 'social media analytics, performance metrics, engagement stats, ROI tracking, analytics dashboard, insights',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  monetization: {
    title: 'Monetization - Upgrade Your Plan',
    description: 'Upgrade to unlock premium features. Access higher credit limits, advanced analytics, priority support, and unlimited AI-generated content.',
    keywords: 'monetization, upgrade plan, premium features, pricing tiers, subscription plans, unlock features',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  connections: {
    title: 'Social Connections - Link Your Accounts',
    description: 'Connect your social media accounts. Securely link Twitter, Facebook, and Instagram to start publishing with Posteds.',
    keywords: 'social connections, connect accounts, link social media, OAuth integration, account linking',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  profile: {
    title: 'Profile Settings - Manage Your Account',
    description: 'Manage your Posteds profile. Update personal information, change password, configure notifications, and account preferences.',
    keywords: 'profile settings, account settings, user profile, preferences, account management',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  credits: {
    title: 'Credits - Manage Your Usage',
    description: 'View and manage your credit usage. Track AI generations, image creations, and post publications. Purchase additional credits as needed.',
    keywords: 'credits, usage, credit balance, purchase credits, credit management, billing',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  // Admin Pages (noindex)
  'admin-login': {
    title: 'Admin Login - Posteds',
    description: 'Admin access to Posteds. Restricted area for authorized administrators only.',
    keywords: 'admin login, administrator, restricted access, admin panel',
    ogType: 'website',
    ogImage: '/og-image.png',
    noindex: true
  },

  'admin-posts': {
    title: 'Admin - Manage All Posts',
    description: 'Admin dashboard to manage all user posts across the platform.',
    keywords: 'admin posts, manage posts, platform management',
    ogType: 'website',
    ogImage: '/og-image.png',
    noindex: true
  },

  'admin-users': {
    title: 'Admin - User Management',
    description: 'Admin dashboard to manage users, permissions, and account settings.',
    keywords: 'admin users, user management, account administration',
    ogType: 'website',
    ogImage: '/og-image.png',
    noindex: true
  },

  'admin-content': {
    title: 'Admin - Content Management System',
    description: 'Admin CMS to manage website content, pages, and dynamic content.',
    keywords: 'admin CMS, content management, page editor',
    ogType: 'website',
    ogImage: '/og-image.png',
    noindex: true
  },

  'admin-contacts': {
    title: 'Admin - Contacts & Newsletter',
    description: 'Admin dashboard to manage contact form submissions and newsletter subscribers.',
    keywords: 'admin contacts, contact management, newsletter subscribers',
    ogType: 'website',
    ogImage: '/og-image.png',
    noindex: true
  },

  documentation: {
    title: 'API Documentation - Developer Guide',
    description: 'Complete API documentation for Posteds. Integrate social media management into your applications with our RESTful API.',
    keywords: 'API documentation, developer guide, API reference, REST API, integration guide, API endpoints',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  // Footer Pages
  blog: {
    title: 'Blog - Social Media Tips & Insights',
    description: 'Read the latest articles on social media marketing, AI content creation, brand strategy, and platform updates from Posteds.',
    keywords: 'blog, articles, social media tips, marketing insights, content strategy, platform updates',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  careers: {
    title: 'Careers - Join Posteds Team',
    description: 'Join the Posteds team. Explore career opportunities in AI, social media technology, and innovation. Build the future of brand management.',
    keywords: 'careers, jobs, hiring, employment, job opportunities, team positions',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  press: {
    title: 'Press & Media - Posteds News',
    description: 'Press releases, media coverage, and news about Posteds. Download brand assets and media kit.',
    keywords: 'press releases, media coverage, news, press kit, brand assets, media kit',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  help: {
    title: 'Help Center - Support & Guides',
    description: 'Get help with Posteds. Browse tutorials, guides, and documentation to make the most of your social media management.',
    keywords: 'help center, support, tutorials, guides, documentation, how-to, learning',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  docs: {
    title: 'Documentation - Complete Platform Guide',
    description: 'Comprehensive documentation for Posteds. Learn about features, best practices, integrations, and advanced usage.',
    keywords: 'documentation, user guide, manual, platform guide, feature documentation',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  tutorials: {
    title: 'Tutorials - Step-by-Step Guides',
    description: 'Learn Posteds with video tutorials and step-by-step guides. Master content creation, scheduling, and analytics.',
    keywords: 'tutorials, video guides, step-by-step, learning resources, training, courses',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  partners: {
    title: 'Partners - Collaborate with Posteds',
    description: 'Become a Posteds partner. Explore partnership opportunities, integrations, and collaborative ventures.',
    keywords: 'partners, partnerships, collaboration, integrations, business partners',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  affiliates: {
    title: 'Affiliate Program - Earn with Posteds',
    description: 'Join the Posteds affiliate program. Earn commissions by referring customers to our AI-powered social media platform.',
    keywords: 'affiliate program, earn commissions, referral program, partnerships, make money',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  community: {
    title: 'Community - Join the Posteds Community',
    description: 'Connect with other Posteds users. Share tips, get support, and learn from the community of social media professionals.',
    keywords: 'community, user community, forum, social network, user group, discussions',
    ogType: 'website',
    ogImage: '/og-image.png'
  },

  'case-studies': {
    title: 'Case Studies - Success Stories',
    description: 'Read how brands succeed with Posteds. Real customer stories, results, and strategies from businesses like yours.',
    keywords: 'case studies, success stories, customer stories, testimonials, results, ROI',
    ogType: 'website',
    ogImage: '/og-image.png'
  }
};

async function seedSEO() {
  console.log('🔍 Starting SEO seed for all languages...');

  const languages = ['en', 'ar', 'es'];
  let created = 0;
  let updated = 0;
  let failed = 0;

  for (const [pageId, seo] of Object.entries(seoConfig)) {
    for (const language of languages) {
      try {
        const result = await prisma.pageContent.upsert({
          where: {
            pageId_section_contentKey_language: {
              pageId,
              section: 'seo',
              contentKey: 'metadata',
              language
          }
        },
        update: {
          seoTitle: seo.title,
          seoDescription: seo.description,
          seoKeywords: seo.keywords,
          seoOgImage: seo.ogImage || '/og-image.png',
          seoOgType: seo.ogType || 'website',
          seoTwitterCard: seo.twitterCard || 'summary_large_image',
          seoNoindex: seo.noindex || false,
          contentValue: 'SEO metadata for this page',
          contentType: 'text',
          isActive: true,
          updatedAt: new Date()
        },
        create: {
          pageId,
          section: 'seo',
          contentKey: 'metadata',
          contentValue: 'SEO metadata for this page',
          contentType: 'text',
          language,
          seoTitle: seo.title,
          seoDescription: seo.description,
          seoKeywords: seo.keywords,
          seoOgImage: seo.ogImage || '/og-image.png',
          seoOgType: seo.ogType || 'website',
          seoTwitterCard: seo.twitterCard || 'summary_large_image',
          seoNoindex: seo.noindex || false,
          isActive: true
        }
      });

      if (result.createdAt.getTime() === result.updatedAt.getTime()) {
        created++;
        console.log(`  ✅ Created SEO for: ${pageId} (${language})`);
      } else {
        updated++;
        console.log(`  ♻️  Updated SEO for: ${pageId} (${language})`);
      }
    } catch (error) {
      failed++;
      console.error(`  ❌ Failed to seed SEO for ${pageId} (${language}):`, error.message);
    }
    }
  }

  console.log('\n📊 SEO Seed Summary:');
  console.log(`  ✅ Created: ${created}`);
  console.log(`  ♻️  Updated: ${updated}`);
  console.log(`  ❌ Failed: ${failed}`);
  console.log(`  📄 Total entries: ${Object.keys(seoConfig).length * 3} (${Object.keys(seoConfig).length} pages × 3 languages)`);
}

async function main() {
  try {
    await seedSEO();
    console.log('\n✨ SEO seed completed successfully!');
  } catch (error) {
    console.error('❌ SEO seed failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
