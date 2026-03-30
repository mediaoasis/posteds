import express from 'express';
import fetch from 'node-fetch';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

/**
 * TikTok API Integration
 * Supports: TikTok Shop, TikTok For Business, Content Publishing
 * 
 * Required Config Keys:
 * - tiktok_access_token: OAuth 2.0 access token
 * - tiktok_client_id: OAuth 2.0 client ID
 * - tiktok_client_secret: OAuth 2.0 client secret
 * - tiktok_refresh_token: OAuth 2.0 refresh token
 * - tiktok_business_account_id: TikTok Business Account ID
 * - tiktok_user_id: TikTok User ID
 */

const TIKTOK_API_URL = 'https://open.tiktokapis.com/v1';

// Get TikTok credentials from database
async function getTikTokCredentials() {
  try {
    const keys = [
      'tiktok_access_token',
      'tiktok_client_id',
      'tiktok_client_secret',
      'tiktok_refresh_token',
      'tiktok_business_account_id',
      'tiktok_user_id'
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
    console.error('Error fetching TikTok credentials:', error);
    throw new Error('Failed to fetch TikTok credentials from database');
  }
}

// Refresh access token if expired
async function refreshAccessToken(refreshToken, clientId, clientSecret) {
  try {
    const response = await fetch('https://open.tiktokapis.com/v1/oauth/token/refresh', {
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
      throw new Error(`Token refresh failed: ${data.error_description || data.message}`);
    }

    // Update token in database
    if (data.access_token) {
      await prisma.config.upsert({
        where: { key: 'tiktok_access_token' },
        update: { value: data.access_token },
        create: { key: 'tiktok_access_token', value: data.access_token }
      });

      if (data.refresh_token) {
        await prisma.config.upsert({
          where: { key: 'tiktok_refresh_token' },
          update: { value: data.refresh_token },
          create: { key: 'tiktok_refresh_token', value: data.refresh_token }
        });
      }
    }

    return data.access_token;
  } catch (error) {
    console.error('TikTok token refresh error:', error);
    throw error;
  }
}

// Upload video to TikTok
async function uploadVideoToTikTok(videoBuffer, title, description) {
  try {
    const creds = await getTikTokCredentials();
    let accessToken = creds.tiktok_access_token;

    if (!accessToken) {
      throw new Error('TikTok access token not configured');
    }

    // Initialize video upload
    const initResponse = await fetch(`${TIKTOK_API_URL}/video/upload/init/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        source_info: {
          source: 'FILE_UPLOAD',
          file_size: videoBuffer.length,
          video_name: title
        },
        post_info: {
          title: title,
          description: description,
          disable_comment: false,
          disable_duet: false,
          disable_stitch: false,
          video_cover_timestamp_ms: 0
        }
      })
    });

    if (!initResponse.ok) {
      throw new Error(`Video upload initialization failed: ${await initResponse.text()}`);
    }

    const initData = await initResponse.json();
    const uploadUrl = initData.data.upload_url;
    const uploadToken = initData.data.upload_token;

    // Upload video chunks (for large files)
    const chunkSize = 5 * 1024 * 1024; // 5MB chunks
    let uploadedBytes = 0;

    for (let i = 0; uploadedBytes < videoBuffer.length; i++) {
      const start = i * chunkSize;
      const end = Math.min(start + chunkSize, videoBuffer.length);
      const chunk = videoBuffer.slice(start, end);

      const uploadChunkResponse = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'video/mp4',
          'Content-Range': `bytes ${start}-${end - 1}/${videoBuffer.length}`,
          'Content-Length': chunk.length.toString()
        },
        body: chunk
      });

      if (!uploadChunkResponse.ok) {
        throw new Error(`Chunk upload failed: ${await uploadChunkResponse.text()}`);
      }

      uploadedBytes = end;
    }

    // Complete upload
    const completeResponse = await fetch(`${TIKTOK_API_URL}/video/upload/complete/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        upload_token: uploadToken
      })
    });

    if (!completeResponse.ok) {
      throw new Error(`Video upload completion failed: ${await completeResponse.text()}`);
    }

    const completeData = await completeResponse.json();
    return completeData.data.video_id;
  } catch (error) {
    console.error('TikTok video upload error:', error);
    throw error;
  }
}

