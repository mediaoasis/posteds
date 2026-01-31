/* eslint-disable no-console */
// Dynamic Google Analytics Initialization
// This script fetches GA configuration from the database and initializes GA4

(async function initializeGA() {
  try {
    // Fetch GA configuration from backend
    const response = await fetch('/api/analytics-config');
    
    if (!response.ok) {
      console.warn('⚠️  Could not fetch GA config from database, using default');
      return;
    }
    
    const config = await response.json();
    
    console.log('📊 GA Config fetched from database:', {
      gaId: config.gaId,
      gaEnabled: config.gaEnabled,
      anonymizeIp: config.anonymizeIp,
      cookieFlags: config.cookieFlags
    });
    
    // Check if GA is enabled and has valid ID
    if (!config.gaEnabled || !config.gaId || config.gaId === 'G-XXXXXXXXXX') {
      console.log('📊 Google Analytics is disabled or not configured');
      return;
    }
    
    console.log('✅ Loading Google Analytics:', config.gaId);
    
    // Create and inject GA script
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${config.gaId}`;
    document.head.appendChild(script);
    
    // Initialize dataLayer
    window.dataLayer = window.dataLayer || [];
    function gtag(){window.dataLayer.push(arguments);}
    window.gtag = gtag;
    
    gtag('js', new Date());
    gtag('config', config.gaId, {
      'anonymize_ip': config.anonymizeIp !== false,
      'cookie_flags': config.cookieFlags || 'SameSite=None;Secure',
      'send_page_view': false // SPA - we handle page views manually
    });
    
    console.log('🔍 Google Analytics initialized:', config.gaId);
    
    // Store GA ID globally for use in analytics.ts
    window.GA_MEASUREMENT_ID = config.gaId;
    
  } catch (error) {
    console.error('❌ Failed to initialize Google Analytics:', error);
  }
})();
