import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();

// Supported languages (currently limited to English and Arabic)
const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'ar', name: 'Arabic' }
];

// Load pre-translated content from JSON files
function loadTranslations(languageCode) {
  try {
    const translationPath = path.join(__dirname, 'translations', `${languageCode}.json`);
    if (fs.existsSync(translationPath)) {
      const content = fs.readFileSync(translationPath, 'utf-8');
      return JSON.parse(content);
    }
    return null;
  } catch (error) {
    console.error(`   ⚠️  Could not load translations for ${languageCode}:`, error.message);
    return null;
  }
}

// Find translation from pre-translated package
function findTranslation(translations, pageId, section, contentKey) {
  try {
    // Navigate through nested object structure
    // e.g., translations.home.hero.title
    let current = translations;
    const parts = [pageId, section, contentKey];
    
    for (const part of parts) {
      if (current && typeof current === 'object' && part in current) {
        current = current[part];
      } else {
        return null;
      }
    }
    
    return typeof current === 'string' ? current : null;
  } catch {
    return null;
  }
}

async function translateAllContent() {
  try {
    console.log('\n🌍 Multi-Language Content Translation');
    console.log('=' .repeat(60) + '\n');

    // Get all English content
    const englishContent = await prisma.pageContent.findMany({
      where: { language: 'en' }
    });

    console.log(`📋 Found ${englishContent.length} English content items\n`);
    console.log(`🌐 Loading pre-translated packages for ${LANGUAGES.length - 1} language (Arabic)...\n`);

    let totalCreated = 0;
    let totalSkipped = 0;
    let totalFallback = 0;

    for (const lang of LANGUAGES) {
      if (lang.code === 'en') continue; // Skip English, already exists

      console.log(`\n🌐 ${lang.name} (${lang.code})`);
      console.log('-'.repeat(60));

      // Load pre-translated package
      const translations = loadTranslations(lang.code);
      if (!translations) {
        console.log(`   ⚠️  No translation package found for ${lang.name}. Skipping...`);
        continue;
      }
      console.log(`   ✓ Translation package loaded`);

      let langCreated = 0;
      let langSkipped = 0;
      let langFallback = 0;

      for (const item of englishContent) {
        // Check if translation already exists
        const existing = await prisma.pageContent.findUnique({
          where: {
            pageId_section_contentKey_language: {
              pageId: item.pageId,
              section: item.section,
              contentKey: item.contentKey,
              language: lang.code
            }
          }
        });

        if (existing) {
          totalSkipped++;
          langSkipped++;
          continue;
        }

        // Get translation from pre-translated package
        let translatedValue = findTranslation(translations, item.pageId, item.section, item.contentKey);
        
        // Fallback to English if translation not found
        if (!translatedValue) {
          translatedValue = item.contentValue;
          langFallback++;
          totalFallback++;
        }

        // Create translated content
        await prisma.pageContent.create({
          data: {
            pageId: item.pageId,
            section: item.section,
            contentKey: item.contentKey,
            contentValue: translatedValue,
            contentType: item.contentType,
            language: lang.code,
            isActive: item.isActive
          }
        });

        langCreated++;
        totalCreated++;

        // Show progress every 50 items
        if (langCreated % 50 === 0) {
          process.stdout.write(`   ✓ ${langCreated} items created...\r`);
        }
      }

      console.log(`   ✅ ${langCreated} items created, ${langSkipped} skipped, ${langFallback} used English (no translation) for ${lang.name}`);
    }

    console.log('\n' + '='.repeat(60));
    console.log('✨ Multi-language content setup complete!\n');
    console.log(`📊 Summary:`);
    console.log(`   ✅ Created: ${totalCreated} items`);
    console.log(`   ⏭️  Skipped: ${totalSkipped} (already exist)`);
    console.log(`   ⚠️  Fallback: ${totalFallback} (used English)`);
    console.log(`   🌐 Languages: ${LANGUAGES.length}`);
    console.log(`   📄 Total content items: ${englishContent.length * LANGUAGES.length}\n`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run
translateAllContent().catch(err => {
  console.error('\n💥 Translation failed!\n');
  process.exit(1);
});

export default translateAllContent;
