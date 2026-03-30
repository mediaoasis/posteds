// Server-side only version of gemini service
// This file should only be imported by server.js, never by frontend components

import { GoogleGenAI, Type } from "@google/genai";
import { uploadToCloudinary } from "./cloudinaryUpload.js";
import { PrismaClient } from '@prisma/client';
import FormData from 'form-data';
import emailService from './emailService.js';

const prisma = new PrismaClient();

// Normalize platform names for consistency
function normalizePlatform(platform) {
  if (!platform) return 'Unknown';
  const normalized = platform.toLowerCase().trim();
  if (normalized.includes('twitter') || normalized === 'x' || normalized.includes('x (')) {
    return 'X (Twitter)';
  }
  if (normalized === 'facebook') {
    return 'Facebook';
  }
  if (normalized === 'instagram') {
    return 'Instagram';
  }
  if (normalized === 'linkedin') {
    return 'LinkedIn';
  }
  if (normalized === 'snapchat' || normalized === 'snap') {
    return 'Snapchat';
  }
  if (normalized === 'tiktok' || normalized === 'tik-tok') {
    return 'TikTok';
  }
  // Capitalize first letter for any other platforms
  return platform.charAt(0).toUpperCase() + platform.slice(1).toLowerCase();
}

// Helper to fetch config value from DB
async function getConfigValue(key) {
  const config = await prisma.config.findUnique({ where: { key } });
  return config?.value || "";
}

// Configurable caption length for Instagram (can be changed per client or .env)
export async function getInstagramCaptionLength() {
  const val = await getConfigValue('instagram_caption_length');
  return Number(val) || 300;
}

// Helper to get all credentials at once
async function getAllCredentials() {
  const configs = await prisma.config.findMany();
  return Object.fromEntries(configs.map((c) => [c.key, c.value]));
}

// Helper to get Gemini API key
async function getGeminiApiKey() {
  return await getConfigValue('gemini_api_key');
}

// Helper to get platform API URLs and versions
async function getPlatformConfig() {
  return {
    twitterApiUrl: await getConfigValue('twitter_api_url'),
    instagramApiUrl: await getConfigValue('instagram_api_url'),
    facebookApiUrl: await getConfigValue('facebook_api_url'),
    facebookApiVersion: await getConfigValue('facebook_api_version'),
    backendApiUrl: await getConfigValue('backend_api_url'),
  };
}

export const analyzeBrandDNA = async (pastPosts) => {
  try {
    const apiKey = await getGeminiApiKey();
    if (!apiKey) {
      throw new Error("Gemini API key is not configured in the database.");
    }
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze these social media posts for Brand DNA: ${pastPosts}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            voice: { type: Type.STRING },
            personality: { type: Type.ARRAY, items: { type: Type.STRING } },
            contentPillars: { type: Type.ARRAY, items: { type: Type.STRING } },
            audienceType: { type: Type.STRING },
            writingStyle: { type: Type.STRING },
          },
          required: ["voice", "personality", "contentPillars", "audienceType", "writingStyle"],
        },
      },
    });
    if (!response.text) {
      console.error("Gemini API response:", response);
      throw new Error("Empty response from Brand DNA analysis model.");
    }
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Brand DNA analysis error:", error);
    if (error.response) {
      console.error("Gemini API error response:", error.response);
    }
    throw new Error(`Brand DNA synthesis failed: ${error.message}`);
  }
};

export const generateContentStrategy = async (dna) => {
  try {
    const apiKey = await getGeminiApiKey();
    if (!apiKey) {
      throw new Error("Gemini API key is not configured in the database.");
    }
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Create a 7-day content strategy for: ${JSON.stringify(dna)}
      
      IMPORTANT: Only recommend these platforms (they are the only ones integrated in the app):
      - X (Twitter)
      - Facebook
      - Instagram
      - LinkedIn
      - TikTok
      - Snapchat

      Do NOT suggest YouTube, Pinterest, or any other platforms not listed above.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            dailyStrategy: { type: Type.STRING },
            platformFocus: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedHooks: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedMix: {
              type: Type.OBJECT,
              properties: {
                storytelling: { type: Type.NUMBER },
                authority: { type: Type.NUMBER },
                cta: { type: Type.NUMBER },
              },
            },
          },
          required: ["dailyStrategy", "platformFocus", "suggestedHooks", "recommendedMix"],
        },
      },
    });
    if (!response.text) {
      console.error("Gemini API response:", response);
      throw new Error("Empty response from strategy generation model.");
    }
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Content strategy error:", error);
    if (error.response) {
      console.error("Gemini API error response:", error.response);
    }
    throw new Error(`Strategy synthesis failed: ${error.message}`);
  }
};

