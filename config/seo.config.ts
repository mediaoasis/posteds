// SEO Configuration for all pages in Posteds

export interface PageSEO {
  title: string;
  description: string;
  keywords: string;
  ogImage?: string;
  ogType?: string;
  twitterCard?: 'summary' | 'summary_large_image';
}

export const seoConfig: Record<string, PageSEO> = {
  // Public Pages
  home: {
    title: 'Posteds - AI-Powered Social Media Management Platform',
    description: 'Transform your social media presence with Posteds. AI-powered content generation, scheduling, and analytics for Twitter, Facebook, and Instagram. Start your 7-day free trial today.',
    keywords: 'social media management, AI content generation, Twitter automation, Instagram scheduler, Facebook posts, brand management, content strategy, social media analytics, post scheduling',
    ogType: 'website',
    twitterCard: 'summary_large_image'
  },
  
  about: {
    title: 'About Posteds - Our Mission & Vision',
    description: 'Learn about Posteds, the AI-powered platform revolutionizing social media management. Discover our mission to empower brands with intelligent automation and data-driven insights.',
    keywords: 'about Posteds, company mission, AI social media, platform vision, brand automation, team',
    ogType: 'website'
  },

  pricing: {
    title: 'Pricing Plans - Posteds',
    description: 'Choose the perfect plan for your brand. From free tier to enterprise solutions. Transparent pricing with AI-powered features, unlimited scheduling, and premium analytics.',
    keywords: 'pricing plans, subscription, free trial, pro plan, business plan, enterprise, social media pricing, affordable automation',
    ogType: 'website'
  },

  features: {
    title: 'Features - AI-Powered Social Media Tools',
    description: 'Explore Posteds features: AI content generation, multi-platform scheduling, brand DNA analysis, performance analytics, media library, and automated posting.',
    keywords: 'features, AI content tools, social media features, automation tools, analytics dashboard, content calendar, brand strategy',
    ogType: 'website'
  },

  contact: {
    title: 'Contact Us - Get in Touch with Posteds',
    description: 'Have questions? Contact Posteds support team. Get help with setup, billing, features, or partnerships. We\'re here to help you succeed.',
    keywords: 'contact support, customer service, help desk, email support, get in touch, support team',
    ogType: 'website'
  },

  faq: {
    title: 'FAQ - Frequently Asked Questions',
    description: 'Find answers to common questions about Posteds. Learn about features, pricing, integrations, security, and how to get started with AI-powered social media management.',
    keywords: 'FAQ, frequently asked questions, help, support, how to, tutorials, troubleshooting, guides',
    ogType: 'website'
  },

  languages: {
    title: 'Multi-Language Support - Posteds',
    description: 'Posteds supports 12+ languages including English, Spanish, Arabic, French, German, and more. Manage your global social media presence with localized AI content generation.',
    keywords: 'multi-language, language support, localization, international, global, translation, multilingual platform',
    ogType: 'website'
  },

  // Policy Pages
  terms: {
    title: 'Terms of Service - Posteds',
    description: 'Read Posteds Terms of Service. Understand your rights and responsibilities when using our AI-powered social media management platform.',
    keywords: 'terms of service, user agreement, legal terms, platform rules, conditions',
    ogType: 'article'
  },

  privacy: {
    title: 'Privacy Policy - How We Protect Your Data',
    description: 'Posteds Privacy Policy. Learn how we collect, use, and protect your personal data and social media credentials. GDPR and CCPA compliant.',
    keywords: 'privacy policy, data protection, GDPR, CCPA, security, data privacy, user data',
    ogType: 'article'
  },

  cookies: {
    title: 'Cookie Policy - Posteds',
    description: 'Understand how Posteds uses cookies and tracking technologies to enhance your experience and provide personalized services.',
    keywords: 'cookie policy, cookies, tracking, analytics, consent, privacy',
    ogType: 'article'
  },

  gdpr: {
    title: 'GDPR Compliance - Data Rights & Protection',
    description: 'Posteds is GDPR compliant. Learn about your data rights, how we process EU user data, and our commitment to data protection.',
    keywords: 'GDPR, data protection, EU compliance, data rights, privacy rights, user rights',
    ogType: 'article'
  },

  'acceptable-use': {
    title: 'Acceptable Use Policy - Platform Guidelines',
    description: 'Posteds Acceptable Use Policy. Learn about prohibited activities, content guidelines, and responsible platform usage.',
    keywords: 'acceptable use, platform guidelines, content policy, prohibited content, usage rules',
    ogType: 'article'
  },

  security: {
    title: 'Security Policy - Protecting Your Data',
    description: 'Learn about Posteds security measures. Enterprise-grade encryption, secure API connections, and best practices for protecting your social media accounts.',
    keywords: 'security policy, data security, encryption, protection, cybersecurity, safe platform',
    ogType: 'article'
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
    ogType: 'website'
  },

  'brand-dna': {
    title: 'Brand DNA - Define Your Brand Identity',
    description: 'Configure your Brand DNA to power AI content generation. Define your brand voice, values, target audience, and content style for personalized posts.',
    keywords: 'brand DNA, brand identity, brand voice, content strategy, brand guidelines, AI personalization',
    ogType: 'website'
  },

  'content-strategist': {
    title: 'Content Strategist - AI-Powered Ideas',
    description: 'Generate strategic content ideas with AI. Get topic suggestions, content pillars, and campaign strategies tailored to your brand and audience.',
    keywords: 'content strategy, content ideas, AI strategist, content planning, topic generation, campaign ideas',
    ogType: 'website'
  },

  'content-engine': {
    title: 'Content Engine - Create AI Posts',
    description: 'Create engaging social media posts with AI. Generate text, images, and hashtags optimized for Twitter, Facebook, and Instagram.',
    keywords: 'content creation, AI posts, generate content, social media posts, AI writing, image generation',
    ogType: 'website'
  },

  calendar: {
    title: 'Content Calendar - Schedule & Manage Posts',
    description: 'Visualize and manage your content calendar. Schedule posts across platforms, drag-and-drop rescheduling, and calendar view of your social media strategy.',
    keywords: 'content calendar, post scheduling, schedule posts, calendar view, content planning, social media calendar',
    ogType: 'website'
  },

  media: {
    title: 'Media Library - Manage Your Assets',
    description: 'Organize and manage your media assets. Upload images, videos, and GIFs. Access your content library for quick post creation.',
    keywords: 'media library, image library, video storage, media assets, content assets, file management',
    ogType: 'website'
  },

  analytics: {
    title: 'Analytics - Performance Insights',
    description: 'Track your social media performance. View engagement metrics, follower growth, post analytics, and ROI insights across all platforms.',
    keywords: 'social media analytics, performance metrics, engagement stats, ROI tracking, analytics dashboard, insights',
    ogType: 'website'
  },

  monetization: {
    title: 'Monetization - Upgrade Your Plan',
    description: 'Upgrade to unlock premium features. Access higher credit limits, advanced analytics, priority support, and unlimited AI-generated content.',
    keywords: 'monetization, upgrade plan, premium features, pricing tiers, subscription plans, unlock features',
    ogType: 'website'
  },

  connections: {
    title: 'Social Connections - Link Your Accounts',
    description: 'Connect your social media accounts. Securely link Twitter, Facebook, and Instagram to start publishing with Posteds.',
    keywords: 'social connections, connect accounts, link social media, OAuth integration, account linking',
    ogType: 'website'
  },

  profile: {
    title: 'Profile Settings - Manage Your Account',
    description: 'Manage your Posteds profile. Update personal information, change password, configure notifications, and account preferences.',
    keywords: 'profile settings, account settings, user profile, preferences, account management',
    ogType: 'website'
  },

  credits: {
    title: 'Credits - Manage Your Usage',
    description: 'View and manage your credit usage. Track AI generations, image creations, and post publications. Purchase additional credits as needed.',
    keywords: 'credits, usage, credit balance, purchase credits, credit management, billing',
    ogType: 'website'
  },

  // Admin Pages (noindex)
  'admin-login': {
    title: 'Admin Login - Posteds',
    description: 'Admin access to Posteds. Restricted area for authorized administrators only.',
    keywords: 'admin login, administrator, restricted access, admin panel',
    ogType: 'website'
  },

  'admin-posts': {
    title: 'Admin - Manage All Posts',
    description: 'Admin dashboard to manage all user posts across the platform.',
    keywords: 'admin posts, manage posts, platform management',
    ogType: 'website'
  },

  'admin-users': {
    title: 'Admin - User Management',
    description: 'Admin dashboard to manage users, permissions, and account settings.',
    keywords: 'admin users, user management, account administration',
    ogType: 'website'
  },

  'admin-content': {
    title: 'Admin - Content Management System',
    description: 'Admin CMS to manage website content, pages, and dynamic content.',
    keywords: 'admin CMS, content management, page editor',
    ogType: 'website'
  },

  'admin-contacts': {
    title: 'Admin - Contacts & Newsletter',
    description: 'Admin dashboard to manage contact form submissions and newsletter subscribers.',
    keywords: 'admin contacts, contact management, newsletter subscribers',
    ogType: 'website'
  },

  documentation: {
    title: 'API Documentation - Developer Guide',
    description: 'Complete API documentation for Posteds. Integrate social media management into your applications with our RESTful API.',
    keywords: 'API documentation, developer guide, API reference, REST API, integration guide, API endpoints',
    ogType: 'website'
  },

  // Footer Pages
  blog: {
    title: 'Blog - Social Media Tips & Insights',
    description: 'Read the latest articles on social media marketing, AI content creation, brand strategy, and platform updates from Posteds.',
    keywords: 'blog, articles, social media tips, marketing insights, content strategy, platform updates',
    ogType: 'website'
  },

  careers: {
    title: 'Careers - Join Posteds Team',
    description: 'Join the Posteds team. Explore career opportunities in AI, social media technology, and innovation. Build the future of brand management.',
    keywords: 'careers, jobs, hiring, employment, job opportunities, team positions',
    ogType: 'website'
  },

  press: {
    title: 'Press & Media - Posteds News',
    description: 'Press releases, media coverage, and news about Posteds. Download brand assets and media kit.',
    keywords: 'press releases, media coverage, news, press kit, brand assets, media kit',
    ogType: 'website'
  },

  help: {
    title: 'Help Center - Support & Guides',
    description: 'Get help with Posteds. Browse tutorials, guides, and documentation to make the most of your social media management.',
    keywords: 'help center, support, tutorials, guides, documentation, how-to, learning',
    ogType: 'website'
  },

  docs: {
    title: 'Documentation - Complete Platform Guide',
    description: 'Comprehensive documentation for Posteds. Learn about features, best practices, integrations, and advanced usage.',
    keywords: 'documentation, user guide, manual, platform guide, feature documentation',
    ogType: 'website'
  },

  tutorials: {
    title: 'Tutorials - Step-by-Step Guides',
    description: 'Learn Posteds with video tutorials and step-by-step guides. Master content creation, scheduling, and analytics.',
    keywords: 'tutorials, video guides, step-by-step, learning resources, training, courses',
    ogType: 'website'
  },

  partners: {
    title: 'Partners - Collaborate with Posteds',
    description: 'Become a Posteds partner. Explore partnership opportunities, integrations, and collaborative ventures.',
    keywords: 'partners, partnerships, collaboration, integrations, business partners',
    ogType: 'website'
  },

  affiliates: {
    title: 'Affiliate Program - Earn with Posteds',
    description: 'Join the Posteds affiliate program. Earn commissions by referring customers to our AI-powered social media platform.',
    keywords: 'affiliate program, earn commissions, referral program, partnerships, make money',
    ogType: 'website'
  },

  community: {
    title: 'Community - Join the Posteds Community',
    description: 'Connect with other Posteds users. Share tips, get support, and learn from the community of social media professionals.',
    keywords: 'community, user community, forum, social network, user group, discussions',
    ogType: 'website'
  },

  'case-studies': {
    title: 'Case Studies - Success Stories',
    description: 'Read how brands succeed with Posteds. Real customer stories, results, and strategies from businesses like yours.',
    keywords: 'case studies, success stories, customer stories, testimonials, results, ROI',
    ogType: 'website'
  }
};

// Helper function to get SEO config by page (now fetches from database)
export const getSEOConfig = async (page: string, language: string = 'en'): Promise<PageSEO> => {
  try {
    const response = await fetch(`/api/seo/${page}?language=${language}`);
    if (response.ok) {
      const data = await response.json();
      return {
        title: data.seoTitle,
        description: data.seoDescription,
        keywords: data.seoKeywords,
        ogImage: data.seoOgImage,
        ogType: data.seoOgType,
        twitterCard: data.seoTwitterCard
      };
    }
  } catch (error) {
    console.warn(`Failed to fetch SEO for ${page}, using fallback`);
  }
  
  // Fallback to hardcoded config if API fails
  return seoConfig[page] || seoConfig.home;
};

// Synchronous version for immediate use (uses hardcoded config)
export const getSEOConfigSync = (page: string): PageSEO => {
  return seoConfig[page] || seoConfig.home;
};

// Default fallback SEO
export const defaultSEO: PageSEO = {
  title: 'Posteds - AI-Powered Social Media Management',
  description: 'Revolutionize your social media with AI-powered content generation, scheduling, and analytics. Manage Twitter, Facebook, and Instagram from one platform.',
  keywords: 'social media management, AI content, automation, brand management, social media tools'
};