// Publish content to TikTok using Content Posting API v2
async function publishToTikTok(content, mediaUrl, metadata = {}) {
  try {
    const creds = await getTikTokCredentials();

    if (!creds.tiktok_access_token) {
      throw new Error('TikTok access token not configured');
    }

    let accessToken = creds.tiktok_access_token;

    // Try to refresh token if it might be expired
    try {
      const userInfoRes = await fetch('https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const userInfo = await userInfoRes.json();
      if (userInfo.error?.code === 'access_token_invalid') {
        console.log('🔄 TikTok access token expired, refreshing...');
        accessToken = await refreshAccessToken(
          creds.tiktok_refresh_token,
          creds.tiktok_client_id,
          creds.tiktok_client_secret
        );
      }
    } catch (error) {
      console.warn('Token validation failed, attempting with current token:', error.message);
    }

    if (!mediaUrl) {
      return {
        success: false,
        status: 'DRAFT',
        message: 'TikTok requires video content for posts. Please upload a video.',
        content: content,
        note: 'Text-only posts are not supported on TikTok. Please upload a video to publish.'
      };
    }

    // Read video file
    const fs = await import('fs');
    const pathMod = await import('path');
    let videoBuffer;

    if (mediaUrl.startsWith('/uploads/') || mediaUrl.startsWith('uploads/')) {
      const filePath = pathMod.join(process.cwd(), mediaUrl);
      if (fs.existsSync(filePath)) {
        videoBuffer = fs.readFileSync(filePath);
      } else {
        throw new Error(`Local file not found: ${filePath}`);
      }
    } else if (mediaUrl.startsWith('http')) {
      const mediaResponse = await fetch(mediaUrl);
      if (!mediaResponse.ok) {
        throw new Error(`Failed to fetch media from URL: ${mediaUrl}`);
      }
      videoBuffer = Buffer.from(await mediaResponse.arrayBuffer());
    } else {
      throw new Error('Invalid media URL format');
    }

    const videoSize = videoBuffer.length;
    console.log(`📤 TikTok: Uploading video (${(videoSize / (1024 * 1024)).toFixed(1)}MB)...`);

    // Step 1: Initialize upload via Content Posting API v2
    const initRes = await fetch('https://open.tiktokapis.com/v2/post/publish/video/init/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        post_info: {
          title: content.substring(0, 150),
          privacy_level: 'SELF_ONLY',
          disable_duet: false,
          disable_comment: false,
          disable_stitch: false
        },
        source_info: {
          source: 'FILE_UPLOAD',
          video_size: videoSize,
          chunk_size: videoSize,
          total_chunk_count: 1
        }
      })
    });

    const initData = await initRes.json();
    console.log('TikTok init response:', JSON.stringify(initData));

    if (initData.error?.code !== 'ok') {
      throw new Error(`TikTok upload init failed: ${initData.error?.message || JSON.stringify(initData)}`);
    }

    const { publish_id, upload_url } = initData.data;

    // Step 2: Upload video chunk
    const uploadRes = await fetch(upload_url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Range': `bytes 0-${videoSize - 1}/${videoSize}`
      },
      body: videoBuffer
    });

    console.log('TikTok upload status:', uploadRes.status);

    // Step 3: Check publish status (poll until complete)
    let publishStatus = 'PROCESSING';
    let attempts = 0;
    const maxAttempts = 30;

    while (publishStatus === 'PROCESSING' && attempts < maxAttempts) {
      await new Promise(r => setTimeout(r, 2000));

      const statusRes = await fetch('https://open.tiktokapis.com/v2/post/publish/status/fetch/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ publish_id })
      });

      const statusData = await statusRes.json();
      publishStatus = statusData.data?.status || 'FAILED';

      if (statusData.data?.fail_reason) {
        throw new Error(`TikTok publish failed: ${statusData.data.fail_reason}`);
      }

      attempts++;
      console.log(`TikTok publish status (attempt ${attempts}): ${publishStatus}`);
    }

    if (publishStatus === 'PUBLISH_COMPLETE') {
      return {
        success: true,
        videoId: publish_id,
        status: 'POSTED',
        url: `https://www.tiktok.com/@media.oasis.educat`,
        message: 'Video published successfully to TikTok',
        content: content
      };
    }

    throw new Error(`TikTok publish timed out or failed. Status: ${publishStatus}`);
  } catch (error) {
    console.error('TikTok publish error:', error);
    throw error;
  }
}

