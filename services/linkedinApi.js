import express from 'express';
import fetch from 'node-fetch';
import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

/**
 * LinkedIn API Integration
 * Supports: Share content on LinkedIn, LinkedIn Pages, LinkedIn Company Pages
 * 
 * Required Config Keys:
 * - linkedin_access_token: OAuth 2.0 access token
 * - linkedin_client_id: OAuth 2.0 client ID
 * - linkedin_client_secret: OAuth 2.0 client secret
 * - linkedin_refresh_token: OAuth 2.0 refresh token
 * - linkedin_user_id: LinkedIn user ID or company ID
 * - linkedin_urn: Unique Resource Name (person or organization)
 */

const LINKEDIN_API_URL = 'https://api.linkedin.com/v2';

// Get LinkedIn credentials from database Config table
async function getLinkedInCredentials() {
  try {
    const keys = [
      'linkedin_access_token',
      'linkedin_client_id',
      'linkedin_client_secret',
      'linkedin_refresh_token',
      'linkedin_user_id',
      'linkedin_urn'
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
    console.error('Error fetching LinkedIn credentials:', error);
    throw new Error('Failed to fetch LinkedIn credentials from database');
  }
}

// Refresh access token if expired
async function refreshAccessToken(refreshToken, clientId, clientSecret) {
  try {
    const response = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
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

    // Update token in database
    if (data.access_token) {
      await prisma.config.upsert({
        where: { key: 'linkedin_access_token' },
        update: { value: data.access_token },
        create: { key: 'linkedin_access_token', value: data.access_token }
      });
    }

    return data.access_token;
  } catch (error) {
    console.error('LinkedIn token refresh error:', error);
    throw error;
  }
}

// Helper to read media from URL or local path
async function readMedia(mediaUrl) {
  const fs = await import('fs');
  const pathMod = await import('path');

  if (mediaUrl.startsWith('/uploads/') || mediaUrl.startsWith('uploads/')) {
    const filePath = pathMod.join(process.cwd(), mediaUrl);
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath);
    }
    throw new Error(`Local file not found: ${filePath}`);
  } else if (mediaUrl.startsWith('http')) {
    const response = await fetch(mediaUrl);
    if (!response.ok) throw new Error(`Failed to fetch media: ${mediaUrl}`);
    return Buffer.from(await response.arrayBuffer());
  }
  throw new Error('Invalid media URL format');
}

// Upload image to LinkedIn using v2 Assets API
async function uploadImageToLinkedIn(accessToken, ownerUrn, mediaBuffer) {
  // Step 1: Register upload
  const registerRes = await fetch(`${LINKEDIN_API_URL}/assets?action=registerUpload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      registerUploadRequest: {
        owner: ownerUrn,
        recipes: ['urn:li:digitalmediaRecipe:feedshare-image'],
        serviceRelationships: [{
          relationshipType: 'OWNER',
          identifier: 'urn:li:userGeneratedContent'
        }]
      }
    })
  });

  if (!registerRes.ok) {
    const err = await registerRes.text();
    throw new Error(`Image register failed: ${err}`);
  }

  const registerData = await registerRes.json();
  const uploadUrl = registerData.value.uploadMechanism['com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'].uploadUrl;
  const assetId = registerData.value.asset;

  console.log('📤 LinkedIn image asset:', assetId);

  // Step 2: Upload binary
  const uploadRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'image/jpeg'
    },
    body: mediaBuffer
  });

  if (!uploadRes.ok && uploadRes.status !== 201) {
    throw new Error(`Image upload failed: ${uploadRes.status}`);
  }

  return assetId;
}

// Upload video to LinkedIn using v2 Assets API
async function uploadVideoToLinkedIn(accessToken, ownerUrn, mediaBuffer) {
  // Step 1: Register upload
  const registerRes = await fetch(`${LINKEDIN_API_URL}/assets?action=registerUpload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      registerUploadRequest: {
        owner: ownerUrn,
        recipes: ['urn:li:digitalmediaRecipe:feedshare-video'],
        serviceRelationships: [{
          relationshipType: 'OWNER',
          identifier: 'urn:li:userGeneratedContent'
        }]
      }
    })
  });

  if (!registerRes.ok) {
    const err = await registerRes.text();
    throw new Error(`Video register failed: ${err}`);
  }

  const registerData = await registerRes.json();
  const uploadUrl = registerData.value.uploadMechanism['com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'].uploadUrl;
  const assetId = registerData.value.asset;

  console.log('📤 LinkedIn video asset:', assetId);

  // Step 2: Upload binary
  const uploadRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'video/mp4'
    },
    body: mediaBuffer
  });

  if (!uploadRes.ok && uploadRes.status !== 201) {
    throw new Error(`Video upload failed: ${uploadRes.status}`);
  }

  return assetId;
}

