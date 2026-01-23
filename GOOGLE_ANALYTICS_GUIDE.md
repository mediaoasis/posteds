# Google Analytics (GA4) Implementation Guide

## ✅ Completed Setup

### 1. Core Infrastructure ✅
- ✅ Added GA4 tracking script to [index.html](index.html)
- ✅ Created analytics configuration ([config/analytics.config.ts](config/analytics.config.ts))
- ✅ Created analytics utilities ([services/analytics.ts](services/analytics.ts))
- ✅ Created event tracking helpers ([services/eventTracking.ts](services/eventTracking.ts))
- ✅ Created React hooks ([hooks/useAnalytics.ts](hooks/useAnalytics.ts))
- ✅ Added automatic page view tracking in [App.tsx](App.tsx)

### 2. Configuration Files ✅

**[config/analytics.config.ts](config/analytics.config.ts)**
- GA4 Measurement ID configuration
- Event categories and names
- Custom dimensions
- 50+ predefined event types

**[services/analytics.ts](services/analytics.ts)**
- Core tracking functions
- Page view tracking
- Event tracking
- E-commerce tracking
- User properties
- Exception tracking
- GDPR compliance (opt-in/opt-out)

**[services/eventTracking.ts](services/eventTracking.ts)**
- Pre-built tracking functions for:
  - User actions (signup, login, logout)
  - Content creation and publishing
  - Social media connections
  - AI feature usage
  - Monetization events
  - Navigation and engagement
  - Support interactions
  - Error tracking

## 🔧 Setup Instructions

### Step 1: Get Your GA4 Measurement ID

