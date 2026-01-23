// services/cloudinaryUpload.js
// Utility to upload base64 images to Cloudinary and return a public URL

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function getConfigValue(key) {
  const config = await prisma.config.findUnique({ where: { key } });
  return config?.value || "";
}

// Helper to get platform API URLs
async function getPlatformConfig() {
  return {
    cloudinaryApiUrl: await getConfigValue('cloudinary_api_url'),
    cloudinaryApiVersion: await getConfigValue('cloudinary_api_version'),
  };
}

export async function uploadToCloudinary(base64Media) {
  const CLOUDINARY_CLOUD_NAME = await getConfigValue('cloudinary_cloud_name');
  const CLOUDINARY_API_KEY = await getConfigValue('cloudinary_api_key');
  const CLOUDINARY_API_SECRET = await getConfigValue('cloudinary_api_secret');
  const { cloudinaryApiUrl, cloudinaryApiVersion } = await getPlatformConfig();
  
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error('Cloudinary credentials are not set in database config');
  }
  
  // Detect if it's a video or image
  const isVideo = base64Media.includes('data:video/') || 
                  base64Media.includes('.mp4') || 
                  base64Media.includes('.mov') || 
                  base64Media.includes('.avi');
  
  const resourceType = isVideo ? 'video' : 'image';
  console.log(`🔄 Cloudinary upload: ${resourceType.toUpperCase()}`);
  
  // Remove data URL prefix if present and extract the actual base64
  let base64;
  if (base64Media.startsWith('data:')) {
    // Extract base64 from data URL (handles both image and video)
    base64 = base64Media.replace(/^data:(image|video)\/(png|jpeg|jpg|mp4|mov|avi);base64,/, '');
  } else {
    base64 = base64Media;
  }
  
  const version = cloudinaryApiVersion || 'v1_1';
  const url = `${cloudinaryApiUrl || 'https://api.cloudinary.com'}/${version}/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`;
  
  const formData = new FormData();
  
  // Reconstruct proper data URL based on type
  const mimeType = isVideo ? 'video/mp4' : 'image/png';
  formData.append('file', `data:${mimeType};base64,${base64}`);
  formData.append('upload_preset', 'ml_default'); // Default unsigned preset for free accounts
  
  // For videos, specify resource_type explicitly
  // Note: Cannot use 'format' parameter with unsigned uploads
  if (isVideo) {
    formData.append('resource_type', 'video');
  }
  
  console.log(`📤 Uploading to Cloudinary: ${url}`);

  const res = await fetch(url, {
    method: 'POST',
    body: formData
  });
  
  const data = await res.json();
  
  if (!res.ok || !data?.secure_url) {
    console.error('❌ Cloudinary error:', data);
    throw new Error('Cloudinary upload failed: ' + (data?.error?.message || res.statusText));
  }
  
  console.log(`✅ Cloudinary ${resourceType} uploaded successfully`);
  
  // For videos, ensure URL is in MP4 format for Meta API compatibility
  // Cloudinary transformation: Add /f_mp4/ to the URL path to convert on-the-fly
  let finalUrl = data.secure_url;
  if (isVideo) {
    // Cloudinary URL format: https://res.cloudinary.com/{cloud}/{resource_type}/upload/v{version}/{public_id}.{ext}
    // We need to:
    // 1. Add /f_mp4/ transformation to tell Cloudinary to serve as MP4
    // 2. Change the file extension in URL to .mp4 for Meta API compatibility
    
    // Check if URL needs MP4 conversion
    const needsConversion = !finalUrl.toLowerCase().endsWith('.mp4');
    
    if (needsConversion) {
      // Step 1: Insert format transformation: /upload/ -> /upload/f_mp4/
      finalUrl = finalUrl.replace('/upload/', '/upload/f_mp4/');
      
      // Step 2: Change file extension to .mp4 in the URL
      // This doesn't affect Cloudinary's ability to serve the file
      // It just makes the URL look like an MP4 to Meta API
      finalUrl = finalUrl.replace(/\.(mov|avi|mkv|webm|flv)$/i, '.mp4');
      
      console.log(`🔄 Transformed video URL to MP4 format`);
      console.log(`   Original: ${data.secure_url}`);
      console.log(`   Transformed: ${finalUrl}`);
      console.log(`   ✅ URL now ends with .mp4 and has f_mp4 transformation`);
    }
  }
  
  return finalUrl;
}
