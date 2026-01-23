/**
 * Twitter OAuth 2.0 Service
 * Provides higher rate limits for posting tweets
 * Free tier: 100 tweets/day vs OAuth 1.0a's 50/day
 */

import fetch from 'node-fetch';
import FormData from 'form-data';
import https from 'https';
import http from 'http';
import crypto from 'crypto';

/**
 * Advanced video format validation for Twitter compatibility
 * @param {Buffer} buffer - Video buffer to validate
 * @returns {Object} Validation results
 */
function validateVideoForTwitter(buffer) {
  if (!buffer || buffer.length < 64) {
    return { valid: false, reason: 'Buffer too small or empty' };
  }

  const header = buffer.toString('hex', 0, 64).toLowerCase();
  console.log('🔬 ADVANCED VIDEO VALIDATION:');
  console.log('   Header (128 chars):', header);
  
  // Check for MP4 ftyp box (Twitter requirement)
  const ftypIndex = header.indexOf('66747970'); // 'ftyp' in hex
  if (ftypIndex === -1) {
    return { 
      valid: false, 
      reason: 'Missing MP4 ftyp box - required by Twitter',
      suggestion: 'Video must be valid MP4 container'
    };
  }

  console.log('   ✅ MP4 ftyp box found at position:', ftypIndex);
  
  // Check for common MP4 brands
  const brandStart = ftypIndex + 8; // ftyp + 4 bytes
  const brandArea = header.substring(brandStart, brandStart + 16);
  console.log('   Brand area:', brandArea);
  
  const compatibleBrands = [
    '6d703432', // 'mp42'
    '6d703431', // 'mp41'
    '69736f6d', // 'isom'
    '61766331', // 'avc1'
  ];
  
  const hasCompatibleBrand = compatibleBrands.some(brand => brandArea.includes(brand));
  
  if (!hasCompatibleBrand) {
    console.log('   ⚠️ No compatible brand found, but proceeding...');
    return {
      valid: true,
      reason: 'MP4 container detected but brand compatibility uncertain',
      suggestion: 'May work but consider re-encoding with compatible brand'
    };
  }
  
  console.log('   ✅ Compatible MP4 brand detected');
  return {
    valid: true,
    reason: 'Valid MP4 with compatible brand and ftyp box'
  };
}

/**
 * Upload media to Twitter using OAuth 1.0a with proper chunked upload for videos
 * Note: Twitter's media upload endpoint only supports OAuth 1.0a, not OAuth 2.0
 * Videos require chunked upload: INIT → APPEND → FINALIZE
 * @param {Buffer} mediaBuffer - Media data buffer
 * @param {Object} creds - OAuth 1.0a credentials
 * @param {string} [mediaUrl] - Original media URL for type detection
 * @returns {Promise<string>} Media ID
 */