// Publish content to LinkedIn using v2 UGC API
async function publishLinkedIn(content, mediaUrl, metadata = {}) {
  try {
    const creds = await getLinkedInCredentials();

    if (!creds.linkedin_access_token) {
      throw new Error('LinkedIn access token not configured');
    }

    if (!creds.linkedin_urn) {
      throw new Error('LinkedIn URN not configured');
    }

    let accessToken = creds.linkedin_access_token;

    // Try to refresh token if it might be expired
    try {
      const tokenCheckRes = await fetch('https://api.linkedin.com/v2/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (tokenCheckRes.status === 401) {
        console.log('🔄 LinkedIn access token expired, refreshing...');
        accessToken = await refreshAccessToken(
          creds.linkedin_refresh_token,
          creds.linkedin_client_id,
          creds.linkedin_client_secret
        );
      }
    } catch (error) {
      console.warn('Token validation failed, attempting with current token:', error.message);
    }

    const authorUrn = creds.linkedin_urn;

    // Build UGC post body
    const postBody = {
      author: authorUrn,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: { text: content },
          shareMediaCategory: 'NONE'
        }
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
      }
    };

    // Handle media upload if provided
    const imageUrl = mediaUrl || metadata?.imageUrl;
    const videoUrl = metadata?.videoUrl;

    if (videoUrl) {
      try {
        console.log('📤 LinkedIn: Uploading video...');
        const mediaBuffer = await readMedia(videoUrl);
        const assetId = await uploadVideoToLinkedIn(accessToken, authorUrn, mediaBuffer);

        postBody.specificContent['com.linkedin.ugc.ShareContent'].shareMediaCategory = 'VIDEO';
        postBody.specificContent['com.linkedin.ugc.ShareContent'].media = [{
          status: 'READY',
          media: assetId,
          title: { text: metadata?.mediaTitle || 'Shared Video' }
        }];
        console.log('✅ LinkedIn video uploaded:', assetId);
      } catch (videoError) {
        console.warn('LinkedIn video upload failed, posting text only:', videoError.message);
      }
    } else if (imageUrl) {
      try {
        console.log('📤 LinkedIn: Uploading image...');
        const mediaBuffer = await readMedia(imageUrl);
        const assetId = await uploadImageToLinkedIn(accessToken, authorUrn, mediaBuffer);

        postBody.specificContent['com.linkedin.ugc.ShareContent'].shareMediaCategory = 'IMAGE';
        postBody.specificContent['com.linkedin.ugc.ShareContent'].media = [{
          status: 'READY',
          media: assetId,
          title: { text: metadata?.mediaTitle || 'Shared Image' }
        }];
        console.log('✅ LinkedIn image uploaded:', assetId);
      } catch (imageError) {
        console.warn('LinkedIn image upload failed, posting text only:', imageError.message);
      }
    }

    // Create the post using v2 UGC API
    const postResponse = await fetch(`${LINKEDIN_API_URL}/ugcPosts`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(postBody)
    });

    if (!postResponse.ok) {
      const errorData = await postResponse.text();
      throw new Error(`LinkedIn post failed: ${errorData}`);
    }

    const postId = postResponse.headers.get('x-linkedin-id');

    return {
      success: true,
      postId,
      url: postId ? `https://www.linkedin.com/feed/update/${postId}` : 'https://www.linkedin.com/feed/',
      message: 'Post published successfully to LinkedIn'
    };
  } catch (error) {
    console.error('LinkedIn publish error:', error);
    throw error;
  }
}

