/**
 * Centralized API configuration
 * Handles environment-specific URLs and provides consistent API endpoint management
 */

// Get the backend API URL from environment variables with fallback
export const getBackendUrl = (): string => {
  // Try to get from environment variables, fallback to localhost
  try {
    // For browser environment with Vite
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      const viteUrl = import.meta.env.VITE_BACKEND_API_URL;
      // If explicitly set to empty string, use relative path (same origin)
      if (viteUrl === '') {
        return '';
      }
      // If defined and not empty, use it
      if (viteUrl) {
        return viteUrl;
      }
      // If undefined, fall through to next check
    }
    
    // For server environment
    if (typeof process !== 'undefined' && process.env) {
      const backendUrl = process.env.VITE_BACKEND_API_URL || process.env.BACKEND_API_URL;
      if (backendUrl === '') {
        return '';
      }
      if (backendUrl) {
        return backendUrl;
      }
    }
  } catch (error) {
    // If there's any error accessing environment variables, log and use relative URLs
    console.warn('Error accessing environment variables:', error);
  }
  
  // In production, always use relative URLs (empty string) as safe default
  if (typeof window !== 'undefined' && window.location.origin.includes('posteds.net')) {
    return '';
  }
  
  // Default fallback for local development
  return 'http://localhost:3001';
};

// Helper functions for making API calls
export const createApiUrl = (endpoint: string): string => {
  if (endpoint.startsWith('http')) {
    return endpoint;
  }
  return `${getBackendUrl()}${endpoint}`;
};

// Legacy API prefix for components that use conditional logic
export const getApiPrefix = (): string => {
  return `${getBackendUrl()}/api`;
};