async function uploadMediaOAuth1(mediaBuffer, creds, mediaUrl = '') {
  const uploadUrl = 'https://upload.twitter.com/1.1/media/upload.json';
  
  // Validate input
  if (!mediaBuffer || !Buffer.isBuffer(mediaBuffer)) {
    throw new Error('Invalid media buffer provided');
  }
  
  console.log('🔍 Detecting media type for Twitter upload...');
  console.log('Media URL:', mediaUrl || 'No URL provided');
  console.log('Buffer size:', `${mediaBuffer.length} bytes (${(mediaBuffer.length / 1024 / 1024).toFixed(2)} MB)`);
  
  // Enhanced media type detection
  let isVideo = false;
  
  // Step 1: URL-based detection (most reliable)
  if (mediaUrl) {
    const lowerUrl = mediaUrl.toLowerCase();
    isVideo = lowerUrl.includes('.mp4') || lowerUrl.includes('.mov') || 
              lowerUrl.includes('.avi') || lowerUrl.includes('.webm') ||
              lowerUrl.includes('.mkv') || lowerUrl.includes('.flv') ||
              lowerUrl.startsWith('data:video/');
    
    console.log('🔎 URL-based detection:', isVideo ? 'VIDEO' : 'IMAGE');
  }
  
  // Step 2: Enhanced binary signature detection
  if (mediaBuffer && mediaBuffer.length >= 16) {
    const header = mediaBuffer.toString('hex', 0, 16).toLowerCase();
    
    // Video format signatures
    const videoSignatures = {
      mp4: header.startsWith('00000020667479') || header.includes('66747970'), // MP4 ftyp box
      quicktime: header.startsWith('00000020667479') || header.includes('6d6f6f76'), // QuickTime
      avi: header.startsWith('52494646'), // 'RIFF' for AVI
      webm: header.startsWith('1a45dfa3'), // EBML header for WebM
      mkv: header.startsWith('1a45dfa3'), // EBML header for MKV
      flv: header.startsWith('464c5601'), // 'FLV\\x01' in hex
    };
    
    const detectedVideo = Object.values(videoSignatures).some(Boolean);
    if (detectedVideo) {
      isVideo = true;
    }
    
    console.log('🧬 Signature analysis:', {
      video: videoSignatures,
      finalDetection: isVideo ? 'VIDEO' : 'IMAGE'
    });
  }
  
  // Step 3: Route to appropriate upload method
  if (isVideo) {
    console.log('🎬 Uploading VIDEO using chunked upload (INIT → APPEND → FINALIZE)...');
    console.log('📋 Video requirements: MP4 format, H.264 codec, AAC audio, max 512MB');
    
    // Perform advanced validation for video files
    const validation = validateVideoForTwitter(mediaBuffer);
    console.log('🔍 Video validation result:', validation);
    
    if (!validation.valid) {
      console.warn('⚠️  VIDEO VALIDATION FAILED:');
      console.warn('   Reason:', validation.reason);
      console.warn('   Suggestion:', validation.suggestion);
      
      // If it's clearly not a video, reject early
      if (validation.reason === 'Buffer too small or empty') {
        throw new Error(`Invalid video file: ${validation.reason}`);
      }
      
      console.log('🔄 Proceeding with upload despite validation warnings...');
    } else {
      console.log('✅ Video validation passed:', validation.reason);
    }
    
    // Use chunked upload for videos
    return await uploadVideoChunked(mediaBuffer, creds, uploadUrl);
  } else {
    // Enhanced image type detection
    let imageType = 'jpeg'; // default
    let contentType = 'image/jpeg';
    let detectedFromUrl = false;
    
    if (mediaUrl) {
      const lowerUrl = mediaUrl.toLowerCase();
      if (lowerUrl.includes('.png') || lowerUrl.startsWith('data:image/png')) {
        imageType = 'png';
        contentType = 'image/png';
        detectedFromUrl = true;
      } else if (lowerUrl.includes('.gif') || lowerUrl.startsWith('data:image/gif')) {
        imageType = 'gif';
        contentType = 'image/gif';
        detectedFromUrl = true;
      } else if (lowerUrl.includes('.webp') || lowerUrl.startsWith('data:image/webp')) {
        imageType = 'webp';
        contentType = 'image/webp';
        detectedFromUrl = true;
      } else if (lowerUrl.includes('.jpg') || lowerUrl.includes('.jpeg') || lowerUrl.startsWith('data:image/jpeg')) {
        imageType = 'jpeg';
        contentType = 'image/jpeg';
        detectedFromUrl = true;
      }
    }
    
    // If URL detection failed, use buffer signature
    if (!detectedFromUrl && mediaBuffer.length >= 8) {
      const header = mediaBuffer.toString('hex', 0, 8).toLowerCase();
      if (header.startsWith('89504e47')) {
        imageType = 'png';
        contentType = 'image/png';
      } else if (header.startsWith('47494638')) {
        imageType = 'gif';
        contentType = 'image/gif';
      } else if (header.startsWith('ffd8ff')) {
        imageType = 'jpeg';
        contentType = 'image/jpeg';
      }
    }
    
    const filename = `image.${imageType}`;
    console.log('🖼️ Uploading IMAGE using simple upload...');
    
    // Use simple upload for images
    return await uploadImageSimple(mediaBuffer, filename, contentType, creds, uploadUrl);
  }
}

/**
 * Upload video using Twitter's chunked upload process (INIT → APPEND → FINALIZE)
 * @param {Buffer} videoBuffer - Video data buffer
 * @param {Object} creds - OAuth 1.0a credentials  
 * @param {string} uploadUrl - Twitter upload endpoint
 * @returns {Promise<string>} Media ID
 */