// Get TikTok video statistics
async function getTikTokStats(videoId) {
  try {
    const creds = await getTikTokCredentials();
    let accessToken = creds.tiktok_access_token;

    const response = await fetch(`${TIKTOK_API_URL}/video/query/`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        filters: {
          video_ids: [videoId]
        },
        fields: ['id', 'create_time', 'like_count', 'comment_count', 'share_count', 'view_count']
      })
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch stats: ${await response.text()}`);
    }

    const data = await response.json();
    return data.data?.videos?.[0] || null;
  } catch (error) {
    console.error('TikTok stats fetch error:', error);
    throw error;
  }
}

// OAuth Authorization flow routes
router.get('/tiktok/auth', async (req, res) => {
  try {
    const creds = await getTikTokCredentials();
    const clientId = creds.tiktok_client_id;

    if (!clientId) {
      return res.status(400).json({ error: 'TikTok Client ID not configured' });
    }

    const scope = 'user.info.basic,video.upload,video.publish';
    const redirectUri = process.env.TIKTOK_REDIRECT_URI || `${process.env.BACKEND_URL || 'http://localhost:3001'}/api/tiktok/auth/callback`;
    const state = (await import('crypto')).randomBytes(16).toString('hex');

    // Generate PKCE code verifier and challenge
    const codeVerifier = (await import('crypto')).randomBytes(32).toString('base64url');
    const codeChallenge = (await import('crypto')).createHash('sha256').update(codeVerifier).digest('base64url');

    // Save state and code_verifier to prevent CSRF and for token exchange
    await prisma.$transaction([
      prisma.config.upsert({
        where: { key: 'tiktok_oauth_state' },
        update: { value: state },
        create: { key: 'tiktok_oauth_state', value: state }
      }),
      prisma.config.upsert({
        where: { key: 'tiktok_code_verifier' },
        update: { value: codeVerifier },
        create: { key: 'tiktok_code_verifier', value: codeVerifier }
      })
    ]);

    const authUrl = `https://www.tiktok.com/v2/auth/authorize/?` +
      `client_key=${clientId}&` +
      `response_type=code&` +
      `scope=${encodeURIComponent(scope)}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `state=${state}&` +
      `code_challenge=${codeChallenge}&` +
      `code_challenge_method=S256`;

    res.json({ authUrl });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/tiktok/auth/callback', async (req, res) => {
  try {
    const { code, state } = req.query;

    // Verify state
    const savedState = await prisma.config.findUnique({
      where: { key: 'tiktok_oauth_state' }
    });

    if (savedState?.value !== state) {
      return res.status(400).json({ error: 'Invalid state parameter - possible CSRF attack' });
    }

    const creds = await getTikTokCredentials();
    const clientId = creds.tiktok_client_id;
    const clientSecret = creds.tiktok_client_secret;

    // Get saved code_verifier for PKCE
    const savedVerifier = await prisma.config.findUnique({
      where: { key: 'tiktok_code_verifier' }
    });

    const tokenResponse = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_key: clientId,
        client_secret: clientSecret,
        grant_type: 'authorization_code',
        redirect_uri: process.env.TIKTOK_REDIRECT_URI || `${process.env.BACKEND_URL || 'http://localhost:3001'}/api/tiktok/auth/callback`,
        code_verifier: savedVerifier?.value || ''
      })
    });

    const tokenResponse2 = await tokenResponse.json();
    console.log('TikTok token response:', JSON.stringify(tokenResponse2));

    // TikTok v2 wraps in data object, v1 doesn't
    const tokenData = tokenResponse2.data || tokenResponse2;

    if (tokenResponse2.error) {
      throw new Error(`Token exchange failed: ${tokenResponse2.error_description || tokenResponse2.error}`);
    }

    const accessToken = tokenData.access_token;
    const refreshToken = tokenData.refresh_token;
    const openId = tokenData.open_id;

    if (!accessToken) {
      throw new Error(`No access_token in response: ${JSON.stringify(tokenResponse2)}`);
    }

    // Save tokens
    await prisma.$transaction([
      prisma.config.upsert({
        where: { key: 'tiktok_access_token' },
        update: { value: accessToken },
        create: { key: 'tiktok_access_token', value: accessToken }
      }),
      prisma.config.upsert({
        where: { key: 'tiktok_refresh_token' },
        update: { value: refreshToken || '' },
        create: { key: 'tiktok_refresh_token', value: refreshToken || '' }
      }),
      prisma.config.upsert({
        where: { key: 'tiktok_user_id' },
        update: { value: openId || '' },
        create: { key: 'tiktok_user_id', value: openId || '' }
      })
    ]);

    res.json({ success: true, message: 'TikTok connected successfully', open_id: openId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// TikTok Webhook endpoint for receiving events
router.post('/tiktok/webhook', (req, res) => {
  try {
    const { event, data } = req.body;
    
    console.log('TikTok Webhook Event:', {
      event,
      timestamp: new Date().toISOString(),
      dataKeys: Object.keys(data || {})
    });

    // Respond immediately to acknowledge receipt
    res.status(200).json({ success: true });

    // Handle specific events asynchronously
    if (event === 'video.complete') {
      console.log('Video upload completed:', data);
    } else if (event === 'video.failed') {
      console.log('Video upload failed:', data);
    }
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(200).json({ success: true }); // Still return 200 to prevent retries
  }
});

// GET endpoint for webhook verification
router.get('/tiktok/webhook', (req, res) => {
  res.status(200).json({ message: 'TikTok webhook endpoint active' });
});

export default router;
export { publishToTikTok, getTikTokCredentials };
