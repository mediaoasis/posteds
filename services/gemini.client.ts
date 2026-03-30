// Browser-safe API client for frontend components
// This file makes HTTP requests to the backend API instead of using Prisma directly

import { BrandDNA, ContentStrategy } from "../types";
import { postOptimizer } from './postOptimizer';

// Use relative path - Vite proxy will forward to backend
const API_PREFIX = '/api';

// Helper function to get auth headers
const getAuthHeaders = () => {
  const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
  return {
    'Content-Type': 'application/json',
    ...(authData.token ? { 'Authorization': `Bearer ${authData.token}` } : {})
  };
};

export const analyzeBrandDNA = async (pastPosts: string, userId?: string): Promise<BrandDNA> => {
  const response = await fetch(`${API_PREFIX}/brand-dna`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ pastPosts, userId })
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to analyze brand DNA');
  }
  
  return await response.json();
};

export const generateContentStrategy = async (dna: BrandDNA, userId?: string): Promise<ContentStrategy> => {
  const response = await fetch(`${API_PREFIX}/content-strategy`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ dna, userId })
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to generate content strategy');
  }
  
  return await response.json();
};

export const generatePost = async (platform: string, topic: string, dna: BrandDNA, userId?: string): Promise<any> => {
  const response = await fetch(`${API_PREFIX}/generate-post`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ platform, topic, dna, userId })
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to generate post');
  }
  
  const data = await response.json();
  // If userId was provided, return full object with credits, otherwise return just content for backward compatibility
  return userId ? data : data.content;
};

export const generateImage = async (topic: string, dna: BrandDNA, userId?: string): Promise<any> => {
  const response = await fetch(`${API_PREFIX}/generate-image`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ topic, dna, userId })
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to generate image');
  }
  
  const data = await response.json();
  // If userId was provided, return full object with credits, otherwise return just imageUrl for backward compatibility
  return userId ? data : data.imageUrl;
};

export const publishToPlatform = async (platform: string, content: string, metadata?: { imageUrl?: string; userId?: string; videoUrl?: string }) => {
  const response = await fetch(`${API_PREFIX}/publish`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ platform, content, metadata })
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    const error: any = new Error(errorData.message || errorData.error || 'Failed to publish');
    error.status = response.status;
    
    // Preserve rate limit info for Twitter
    if (response.status === 429 && errorData.rateLimitInfo) {
      error.rateLimitInfo = errorData.rateLimitInfo;
    }
    
    throw error;
  }
  
  return await response.json();
};

/**
 * Optimized single post - uses debouncing and request deduplication
 */
export const publishToPlatformOptimized = async (
  platform: string,
  content: string,
  metadata?: { imageUrl?: string; userId?: string; videoUrl?: string }
) => {
  const result = await postOptimizer.post(platform, content, metadata);
  
  if (!result.success) {
    const error: any = new Error(result.error || 'Failed to publish');
    if (result.rateLimitInfo) {
      error.rateLimitInfo = result.rateLimitInfo;
    }
    throw error;
  }
  
  return result.data;
};

/**
 * Batch post to multiple platforms with optimization
 * Posts to all platforms in parallel with smart rate limiting
 */
export const publishToMultiplePlatforms = async (
  platforms: string[],
  content: string,
  metadata?: { imageUrl?: string; userId?: string; videoUrl?: string }
) => {
  console.log(`🚀 Publishing to ${platforms.length} platforms:`, platforms);
  
  const results = await postOptimizer.batchPost(platforms, content, metadata);
  
  // Convert Map to object for easier use
  const resultsObj: Record<string, any> = {};
  const errors: Record<string, string> = {};
  
  results.forEach((result, platform) => {
    if (result.success) {
      resultsObj[platform] = result.data;
    } else {
      errors[platform] = result.error || 'Unknown error';
    }
  });
  
  return {
    results: resultsObj,
    errors,
    successCount: Object.keys(resultsObj).length,
    failureCount: Object.keys(errors).length,
    total: platforms.length
  };
};

export const getMonetizationPlan = async (dna: BrandDNA, metrics: any, userId?: string): Promise<any> => {
  const response = await fetch(`${API_PREFIX}/monetization-plan`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ dna, metrics, userId })
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to generate monetization plan');
  }
  
  return await response.json();
};

// Platform API for publishing with status callbacks
export const platformAPI = {
  async publish(platform: string, content: string, onStatus: (status: string) => void, metadata?: { imageUrl?: string; userId?: string; videoUrl?: string }) {
    onStatus(`Preparing ${platform} transmission...`);
    
    try {
      const result = await publishToPlatform(platform, content, metadata);
      onStatus(`Published successfully!`);
      return result;
    } catch (error: any) {
      onStatus(`Error: ${error.message}`);
      throw error;
    }
  }
};

// Database operations
export async function createPost({ userId, platform, content, imageUrl, status, scheduledFor, platformPostId, platformResponse }: {
  userId: string,
  platform: string,
  content: string,
  imageUrl?: string,
  status: string,
  scheduledFor?: Date,
  platformPostId?: string,
  platformResponse?: string
}) {
  const response = await fetch(`${API_PREFIX}/posts`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ userId, platform, content, imageUrl, status, scheduledFor, platformPostId, platformResponse })
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create post');
  }
  
  return await response.json();
}

export async function getUserPosts(userId: string) {
  const response = await fetch(`${API_PREFIX}/posts/${userId}`, {
    headers: getAuthHeaders()
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to get posts');
  }
  
  return await response.json();
}

export async function createLog({ userId, action, details }: {
  userId?: string,
  action: string,
  details?: string
}) {
  const response = await fetch(`${API_PREFIX}/logs`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ userId, action, details })
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create log');
  }
  
  return await response.json();
}

export async function getUserLogs(userId: string) {
  const response = await fetch(`${API_PREFIX}/logs/${userId}`);
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to get logs');
  }
  
  return await response.json();
}