async function uploadVideoChunked(videoBuffer, creds, uploadUrl) {
  console.log('🎬 Starting chunked video upload process...');
  
  // Step 1: INIT - Register the video and get media_id
  console.log('📤 Step 1: INIT - Registering video...');
  const mediaId = await initVideoUpload(videoBuffer, creds, uploadUrl);
  console.log('✅ Video registered, media_id:', mediaId);
  
  // Step 2: APPEND - Upload video in ≤5MB chunks
  console.log('📤 Step 2: APPEND - Uploading video chunks...');
  await appendVideoChunks(videoBuffer, mediaId, creds, uploadUrl);
  console.log('✅ All chunks uploaded successfully');
  
  // Step 3: FINALIZE - Process the video
  console.log('📤 Step 3: FINALIZE - Processing video...');
  await finalizeVideoUpload(mediaId, creds, uploadUrl);
  console.log('✅ Video processing completed');
  
  return mediaId;
}

/**
 * Step 1: Initialize video upload and get media_id
 */
async function initVideoUpload(videoBuffer, creds, uploadUrl) {
  const params = {
    command: 'INIT',
    total_bytes: videoBuffer.length.toString(),
    media_type: 'video/mp4',
    media_category: 'tweet_video'
  };
  
  console.log('📋 INIT params:', params);
  const authHeader = generateOAuthHeader('POST', uploadUrl, params, creds);
  
  const response = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'Authorization': authHeader,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams(params).toString()
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error('❌ INIT failed:', errorText);
    throw new Error(`INIT failed (${response.status}): ${errorText}`);
  }
  
  const data = await response.json();
  console.log('✅ INIT response:', data);
  return data.media_id_string;
}

/**
 * Step 2: Upload video in chunks (≤5MB each)
 */
async function appendVideoChunks(videoBuffer, mediaId, creds, uploadUrl) {
  const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB chunks
  const totalChunks = Math.ceil(videoBuffer.length / CHUNK_SIZE);
  
  console.log(`📦 Uploading ${totalChunks} chunks of max ${CHUNK_SIZE} bytes each`);
  
  for (let i = 0; i < totalChunks; i++) {
    const start = i * CHUNK_SIZE;
    const end = Math.min(start + CHUNK_SIZE, videoBuffer.length);
    const chunk = videoBuffer.slice(start, end);
    
    console.log(`📤 Uploading chunk ${i + 1}/${totalChunks} (${chunk.length} bytes)`);
    
    // Create FormData with chunk
    const formData = new FormData();
    formData.append('command', 'APPEND');
    formData.append('media_id', mediaId);
    formData.append('segment_index', i.toString());
    formData.append('media', chunk);
    
    // For multipart/form-data, OAuth signature should NOT include form fields
    // Only OAuth parameters should be in the signature
    const authHeader = generateOAuthHeader('POST', uploadUrl, {}, creds);
    
    console.log(`🔐 Generated OAuth header for APPEND chunk ${i + 1}`);
    
    const response = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        ...formData.getHeaders()
      },
      body: formData
    });
    
    if (!response.ok) {
      const errorData = await response.text();
      console.error(`❌ APPEND chunk ${i + 1} failed:`, errorData);
      throw new Error(`APPEND chunk ${i + 1} failed (${response.status}): ${errorData}`);
    }
    
    console.log(`✅ Chunk ${i + 1}/${totalChunks} uploaded successfully`);
  }
}

/**
 * Step 3: Finalize video upload and wait for processing
 */
async function finalizeVideoUpload(mediaId, creds, uploadUrl) {
  const params = {
    command: 'FINALIZE',
    media_id: mediaId
  };
  
  console.log('📋 FINALIZE params:', params);
  const authHeader = generateOAuthHeader('POST', uploadUrl, params, creds);
  
  const response = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'Authorization': authHeader,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams(params).toString()
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error('❌ FINALIZE failed:', errorText);
    throw new Error(`FINALIZE failed (${response.status}): ${errorText}`);
  }
  
  const data = await response.json();
  console.log('✅ FINALIZE response:', data);
  
  // Check if video requires processing
  if (data.processing_info) {
    console.log('⏳ Video requires processing, polling for completion...');
    const state = data.processing_info.state;
    const checkAfterSecs = data.processing_info.check_after_secs || 5;
    
    console.log(`📊 Initial state: ${state}, check after ${checkAfterSecs}s`);
    
    // Wait before first poll
    if (state === 'pending' || state === 'in_progress') {
      await new Promise(resolve => setTimeout(resolve, checkAfterSecs * 1000));
      await pollVideoStatus(mediaId, creds, uploadUrl);
    } else if (state === 'failed') {
      const error = data.processing_info.error;
      throw new Error(`Video processing failed: ${error?.message || 'Unknown error'}`);
    }
  }
}

