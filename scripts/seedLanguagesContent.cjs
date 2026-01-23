const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const languagesContent = [
  // Header Section
  {
    pageId: 'languages',
    section: 'header',
    contentKey: 'title',
    contentValue: 'Global',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'languages',
    section: 'header',
    contentKey: 'title_suffix',
    contentValue: 'Language Support',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  {
    pageId: 'languages',
    section: 'header',
    contentKey: 'subtitle',
    contentValue: 'Connect with audiences worldwide in their native language. Posteds supports 12+ languages for both interface and content creation.',
    contentType: 'text',
    language: 'en',
    isActive: true
  },
  
  // Features
  {
    pageId: 'languages',
    section: 'features',
    contentKey: 'items',
    contentValue: JSON.stringify([
      {
        icon: 'Globe',
        title: 'Multi-Language Interface',
        description: 'Switch between languages seamlessly with our intuitive language selector. All UI elements are fully translated.'
      },
      {
        icon: 'Zap',
        title: 'AI Content Generation',
        description: 'Generate social media content in any supported language with context-aware AI that understands cultural nuances.'
      },
      {
        icon: 'Users',
        title: 'Global Audience Reach',
        description: 'Create and schedule posts in multiple languages to engage with diverse audiences across different markets.'
      },
      {
        icon: 'TrendingUp',
        title: 'Localized Analytics',
        description: 'View performance metrics and insights in your preferred language with culturally relevant benchmarks.'
      }
    ]),
    contentType: 'json',
    language: 'en',
    isActive: true
  },
  
  // Languages
  {
    pageId: 'languages',
    section: 'languages',
    contentKey: 'items',
    contentValue: JSON.stringify([
      { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸', status: 'Available' },
      { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', status: 'Available' },
      { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', status: 'Available' },
      { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷', status: 'Available' },
      { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', status: 'Available' },
      { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', status: 'Available' },
      { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹', status: 'Available' },
      { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳', status: 'Available' },
      { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', status: 'Available' },
      { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷', status: 'Available' },
      { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', status: 'Available' },
      { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', status: 'Available' }
    ]),
    contentType: 'json',
    language: 'en',
    isActive: true
  }
];

async function main() {
  console.log('Seeding Languages content...');
  
  for (const item of languagesContent) {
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
  
  console.log('Languages content seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
