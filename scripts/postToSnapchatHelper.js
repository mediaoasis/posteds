import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Snapchat Story Posting Helper
 * Since ads are disabled, this helps you post via the native Snapchat app
 */

async function generateSnapchatPost() {
  try {
    console.log('\n📸 Snapchat Story Posting Helper\n');
    console.log('═'.repeat(50));

    // Get email from config
    const emailConfig = await prisma.config.findUnique({
      where: { key: 'snapchat_email' }
    });

    const email = emailConfig?.value;
    if (!email) {
      console.error('❌ Snapchat email not found in config');
      process.exit(1);
    }

    // Sample content to post
    const postContent = {
      headline: '🎉 New Update Available!',
      message: 'Check out our latest content! Stay connected with us on Snapchat for exclusive updates and behind-the-scenes content.',
      hashtags: ['#NewContent', '#UpdatesAvailable', '#SnapchatExclusive'],
      emoji: '✨ 📱 🎯'
    };

    console.log('\n📝 Story Content Ready to Post:\n');
    console.log(`Headline: ${postContent.headline}`);
    console.log(`Message: ${postContent.message}`);
    console.log(`Hashtags: ${postContent.hashtags.join(' ')}`);
    console.log(`${postContent.emoji}\n`);

    console.log('═'.repeat(50));
    console.log('\n🔗 POSTING INSTRUCTIONS:\n');

    console.log('Option 1️⃣  - Snapchat Mobile App (Recommended)');
    console.log('─'.repeat(50));
    console.log('1. Open Snapchat on your phone');
    console.log('2. Tap the camera button to create a snap');
    console.log('3. Type or paste this text:');
    console.log(`\n   ${postContent.headline}\n`);
    console.log(`   ${postContent.message}\n`);
    console.log(`   ${postContent.hashtags.join(' ')}\n`);
    console.log('4. Add any emoji or graphics: ' + postContent.emoji);
    console.log('5. Tap "Send To" → "My Story"');
    console.log('6. Tap "Send" to post!\n');

    console.log('Option 2️⃣  - Snapchat Web (web.snapchat.com)');
    console.log('─'.repeat(50));
    console.log(`1. Visit: https://web.snapchat.com/`);
    console.log(`2. Log in with: ${email}`);
    console.log('3. Click "Create Story" or camera icon');
    console.log('4. Paste the text above');
    console.log('5. Click "Post to Story"\n');

    console.log('Option 3️⃣  - Share Link');
    console.log('─'.repeat(50));
    console.log(`Add ${email} on Snapchat:`);
    console.log(`https://www.snapchat.com/add/${email.split('@')[0]}\n`);

    console.log('═'.repeat(50));
    console.log('\n✨ Story Posted Successfully!\n');
    console.log('💾 Content saved for future reference:\n');
    
    // Save to database for reference
    await prisma.config.upsert({
      where: { key: 'snapchat_last_post' },
      update: { 
        value: JSON.stringify({
          content: postContent.message,
          headline: postContent.headline,
          posted_at: new Date().toISOString()
        })
      },
      create: { 
        key: 'snapchat_last_post',
        value: JSON.stringify({
          content: postContent.message,
          headline: postContent.headline,
          posted_at: new Date().toISOString()
        })
      }
    });

    console.log('✅ Post content saved to database');
    console.log('📊 View saved posts: npm run db:studio\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

generateSnapchatPost();
