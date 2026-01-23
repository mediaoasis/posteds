# Pricing Plans Management System - Implementation Guide

## Overview
A complete pricing plans management system has been implemented to allow admins to manage multilingual pricing data through a dedicated admin interface.

## What Was Implemented

### 1. Backend API Endpoints (server.js)
Three new API endpoints added after line 4288:

#### GET `/api/admin/pricing-plans`
- **Authentication**: Required (admin only)
- **Query Parameters**: `language` (default: 'en')
- **Returns**: Array of pricing plans for the specified language
- **Data Source**: PageContent table (pageId='home', section='pricing', contentKey='plans')

#### POST `/api/admin/pricing-plans`
- **Authentication**: Required (admin only)
- **Request Body**: `{ plans: Plan[], language: string }`
- **Operation**: Upsert - creates or updates pricing plans for a language
- **Response**: `{ success: true, plans: Plan[] }`

#### DELETE `/api/admin/pricing-plans/:planId`
- **Authentication**: Required (admin only)
- **URL Parameters**: `planId` - ID of the plan to delete
- **Query Parameters**: `language` - language code
- **Operation**: Removes a specific plan from the language's plans array
- **Response**: `{ success: true, message: string }`

### 2. Frontend Admin Component
**File**: `components/AdminPricingManager.tsx` (532 lines)

#### Features:
- **Language Selector**: Switch between English, Arabic, and Spanish
- **Plan CRUD Operations**: Create, Read, Update, Delete pricing plans
- **Plan Templates**: Quick create using Free, Pro, Business, Enterprise templates
- **Visual Editor**: Modal-based editing interface with validation
- **Plan Fields**:
  - Basic: id, name, description, cta (call-to-action)
  - Pricing: priceMonthly, priceYearly, periodMonthly, periodYearly
  - Features: Dynamic array with add/remove capability
  - Visual: color, icon (Sparkles/Zap/Crown/Building2), highlighted flag
- **Real-time Updates**: Automatic save and fetch based on language selection
- **User Feedback**: Success/error messages with auto-dismiss

### 3. Frontend Integration

#### App.tsx
- Added lazy import: `const AdminPricingManager = lazy(() => import('./components/AdminPricingManager'));`
- Added route case: `case 'pricing-manager': return <AdminPricingManager />;`

#### Sidebar.tsx
- Added DollarSign icon from lucide-react
- Added navigation item:
  ```typescript
  {
    id: 'pricing-manager',
    translationKey: 'navigation.pricingManager',
    icon: DollarSign,
    minPlan: 'free',
    adminOnly: true
  }
  ```

#### Translations
Updated all 3 language files with navigation key:
- **English** (locales/en/translation.json): `"pricingManager": "Pricing Plans"`
- **Arabic** (locales/ar/translation.json): `"pricingManager": "خطط الأسعار"`
- **Spanish** (locales/es/translation.json): `"pricingManager": "Planes de Precios"`

### 4. Database Schema
No changes needed! Uses existing `PageContent` table:
- **pageId**: 'home'
- **section**: 'pricing'
- **contentKey**: 'plans'
- **language**: 'en' | 'ar' | 'es'
- **contentValue**: JSON string of Plan[] array
- **contentType**: 'json'
- **isActive**: true

### 5. Seed Script
**File**: `scripts/seedPricingPlans.cjs`

Creates default pricing plans for all 3 languages:
- **Free**: 0/month, 300 AI credits, 1 social account
- **Pro**: 29/month, 1,000 AI credits, 5 accounts (marked as "Most Popular")
- **Business**: 99/month, 10,000 AI credits, 15 accounts
- **Enterprise**: 299/month, unlimited credits, unlimited accounts

Run with:
```bash
node scripts/seedPricingPlans.cjs
```

## Data Structure

### Plan Object Schema
```typescript
interface Plan {
  id: string;              // 'free' | 'pro' | 'business' | 'enterprise'
  name: string;            // Display name
  description: string;     // Short description
  priceMonthly: string;    // Monthly price (number or string)
  priceYearly: string;     // Yearly price (number or string)
  periodMonthly: string;   // E.g., '/month', '/شهر', '/mes'
  periodYearly: string;    // E.g., '/year', '/سنة', '/año'
  features: string[];      // Array of feature strings
  cta: string;            // Call-to-action button text
  color: string;          // Tailwind color name
  highlighted: boolean;   // Show "Most Popular" badge
  icon: string;           // 'Sparkles' | 'Zap' | 'Crown' | 'Building2'
}
```

