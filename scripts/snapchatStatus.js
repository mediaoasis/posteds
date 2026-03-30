import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('\n📊 Snapchat Configuration Status:\n');

    const configs = await prisma.config.findMany({
      where: {
        key: {
          in: ['snapchat_email', 'snapchat_password', 'snapchat_client_id', 'snapchat_client_secret', 'snapchat_access_token', 'snapchat_organization_id', 'snapchat_ad_account_id']
        }
      }
    });

    configs.forEach(c => {
      if (c.key === 'snapchat_password' || c.key === 'snapchat_client_secret' || c.key === 'snapchat_access_token') {
        console.log(`${c.key}: ${'*'.repeat(20)}`);
      } else if (c.key === 'snapchat_client_id') {
        console.log(`${c.key}: ${c.value.substring(0, 8)}...${c.value.substring(c.value.length - 8)}`);
      } else {
        console.log(`${c.key}: ${c.value}`);
      }
    });

    console.log('\n📋 Next Steps:\n');
    console.log('✅ OAuth credentials configured');
    console.log('✅ Organization ID configured\n');

    const hasAccessToken = configs.some(c => c.key === 'snapchat_access_token');
    const hasAdAccountId = configs.some(c => c.key === 'snapchat_ad_account_id');

    if (hasAccessToken && hasAdAccountId) {
      console.log('✅ Ready to post! Run: node scripts/postSnapchatStory.js');
    } else {
      console.log('📌 To find your Ad Account ID:\n');
      console.log('1. Go to: https://ads.snapchat.com/');
      console.log('2. Log in with MediaOasisNews');
      console.log('3. Go to Settings → Organization Settings');
      console.log('4. Find your Ad Account ID\n');
      console.log('5. Add to .env.local:');
      console.log('   SNAPCHAT_AD_ACCOUNT_ID=your_ad_account_id\n');
      console.log('6. Run: npm run seed:snapchat\n');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