/**
 * Poll video processing status until complete
 */
async function pollVideoStatus(mediaId, creds, uploadUrl) {
  const maxAttempts = 60; // 5 minutes max
  
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const params = {
      command: 'STATUS',
      media_id: mediaId
    };
    
    // For GET requests, OAuth signature must be generated with base URL and params separately
    // Then params are added to query string for the actual request
    const authHeader = generateOAuthHeader('GET', uploadUrl, params, creds);
    const queryUrl = `${uploadUrl}?${new URLSearchParams(params).toString()}`;
    
    console.log(`🔐 Checking status for media_id: ${mediaId}`);
    
    const response = await fetch(queryUrl, {
      method: 'GET',
      headers: {
        'Authorization': authHeader
      }
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ STATUS check failed:', errorText);
      throw new Error(`STATUS check failed (${response.status}): ${errorText}`);
    }
    
    const data = await response.json();
    const state = data.processing_info?.state;
    const checkAfterSecs = data.processing_info?.check_after_secs || 5;
    
    console.log(`📊 Processing status: ${state} (poll ${attempt + 1}/${maxAttempts})`);
    
    if (state === 'succeeded') {
      console.log('✅ Video processing completed successfully');
      return;
    } else if (state === 'failed') {
      const error = data.processing_info?.error;
      throw new Error(`Video processing failed: ${error?.message || 'Unknown error'}`);
    }
    
    // Continue polling if state is 'pending' or 'in_progress'
    console.log(`⏳ Video still processing, waiting ${checkAfterSecs}s...`);
    await new Promise(resolve => setTimeout(resolve, checkAfterSecs * 1000));
  }
  
  throw new Error('Video processing timeout after 5 minutes');
}

/**
 * Upload image using simple single-request upload
 */
async function uploadImageSimple(imageBuffer, filename, contentType, creds, uploadUrl) {
  console.log('🖼️ Uploading image with simple upload...');
  
  const formData = new FormData();
  formData.append('media', imageBuffer, { 
    filename: filename,
    contentType: contentType,
    knownLength: imageBuffer.length
  });
  
  const authHeader = generateOAuthHeader('POST', uploadUrl, {}, creds);
  
  const response = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'Authorization': authHeader,
      ...formData.getHeaders()
    },
    body: formData
  });
  
  if (!response.ok) {
    const errorData = await response.text();
    throw new Error(`Image upload failed: ${errorData}`);
  }
  
  const data = await response.json();
  console.log('✅ Image uploaded successfully, media_id:', data.media_id_string);
  return data.media_id_string;
}

/**
 * Generate OAuth 1.0a authorization header
 */