export const generatePost = async (platform, topic, dna) => {
  try {
    const apiKey = await getGeminiApiKey();
    if (!apiKey) {
      throw new Error("Gemini API key is not configured in the database.");
    }
    const ai = new GoogleGenAI({ apiKey });
    const captionLength = await getInstagramCaptionLength();
    let prompt = `Generate a ${platform} post about "${topic}". DNA: ${JSON.stringify(dna)}\nLimit the post/caption to ${captionLength} characters or less.`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    if (!response.text) {
      console.error("Gemini API response:", response);
      throw new Error("AI synthesis failed: Empty response from model. Check API quota and credentials.");
    }
    return response.text;
  } catch (error) {
    console.error("Post generation error:", error);
    if (error.response) {
      console.error("Gemini API error response:", error.response);
    }
    throw new Error(`Post generation failed: ${error.message}`);
  }
};

export const generateImage = async (topic, dna) => {
  // Use Google Imagen API for actual image generation
  try {
    // Dynamic import for CommonJS module
    const imagenService = await import('./imagen.service.cjs');
    const { generateImageWithImagen } = imagenService;
    
    console.log('🎨 Generating image with Imagen API for topic:', topic);
    
    // Create a detailed prompt based on topic and brand DNA
    const imagePrompt = `Professional social media image for: ${topic}. 
Style: ${dna.writingStyle || 'modern, clean, professional'}. 
Tone: ${dna.voice || 'engaging, vibrant'}. 
High quality, professional photography, well-lit, visually appealing, suitable for ${dna.audienceType || 'general audience'}.`;
    
    const imageDataUrl = await generateImageWithImagen(imagePrompt, '1:1');
    
    console.log('✅ Image generated successfully with Imagen');
    return imageDataUrl;
    
  } catch (error) {
    console.error('❌ Imagen image generation error:', error.message);
    
    // Return helpful error message
    if (error.message.includes('not enabled')) {
      throw new Error('Vertex AI API not enabled. Please enable it in Google Cloud Console: https://console.cloud.google.com/apis/library/aiplatform.googleapis.com');
    } else if (error.message.includes('permission')) {
      throw new Error('Permission denied. Ensure service account has "Vertex AI User" role.');
    } else if (error.message.includes('quota')) {
      throw new Error('Image generation quota exceeded. Check your Google Cloud billing.');
    } else {
      throw new Error(`Image generation failed: ${error.message}`);
    }
  }
};

export async function fetchFacebookTokenFromBackend() {
  const { backendApiUrl } = await getPlatformConfig();
  const baseUrl = backendApiUrl || process.env.VITE_BACKEND_API_URL || process.env.BACKEND_API_URL || 'http://localhost:3001';
  const res = await fetch(`${baseUrl}/api/token/facebook`);
  const data = await res.json();
  if (!res.ok || !data.token) {
    throw new Error(data.error || 'Failed to fetch Facebook token from backend');
  }
  return data.token;
}

export async function refreshFacebookToken(longLivedToken) {
  const appId = await getConfigValue('facebook_app_id');
  const appSecret = await getConfigValue('facebook_app_secret');
  const { facebookApiUrl, facebookApiVersion } = await getPlatformConfig();
  const url = `${facebookApiUrl}/${facebookApiVersion}/oauth/access_token?grant_type=fb_exchange_token&client_id=${appId}&client_secret=${appSecret}&fb_exchange_token=${longLivedToken}`;
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(data.error?.message || "Failed to refresh Facebook token");
  }
  return data.access_token;
}

export async function ensureLongLivedFacebookToken(token) {
  if (token.length < 120) {
    const appId = await getConfigValue('facebook_app_id');
    const appSecret = await getConfigValue('facebook_app_secret');
    const { facebookApiUrl, facebookApiVersion } = await getPlatformConfig();
    const url = `${facebookApiUrl}/${facebookApiVersion}/oauth/access_token?grant_type=fb_exchange_token&client_id=${appId}&client_secret=${appSecret}&fb_exchange_token=${token}`;
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok || !data.access_token) {
      throw new Error(data.error?.message || "Failed to get long-lived Facebook token");
    }
    console.warn('[ACTION REQUIRED] New Facebook long-lived token generated. Please update VITE_FACEBOOK_PRODUCTION_TOKEN in your Vercel dashboard:', data.access_token);
    return data.access_token;
  }
  return token;
}

