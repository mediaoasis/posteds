import { useEffect } from 'react';
import { trackPageView } from '../services/analytics';

/**
 * Custom hook to track page views with Google Analytics
 * Automatically tracks when component mounts and when dependencies change
 */
export const usePageTracking = (
  pageName?: string,
  dependencies: any[] = []
): void => {
  useEffect(() => {
    const path = window.location.pathname;
    const title = pageName || document.title;
    
    // Track page view
    trackPageView(path, title);
  }, [pageName, ...dependencies]);
};

/**
 * Custom hook to track user properties
 * Updates GA user properties when they change
 */
export const useUserTracking = (
  userId?: string,
  userPlan?: string,
  userRole?: string
): void => {
  useEffect(() => {
    if (!userId) return;
    
    const { setUserProperties } = require('../services/analytics');
    setUserProperties({
      user_id: userId,
      user_plan: userPlan,
      user_role: userRole,
    });
  }, [userId, userPlan, userRole]);
};

export default {
  usePageTracking,
  useUserTracking,
};