function generateOAuthHeader(method, url, params, creds) {
  const nonce = crypto.randomBytes(16).toString('hex');
  const timestamp = Math.floor(Date.now() / 1000).toString();

  const oauthParams = {
    oauth_consumer_key: creds.apiKey,
    oauth_token: creds.accessToken,
    oauth_nonce: nonce,
    oauth_timestamp: timestamp,
    oauth_signature_method: 'HMAC-SHA1',
    oauth_version: '1.0',
    ...params
  };

  const rfc3986Encode = (str) => encodeURIComponent(str).replace(/[!*'()]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  const paramString = Object.keys(oauthParams).sort().map(k => `${rfc3986Encode(k)}=${rfc3986Encode(oauthParams[k])}`).join('&');
  const baseString = `${method}&${rfc3986Encode(url)}&${rfc3986Encode(paramString)}`;
  const signingKey = `${rfc3986Encode(creds.apiSecret)}&${rfc3986Encode(creds.accessSecret)}`;
  const signature = crypto.createHmac('sha1', signingKey).update(baseString).digest('base64');
  oauthParams.oauth_signature = signature;

  return 'OAuth ' + Object.keys(oauthParams).sort().map(k => `${rfc3986Encode(k)}=\"${rfc3986Encode(oauthParams[k])}\"`).join(', ');
}

/**
 * Make Twitter API request with OAuth
 */
async function makeTwitterRequest(method, url, params, creds) {
  if (method === 'GET' && Object.keys(params).length > 0) {
    const query = new URLSearchParams(params).toString();
    url += `?${query}`;
    params = {};
  }
  
  const authHeader = generateOAuthHeader(method, url, params, creds);
  
  const options = {
    method,
    headers: {
      'Authorization': authHeader
    }
  };
  
  if (method === 'POST' && Object.keys(params).length > 0) {
    const formData = new FormData();
    Object.keys(params).forEach(key => {
      formData.append(key, params[key]);
    });
    
    options.headers = {
      ...options.headers,
      ...formData.getHeaders()
    };
    options.body = formData;
  }
  
  return await fetch(url, options);
}

/**
 * Download media from URL or convert data URL to buffer
 * @param {string} mediaUrl - Media URL or data URL (image/video)
 * @returns {Promise<Buffer>} Media buffer
 */
async function downloadImage(mediaUrl) {
  console.log('📥 Starting media download from:', mediaUrl);
  
  // Handle data URLs (base64 encoded media)
  if (mediaUrl.startsWith('data:')) {
    console.log('🔍 Processing data URL (base64)');
    const base64Data = mediaUrl.split(',')[1];
    if (!base64Data) {
      throw new Error('Invalid data URL format');
    }
    
    const buffer = Buffer.from(base64Data, 'base64');
    console.log('✅ Data URL converted to buffer:', {
      size: `${buffer.length} bytes (${(buffer.length / 1024 / 1024).toFixed(2)} MB)`,
      firstBytes: buffer.length >= 8 ? buffer.toString('hex', 0, 8) : 'insufficient data'
    });
    return buffer;
  }
  
  // Handle regular HTTP/HTTPS URLs
  return new Promise((resolve, reject) => {
    const client = mediaUrl.startsWith('https:') ? https : http;
    
    console.log('🔗 Downloading from HTTP(S) URL...');
    const request = client.get(mediaUrl, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`HTTP ${response.statusCode}: ${response.statusMessage}`));
        return;
      }
      
      console.log('📋 Response headers:', {
        contentType: response.headers['content-type'],
        contentLength: response.headers['content-length']
      });
      
      const chunks = [];
      let totalSize = 0;
      
      response.on('data', (chunk) => {
        chunks.push(chunk);
        totalSize += chunk.length;
        
        if (totalSize % (1024 * 1024) === 0) { // Log every MB
          console.log(`📦 Downloaded: ${(totalSize / 1024 / 1024).toFixed(1)} MB`);
        }
      });
      
      response.on('end', () => {
        const buffer = Buffer.concat(chunks);
        console.log('✅ Download complete:', {
          totalSize: `${buffer.length} bytes (${(buffer.length / 1024 / 1024).toFixed(2)} MB)`,
          firstBytes: buffer.length >= 8 ? buffer.toString('hex', 0, 8) : 'insufficient data'
        });
        
        // Basic format detection for debugging
        if (buffer.length >= 16) {
          const signature = buffer.toString('hex', 0, 16).toLowerCase();
          const formats = {
            mp4: signature.includes('66747970'),
            jpeg: signature.startsWith('ffd8ff'),
            png: signature.startsWith('89504e47'),
            gif: signature.startsWith('474946'),
            webp: signature.includes('57454250')
          };
          console.log('🔍 Format detection:', formats);
        }
        
        resolve(buffer);
      });
      
      response.on('error', (error) => {
        console.error('❌ Download error:', error.message);
        reject(error);
      });
    }).on('error', (error) => {
      console.error('❌ Request error:', error.message);
      reject(error);
    });
  });
}

