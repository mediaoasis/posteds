// Google Analytics Configuration

// Get GA ID from window (set by ga-init.js) or fallback to env/default
export const GA_TRACKING_ID = 
  (typeof window !== 'undefined' && (window as any).GA_MEASUREMENT_ID) || 
  import.meta.env.VITE_GA_TRACKING_ID || 
  'G-XXXXXXXXXX';

export const GA_CONFIG = {
  // GA4 Measurement ID
  measurementId: GA_TRACKING_ID,
  
  // Configuration options
  config: {
    send_page_view: true,
    anonymize_ip: true, // GDPR compliance
    cookie_flags: 'SameSite=None;Secure',
  }
};

// Event Categories
export const GA_EVENTS = {
  // User Actions
  USER: {
    SIGNUP: 'user_signup',
    LOGIN: 'user_login',
    LOGOUT: 'user_logout',
    UPGRADE: 'plan_upgrade',
    DOWNGRADE: 'plan_downgrade',
  },
  
  // Content Actions
  CONTENT: {
    GENERATE: 'content_generate',
    EDIT: 'content_edit',
    DELETE: 'content_delete',
    SCHEDULE: 'content_schedule',
    PUBLISH: 'content_publish',
    SAVE_DRAFT: 'content_save_draft',
  },
  
  // Social Media Actions
  SOCIAL: {
    CONNECT_PLATFORM: 'social_connect',
    DISCONNECT_PLATFORM: 'social_disconnect',
    POST_SUCCESS: 'social_post_success',
    POST_FAILURE: 'social_post_failure',
  },
  
  // AI Features
  AI: {
    DNA_SAVE: 'ai_dna_save',
    STRATEGY_GENERATE: 'ai_strategy_generate',
    IMAGE_GENERATE: 'ai_image_generate',
    TEXT_GENERATE: 'ai_text_generate',
  },
  
  // Monetization
  MONETIZATION: {
    VIEW_PRICING: 'view_pricing',
    START_CHECKOUT: 'start_checkout',
    COMPLETE_PURCHASE: 'complete_purchase',
    PURCHASE_FAILED: 'purchase_failed',
    ADD_CREDITS: 'add_credits',
  },
  
  // Navigation
  NAVIGATION: {
    PAGE_VIEW: 'page_view',
    SECTION_VIEW: 'section_view',
    EXTERNAL_LINK: 'external_link_click',
  },
  
  // Engagement
  ENGAGEMENT: {
    SEARCH: 'search',
    FILTER: 'filter_apply',
    SORT: 'sort_apply',
    EXPORT: 'data_export',
    SHARE: 'content_share',
  },
  
  // Support
  SUPPORT: {
    CONTACT_FORM: 'contact_form_submit',
    NEWSLETTER_SIGNUP: 'newsletter_signup',
    FAQ_VIEW: 'faq_view',
    DOCUMENTATION_VIEW: 'documentation_view',
  },
  
  // Errors
  ERROR: {
    API_ERROR: 'api_error',
    VALIDATION_ERROR: 'validation_error',
    PAYMENT_ERROR: 'payment_error',
    UPLOAD_ERROR: 'upload_error',
  }
};

// Custom dimensions
export const GA_DIMENSIONS = {
  USER_PLAN: 'user_plan',
  USER_ROLE: 'user_role',
  PLATFORM: 'platform',
  CONTENT_TYPE: 'content_type',
  FEATURE_USED: 'feature_used',
};

export default GA_CONFIG;
