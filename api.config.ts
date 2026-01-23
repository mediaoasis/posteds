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
      return import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3001';
    }
    
    // For server environment
    if (typeof process !== 'undefined' && process.env) {
      return process.env.VITE_BACKEND_API_URL || process.env.BACKEND_API_URL || 'http://localhost:3001';
    }
  } catch (error) {
    // If there's any error accessing environment variables, use fallback
  }
  
  // Default fallback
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