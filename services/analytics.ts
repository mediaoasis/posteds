// Google Analytics Utilities for React App

import { GA_TRACKING_ID } from '../config/analytics.config';

// Check if GA is loaded
export const isGALoaded = (): boolean => {
  return typeof window !== 'undefined' && typeof window.gtag === 'function';
};

// Initialize GA (called from index.html script)
export const initGA = (measurementId: string = GA_TRACKING_ID): void => {
  if (typeof window === 'undefined') return;
  
  // GA will be initialized via script tag in index.html
  console.log('🔍 Google Analytics initialized:', measurementId);
};

// Track page view
export const trackPageView = (url: string, title?: string): void => {
  if (!isGALoaded()) {
    console.warn('GA not loaded, skipping page view tracking');
    return;
  }

  window.gtag('config', GA_TRACKING_ID, {
    page_path: url,
    page_title: title || document.title,
  });
  
  console.log('📊 GA Page View:', url, title);
};

// Track custom event
interface EventParams {
  category?: string;
  label?: string;
  value?: number;
  [key: string]: any;
}

export const trackEvent = (
  eventName: string,
  params?: EventParams
): void => {
  if (!isGALoaded()) {
    console.warn('GA not loaded, skipping event tracking');
    return;
  }

  window.gtag('event', eventName, {
    event_category: params?.category,
    event_label: params?.label,
    value: params?.value,
    ...params,
  });
  
  console.log('📊 GA Event:', eventName, params);
};

// Track user properties
export const setUserProperties = (properties: {
  user_id?: string;
  user_plan?: string;
  user_role?: string;
  [key: string]: any;
}): void => {
  if (!isGALoaded()) return;

  window.gtag('set', 'user_properties', properties);
  console.log('👤 GA User Properties:', properties);
};

// Track conversion/goal
export const trackConversion = (
  conversionId: string,
  conversionValue?: number
): void => {
  if (!isGALoaded()) return;

  window.gtag('event', 'conversion', {
    send_to: conversionId,
    value: conversionValue,
  });
  
  console.log('🎯 GA Conversion:', conversionId, conversionValue);
};

// Track e-commerce purchase
export const trackPurchase = (
  transactionId: string,
  value: number,
  currency: string = 'USD',
  items?: any[]
): void => {
  if (!isGALoaded()) return;

  window.gtag('event', 'purchase', {
    transaction_id: transactionId,
    value: value,
    currency: currency,
    items: items,
  });
  
  console.log('💳 GA Purchase:', transactionId, value, currency);
};

// Track timing (performance metrics)
export const trackTiming = (
  category: string,
  variable: string,
  value: number,
  label?: string
): void => {
  if (!isGALoaded()) return;

  window.gtag('event', 'timing_complete', {
    name: variable,
    value: value,
    event_category: category,
    event_label: label,
  });
  
  console.log('⏱️ GA Timing:', category, variable, value);
};

// Track exception/error
export const trackException = (
  description: string,
  fatal: boolean = false
): void => {
  if (!isGALoaded()) return;

  window.gtag('event', 'exception', {
    description: description,
    fatal: fatal,
  });
  
  console.log('❌ GA Exception:', description, fatal);
};

// Track social interaction
export const trackSocialInteraction = (
  network: string,
  action: string,
  target?: string
): void => {
  if (!isGALoaded()) return;

  window.gtag('event', 'social', {
    social_network: network,
    social_action: action,
    social_target: target,
  });
  
  console.log('🌐 GA Social:', network, action, target);
};

// Opt out of tracking (GDPR compliance)
export const optOutTracking = (): void => {
  if (typeof window === 'undefined') return;
  
  window[`ga-disable-${GA_TRACKING_ID}`] = true;
  console.log('🔒 GA Tracking disabled');
};

// Opt in to tracking
export const optInTracking = (): void => {
  if (typeof window === 'undefined') return;
  
  window[`ga-disable-${GA_TRACKING_ID}`] = false;
  console.log('🔓 GA Tracking enabled');
};

// Check if user has opted out
export const hasOptedOut = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window[`ga-disable-${GA_TRACKING_ID}`] === true;
};

// Type definition for gtag
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
    [key: string]: any;
  }
}

export default {
  initGA,
  trackPageView,
  trackEvent,
  setUserProperties,
  trackConversion,
  trackPurchase,
  trackTiming,
  trackException,
  trackSocialInteraction,
  optOutTracking,
  optInTracking,
  hasOptedOut,
  isGALoaded,
};
