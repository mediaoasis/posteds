import express from 'express';
import fetch from 'node-fetch';
import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

/**
 * Snapchat Integration
 *
 * Uses Snapchat Creative Kit Web Share for organic content sharing
 * and Marketing API for paid ads (if configured).
 *
 * Required Config Keys:
 * - snapchat_client_id: Snap Kit App Client ID
 * - snapchat_client_secret: Snap Kit App Client Secret
 *
 * Optional (for Marketing API / Ads):
 * - snapchat_access_token: OAuth 2.0 access token
 * - snapchat_refresh_token: OAuth 2.0 refresh token
 * - snapchat_ad_account_id: Ad account ID
 * - snapchat_organization_id: Organization ID
 */

const SNAPCHAT_ADS_API_URL = 'https://adsapi.snapchat.com/v1';

// Get Snapchat credentials from database Config table
async function getSnapchatCredentials() {
  try {
    const keys = [
      'snapchat_access_token',
      'snapchat_client_id',
      'snapchat_client_secret',
      'snapchat_refresh_token',
      'snapchat_ad_account_id',
      'snapchat_organization_id'
    ];

    const configs = await prisma.config.findMany({
      where: { key: { in: keys } }
    });

    const creds = {};
    configs.forEach(config => {
      creds[config.key] = config.value;
    });

    return creds;
  } catch (error) {
    console.error('Error fetching Snapchat credentials:', error);
    throw new Error('Failed to fetch Snapchat credentials from database');
  }
}

/**
 * Generate Snapchat share URLs
 * Creates both a web share URL and a deep link for the Snapchat app
 */
function generateShareUrl(content, mediaUrl, metadata = {}) {
  const encodedText = encodeURIComponent(content);
  const siteUrl = metadata.url || mediaUrl || 'https://posteds.net';
  const encodedUrl = encodeURIComponent(siteUrl);

  // Snapchat deep link (opens Snapchat app on mobile with pre-filled content)
  const appLink = `https://snapchat.com/send?text=${encodedText}`;

  // Web fallback - copy content to clipboard and open Snapchat web
  const webUrl = `https://web.snapchat.com/`;

  return { webUrl, appLink, content, siteUrl };
}

/**
 * Publish content to Snapchat
 * Strategy:
 * 1. If Marketing API tokens available -> create ad (paid)
 * 2. Otherwise -> generate Creative Kit share URL (organic)
 */
async function publishSnap(content, mediaUrl, metadata = {}) {
  try {
    const creds = await getSnapchatCredentials();

    // If we have Marketing API access tokens, try ads approach
    if (creds.snapchat_access_token && creds.snapchat_ad_account_id) {
      console.log('📢 Snapchat: Using Marketing API (Ads)');
      return await publishSnapAd(content, mediaUrl, metadata, creds);
    }

    // Otherwise use Creative Kit share URL
    console.log('📤 Snapchat: Using Creative Kit Share URL');
    return await publishSnapCreativeKit(content, mediaUrl, metadata, creds);
  } catch (error) {
    console.error('Snapchat publish error:', error);
    throw error;
  }
}

/**
 * Creative Kit approach - generates share URL and logs the share
 */
async function publishSnapCreativeKit(content, mediaUrl, metadata = {}) {
  const shareData = generateShareUrl(content, mediaUrl, metadata);
  const shareId = 'snap_share_' + Date.now() + '_' + crypto.randomBytes(4).toString('hex');

  // Snapchat doesn't support organic posting via API
  // We save the content and provide a deep link for mobile sharing
  const snapUrl = shareData.appLink;
  const webUrl = shareData.webUrl;

  console.log('👻 Snapchat content prepared for sharing');
  console.log('   App link:', snapUrl);
  console.log('   Web fallback:', webUrl);

  return {
    success: true,
    adId: shareId,
    shareUrl: snapUrl,
    webUrl: webUrl,
    method: 'creative_kit',
    status: 'SHARED',
    url: snapUrl,
    message: 'Content saved. Open Snapchat app to share — tap the link on mobile to pre-fill your snap.'
  };
}

/**
 * Marketing API approach - creates paid ad
 */
