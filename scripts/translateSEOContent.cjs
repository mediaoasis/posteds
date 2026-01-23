const { PrismaClient } = require('@prisma/client');
require('dotenv').config({ path: '.env.local' });

const prisma = new PrismaClient();

const LANGUAGES = {
  ar: 'Arabic',
  es: 'Spanish'
};

async function translateText(text, targetLanguage) {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Translate the following text to ${targetLanguage}. Maintain the same tone, style, and SEO optimization. Only return the translated text, no explanations.\n\n${text}`
            }]
          }]
        })
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error(`API Error: ${response.status}`, errorData);
      return text;
    }

    const data = await response.json();
    
    // Check if response has expected structure
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content || !data.candidates[0].content.parts || !data.candidates[0].content.parts[0]) {
      console.error('Unexpected API response structure:', JSON.stringify(data));
      return text;
    }
    
    const translation = data.candidates[0].content.parts[0].text.trim();
    return translation;
  } catch (error) {
    console.error(`Translation error:`, error.message);
    return text; // Return original if translation fails
  }
}

async function translateSEOContent() {
  console.log('🌍 Starting SEO content translation...\n');

  // Get all English SEO content
  const englishSEO = await prisma.pageContent.findMany({
    where: {
      language: 'en',
      section: 'seo',
      seoTitle: { not: null }
    },
    select: {
      pageId: true,
      seoTitle: true,
      seoDescription: true,
      seoKeywords: true,
      seoOgImage: true,
      seoOgType: true,
      seoTwitterCard: true,
      seoNoindex: true
    }
  });

  console.log(`📄 Found ${englishSEO.length} pages to translate\n`);

  let translated = 0;
  let failed = 0;

  for (const seo of englishSEO) {
    console.log(`\n🔄 Translating: ${seo.pageId}`);
    
    for (const [langCode, langName] of Object.entries(LANGUAGES)) {
      try {
        console.log(`  → ${langName} (${langCode})...`);
        
        // Translate title
        const translatedTitle = await translateText(seo.seoTitle, langName);
        await new Promise(resolve => setTimeout(resolve, 1000)); // Rate limit
        
        // Translate description
        const translatedDescription = await translateText(seo.seoDescription, langName);
        await new Promise(resolve => setTimeout(resolve, 1000)); // Rate limit
        
        // Translate keywords (each keyword separately then join)
        const keywords = seo.seoKeywords.split(',').map(k => k.trim());
        const translatedKeywords = [];
        for (const keyword of keywords) {
          const translated = await translateText(keyword, langName);
          translatedKeywords.push(translated);
          await new Promise(resolve => setTimeout(resolve, 500)); // Rate limit
        }
        const translatedKeywordsStr = translatedKeywords.join(', ');
        
        // Update the database
        await prisma.pageContent.upsert({
          where: {
            pageId_section_contentKey_language: {
              pageId: seo.pageId,
              section: 'seo',
              contentKey: 'metadata',
              language: langCode
            }
          },
          update: {
            seoTitle: translatedTitle,
            seoDescription: translatedDescription,
            seoKeywords: translatedKeywordsStr,
            seoOgImage: seo.seoOgImage,
            seoOgType: seo.seoOgType,
            seoTwitterCard: seo.seoTwitterCard,
            seoNoindex: seo.seoNoindex,
            updatedAt: new Date()
          },
          create: {
            pageId: seo.pageId,
            section: 'seo',
            contentKey: 'metadata',
            contentValue: 'SEO metadata for this page',
            contentType: 'text',
            language: langCode,
            seoTitle: translatedTitle,
            seoDescription: translatedDescription,
            seoKeywords: translatedKeywordsStr,
            seoOgImage: seo.seoOgImage,
            seoOgType: seo.seoOgType,
            seoTwitterCard: seo.seoTwitterCard,
            seoNoindex: seo.seoNoindex,
            isActive: true
          }
        });
        
        console.log(`  ✅ Translated to ${langName}`);
        translated++;
      } catch (error) {
        console.error(`  ❌ Failed to translate to ${langName}:`, error.message);
        failed++;
      }
    }
  }

  console.log('\n📊 Translation Summary:');
  console.log(`  ✅ Translated: ${translated}`);
  console.log(`  ❌ Failed: ${failed}`);
  console.log(`  📄 Total pages: ${englishSEO.length}`);
  console.log(`  🌍 Languages: ${Object.keys(LANGUAGES).length}`);
}

async function main() {
  try {
    await translateSEOContent();
    console.log('\n✨ SEO translation completed successfully!');
  } catch (error) {
    console.error('❌ Translation failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
