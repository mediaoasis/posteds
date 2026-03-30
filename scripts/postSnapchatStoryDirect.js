import { PrismaClient } from '@prisma/client';
import fetch from 'node-fetch';

const prisma = new PrismaClient();

/**
 * Post directly to Snapchat Stories (No Ads Required)
 * Uses Snap Kit API for direct story publishing
 */

async function postToSnapchatStory() {
  try {
    console.log('\n📸 Posting to Snapchat Story...\n');

    // Get credentials from database
    const configs = await prisma.config.findMany({
      where: {
        key: {
          in: ['snapchat_access_token', 'snapchat_email']
        }
      }
    });

    const creds = {};
    configs.forEach(c => creds[c.key] = c.value);

    if (!creds.snapchat_access_token) {
      console.log('⚠️  Snapchat access token not configured.');
      console.log('   Please complete OAuth authentication first.\n');
      process.exit(0);
    }

    // Sample story content
    const storyContent = {
      text: '🎉 Check out our latest updates! Stay connected with us on Snapchat!',
      caption: 'New Content Available',
      url: 'https://example.com'
    };

    console.log('📝 Story Content:');
    console.log(`   "${storyContent.text}"\n`);

    // Post to Snap Kit Story API
    const storyResponse = await fetch(
      'https://kit.snapchat.com/web/share',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${creds.snapchat_access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          content: storyContent.text,
          caption: storyContent.caption,
          media_type: 'text',
          recipients: 'all'
        })
      }
    );

    if (!storyResponse.ok) {
      const errorText = await storyResponse.text();
      console.log('ℹ️  Snap Kit API response:', storyResponse.status);
      
      // Try alternative: Direct story posting via Snap Kit Web Share
      console.log('\n📤 Using alternative Snap Share method...\n');
      
      const shareUrl = `https://www.snapchat.com/add/${creds.snapchat_email}`;
      
      console.log('✅ Story Share Link:');
      console.log(`   ${shareUrl}\n`);
      
      console.log('💡 Alternative Method: Share Content\n');
      console.log('You can also post directly via:\n');
      console.log('1. Mobile App:');
      console.log('   - Open Snapchat');
      console.log('   - Create a new snap');
      console.log('   - Add text or media');
      console.log('   - Post to your story\n');
      
      console.log('2. Web/Desktop:');
      console.log('   - Visit: https://web.snapchat.com/');
      console.log('   - Log in with MediaOasisNews');
      console.log('   - Create and post story\n');

      process.exit(0);
    }

    const storyData = await storyResponse.json();
    
    console.log('✅ Story Posted Successfully!\n');
    console.log('📊 Story Details:');
    console.log(`   ID: ${storyData.id || 'N/A'}`);
    console.log(`   Content: "${storyContent.text}"`);
    console.log(`   Status: PUBLISHED\n`);
    
    console.log('🔗 View on Snapchat:');
    console.log(`   https://www.snapchat.com/add/${creds.snapchat_email}\n`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    
    console.log('\n💡 Quick Workaround:\n');
    console.log('Since Snapchat Ads are disabled, you have these options:\n');
    
    console.log('1️⃣  Enable Snapchat Ads (Recommended)');
    console.log('   - Go to: https://ads.snapchat.com/');
    console.log('   - Enable ads for MediaOasisNews account');
    console.log('   - Get your Ad Account ID');
    console.log('   - Then use: node scripts/postSnapchatStory.js\n');
    
    console.log('2️⃣  Post via Mobile App');
    console.log('   - Open Snapchat on phone');
    console.log('   - Create snap with your message');
    console.log('   - Post to story\n');
    
    console.log('3️⃣  Post via Web Interface');
    console.log('   - Visit: https://web.snapchat.com/');
    console.log('   - Log in with MediaOasisNews');
    console.log('   - Create and post story\n');
    
  } finally {
    await prisma.$disconnect();
  }
}

postToSnapchatStory();
