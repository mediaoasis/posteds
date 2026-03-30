// Pre-built event tracking functions for common actions in Posteds

import { trackEvent, trackPurchase, trackSocialInteraction, trackException } from './analytics';
import { GA_EVENTS } from '../config/analytics.config';

// ==================== USER EVENTS ====================

export const trackSignup = (method: string = 'email') => {
  trackEvent(GA_EVENTS.USER.SIGNUP, {
    category: 'User',
    label: method,
  });
};

export const trackLogin = (method: string = 'email') => {
  trackEvent(GA_EVENTS.USER.LOGIN, {
    category: 'User',
    label: method,
  });
};

export const trackLogout = () => {
  trackEvent(GA_EVENTS.USER.LOGOUT, {
    category: 'User',
  });
};

export const trackPlanUpgrade = (fromPlan: string, toPlan: string, value: number) => {
  trackEvent(GA_EVENTS.USER.UPGRADE, {
    category: 'Monetization',
    label: `${fromPlan} to ${toPlan}`,
    value: value,
    from_plan: fromPlan,
    to_plan: toPlan,
  });
};

// ==================== CONTENT EVENTS ====================

export const trackContentGenerate = (contentType: 'text' | 'image' | 'video', platform?: string) => {
  trackEvent(GA_EVENTS.CONTENT.GENERATE, {
    category: 'Content',
    label: contentType,
    content_type: contentType,
    platform: platform,
  });
};

export const trackContentSchedule = (platform: string, scheduleType: 'immediate' | 'scheduled') => {
  trackEvent(GA_EVENTS.CONTENT.SCHEDULE, {
    category: 'Content',
    label: platform,
    platform: platform,
    schedule_type: scheduleType,
  });
};

export const trackContentPublish = (platform: string, success: boolean) => {
  trackEvent(success ? GA_EVENTS.CONTENT.PUBLISH : GA_EVENTS.ERROR.API_ERROR, {
    category: 'Content',
    label: platform,
    platform: platform,
    success: success,
  });
};

export const trackContentDelete = (contentType: string) => {
  trackEvent(GA_EVENTS.CONTENT.DELETE, {
    category: 'Content',
    label: contentType,
  });
};

// ==================== SOCIAL MEDIA EVENTS ====================

export const trackSocialConnect = (platform: 'twitter' | 'facebook' | 'instagram' | 'linkedin' | 'snapchat' | 'tiktok') => {
  trackEvent(GA_EVENTS.SOCIAL.CONNECT_PLATFORM, {
    category: 'Social',
    label: platform,
    platform: platform,
  });
  
  trackSocialInteraction(platform, 'connect', 'account');
};

export const trackSocialDisconnect = (platform: 'twitter' | 'facebook' | 'instagram' | 'linkedin' | 'snapchat' | 'tiktok') => {
  trackEvent(GA_EVENTS.SOCIAL.DISCONNECT_PLATFORM, {
    category: 'Social',
    label: platform,
    platform: platform,
  });
  
  trackSocialInteraction(platform, 'disconnect', 'account');
};

export const trackPostSuccess = (platform: string, contentType: string) => {
  trackEvent(GA_EVENTS.SOCIAL.POST_SUCCESS, {
    category: 'Social',
    label: `${platform} - ${contentType}`,
    platform: platform,
    content_type: contentType,
  });
};

export const trackPostFailure = (platform: string, errorMessage: string) => {
  trackEvent(GA_EVENTS.SOCIAL.POST_FAILURE, {
    category: 'Social',
    label: platform,
    platform: platform,
    error_message: errorMessage,
  });
  
  trackException(`Post failed: ${platform} - ${errorMessage}`, false);
};

// ==================== AI FEATURE EVENTS ====================

export const trackBrandDNASave = (fieldsCompleted: number) => {
  trackEvent(GA_EVENTS.AI.DNA_SAVE, {
    category: 'AI',
    label: 'Brand DNA',
    fields_completed: fieldsCompleted,
  });
};

export const trackStrategyGenerate = (topicCount: number) => {
  trackEvent(GA_EVENTS.AI.STRATEGY_GENERATE, {
    category: 'AI',
    label: 'Content Strategy',
    topic_count: topicCount,
  });
};

export const trackImageGenerate = (prompt: string, success: boolean) => {
  trackEvent(GA_EVENTS.AI.IMAGE_GENERATE, {
    category: 'AI',
    label: success ? 'Success' : 'Failed',
    success: success,
  });
};

export const trackTextGenerate = (wordCount: number, platform: string) => {
  trackEvent(GA_EVENTS.AI.TEXT_GENERATE, {
    category: 'AI',
    label: platform,
    word_count: wordCount,
    platform: platform,
  });
};

// ==================== MONETIZATION EVENTS ====================

export const trackViewPricing = (source: string = 'direct') => {
  trackEvent(GA_EVENTS.MONETIZATION.VIEW_PRICING, {
    category: 'Monetization',
    label: source,
  });
};

export const trackStartCheckout = (plan: string, value: number) => {
  trackEvent(GA_EVENTS.MONETIZATION.START_CHECKOUT, {
    category: 'Monetization',
    label: plan,
    value: value,
    plan: plan,
  });
};

export const trackCompletePurchase = (
  transactionId: string,
  plan: string,
  value: number,
  currency: string = 'USD'
) => {
  trackEvent(GA_EVENTS.MONETIZATION.COMPLETE_PURCHASE, {
    category: 'Monetization',
    label: plan,
    value: value,
    transaction_id: transactionId,
    plan: plan,
  });
  
  // Also track as e-commerce purchase
  trackPurchase(transactionId, value, currency, [
    {
      item_id: plan,
      item_name: `${plan.charAt(0).toUpperCase() + plan.slice(1)} Plan`,
      item_category: 'Subscription',
      price: value,
      quantity: 1,
    },
  ]);
};

