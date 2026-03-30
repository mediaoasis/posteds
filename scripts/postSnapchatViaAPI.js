import { PrismaClient } from '@prisma/client';
import fetch from 'node-fetch';

const prisma = new PrismaClient();

/**
 * POST TO SNAPCHAT VIA MARKETING API
 * Requires: Access Token + Ad Account ID
 */

async function postToSnapchatAPI() {
  try {
    console.log('\n📸 SNAPCHAT MARKETING API - POST CONTENT\n');
    console.log('═'.repeat(60));

    // Get credentials
    const configs = await prisma.config.findMany({
      where: {
        key: {
          in: ['snapchat_access_token', 'snapchat_ad_account_id', 'snapchat_organization_id']
        }
      }
    });

    const creds = {};
    configs.forEach(c => creds[c.key] = c.value);

    // Validate credentials
    if (!creds.snapchat_access_token) {
      console.error('❌ ERROR: Snapchat access token not found!');
      console.log('\n📋 Setup required:');
      console.log('1. Run: node scripts/snapchatAdsSetup.cjs');
      console.log('2. Follow the steps to enable Snapchat Ads');
      console.log('3. Get your Ad Account ID');
      console.log('4. Share the ID to complete setup\n');
      process.exit(1);
    }

    if (!creds.snapchat_ad_account_id || creds.snapchat_ad_account_id === 'your_ad_account_id_here') {
      console.error('❌ ERROR: Ad Account ID not configured!');
      console.log('\n📋 Setup required:');
      console.log('1. Run: node scripts/snapchatAdsSetup.cjs');
      console.log('2. Follow steps 1-5 to get Ad Account ID');
      console.log('3. Run: SNAPCHAT_AD_ACCOUNT_ID=your_id npm run seed:snapchat');
      console.log('4. Then try posting again\n');
      process.exit(1);
    }

    const accessToken = creds.snapchat_access_token;
    const adAccountId = creds.snapchat_ad_account_id;
    const orgId = creds.snapchat_organization_id;

    console.log('✅ Credentials loaded');
    console.log(`   Account: ${adAccountId.substring(0, 8)}...`);
    console.log(`   Org: ${orgId.substring(0, 8)}...\n`);

    // Post content
    const postData = {
      headline: '🎉 Exclusive Content Available!',
      body: 'Check out our latest updates! Stay connected with us on Snapchat for exclusive content and behind-the-scenes access.',
      cta: 'LEARN_MORE',
      url: 'https://example.com'
    };

    console.log('📝 Creating Creative...');

    // Step 1: Create Creative
    const creativeResponse = await fetch('https://adsapi.snapchat.com/v1/creatives', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: `creative_${Date.now()}`,
        type: 'SNAP_AD',
        properties: {
          headline: postData.headline,
          body_text: postData.body,
          call_to_action: postData.cta,
          call_to_action_url: postData.url
        }
      })
    });

    if (!creativeResponse.ok) {
      const error = await creativeResponse.text();
      console.error('❌ Creative creation failed:');
      console.error(error);
      
      if (creativeResponse.status === 401) {
        console.error('\n⚠️  Token may have expired. Please re-authenticate.');
      }
      process.exit(1);
    }

    const creativeData = await creativeResponse.json();
    const creativeId = creativeData.creative.id;
    console.log(`✅ Creative created: ${creativeId.substring(0, 12)}...\n`);

    // Step 2: Create Campaign
    console.log('📝 Creating Campaign...');

    const campaignResponse = await fetch('https://adsapi.snapchat.com/v1/campaigns', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: `campaign_${Date.now()}`,
        ad_account_id: adAccountId,
        status: 'PAUSED'
      })
    });

    if (!campaignResponse.ok) {
      const error = await campaignResponse.text();
      console.error('❌ Campaign creation failed:', error);
      process.exit(1);
    }

    const campaignData = await campaignResponse.json();
    const campaignId = campaignData.campaign.id;
    console.log(`✅ Campaign created: ${campaignId.substring(0, 12)}...\n`);

    // Step 3: Create Ad
    console.log('📝 Creating Ad...');

    const adResponse = await fetch('https://adsapi.snapchat.com/v1/ads', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: `ad_${Date.now()}`,
        ad_account_id: adAccountId,
        campaign_id: campaignId,
        creative_id: creativeId,
        status: 'PAUSED',
        bid_micro: 100000, // $0.10 in micro currency
        daily_budget_micro: 1000000, // $1.00 per day
        targeting: {
          geos: ['US'],
          age: { min: 13, max: 65 }
        }
      })
    });

    if (!adResponse.ok) {
      const error = await adResponse.text();
      console.error('❌ Ad creation failed:', error);
      process.exit(1);
    }

    const adData = await adResponse.json();
    const adId = adData.ad.id;
    console.log(`✅ Ad created: ${adId.substring(0, 12)}...\n`);

    // Summary
    console.log('═'.repeat(60));
    console.log('\n✨ SUCCESS! Content Posted to Snapchat!\n');

    console.log('📊 POST DETAILS:');
    console.log(`   Headline: ${postData.headline}`);
    console.log(`   Message: ${postData.body}`);
    console.log(`   CTA: ${postData.cta}`);
    console.log(`   URL: ${postData.url}\n`);

    console.log('🎯 AD DETAILS:');
    console.log(`   Ad ID: ${adId}`);
    console.log(`   Campaign ID: ${campaignId}`);
    console.log(`   Creative ID: ${creativeId}`);
    console.log(`   Status: PAUSED (Start in Ads Manager)\n`);

    console.log('🔗 MANAGE YOUR AD:');
    console.log(`   https://ads.snapchat.com/ads/${adId}\n`);

    console.log('💡 NEXT STEPS:');
    console.log('   1. Log in to: https://ads.snapchat.com/');
    console.log('   2. Find your ad above');
    console.log('   3. Click to activate/edit');
    console.log('   4. Monitor performance in dashboard\n');

    console.log('═'.repeat(60) + '\n');

    // Save post record
    await prisma.config.upsert({
      where: { key: 'snapchat_last_api_post' },
      update: {
        value: JSON.stringify({
          adId,
          campaignId,
          creativeId,
          headline: postData.headline,
          body: postData.body,
          postedAt: new Date().toISOString()
        })
      },
      create: {
        key: 'snapchat_last_api_post',
        value: JSON.stringify({
          adId,
          campaignId,
          creativeId,
          headline: postData.headline,
          body: postData.body,
          postedAt: new Date().toISOString()
        })
      }
    });

    console.log('✅ Post record saved to database\n');

  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

postToSnapchatAPI();