export async function publishToPlatform(platform, content, metadata) {
  const creds = await getAllCredentials();
  const platformConfig = await getPlatformConfig();
  
  let publishResult = {
    success: false,
    platformPostId: null,
    platformResponse: null,
    platformError: null,
    status: 500
  };
  
  try {
    // Handle Twitter/X
    if (platform === 'X (Twitter)' || platform === 'Twitter' || platform.toLowerCase().includes('twitter') || platform.toLowerCase().includes('x (')) {
      console.log('[publishToPlatform] Handling Twitter/X post');
      console.log('[publishToPlatform] Content:', content);
      
      if (!creds.x_api_key || !creds.x_api_secret || !creds.x_access_token || !creds.x_access_secret) {
        throw new Error('Twitter credentials not configured in database');
      }

      console.log('[publishToPlatform] Credentials found:', {
        apiKey: creds.x_api_key?.substring(0, 10) + '...',
        accessToken: creds.x_access_token?.substring(0, 10) + '...'
      });

      const twitterApiUrl = platformConfig.twitterApiUrl || 'https://api.twitter.com';
      const url = `${twitterApiUrl}/2/tweets`;
      console.log('[publishToPlatform] Twitter API URL:', url);

      // Generate OAuth 1.0a signature (server-side)
      const crypto = await import('crypto');
      const nonce = crypto.randomBytes(16).toString('hex');
      const timestamp = Math.floor(Date.now() / 1000).toString();

      const oauthParams = {
        oauth_consumer_key: creds.x_api_key,
        oauth_token: creds.x_access_token,
        oauth_nonce: nonce,
        oauth_timestamp: timestamp,
        oauth_signature_method: 'HMAC-SHA1',
        oauth_version: '1.0',
      };

      // Generate signature
      const rfc3986Encode = (str) => encodeURIComponent(str).replace(/[!*'()]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
      const paramString = Object.keys(oauthParams).sort().map(k => `${rfc3986Encode(k)}=${rfc3986Encode(oauthParams[k])}`).join('&');
      const baseString = `POST&${rfc3986Encode(url)}&${rfc3986Encode(paramString)}`;
      const signingKey = `${rfc3986Encode(creds.x_api_secret)}&${rfc3986Encode(creds.x_access_secret)}`;
      const signature = crypto.createHmac('sha1', signingKey).update(baseString).digest('base64');
      oauthParams.oauth_signature = signature;

      const authHeader = 'OAuth ' + Object.keys(oauthParams).sort().map(k => `${rfc3986Encode(k)}="${rfc3986Encode(oauthParams[k])}"`).join(', ');
      console.log('[publishToPlatform] Auth header:', authHeader.substring(0, 150) + '...');

      // Post to Twitter
      console.log('[publishToPlatform] Sending request to Twitter...');
      const twitterRes = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: content })
      });

      console.log('[publishToPlatform] Response status:', twitterRes.status);
      const data = await twitterRes.json();
      console.log('[publishToPlatform] Response data:', JSON.stringify(data, null, 2));
      
      publishResult.platformResponse = JSON.stringify(data);
      publishResult.status = twitterRes.status;
      
      if (!twitterRes.ok) {
        const errorMessage = data.detail || data.title || data.error?.message || `Twitter API Error: ${twitterRes.status}`;
        publishResult.platformError = errorMessage;
        console.error('Twitter API Error:', data);
        throw new Error(errorMessage);
      }

      console.log('[publishToPlatform] Twitter post successful:', data.data?.id);
      publishResult.success = true;
      publishResult.platformPostId = data.data?.id;
      return { 
        status: 201, 
        id: data.data.id, 
        url: `https://x.com/i/web/status/${data.data.id}`,
        platformResponse: publishResult 
      };
    }
    
    if (platform === 'Instagram' || platform === 'Facebook') {
      const isInstagram = platform === 'Instagram';
      let token;
      
      try {
        if (isInstagram) {
          token = creds['instagram_token'];
          if (!token) {
            throw new Error("Instagram access token is not configured in database. Please set 'instagram_token' in Credentials.");
          }
        } else {
          token = await fetchFacebookTokenFromBackend();
          if (!token) {
            throw new Error("Facebook access token is not configured in database. Please set 'facebook_token' in Credentials.");
          }
        }
        const id = isInstagram ? creds['instagram_business_id'] : creds['facebook_page_id'];
        if (!id) {
          throw new Error(`${platform} business/page ID is not configured in database.`);
        }
        const apiUrl = isInstagram ? platformConfig.instagramApiUrl : platformConfig.facebookApiUrl;
        const apiVersion = platformConfig.facebookApiVersion;
        
        if (!apiUrl || !apiVersion) {
          throw new Error(`${platform} API configuration is missing in database.`);
        }

        let mediaUrl = metadata?.imageUrl || metadata?.videoUrl || metadata?.media;
        const isVideo = metadata?.videoUrl || (mediaUrl && (
          mediaUrl.includes('.mp4') || 
          mediaUrl.includes('.mov') || 
          mediaUrl.includes('.avi') ||
          metadata?.mediaType === 'video'
        ));
        
        if (mediaUrl && mediaUrl.startsWith('data:')) {
          // Data URL - upload to Cloudinary
          mediaUrl = await uploadToCloudinary(mediaUrl);
        } else if (mediaUrl && mediaUrl.startsWith('/uploads/')) {
          // Upload local files to Cloudinary for all platforms
          // Social media platforms require publicly accessible URLs (not localhost)
          
          // Check cache first to avoid duplicate uploads
          if (!global.cloudinaryCache) {
            global.cloudinaryCache = new Map();
          }
          
          if (global.cloudinaryCache.has(mediaUrl)) {
            const cachedUrl = global.cloudinaryCache.get(mediaUrl);
            console.log(`♻️  Using cached Cloudinary URL for ${mediaUrl}`);
            mediaUrl = cachedUrl;
          } else {
            const fs = await import('fs');
            const path = await import('path');
            const filePath = path.join(process.cwd(), mediaUrl);
            const originalPath = mediaUrl; // Save original path for cache key
            
            if (!fs.existsSync(filePath)) {
              throw new Error(`Local file not found: ${filePath}`);
            }
            
            // Check file size before uploading
            const stats = fs.statSync(filePath);
            const fileSizeInBytes = stats.size;
            const fileSizeInMB = (fileSizeInBytes / (1024 * 1024)).toFixed(2);
            const cloudinaryLimit = 10 * 1024 * 1024; // 10MB limit for free tier
            
            console.log(`📹 Processing ${isVideo ? 'video' : 'image'}: ${fileSizeInMB}MB`);
            
            if (fileSizeInBytes > cloudinaryLimit) {
              // File is too large for Cloudinary free tier
              console.warn(`⚠️  File size (${fileSizeInMB}MB) exceeds Cloudinary free tier limit (10MB)`);
              
              // For videos, try to use direct local serving with ngrok/public URL
              // Check if VITE_PUBLIC_URL or PUBLIC_URL is configured
              const publicUrl = process.env.VITE_PUBLIC_URL || process.env.PUBLIC_URL || process.env.BACKEND_URL;
              
              if (publicUrl && !publicUrl.includes('localhost')) {
                // Use public URL to serve the file directly
                mediaUrl = `${publicUrl}${mediaUrl}`;
                console.log(`✅ Using direct public URL: ${mediaUrl}`);
              } else {
                // No public URL configured - provide helpful error
                throw new Error(
                  `Video file (${fileSizeInMB}MB) is too large for Cloudinary free tier (10MB limit). ` +
                  `Please either:\n` +
                  `1. Compress the video to under 10MB using a tool like HandBrake or FFmpeg\n` +
                  `2. Upgrade your Cloudinary plan at https://www.cloudinary.com/pricing\n` +
                  `3. Set up a public URL (e.g., ngrok) and configure PUBLIC_URL environment variable\n` +
                  `4. Use a different file hosting service (AWS S3, Azure Blob, etc.)`
                );
              }
            } else {
              // File is small enough - upload to Cloudinary
              console.log(`📤 Uploading ${isVideo ? 'video' : 'image'} to Cloudinary (${fileSizeInMB}MB)...`);
              try {
                const fileBuffer = fs.readFileSync(filePath);
                const mimeType = isVideo ? 'video/mp4' : 'image/png';
                const base64Media = `data:${mimeType};base64,${fileBuffer.toString('base64')}`;
                mediaUrl = await uploadToCloudinary(base64Media);
                
                // Cache the uploaded URL with 5 minute expiry
                global.cloudinaryCache.set(originalPath, mediaUrl);
                setTimeout(() => global.cloudinaryCache.delete(originalPath), 5 * 60 * 1000);
                
                console.log(`✅ Uploaded to Cloudinary and cached: ${mediaUrl}`);
              } catch (uploadError) {
                console.error('❌ Cloudinary upload failed:', uploadError.message);
                
                // If it's a size error from Cloudinary, provide helpful message
                if (uploadError.message.includes('File size too large') || uploadError.message.includes('Maximum is')) {
                  throw new Error(
                    `Cloudinary rejected the file (${fileSizeInMB}MB). ` +
                    `Free tier limit is 10MB. Please compress the video or upgrade your plan at https://www.cloudinary.com/pricing`
                  );
                }
                
                throw new Error(`Failed to upload ${isVideo ? 'video' : 'image'} to Cloudinary: ${uploadError.message}`);
              }
            }
          }
        }

        const captionLength = await getInstagramCaptionLength();
        const caption = content.length > captionLength ? content.slice(0, captionLength) : content;

        if (isInstagram) {
          if (!mediaUrl) {
            publishResult.platformError = "Instagram posts require a media URL (image or video).";
            throw new Error("Instagram posts require a media URL (image or video).");
          }
          
          console.log(`📸 Instagram ${isVideo ? 'video' : 'image'} URL: ${mediaUrl}`);
          
          // Step 1: Create media container
          const params1 = new URLSearchParams();
          params1.append('caption', caption);
          params1.append('access_token', token);
          
          // Add appropriate media field based on type
          if (isVideo) {
            // For videos, ensure URL is properly formatted and accessible
            // Remove any query parameters that might interfere
            const cleanUrl = mediaUrl.split('?')[0];
            console.log(`🎥 Posting video to Instagram with URL: ${cleanUrl}`);
            
            // Instagram now uses REELS media type instead of VIDEO
            // VIDEO is deprecated as of Instagram API updates
            params1.append('media_type', 'REELS');
            params1.append('video_url', cleanUrl);
            
            // Optional: Add video metadata if available
            // params1.append('thumb_offset', '0'); // Thumbnail offset in milliseconds
          } else {
            params1.append('image_url', mediaUrl);
          }
          
          const res1 = await fetch(`${apiUrl}/${apiVersion}/${id}/media`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: params1.toString()
          });
          const data1 = await res1.json();
          
          // Log detailed error information for debugging
          if (!res1.ok) {
            console.error('❌ Instagram API Error:');
            console.error('   Status:', res1.status);
            console.error('   Error:', JSON.stringify(data1, null, 2));
            console.error('   Request URL:', `${apiUrl}/${apiVersion}/${id}/media`);
            console.error('   Parameters:', {
              media_type: isVideo ? 'REELS' : 'IMAGE',
              url: mediaUrl.split('?')[0],
              caption: caption.substring(0, 50) + '...'
            });
          }
          
          publishResult.platformResponse = JSON.stringify({ step1: data1 });
          publishResult.status = res1.status;
          
          if (!res1.ok || !data1.id) {
            const errorMessage = data1.error?.message || "Instagram Media Container Error";
            publishResult.platformError = errorMessage;
            
            // Create enhanced error with Meta error details
            const error = new Error(errorMessage);
            error.status = res1.status;
            error.data = data1;
            error.headers = Object.fromEntries(res1.headers.entries());
            
            // Check if it's a rate limit error
            if (data1.error && (data1.error.code === 4 || data1.error.code === 17 || data1.error.code === 32 || data1.error.code === 613)) {
              error.isRateLimitError = true;
              error.rateLimitInfo = {
                errorCode: data1.error.code,
                errorSubcode: data1.error.error_subcode,
                errorMessage: data1.error.message,
                estimatedTimeToRegain: data1.error.error_data?.estimated_time_to_regain_access
              };
            }
            
            throw error;
          }
          
          // For videos, wait for Instagram to process the video before publishing
          if (isVideo) {
            console.log(`⏳ Waiting for Instagram to process video (container: ${data1.id})...`);
            
            const maxPolls = 30; // Maximum 30 attempts (up to 150 seconds)
            const pollInterval = 5000; // Check every 5 seconds
            let pollCount = 0;
            let isReady = false;
            
            while (pollCount < maxPolls && !isReady) {
              // Wait before checking status
              await new Promise(resolve => setTimeout(resolve, pollInterval));
              pollCount++;
              
              // Check container status
              const statusRes = await fetch(`${apiUrl}/${apiVersion}/${data1.id}?fields=status_code&access_token=${token}`, {
                method: 'GET'
              });
              const statusData = await statusRes.json();
              
              console.log(`   Poll ${pollCount}/${maxPolls}: status_code = ${statusData.status_code}`);
              
              if (statusData.status_code === 'FINISHED') {
                isReady = true;
                console.log(`✅ Video processed successfully, ready to publish!`);
              } else if (statusData.status_code === 'ERROR') {
                console.error(`❌ Instagram video processing failed`);
                throw new Error(`Instagram failed to process the video: ${JSON.stringify(statusData)}`);
              } else if (statusData.status_code === 'IN_PROGRESS') {
                console.log(`   Video still processing...`);
              }
            }
            
            if (!isReady) {
              console.error(`⏰ Video processing timeout after ${maxPolls * pollInterval / 1000} seconds`);
              throw new Error(`Video processing timeout. Instagram is taking longer than expected to process the video.`);
            }
          }
          
          // Step 2: Publish the media
          const params2 = new URLSearchParams({
            creation_id: data1.id,
            access_token: token
          });
          
          const res2 = await fetch(`${apiUrl}/${apiVersion}/${id}/media_publish`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: params2.toString()
          });
          const data2 = await res2.json();
          publishResult.platformResponse = JSON.stringify({ step1: data1, step2: data2 });
          publishResult.status = res2.status;
          
          if (!res2.ok) {
            const errorMessage = data2.error?.message || "Instagram Publish Error";
            publishResult.platformError = errorMessage;
            
            // Create enhanced error with Meta error details
            const error = new Error(errorMessage);
            error.status = res2.status;
            error.data = data2;
            error.headers = Object.fromEntries(res2.headers.entries());
            
            // Check if it's a rate limit error
            if (data2.error && (data2.error.code === 4 || data2.error.code === 17 || data2.error.code === 32 || data2.error.code === 613)) {
              error.isRateLimitError = true;
              error.rateLimitInfo = {
                errorCode: data2.error.code,
                errorSubcode: data2.error.error_subcode,
                errorMessage: data2.error.message,
                estimatedTimeToRegain: data2.error.error_data?.estimated_time_to_regain_access
              };
            }
            
            throw error;
          }
          
          publishResult.success = true;
          publishResult.platformPostId = data2.id;
          return { 
            status: 201, 
            id: data2.id, 
            url: `https://instagram.com/p/${data2.id}`,
            platformResponse: publishResult 
          };
        } else {
          // Facebook posting
          if (mediaUrl) {
            if (isVideo) {
              // Facebook video post
              // Clean URL - remove query parameters that might interfere
              const cleanUrl = mediaUrl.split('?')[0];
              console.log(`🎥 Posting video to Facebook with URL: ${cleanUrl}`);
              
              const params = new URLSearchParams();
              params.append('file_url', cleanUrl);
              params.append('description', caption);
              params.append('access_token', token);
              
              const res = await fetch(`${apiUrl}/${apiVersion}/${id}/videos`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: params.toString()
              });
              const data = await res.json();
              publishResult.platformResponse = JSON.stringify(data);
              publishResult.status = res.status;
              
              if (!res.ok) {
                const errorMessage = data.error?.message || "Facebook Video Error";
                publishResult.platformError = errorMessage;
                
                // Create enhanced error with Meta error details
                const error = new Error(errorMessage);
                error.status = res.status;
                error.data = data;
                error.headers = Object.fromEntries(res.headers.entries());
                
                // Check if it's a rate limit error
                if (data.error && (data.error.code === 4 || data.error.code === 17 || data.error.code === 32 || data.error.code === 613)) {
                  error.isRateLimitError = true;
                  error.rateLimitInfo = {
                    errorCode: data.error.code,
                    errorSubcode: data.error.error_subcode,
                    errorMessage: data.error.message,
                    estimatedTimeToRegain: data.error.error_data?.estimated_time_to_regain_access
                  };
                }
                
                throw error;
              }
              
              publishResult.success = true;
              // Ensure we have the full compound ID format (pageId_videoId)
              // If Facebook returns only the video ID, construct the compound format
              const fullVideoId = data.id.includes('_') ? data.id : `${id}_${data.id}`;
              publishResult.platformPostId = fullVideoId;
              
              console.log(`✅ Facebook video posted successfully!`);
              console.log(`   Video ID: ${data.id}`);
              console.log(`   Full Post ID: ${fullVideoId}`);
              console.log(`   View at: https://www.facebook.com/${data.id}`);
              console.log(`   Page ID: ${id}`);
              console.log(`   Full response:`, JSON.stringify(data, null, 2));
              
              return { 
                status: 201, 
                id: fullVideoId, 
                url: `https://www.facebook.com/${data.id}`,
                platformResponse: publishResult 
              };
            } else {
              // Facebook photo post
              const params = new URLSearchParams({
                url: mediaUrl,
                caption: caption,
                access_token: token
              });
              
              const res = await fetch(`${apiUrl}/${apiVersion}/${id}/photos`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: params.toString()
              });
              const data = await res.json();
              publishResult.platformResponse = JSON.stringify(data);
              publishResult.status = res.status;
              
              if (!res.ok) {
                const errorMessage = data.error?.message || "Facebook Photo Error";
                publishResult.platformError = errorMessage;
                
                // Create enhanced error with Meta error details
                const error = new Error(errorMessage);
                error.status = res.status;
                error.data = data;
                error.headers = Object.fromEntries(res.headers.entries());
                
                // Check if it's a rate limit error
                if (data.error && (data.error.code === 4 || data.error.code === 17 || data.error.code === 32 || data.error.code === 613)) {
                  error.isRateLimitError = true;
                  error.rateLimitInfo = {
                    errorCode: data.error.code,
                    errorSubcode: data.error.error_subcode,
                    errorMessage: data.error.message,
                    estimatedTimeToRegain: data.error.error_data?.estimated_time_to_regain_access
                  };
                }
                
                throw error;
              }
              
              publishResult.success = true;
              // Ensure we have the full compound ID format (pageId_postId)
              // If Facebook returns only the post ID, construct the compound format
              const fullPostId = data.id.includes('_') ? data.id : `${id}_${data.id}`;
              publishResult.platformPostId = fullPostId;
              return { 
                status: 201, 
                id: fullPostId, 
                url: `https://facebook.com/${fullPostId}`,
                platformResponse: publishResult 
              };
            }
          } else {
            // Facebook text post
            const params = new URLSearchParams({
              message: caption,
              access_token: token
            });
            
            const res = await fetch(`${apiUrl}/${apiVersion}/${id}/feed`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
              },
              body: params.toString()
            });
            const data = await res.json();
            publishResult.platformResponse = JSON.stringify(data);
            publishResult.status = res.status;
            
            if (!res.ok) {
              const errorMessage = data.error?.message || "Facebook Error";
              publishResult.platformError = errorMessage;
              
              // Create enhanced error with Meta error details
              const error = new Error(errorMessage);
              error.status = res.status;
              error.data = data;
              error.headers = Object.fromEntries(res.headers.entries());
              
              // Check if it's a rate limit error
              if (data.error && (data.error.code === 4 || data.error.code === 17 || data.error.code === 32 || data.error.code === 613)) {
                error.isRateLimitError = true;
                error.rateLimitInfo = {
                  errorCode: data.error.code,
                  errorSubcode: data.error.error_subcode,
                  errorMessage: data.error.message,
                  estimatedTimeToRegain: data.error.error_data?.estimated_time_to_regain_access
                };
              }
              
              throw error;
            }
            
            publishResult.success = true;
            // Ensure we have the full compound ID format (pageId_postId)
            // If Facebook returns only the post ID, construct the compound format
            const fullPostId = data.id.includes('_') ? data.id : `${id}_${data.id}`;
            publishResult.platformPostId = fullPostId;
            return { 
              status: 201, 
              id: fullPostId, 
              url: `https://facebook.com/${fullPostId}`,
              platformResponse: publishResult 
            };
          }
        }
      } catch (error) {
        if (!publishResult.platformError) {
          publishResult.platformError = error.message;
        }
        throw error;
      }
    }
    
    // Handle LinkedIn
    if (platform === 'LinkedIn') {
      try {
        const { publishLinkedIn } = await import('./linkedinApi.js');
        const result = await publishLinkedIn(content, metadata?.imageUrl || metadata?.media, metadata);
        publishResult.success = result.success;
        publishResult.platformPostId = result.postId;
        publishResult.platformResponse = JSON.stringify(result);
        return { 
          status: 201, 
          id: result.postId, 
          url: result.url,
          platformResponse: publishResult 
        };
      } catch (error) {
        console.error('LinkedIn publishing error:', error);
        publishResult.platformError = error.message;
        throw error;
      }
    }
    
    // Handle Snapchat
    if (platform === 'Snapchat') {
      try {
        const { publishSnap } = await import('./snapchatApi.js');
        const result = await publishSnap(content, metadata?.imageUrl || metadata?.media, metadata);
        publishResult.success = result.success;
        publishResult.platformPostId = result.adId;
        publishResult.platformResponse = JSON.stringify(result);
        return {
          status: 201,
          id: result.adId,
          url: result.url,
          shareUrl: result.shareUrl || result.url,
          method: result.method || 'creative_kit',
          message: result.message,
          platformResponse: publishResult
        };
      } catch (error) {
        console.error('Snapchat publishing error:', error);
        publishResult.platformError = error.message;
        throw error;
      }
    }
    
    // Handle TikTok
    if (platform === 'TikTok') {
      try {
        const { publishToTikTok } = await import('./tiktokApi.js');
        const result = await publishToTikTok(content, metadata?.videoUrl || metadata?.media, metadata);
        publishResult.success = result.success;
        publishResult.platformPostId = result.videoId;
        publishResult.platformResponse = JSON.stringify(result);
        if (result.success) {
          return { 
            status: 201, 
            id: result.videoId, 
            url: result.url,
            platformResponse: publishResult 
          };
        } else {
          // TikTok requires video, so return draft message
          return {
            status: 400,
            error: result.message,
            message: result.note,
            platformResponse: publishResult
          };
        }
      } catch (error) {
        console.error('TikTok publishing error:', error);
        publishResult.platformError = error.message;
        throw error;
      }
    }
    
    // Default mock response for other platforms
    publishResult.success = true;
    publishResult.platformPostId = "mock_" + Date.now();
    return { 
      status: 201, 
      id: "mock_" + Date.now(), 
      url: "#",
      platformResponse: publishResult 
    };
    
  } catch (error) {
    if (!publishResult.platformError) {
      publishResult.platformError = error.message;
    }
    throw error;
  }
}