1. Go to [Google Analytics](https://analytics.google.com/)
2. Create a new GA4 property (if not already created)
3. Get your Measurement ID (format: `G-XXXXXXXXXX`)
4. Replace the placeholder in [index.html](index.html) line 8:
   ```html
   <script async src="https://www.googletagmanager.com/gtag/js?id=YOUR_GA_ID"></script>
   ```
5. Replace placeholder in line 14:
   ```javascript
   const GA_ID = 'YOUR_ACTUAL_GA_ID'; // e.g., G-ABC123XYZ
   ```

### Step 2: Add to Environment Variables (Optional)

Add to `.env.local`:
```env
VITE_GA_TRACKING_ID=G-YOUR_ACTUAL_ID
```

Then update [config/analytics.config.ts](config/analytics.config.ts):
```typescript
export const GA_TRACKING_ID = import.meta.env.VITE_GA_TRACKING_ID || 'G-XXXXXXXXXX';
```

### Step 3: Verify Installation

1. Start your development server: `npm run dev`
2. Open browser DevTools → Console
3. Look for: `🔍 Google Analytics initialized: G-XXXXXXXXXX`
4. Navigate between pages and check for: `📊 GA Page View: /path Title`

## 📊 Tracking Features

### Automatic Tracking ✅
- ✅ **Page Views**: Automatically tracked on route changes
- ✅ **User Properties**: Tracked when user logs in
  - User ID
  - User Plan (free/pro/business/enterprise)
  - User Role (user/admin)

### Manual Event Tracking

Import the tracking functions you need:

```typescript
import { 
  trackSignup, 
  trackLogin, 
  trackContentGenerate,
  trackPostSuccess 
} from '../services/eventTracking';
```

#### User Events
```typescript
// Signup
trackSignup('email'); // or 'google', 'facebook'

// Login
trackLogin('email');

// Logout
trackLogout();

// Plan upgrade
trackPlanUpgrade('free', 'pro', 29.99);
```

#### Content Events
```typescript
// Generate content
trackContentGenerate('text', 'twitter');
trackContentGenerate('image', 'instagram');

// Schedule post
trackContentSchedule('twitter', 'scheduled');

// Publish post
trackContentPublish('facebook', true);

// Delete content
trackContentDelete('draft');
```

#### Social Media Events
```typescript
// Connect platform
trackSocialConnect('twitter');
trackSocialConnect('facebook');
trackSocialConnect('instagram');

// Disconnect platform
trackSocialDisconnect('twitter');

// Post success/failure
trackPostSuccess('twitter', 'text+image');
trackPostFailure('facebook', 'Invalid access token');
```

#### AI Feature Events
```typescript
// Brand DNA save
trackBrandDNASave(8); // 8 fields completed

// Strategy generation
trackStrategyGenerate(15); // 15 topics generated

// Image generation
trackImageGenerate('sunset beach', true);

// Text generation
trackTextGenerate(280, 'twitter');
```

#### Monetization Events
```typescript
// View pricing
trackViewPricing('dashboard');

// Start checkout
trackStartCheckout('pro', 29.99);

// Complete purchase
trackCompletePurchase('txn_12345', 'pro', 29.99, 'USD');

// Purchase failed
trackPurchaseFailed('pro', 'Payment declined');

// Add credits
trackAddCredits(1000, 19.99);
```

#### Engagement Events
```typescript
// Search
trackSearch('twitter analytics', 42);

// Filter
trackFilter('platform', 'twitter');

// Export data
trackDataExport('analytics', 'csv');

// Share content
trackContentShare('twitter', 'blog-post');
```

#### Support Events
```typescript
// Contact form
trackContactFormSubmit('Billing Question');

// Newsletter signup
trackNewsletterSignup('footer');

// FAQ view
trackFAQView('How to connect Twitter?');

// Documentation view
trackDocumentationView('API Authentication');
```

#### Error Tracking
```typescript
// API errors
trackAPIError('/api/posts', 500, 'Internal server error');

// Validation errors
trackValidationError('email', 'Invalid email format');

// Upload errors
trackUploadError('image/png', 'File too large');
```

## 🎯 Implementation Examples

### Example 1: Track Button Click in Component

```typescript
import { trackEvent } from '../services/analytics';

const MyComponent = () => {
  const handleClick = () => {
    trackEvent('button_click', {
      category: 'Engagement',
      label: 'CTA Button',
      value: 1
    });
    
    // Your button logic...
  };
  
  return <button onClick={handleClick}>Click Me</button>;
};
```

### Example 2: Track Form Submission

```typescript
import { trackContactFormSubmit } from '../services/eventTracking';

const ContactForm = () => {
  const handleSubmit = async (data) => {
    try {
      await submitForm(data);
      trackContactFormSubmit(data.topic);
    } catch (error) {
      trackAPIError('/api/contact', 500, error.message);
    }
  };
  
  return <form onSubmit={handleSubmit}>...</form>;
};
```

### Example 3: Track Content Generation

```typescript
import { trackContentGenerate, trackImageGenerate } from '../services/eventTracking';

const ContentEngine = () => {
  const generateContent = async () => {
    // Track text generation
    trackContentGenerate('text', 'twitter');
    
    const content = await generateAIContent();
    
    if (includesImage) {
      // Track image generation
      trackImageGenerate(content.imagePrompt, true);
    }
  };
  
  return <button onClick={generateContent}>Generate</button>;
};
```

### Example 4: Track User Journey

```typescript
import { useEffect } from 'react';
import { setUserProperties } from '../services/analytics';

const Dashboard = ({ userId, userPlan, userRole }) => {
  useEffect(() => {
    // Track user properties
    setUserProperties({
      user_id: userId,
      user_plan: userPlan,
      user_role: userRole,
    });
  }, [userId, userPlan, userRole]);
  
  return <div>Dashboard Content</div>;
};
```

## 🔒 GDPR Compliance

### Cookie Consent Integration

```typescript
import { optInTracking, optOutTracking } from '../services/analytics';

const CookieConsent = () => {
  const handleAccept = () => {
    optInTracking();
    // Save preference to localStorage
    localStorage.setItem('ga_consent', 'accepted');
  };
  
  const handleDecline = () => {
    optOutTracking();
    localStorage.setItem('ga_consent', 'declined');
  };
  
  return (
    <div>
      <button onClick={handleAccept}>Accept</button>
      <button onClick={handleDecline}>Decline</button>
    </div>
  );
};
```

### Check Opt-Out Status

```typescript
import { hasOptedOut } from '../services/analytics';

if (!hasOptedOut()) {
  // Track events
}
```

## 📈 Analytics Dashboard

After implementation, you can view:

1. **Real-time Users**: See active users on your site
2. **Page Views**: Track which pages are most visited
3. **User Flow**: Understand user navigation patterns
4. **Events**: See all custom events tracked
5. **Conversions**: Track signups, purchases, upgrades
6. **User Demographics**: Age, location, device, browser
7. **E-commerce**: Revenue, transactions, products

## 🧪 Testing Checklist

- [ ] GA4 script loads in browser (check Network tab)
- [ ] Console shows "Google Analytics initialized"
- [ ] Page views tracked on navigation
- [ ] User properties set on login
- [ ] Events appear in GA4 DebugView (enable in GA4 settings)
- [ ] E-commerce tracking works for purchases
- [ ] Error tracking captures exceptions
- [ ] Opt-out functionality works

## 🚀 Next Steps

1. **Enable Enhanced Measurement** in GA4:
   - Scrolls
   - Outbound clicks
   - Site search
   - Video engagement
   - File downloads

2. **Set Up Conversions** in GA4:
   - Mark important events as conversions
   - Examples: signup, purchase, upgrade

3. **Create Custom Reports**:
   - User acquisition funnel
   - Content performance
   - Social media ROI
   - Feature adoption

4. **Set Up Alerts**:
   - Traffic drops
   - Conversion rate changes
   - Error rate increases

5. **Integrate with Google Search Console**:
   - See search queries
   - Track organic traffic
   - Monitor SEO performance

## 📝 Notes

- GA4 data appears with a 24-48 hour delay in reports
- Use DebugView for real-time testing
- Events are sampled at high traffic volumes
- Maximum 500 distinct event names per property
- Custom parameters limited to 25 per event
- User properties limited to 25 per property

## 🔗 Resources

- [GA4 Documentation](https://support.google.com/analytics/answer/10089681)
- [GA4 Event Reference](https://support.google.com/analytics/answer/9267735)
- [GA4 DebugView](https://support.google.com/analytics/answer/7201382)
- [Measurement Protocol](https://developers.google.com/analytics/devguides/collection/protocol/ga4)