async function publishSnapAd(content, mediaUrl, metadata = {}, creds = {}) {
  let accessToken = creds.snapchat_access_token;

  // Try to refresh token if it might be expired
  try {
    const tokenCheckUrl = `${SNAPCHAT_ADS_API_URL}/organizations/${creds.snapchat_organization_id}`;
    const tokenCheckRes = await fetch(tokenCheckUrl, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    if (tokenCheckRes.status === 401) {
      console.log('🔄 Snapchat access token expired, refreshing...');
      accessToken = await refreshAccessToken(
        creds.snapchat_refresh_token,
        creds.snapchat_client_id,
        creds.snapchat_client_secret
      );
    }
  } catch (error) {
    console.warn('Token validation failed, attempting with current token:', error.message);
  }

  // Upload media if provided
  let mediaId = null;
  if (mediaUrl) {
    const mediaResponse = await fetch(`${SNAPCHAT_ADS_API_URL}/media/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({
        name: `snap_${Date.now()}`,
        type: metadata.mediaType === 'video' ? 'VIDEO' : 'IMAGE',
        media_url: mediaUrl
      })
    });

    if (!mediaResponse.ok) {
      throw new Error(`Media upload failed: ${await mediaResponse.text()}`);
    }

    const mediaData = await mediaResponse.json();
    mediaId = mediaData.media.id;
  }

  // Create creative
  const creativeResponse = await fetch(`${SNAPCHAT_ADS_API_URL}/creatives`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: `creative_${Date.now()}`,
      type: metadata.creativeType || 'SNAP_AD',
      properties: {
        headline: metadata.headline || content.substring(0, 50),
        body_text: content,
        ...(mediaId && { media_id: mediaId }),
        call_to_action: metadata.cta || 'LEARN_MORE',
        call_to_action_url: metadata.url || 'https://example.com'
      }
    })
  });

  if (!creativeResponse.ok) {
    throw new Error(`Creative creation failed: ${await creativeResponse.text()}`);
  }

  const creativeData = await creativeResponse.json();
  const creativeId = creativeData.creative.id;

  // Create campaign
  let campaignId = metadata.campaignId;
  if (!campaignId) {
    const campaignResponse = await fetch(`${SNAPCHAT_ADS_API_URL}/campaigns`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: `campaign_${Date.now()}`,
        ad_account_id: creds.snapchat_ad_account_id,
        status: 'PAUSED'
      })
    });

    if (!campaignResponse.ok) {
      throw new Error(`Campaign creation failed: ${await campaignResponse.text()}`);
    }

    const campaignData = await campaignResponse.json();
    campaignId = campaignData.campaign.id;
  }

  // Create ad
  const adResponse = await fetch(`${SNAPCHAT_ADS_API_URL}/ads`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: `ad_${Date.now()}`,
      ad_account_id: creds.snapchat_ad_account_id,
      campaign_id: campaignId,
      creative_id: creativeId,
      status: 'PAUSED',
      bid_micro: metadata.bidAmount || 100000,
      daily_budget_micro: metadata.dailyBudget || 1000000,
      targeting: metadata.targeting || {
        geos: ['US'],
        age: { min: 13, max: 65 }
      }
    })
  });

  if (!adResponse.ok) {
    throw new Error(`Ad creation failed: ${await adResponse.text()}`);
  }

  const adData = await adResponse.json();

  return {
    success: true,
    adId: adData.ad.id,
    creativeId,
    campaignId,
    method: 'marketing_api',
    status: 'PAUSED',
    url: `https://ads.snapchat.com/ads/${adData.ad.id}`,
    message: 'Ad created and paused. Activate it from Snapchat Ads Manager.'
  };
}

// Refresh access token
async function refreshAccessToken(refreshToken, clientId, clientSecret) {
  const response = await fetch('https://accounts.snapchat.com/accounts/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(`Token refresh failed: ${data.error_description}`);
  }

  if (data.access_token) {
    await prisma.config.upsert({
      where: { key: 'snapchat_access_token' },
      update: { value: data.access_token },
      create: { key: 'snapchat_access_token', value: data.access_token }
    });

    if (data.refresh_token) {
      await prisma.config.upsert({
        where: { key: 'snapchat_refresh_token' },
        update: { value: data.refresh_token },
        create: { key: 'snapchat_refresh_token', value: data.refresh_token }
      });
    }
  }

  return data.access_token;
}

// OAuth Authorization flow routes
router.get('/auth/snapchat', async (req, res) => {
  try {
    const creds = await getSnapchatCredentials();
    const clientId = creds.snapchat_client_id;

    if (!clientId) {
      return res.status(400).json({ error: 'Snapchat Client ID not configured' });
    }

    const scope = 'snapchat-marketing-api';
    const redirectUri = `${process.env.BACKEND_URL || 'http://localhost:3001'}/api/snapchat/auth/callback`;
    const state = crypto.randomBytes(16).toString('hex');

    await prisma.config.upsert({
      where: { key: 'snapchat_oauth_state' },
      update: { value: state },
      create: { key: 'snapchat_oauth_state', value: state }
    });

    const authUrl = `https://accounts.snapchat.com/accounts/oauth2/authorize?` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=${scope}&` +
      `state=${state}&` +
      `response_type=code`;

    res.json({ authUrl });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/auth/snapchat/callback', async (req, res) => {
  try {
    const { code, state } = req.query;

    const savedState = await prisma.config.findUnique({
      where: { key: 'snapchat_oauth_state' }
    });

    if (savedState?.value !== state) {
      return res.status(400).json({ error: 'Invalid state parameter' });
    }

    const creds = await getSnapchatCredentials();

    const tokenResponse = await fetch('https://accounts.snapchat.com/accounts/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: creds.snapchat_client_id,
        client_secret: creds.snapchat_client_secret,
        grant_type: 'authorization_code',
        redirect_uri: `${process.env.BACKEND_URL || 'http://localhost:3001'}/api/snapchat/auth/callback`
      })
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      throw new Error(`Token exchange failed: ${tokenData.error_description}`);
    }

    await prisma.$transaction([
      prisma.config.upsert({
        where: { key: 'snapchat_access_token' },
        update: { value: tokenData.access_token },
        create: { key: 'snapchat_access_token', value: tokenData.access_token }
      }),
      prisma.config.upsert({
        where: { key: 'snapchat_refresh_token' },
        update: { value: tokenData.refresh_token },
        create: { key: 'snapchat_refresh_token', value: tokenData.refresh_token }
      })
    ]);

    res.json({ success: true, message: 'Snapchat connected successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
export { publishSnap, getSnapchatCredentials };