/**
 * Post tweet using OAuth 2.0
 * @param {string} accessToken - OAuth 2.0 Bearer token
 * @param {string} text - Tweet text
 * @param {string|Buffer} [media] - Image URL or Buffer
 * @param {Object} [oauth1Creds] - OAuth 1.0a credentials for media upload (required if media provided)
 * @returns {Promise<Object>} Tweet response
 */
async function postTweetOAuth2(accessToken, text, media = null, oauth1Creds = null) {
  let mediaIds = [];
  
  // Upload media if provided
  // NOTE: Twitter's media upload endpoint only supports OAuth 1.0a, not OAuth 2.0
  if (media && oauth1Creds) {
    try {
      let mediaBuffer;
      
      // If media is a URL, download it first
      if (typeof media === 'string') {
        console.log('📥 Downloading media from URL for upload...');
        mediaBuffer = await downloadImage(media);
      } else if (Buffer.isBuffer(media)) {
        console.log('📦 Using provided media buffer...');
        mediaBuffer = media;
      } else {
        throw new Error('Media must be a URL string or Buffer');
      }
      
      // Upload using OAuth 1.0a (required for media endpoint)
      console.log('📤 Uploading media to Twitter using OAuth 1.0a...');
      const mediaId = await uploadMediaOAuth1(mediaBuffer, oauth1Creds, typeof media === 'string' ? media : '');
      mediaIds.push(mediaId);
      
      console.log('✅ Media uploaded successfully, media_id:', mediaId);
    } catch (error) {
      console.error('❌ Media upload failed:', error.message);
      throw new Error(`Failed to upload media: ${error.message}`);
    }
  }
  
  // Create the tweet using OAuth 2.0
  console.log('📝 Posting tweet using OAuth 2.0...');
  const tweetData = { text };
  
  // Add media if uploaded
  if (mediaIds.length > 0) {
    tweetData.media = { media_ids: mediaIds };
  }
  
  const response = await fetch('https://api.twitter.com/2/tweets', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(tweetData)
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    console.error('❌ Tweet posting failed:', data);
    
    // Check for rate limit errors and extract useful info
    if (response.status === 429) {
      const rateLimitInfo = {
        resetTime: response.headers.get('x-rate-limit-reset'),
        remaining: response.headers.get('x-rate-limit-remaining'),
        limit: response.headers.get('x-rate-limit-limit')
      };
      
      const error = new Error(data.detail || 'Rate limit exceeded');
      error.rateLimitInfo = rateLimitInfo;
      error.status = 429;
      throw error;
    }
    
    throw new Error(data.detail || data.errors?.[0]?.message || 'Failed to post tweet');
  }
  
  console.log('✅ Tweet posted successfully:', data.data?.id);
  return data;
}

/**
 * Refresh OAuth 2.0 access token
 * @param {string} clientId - OAuth 2.0 Client ID
 * @param {string} clientSecret - OAuth 2.0 Client Secret
 * @param {string} refreshToken - Refresh token
 * @returns {Promise<Object>} New tokens
 */
async function refreshOAuth2Token(clientId, clientSecret, refreshToken) {
  const url = 'https://api.twitter.com/2/oauth2/token';
  
  const params = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: clientId
  });

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString()
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error_description || 'Failed to refresh token');
  }

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresIn: data.expires_in
  };
}

/**
 * Validate OAuth 2.0 access token
 * @param {string} accessToken - OAuth 2.0 Bearer token
 * @returns {Promise<boolean>} True if valid
 */
async function validateOAuth2Token(accessToken) {
  try {
    const url = 'https://api.twitter.com/2/users/me';
    
    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    return response.ok;
  } catch (error) {
    return false;
  }
}

/**
 * Get rate limit info for OAuth 2.0
 * @param {string} accessToken - OAuth 2.0 Bearer token
 * @returns {Promise<Object>} Rate limit info
 */
async function getOAuth2RateLimits(accessToken) {
  const url = 'https://api.twitter.com/2/tweets/search/recent';
  
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });

  return {
    limit: response.headers.get('x-rate-limit-limit'),
    remaining: response.headers.get('x-rate-limit-remaining'),
    reset: response.headers.get('x-rate-limit-reset')
  };
}

export default {
  postTweetOAuth2,
  refreshOAuth2Token,
  validateOAuth2Token,
  getOAuth2RateLimits,
  uploadMediaOAuth1
};