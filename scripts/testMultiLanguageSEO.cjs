const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testMultiLanguageSEO() {
  console.log('🧪 Testing Multi-Language SEO System\n');
  console.log('═'.repeat(70));

  try {
    // Test 1: Check if SEO data exists for all languages
    console.log('\n📊 Test 1: Checking SEO data for all languages...');
    const languages = ['en', 'ar', 'es'];
    const testPages = ['home', 'about', 'pricing'];

    for (const page of testPages) {
      console.log(`\n  Testing page: ${page}`);
      for (const lang of languages) {
        const seoData = await prisma.pageContent.findFirst({
          where: {
            pageId: page,
            language: lang,
            section: 'seo',
            seoTitle: { not: null }
          },
          select: {
            seoTitle: true,
            seoDescription: true,
            language: true
          }
        });

        if (seoData) {
          console.log(`    ✅ ${lang}: "${seoData.seoTitle.substring(0, 50)}..."`);
        } else {
          console.log(`    ❌ ${lang}: Missing SEO data`);
        }
      }
    }

    // Test 2: Check total counts
    console.log('\n\n📈 Test 2: SEO Statistics...');
    const totalSEO = await prisma.pageContent.count({
      where: { section: 'seo', seoTitle: { not: null } }
    });

    const uniquePages = await prisma.pageContent.groupBy({
      by: ['pageId'],
      where: { section: 'seo' },
      _count: true
    });

    const languageCount = await prisma.pageContent.groupBy({
      by: ['language'],
      where: { section: 'seo' },
      _count: true
    });

    console.log(`  Total SEO entries: ${totalSEO}`);
    console.log(`  Unique pages: ${uniquePages.length}`);
    console.log(`  Languages:`);
    languageCount.forEach(l => {
      console.log(`    - ${l.language}: ${l._count} pages`);
    });

    // Test 3: Simulate API call for different languages
    console.log('\n\n🌐 Test 3: Simulating API calls...');
    
    for (const lang of languages) {
      const homeSEO = await prisma.pageContent.findFirst({
        where: {
          pageId: 'home',
          language: lang,
          section: 'seo',
          seoTitle: { not: null }
        },
        select: {
          seoTitle: true,
          seoDescription: true,
          seoKeywords: true
        }
      });

      if (homeSEO) {
        console.log(`\n  GET /api/seo/home?language=${lang}`);
        console.log(`  ✅ Title: ${homeSEO.seoTitle}`);
        console.log(`  ✅ Description: ${homeSEO.seoDescription.substring(0, 80)}...`);
        console.log(`  ✅ Keywords: ${homeSEO.seoKeywords.substring(0, 60)}...`);
      } else {
        console.log(`\n  GET /api/seo/home?language=${lang}`);
        console.log(`  ❌ No data found`);
      }
    }

    // Test 4: Check for language consistency
    console.log('\n\n🔄 Test 4: Language consistency check...');
    
    const enPages = await prisma.pageContent.findMany({
      where: { language: 'en', section: 'seo' },
      select: { pageId: true }
    });

    const enPageIds = enPages.map(p => p.pageId);
    
    for (const lang of ['ar', 'es']) {
      const langPages = await prisma.pageContent.findMany({
        where: { language: lang, section: 'seo' },
        select: { pageId: true }
      });
      
      const langPageIds = langPages.map(p => p.pageId);
      const missingPages = enPageIds.filter(id => !langPageIds.includes(id));
      
      if (missingPages.length === 0) {
        console.log(`  ✅ ${lang}: All ${enPages.length} pages have SEO data`);
      } else {
        console.log(`  ⚠️  ${lang}: Missing ${missingPages.length} pages: ${missingPages.join(', ')}`);
      }
    }

    // Test 5: Admin panel endpoints simulation
    console.log('\n\n🔐 Test 5: Admin endpoints simulation...');
    
    // Simulate GET request
    const adminGetTest = await prisma.pageContent.findFirst({
      where: {
        pageId: 'about',
        language: 'ar',
        section: 'seo',
        seoTitle: { not: null }
      }
    });

    console.log(`  GET /api/admin/seo/about?language=ar`);
    if (adminGetTest) {
      console.log(`  ✅ Returns: Arabic SEO data for About page`);
      console.log(`     Title: ${adminGetTest.seoTitle}`);
    } else {
      console.log(`  ❌ No data returned`);
    }

    console.log('\n' + '═'.repeat(70));
    console.log('\n✅ Multi-Language SEO System Test Complete!\n');

    return true;
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

// Run test
if (require.main === module) {
  testMultiLanguageSEO()
    .then(success => process.exit(success ? 0 : 1))
    .catch(error => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { testMultiLanguageSEO };