## How It Works

### Admin Flow:
1. Admin logs in and navigates to "Pricing Plans" (shown only to admins)
2. Selects a language from the dropdown (English/Arabic/Spanish)
3. Sees all pricing plans for that language
4. Can:
   - Add new plan (blank or from template)
   - Edit existing plan (opens modal)
   - Delete plan (with confirmation)
5. Changes auto-save to backend
6. Changes immediately appear on public site for that language

### Public Site Flow:
1. User visits home page
2. Home component fetches page content: `/api/pages/home?language={lang}`
3. Home component looks for `content.pricing.plans`
4. Displays pricing plans using the CMS data
5. Falls back to hardcoded plans if CMS data is empty

### Data Flow:
```
AdminPricingManager (Frontend)
    ↓ POST/GET/DELETE
Admin API Endpoints (Backend)
    ↓ Prisma
PageContent Table (Database)
    ↓ GET
Public API Endpoint
    ↓
Home Component (Public Site)
```

## API Authorization

All admin endpoints use this middleware chain:
```javascript
authenticateToken  // Verifies Bearer token
requireAdmin       // Checks user.role === 'admin'
```

Headers required:
```javascript
Authorization: Bearer <token>
```

## Testing Instructions

### 1. Start the Application
```bash
# Terminal 1: Backend
node server.js

# Terminal 2: Frontend
npm run dev
```

### 2. Seed Initial Data (if not done)
```bash
node scripts/seedPricingPlans.cjs
```

### 3. Test Admin Interface
1. Login as admin
2. Navigate to "Pricing Plans" in sidebar
3. Switch between languages and verify plans load
4. Edit a plan and verify it saves
5. Add a new plan and verify it appears
6. Delete a plan and verify it's removed

### 4. Test Public Site
1. Visit home page (logout or use incognito)
2. Change language using language selector
3. Scroll to pricing section
4. Verify plans change based on language
5. Verify edited/new plans appear correctly

## Troubleshooting

### Plans Not Showing in Admin
- Check console for API errors
- Verify user role is 'admin'
- Run seed script to populate initial data
- Check browser network tab for 401/403 errors

### Plans Not Showing on Public Site
- Check if Home component is fetching `/api/pages/home`
- Verify PageContent records exist in database
- Check if `content.pricing.plans` is undefined
- Review browser console for parsing errors

### Language Not Switching
- Verify translation files have `pricingManager` key
- Check i18n configuration
- Clear localStorage and refresh

## Files Modified/Created

### Created:
- ✅ `components/AdminPricingManager.tsx` (532 lines)
- ✅ `scripts/seedPricingPlans.cjs` (189 lines)
- ✅ `PRICING_MANAGER_GUIDE.md` (this file)

### Modified:
- ✅ `server.js` (added 3 API endpoints, ~120 lines)
- ✅ `App.tsx` (added lazy import and route)
- ✅ `components/Sidebar.tsx` (added navigation item)
- ✅ `locales/en/translation.json` (added pricingManager key)
- ✅ `locales/ar/translation.json` (added pricingManager key)
- ✅ `locales/es/translation.json` (added pricingManager key)

## Future Enhancements

Potential improvements:
1. **AI Translation**: Add button to auto-translate plans from English to other languages
2. **Plan Reordering**: Drag-and-drop to change plan display order
3. **Preview Mode**: Show how plans will appear on public site
4. **Version History**: Track changes to plans over time
5. **Bulk Import/Export**: Import/export plans as JSON/CSV
6. **A/B Testing**: Test different pricing strategies
7. **Currency Support**: Add multi-currency pricing
8. **Plan Analytics**: Track which plans get most clicks/conversions

## Summary

✅ **Complete pricing management system implemented**
- Backend: 3 RESTful API endpoints with admin authentication
- Frontend: Full-featured admin interface with CRUD operations
- Database: Leverages existing PageContent table structure
- Localization: Full support for 3 languages
- Integration: Seamlessly connects with public home page
- Seeded: Default plans ready to use

**The system is production-ready and fully functional!**