export const getMonetizationPlan = async (dna, metrics) => {
  try {
    const apiKey = await getGeminiApiKey();
    if (!apiKey) {
      throw new Error("Gemini API key is not configured in the database.");
    }
    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `You are a monetization strategy expert for content creators and brands.
    
Brand DNA:
- Voice: ${dna.voice}
- Writing Style: ${dna.writingStyle}
- Audience: ${dna.audienceType}
- Content Pillars: ${dna.contentPillars?.join(', ') || 'Not specified'}

Current Metrics:
- Followers: ${metrics.currentFollowers || 'Not specified'}
- Engagement Rate: ${metrics.engagement || 'Not specified'}%

IMPORTANT: Generate EXACTLY 5 DIVERSE monetization strategies. Each strategy must be UNIQUE and DIFFERENT from the others.

Generate a JSON array with 5 distinct monetization ideas. Each idea should have:
{
  "title": "Clear, specific monetization method name (max 50 chars)",
  "description": "Detailed explanation of this monetization strategy (100-200 chars)",
  "monetization_model": "Revenue model type (e.g., Subscription, Digital Products, Sponsorships, Consulting, Affiliate)",
  "pillar_alignment": "Which content pillar(s) this aligns with",
  "readiness": "Account readiness level (Early Stage, Medium Readiness, or High Readiness)",
  "revenue_potential": "Realistic monthly revenue range (e.g., $500-1K/mo, $2K-5K/mo, $10K+/mo)",
  "effort_level": "Implementation effort (Low, Medium, or High)",
  "implementation_steps": ["Step 1", "Step 2", "Step 3"]
}

Requirements:
1. All 5 ideas must be COMPLETELY DIFFERENT monetization approaches
2. Mix different revenue models (subscriptions, products, services, sponsorships, etc.)
3. Include variety: some low-effort quick wins, some high-revenue long-term strategies
4. Align with the brand's voice and content pillars
5. Be specific and actionable, not generic advice
6. Revenue potential must be realistic based on audience size

Return ONLY a valid JSON array with no additional text.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: "application/json" },
    });
    if (!response.text) {
      console.error("Gemini API response:", response);
      throw new Error("Empty response from monetization plan model.");
    }
    const parsedResult = JSON.parse(response.text);
    
    // Ensure we return an array
    if (Array.isArray(parsedResult)) {
      return parsedResult;
    } else if (parsedResult.ideas || parsedResult.monetization_ideas || parsedResult.strategies) {
      // Handle different response formats
      return parsedResult.ideas || parsedResult.monetization_ideas || parsedResult.strategies;
    }
    
    return parsedResult;
  } catch (error) {
    console.error("Monetization plan error:", error);
    if (error.response) {
      console.error("Gemini API error response:", error.response);
    }
    throw new Error(`Monetization synthesis failed: ${error.message}`);
  }
};

export async function createPost({ userId, platform, content, imageUrl, status, scheduledFor, platformPostId, platformResponse }) {
  console.log('🔍 createPost called with userId:', userId, '| platform:', platform, '| platformPostId:', platformPostId);
  try {
    // Normalize platform name for consistency
    const normalizedPlatform = normalizePlatform(platform);
    console.log('📝 Normalized platform:', platform, '→', normalizedPlatform);
    
    // Validate userId is provided and looks like a UUID
    if (!userId || userId === 'default_user') {
      console.error('❌ INVALID userId provided to createPost:', userId);
      console.error('Posts must be created with a valid authenticated user ID!');
      throw new Error('User ID is required to create posts. Please ensure you are logged in.');
    }
    
    // Verify user exists in database
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true, email: true }
    });
    
    if (!user) {
      console.error('❌ User not found in database:', userId);
      throw new Error('Invalid user ID. Please login again.');
    }
    
    console.log('✅ Creating post for user:', user.username, '| email:', user.email || 'NO EMAIL');
    const finalUserId = userId;
    
    const post = await prisma.post.create({
      data: {
        userId: finalUserId,
        platform: normalizedPlatform,
        content,
        imageUrl: imageUrl || null,
        status,
        scheduledFor: scheduledFor || null,
        platformPostId: platformPostId || null,
        platformResponse: platformResponse || null,
        publishedAt: status === 'published' ? new Date() : null,
        createdAt: new Date()
      }
    });
    console.log('Post created in database:', post);
    
    // Send email notification if post is published immediately (not scheduled)
    if (status === 'published' && user.email) {
      console.log('📧 Sending email notification for directly published post...');
      try {
        await emailService.sendPostPublishedEmail(
          user.email,
          user.username,
          {
            platform: normalizedPlatform,
            content: content,
            platformPostId: post.id
          }
        );
        console.log('✅ Email notification sent successfully');
      } catch (emailError) {
        console.error('❌ Failed to send email notification:', emailError.message);
        // Don't fail the post creation if email fails
      }
    } else if (status === 'published' && !user.email) {
      console.log('⚠️ Post published but user has no email address - notification skipped');
    }
    
    return post;
  } catch (error) {
    console.error('Error creating post in database:', error);
    throw error;
  }
}

// Lightweight function for dashboard - only essential fields
export async function getDashboardStats(userId) {
  // Fetch only the minimal fields needed for dashboard statistics
  const posts = await prisma.post.findMany({ 
    where: { userId },
    select: {
      id: true,
      platform: true,
      status: true,
      createdAt: true,
      content: true  // Needed for recent posts preview
    },
    orderBy: { createdAt: 'desc' }
  });
  
  return posts; // Return minimal data - no truncation needed
}

// Full function for detailed post views (Platform Responses, etc.)
export async function getUserPosts(userId, limit = 100, skip = 0) {
  const posts = await prisma.post.findMany({ 
    where: { userId },
    select: {
      id: true,
      platform: true,
      content: true,
      imageUrl: true,
      status: true,
      createdAt: true,
      publishedAt: true,
      scheduledFor: true,
      platformPostId: true,
      platformResponse: true,
      platformError: true,
      publishAttempts: true,
      lastPublishAttempt: true,
      views: true,
      likes: true,
      comments: true,
      shares: true,
      engagement: true,
      user: {
        select: {
          id: true,
          username: true
        }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: skip
  });
  
  // Optimize payload: exclude base64 data, truncate large text fields
  return posts.map(post => {
    // Determine if imageUrl is base64 data (starts with 'data:' or is very long)
    const isBase64Image = post.imageUrl && (post.imageUrl.startsWith('data:') || post.imageUrl.length > 500);
    
    return {
      ...post,
      // Truncate very long content for list view (keep first 500 chars)
      content: post.content?.length > 500 ? post.content.substring(0, 500) + '...' : post.content,
      // Exclude base64 images entirely - only return actual URLs (http/https)
      // This prevents huge payloads and broken truncated base64
      imageUrl: isBase64Image ? null : post.imageUrl,
      // Truncate large platform responses
      platformResponse: post.platformResponse?.length > 1000 ? post.platformResponse.substring(0, 1000) + '...' : post.platformResponse,
      platformError: post.platformError?.length > 500 ? post.platformError.substring(0, 500) + '...' : post.platformError
    };
  });
}

export async function getAllPosts(limit = 100, skip = 0) {
  return await prisma.post.findMany({ 
    include: { user: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: skip
  });
}

export async function createLog({ userId, action, details }) {
  return await prisma.log.create({
    data: {
      userId,
      action,
      details,
      createdAt: new Date()
    }
  });
}

export async function getUserLogs(userId, limit = 100, skip = 0) {
  return await prisma.log.findMany({ 
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: skip
  });
}

export async function getConfig(key) {
  return await prisma.config.findUnique({ where: { key } });
}

export async function setConfig(key, value) {
  return await prisma.config.upsert({
    where: { key },
    update: { value },
    create: { key, value }
  });
}

export { prisma };