export const trackPurchaseFailed = (plan: string, errorMessage: string) => {
  trackEvent(GA_EVENTS.MONETIZATION.PURCHASE_FAILED, {
    category: 'Monetization',
    label: plan,
    plan: plan,
    error_message: errorMessage,
  });
  
  trackException(`Purchase failed: ${plan} - ${errorMessage}`, false);
};

export const trackAddCredits = (amount: number, value: number) => {
  trackEvent(GA_EVENTS.MONETIZATION.ADD_CREDITS, {
    category: 'Monetization',
    label: `${amount} credits`,
    value: value,
    credits_amount: amount,
  });
};

// ==================== NAVIGATION EVENTS ====================

export const trackSectionView = (section: string) => {
  trackEvent(GA_EVENTS.NAVIGATION.SECTION_VIEW, {
    category: 'Navigation',
    label: section,
    section: section,
  });
};

export const trackExternalLink = (url: string, label?: string) => {
  trackEvent(GA_EVENTS.NAVIGATION.EXTERNAL_LINK, {
    category: 'Navigation',
    label: label || url,
    url: url,
  });
};

// ==================== ENGAGEMENT EVENTS ====================

export const trackSearch = (query: string, resultsCount: number) => {
  trackEvent(GA_EVENTS.ENGAGEMENT.SEARCH, {
    category: 'Engagement',
    label: query,
    search_term: query,
    results_count: resultsCount,
  });
};

export const trackFilter = (filterType: string, filterValue: string) => {
  trackEvent(GA_EVENTS.ENGAGEMENT.FILTER, {
    category: 'Engagement',
    label: `${filterType}: ${filterValue}`,
    filter_type: filterType,
    filter_value: filterValue,
  });
};

export const trackDataExport = (dataType: string, format: string) => {
  trackEvent(GA_EVENTS.ENGAGEMENT.EXPORT, {
    category: 'Engagement',
    label: `${dataType} - ${format}`,
    data_type: dataType,
    format: format,
  });
};

export const trackContentShare = (platform: string, contentType: string) => {
  trackEvent(GA_EVENTS.ENGAGEMENT.SHARE, {
    category: 'Engagement',
    label: `${platform} - ${contentType}`,
    platform: platform,
    content_type: contentType,
  });
  
  trackSocialInteraction(platform, 'share', contentType);
};

// ==================== SUPPORT EVENTS ====================

export const trackContactFormSubmit = (topic: string) => {
  trackEvent(GA_EVENTS.SUPPORT.CONTACT_FORM, {
    category: 'Support',
    label: topic,
    topic: topic,
  });
};

export const trackNewsletterSignup = (source: string = 'footer') => {
  trackEvent(GA_EVENTS.SUPPORT.NEWSLETTER_SIGNUP, {
    category: 'Support',
    label: source,
    source: source,
  });
};

export const trackFAQView = (question: string) => {
  trackEvent(GA_EVENTS.SUPPORT.FAQ_VIEW, {
    category: 'Support',
    label: question,
    question: question,
  });
};

export const trackDocumentationView = (section: string) => {
  trackEvent(GA_EVENTS.SUPPORT.DOCUMENTATION_VIEW, {
    category: 'Support',
    label: section,
    section: section,
  });
};

// ==================== ERROR EVENTS ====================

export const trackAPIError = (endpoint: string, statusCode: number, errorMessage: string) => {
  trackEvent(GA_EVENTS.ERROR.API_ERROR, {
    category: 'Error',
    label: `${endpoint} - ${statusCode}`,
    endpoint: endpoint,
    status_code: statusCode,
    error_message: errorMessage,
  });
  
  trackException(`API Error: ${endpoint} - ${errorMessage}`, false);
};

export const trackValidationError = (field: string, errorMessage: string) => {
  trackEvent(GA_EVENTS.ERROR.VALIDATION_ERROR, {
    category: 'Error',
    label: field,
    field: field,
    error_message: errorMessage,
  });
};

export const trackUploadError = (fileType: string, errorMessage: string) => {
  trackEvent(GA_EVENTS.ERROR.UPLOAD_ERROR, {
    category: 'Error',
    label: fileType,
    file_type: fileType,
    error_message: errorMessage,
  });
  
  trackException(`Upload Error: ${fileType} - ${errorMessage}`, false);
};

export default {
  // User
  trackSignup,
  trackLogin,
  trackLogout,
  trackPlanUpgrade,
  
  // Content
  trackContentGenerate,
  trackContentSchedule,
  trackContentPublish,
  trackContentDelete,
  
  // Social
  trackSocialConnect,
  trackSocialDisconnect,
  trackPostSuccess,
  trackPostFailure,
  
  // AI
  trackBrandDNASave,
  trackStrategyGenerate,
  trackImageGenerate,
  trackTextGenerate,
  
  // Monetization
  trackViewPricing,
  trackStartCheckout,
  trackCompletePurchase,
  trackPurchaseFailed,
  trackAddCredits,
  
  // Navigation
  trackSectionView,
  trackExternalLink,
  
  // Engagement
  trackSearch,
  trackFilter,
  trackDataExport,
  trackContentShare,
  
  // Support
  trackContactFormSubmit,
  trackNewsletterSignup,
  trackFAQView,
  trackDocumentationView,
  
  // Errors
  trackAPIError,
  trackValidationError,
  trackUploadError,
};
