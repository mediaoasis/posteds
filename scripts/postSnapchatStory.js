import { PrismaClient } from '@prisma/client';
import fetch from 'node-fetch';

const prisma = new PrismaClient();

/**
 * Simple Snapchat Story Post Script
 * Posts a text message to Snapchat
 */

async function postToSnapchat() {
  try {
    console.log('📸 Posting to Snapchat...\n');

    // Get credentials from database
    const credentials = await prisma.config.findMany({
      where: {
        key: {
          in: ['snapchat_access_token', 'snapchat_ad_account_id', 'snapchat_organization_id']
        }
      }
    });

    const creds = {};
    credentials.forEach(c => creds[c.key] = c.value);

    if (!creds.snapchat_access_token) {
      console.log('⚠️  Snapchat access token not configured.');
      console.log('\n📋 To get OAuth tokens, you need to:');
      console.log('1. Get Snapchat Developer credentials (client_id, client_secret)');
      console.log('2. Set them in .env.local as SNAPCHAT_CLIENT_ID and SNAPCHAT_CLIENT_SECRET');
      console.log('3. Run: npm run seed:snapchat');
      console.log('4. Visit: http://localhost:3001/api/auth/snapchat');
      console.log('5. Complete the OAuth flow\n');
      process.exit(0);
    }

    if (!creds.snapchat_ad_account_id) {
      console.log('⚠️  Snapchat Ad Account ID not configured.');
      console.log('   Set SNAPCHAT_AD_ACCOUNT_ID in .env.local\n');
      process.exit(0);
    }

    // Sample post content
    const postContent = {
      text: '🎉 Check out our latest updates on Snapchat! Stay connected with us.',
      mediaUrl: null, // Optional: add image/video URL
      headline: 'New Content Available',
      url: 'https://example.com'
    };

    // Create creative (content)
    const creativeResponse = await fetch('https://adsapi.snapchat.com/v1/creatives', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${creds.snapchat_access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: `snap_post_${Date.now()}`,
        type: 'SNAP_AD',
        properties: {
          headline: postContent.headline,
          body_text: postContent.text,
          call_to_action: 'LEARN_MORE',
          call_to_action_url: postContent.url
        }
      })
    });

    if (!creativeResponse.ok) {
      const error = await creativeResponse.text();
      console.log('❌ Failed to create creative:', error);
      process.exit(1);
    }

    const creativeData = await creativeResponse.json();
    const creativeId = creativeData.creative.id;
    console.log(`✅ Creative created: ${creativeId}`);

    // Create campaign
    const campaignResponse = await fetch('https://adsapi.snapchat.com/v1/campaigns', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${creds.snapchat_access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: `campaign_${Date.now()}`,
        ad_account_id: creds.snapchat_ad_account_id,
        status: 'PAUSED'
      })
    });

    if (!campaignResponse.ok) {
      const error = await campaignResponse.text();
      console.log('❌ Failed to create campaign:', error);
      process.exit(1);
    }

    const campaignData = await campaignResponse.json();
    const campaignId = campaignData.campaign.id;
    console.log(`✅ Campaign created: ${campaignId}`);

    // Create ad
    const adResponse = await fetch('https://adsapi.snapchat.com/v1/ads', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${creds.snapchat_access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: `ad_${Date.now()}`,
        ad_account_id: creds.snapchat_ad_account_id,
        campaign_id: campaignId,
        creative_id: creativeId,
        status: 'PAUSED',
        bid_micro: 100000,
        daily_budget_micro: 1000000,
        targeting: {
          geos: ['US'],
          age: { min: 13, max: 65 }
        }
      })
    });

    if (!adResponse.ok) {
      const error = await adResponse.text();
      console.log('❌ Failed to create ad:', error);
      process.exit(1);
    }

    const adData = await adResponse.json();
    console.log(`✅ Ad created: ${adData.ad.id}`);

    console.log('\n🎯 Snapchat Post Summary:');
    console.log(`   Message: "${postContent.text}"`);
    console.log(`   Ad ID: ${adData.ad.id}`);
    console.log(`   Campaign ID: ${campaignId}`);
    console.log(`   Status: PAUSED (activate in Snapchat Ads Manager)`);
    console.log(`   View: https://ads.snapchat.com/ads/${adData.ad.id}\n`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

postToSnapchat();
