# Posteds - Fresh Setup Guide

## 🚀 Quick Start

```bash
npm run setup:fresh
```

This single command will:
1. Install all dependencies
2. Create/configure the database
3. Generate Prisma client
4. Seed all configuration and content
5. Seed SEO metadata for all pages
6. Translate content to 12 languages
7. Create an admin user
8. Validate the setup

## 📋 What Gets Configured

### 1. **Core Configuration** ✅
- Database connection and schema
- API keys (Gemini, Twitter, Facebook, Instagram)
- Email service configuration
- Payment provider settings (HyperPay)
- Image generation credentials (Google Cloud)

**Script**: `seedAllConfig.js`, `loadCredentials.cjs`, `storeImagenCredentials.cjs`

### 2. **CMS Content** ✅
All content is seeded in English and automatically translated to 11 other languages:

#### Header & Footer
- Navigation menu items
- Logo and branding
- Social media links
- Footer sections
- Contact information

**Script**: `seedHeaderFooter.cjs`

#### Home Page Content
- Hero section (title, subtitle, CTAs)
- Stats section
- Features section
- How it works section
- Testimonials
- Pricing section titles

**Script**: `seedPageContent.cjs`

#### Pricing Plans ✅ **NEW**
- **Free Plan**: 300 credits, 1 account, basic features
- **Pro Plan**: 1,000 credits, 5 accounts, advanced features
- **Business Plan**: 10,000 credits, 15 accounts, priority support
- **Enterprise Plan**: Unlimited, custom solutions

All plans include:
- Monthly/yearly pricing
- Feature lists
- Icons and color themes
- CTA buttons

**Script**: `seedPricingPlans.cjs`  
**Admin Management**: Available at `/admin` → Pricing Plans tab

#### Footer Pages
- About Us
- Blog
- Careers
- Press
- Help Center
- Documentation
- Tutorials
- Partners
- Affiliates
- Community
- Case Studies

**Script**: `seedFooterPages.cjs`

#### Legal Pages
- Terms of Service
- Privacy Policy
- Cookie Policy
- GDPR Compliance
- Acceptable Use Policy
- Security Policy

**Script**: `seedAllPoliciesContent.cjs`

#### Support Pages
- FAQ (10+ questions)
- Contact page content
- Language support page

**Scripts**: `seedFAQContent.cjs`, `seedContactContent.cjs`, `seedLanguagesContent.cjs`

#### SEO Metadata
- Pre-configured SEO for 42 pages
- Title tags, meta descriptions, keywords
- Open Graph tags for social sharing
- Twitter Card metadata
- Noindex flags for admin pages

**Script**: `seedSEO.cjs`

### 3. **Multi-Language Support** ✅
Content is automatically translated to 12 languages:
- English (en)
- Arabic (ar)
- Spanish (es)
- French (fr)
- German (de)
- Italian (it)
- Portuguese (pt)
- Russian (ru)
- Chinese (zh)
- Japanese (ja)
- Korean (ko)
- Hindi (hi)

**Script**: `translateAllContent.js` (uses Google Gemini AI)

### 4. **SEO Configuration** ✅ **NEW**
Pre-configured SEO meta tags for all pages:
- Dynamic page titles
- Meta descriptions
- Keywords
- Open Graph tags (Facebook)
- Twitter Card tags
- Canonical URLs
- Structured data

**Configuration**: `config/seo.config.ts`  
**Component**: `components/SEO.tsx`  
**Documentation**: `SEO_IMPLEMENTATION_STATUS.md`

**Pages with SEO**:
- Home page
- Pricing page
- About page
- Contact page
- FAQ page
- All policy pages
- All footer pages

### 5. **Google Analytics (GA4)** ✅ **NEW**
Pre-integrated analytics tracking:
- Automatic page view tracking
- Event tracking (50+ predefined events)
- User behavior tracking
- E-commerce tracking
- Error tracking
- GDPR compliance (opt-in/opt-out)

**Configuration**: `config/analytics.config.ts`  
**Services**: `services/analytics.ts`, `services/eventTracking.ts`  
**Hook**: `hooks/useAnalytics.ts`  
**Documentation**: `GOOGLE_ANALYTICS_GUIDE.md`

**Setup Required**: Add your GA4 Measurement ID to `index.html` (line 8 and 14)

### 6. **Admin User** ✅
Creates default admin account:
- Username: `admin`
- Password: You'll be prompted to set during setup
- Role: `admin`
- Plan: `enterprise`
- Credits: Unlimited

**Script**: `createAdminUser.js`

## 🔧 Manual Configuration (Optional)