// Get post metrics/analytics
async function getLinkedInMetrics(postId) {
  try {
    const creds = await getLinkedInCredentials();
    let accessToken = creds.linkedin_access_token;

    const response = await fetch(
      `${LINKEDIN_API_URL}/socialActions?q=object&object=urn%3Ali%3AugcPost%3A${postId}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` }
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch metrics: ${await response.text()}`);
    }

    return await response.json();
  } catch (error) {
    console.error('LinkedIn metrics fetch error:', error);
    throw error;
  }
}

// OAuth Authorization flow routes
router.get('/linkedin/auth', async (req, res) => {
  try {
    const creds = await getLinkedInCredentials();
    const clientId = creds.linkedin_client_id;

    if (!clientId) {
      return res.status(400).json({ error: 'LinkedIn Client ID not configured' });
    }

    const scope = 'openid profile w_member_social';
    const redirectUri = process.env.LINKEDIN_REDIRECT_URI || `${process.env.BACKEND_URL || 'http://localhost:3001'}/api/linkedin/auth/callback`;
    const state = crypto.randomBytes(16).toString('hex');

    // Save state to prevent CSRF
    await prisma.config.upsert({
      where: { key: 'linkedin_oauth_state' },
      update: { value: state },
      create: { key: 'linkedin_oauth_state', value: state }
    });

    const authUrl = `https://www.linkedin.com/oauth/v2/authorization?` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=${encodeURIComponent(scope)}&` +
      `state=${state}&` +
      `response_type=code`;

    res.json({ authUrl });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/linkedin/auth/callback', async (req, res) => {
  try {
    const { code, state } = req.query;

    // Verify state
    const savedState = await prisma.config.findUnique({
      where: { key: 'linkedin_oauth_state' }
    });

    if (savedState?.value !== state) {
      return res.status(400).json({ error: 'Invalid state parameter - possible CSRF attack' });
    }

    const creds = await getLinkedInCredentials();
    const clientId = creds.linkedin_client_id;
    const clientSecret = creds.linkedin_client_secret;

    const tokenResponse = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'authorization_code',
        redirect_uri: process.env.LINKEDIN_REDIRECT_URI || `${process.env.BACKEND_URL || 'http://localhost:3001'}/api/linkedin/auth/callback`
      })
    });

    const tokenData = await tokenResponse.json();
    console.log('LinkedIn token response:', JSON.stringify(tokenData));

    if (!tokenResponse.ok) {
      throw new Error(`Token exchange failed: ${tokenData.error_description || tokenData.error}`);
    }

    // Get user info using userinfo endpoint (OpenID)
    const userResponse = await fetch('https://api.linkedin.com/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });

    const userData = await userResponse.json();
    console.log('LinkedIn user info:', JSON.stringify(userData));

    // The LinkedIn URN format is urn:li:person:{id}
    const userSub = userData.sub || userData.id;
    const urn = `urn:li:person:${userSub}`;

    // Save tokens and user info
    const upserts = [
      prisma.config.upsert({
        where: { key: 'linkedin_access_token' },
        update: { value: tokenData.access_token },
        create: { key: 'linkedin_access_token', value: tokenData.access_token }
      }),
      prisma.config.upsert({
        where: { key: 'linkedin_urn' },
        update: { value: urn },
        create: { key: 'linkedin_urn', value: urn }
      }),
      prisma.config.upsert({
        where: { key: 'linkedin_user_id' },
        update: { value: userSub },
        create: { key: 'linkedin_user_id', value: userSub }
      })
    ];

    if (tokenData.refresh_token) {
      upserts.push(prisma.config.upsert({
        where: { key: 'linkedin_refresh_token' },
        update: { value: tokenData.refresh_token },
        create: { key: 'linkedin_refresh_token', value: tokenData.refresh_token }
      }));
    }

    await prisma.$transaction(upserts);

    res.json({ success: true, message: 'LinkedIn connected successfully', name: userData.name, urn });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
export { publishLinkedIn, getLinkedInCredentials };