### Google Analytics
1. Get GA4 Measurement ID from [Google Analytics](https://analytics.google.com/)
2. Edit `index.html`:
   ```html
   <!-- Line 8 -->
   <script async src="https://www.googletagmanager.com/gtag/js?id=G-YOUR_ACTUAL_ID"></script>
   
   <!-- Line 14 -->
   const GA_ID = 'G-YOUR_ACTUAL_ID';
   ```

### Social Media APIs
Add to `.env.credentials`:
```env
# Twitter/X OAuth 2.0
TWITTER_CLIENT_ID=your_client_id
TWITTER_CLIENT_SECRET=your_client_secret
TWITTER_BEARER_TOKEN=your_bearer_token

# Facebook Graph API
FACEBOOK_APP_ID=your_app_id
FACEBOOK_APP_SECRET=your_app_secret
FACEBOOK_ACCESS_TOKEN=your_access_token

# Instagram Basic Display API
INSTAGRAM_APP_ID=your_app_id
INSTAGRAM_APP_SECRET=your_app_secret
```

### Email Service
Add to `.env.local`:
```env
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=your_email@example.com
EMAIL_PASSWORD=your_password
EMAIL_FROM=noreply@posteds.net
```

### Payment Provider (HyperPay)
Add to `.env.credentials`:
```env
HYPERPAY_ENTITY_ID=your_entity_id
HYPERPAY_ACCESS_TOKEN=your_access_token
HYPERPAY_TEST_MODE=true
```

## 📊 Admin Features Available After Setup

### Content Management
1. **Header/Footer Settings** - Manage navigation, branding, social links
2. **Page Content Manager** - Edit all public page content
3. **Pricing Plans Manager** ✅ **NEW** - Manage pricing tiers, features, pricing
4. **FAQ Manager** - Add/edit/delete FAQ questions
5. **Contact Manager** - View contact form submissions

### Analytics & Monitoring ✅ **NEW**
- Google Analytics dashboard integration
- Real-time user tracking
- Event monitoring
- Conversion tracking

### User Management
- View all users
- Manage user plans
- Credit management
- User activity logs

### System Configuration
- API key management
- Email logs viewer
- System health checks
- Database status

## 🔍 Verification

After setup, verify everything is working:

```bash
npm run setup:verify
```

This checks:
- ✅ Database connection
- ✅ Required tables exist
- ✅ Configuration loaded
- ✅ CMS content seeded
- ✅ Pricing plans available
- ✅ Translations exist
- ✅ Admin user created

## 🚨 Troubleshooting

### Database Connection Error
```bash
# Check DATABASE_URL in .env.local
# Format: postgresql://user:password@localhost:5432/Posteds
```

### Missing Translations
```bash
# Re-run translation
npm run setup:translate
```

### Missing Pricing Plans
```bash
# Re-seed pricing plans
node scripts/seedPricingPlans.cjs
```

### Admin User Not Created
```bash
# Create admin manually
npm run setup:admin
```

## 📚 Related Documentation

- **Analytics**: `GOOGLE_ANALYTICS_GUIDE.md`
- **SEO**: `SEO_IMPLEMENTATION_STATUS.md`
- **Pricing Manager**: `PRICING_MANAGER_GUIDE.md`
- **CMS Guide**: `CMS_GUIDE.md`
- **API Documentation**: Available at `/api-docs` after starting server
- **Quick Setup**: `QUICK_SETUP.md`
- **Main README**: `README.md`

## 🎯 Next Steps After Setup

1. **Start the application**:
   ```bash
   npm run dev:all
   ```

2. **Login as admin**:
   - Navigate to `http://localhost:5173/admin`
   - Use credentials created during setup

3. **Configure Analytics**:
   - Add GA4 Measurement ID to `index.html`
   - Verify tracking in Google Analytics

4. **Customize Content**:
   - Edit pricing plans via admin panel
   - Update home page content
   - Add custom footer pages

5. **Connect Social Media**:
   - Add API credentials
   - Test social media connections
   - Verify posting functionality

6. **Test Payment Flow**:
   - Configure HyperPay credentials
   - Test plan upgrades
   - Verify payment processing

## 💡 Pro Tips

1. **Regular Backups**: Always backup your database before major changes
2. **Test Translations**: Review AI-generated translations for accuracy
3. **Monitor Analytics**: Check GA4 dashboard regularly for insights
4. **Update SEO**: Customize meta tags for your brand
5. **Manage Plans**: Use admin panel to adjust pricing as needed

---

**Need Help?** Check the documentation files or create an issue on GitHub.
