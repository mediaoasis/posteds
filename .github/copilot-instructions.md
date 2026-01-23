# Posteds - AI Coding Agent Instructions

## Project Overview
Posteds is a full-stack AI-powered social media management platform built with React 19, TypeScript, Node.js/Express, Prisma ORM (PostgreSQL), and Google Gemini AI. It enables users to create, schedule, and publish social media content across multiple platforms (Twitter/X, Facebook, Instagram) with AI-driven content generation and analytics.

## Architecture & Key Components

### Frontend (React + Vite + TypeScript)
- **Entry**: [App.tsx](App.tsx) - Main app with lazy-loaded routes and role-based theming
- **Components**: [components/](components/) - 40+ React components following consistent patterns
- **Services**: [services/](services/) - Frontend API clients (e.g., [gemini.client.ts](services/gemini.client.ts), [creditService.ts](services/creditService.ts))
- **i18n**: [i18n.ts](i18n.ts) + [locales/](locales/) - 3 languages (en, ar RTL, es) with 93+ keys
- **Styling**: Tailwind CSS 4.x with role-based dynamic theming via [themeService.ts](services/themeService.ts)

### Backend (Node.js + Express)
- **Server**: [server.js](server.js) - 4700+ line monolithic Express server handling all API routes
- **Database**: [prisma/schema.prisma](prisma/schema.prisma) - PostgreSQL with 15+ models (User, Session, Post, CreditTransaction, etc.)
- **Services**: [services/](services/) - authApi.js, facebookTokenApi.js, twitterProxyApi.js, hyperPayService.js, emailService.js
- **API Docs**: Swagger/OpenAPI at `/api-docs` configured via [swagger.config.js](swagger.config.js)

### Authentication & Authorization
- **Bearer token auth**: Stored in localStorage as `posteds_auth` with `{token, role, userId, plan}`
- **Auth flow**: Login → SHA-256 password hash → Session token → 7-day expiry
- **Headers**: `Authorization: Bearer <token>` required for protected routes
- **Roles**: `admin` (purple theme) vs `user` (indigo theme) with different feature access

### Database Patterns
- **Prisma Client**: Always use `await prisma.<model>.<operation>()` - never direct SQL
- **Migrations**: `npm run db:migrate` for schema changes, auto-generates client
- **Seeding**: [scripts/seedConfig.js](scripts/seedConfig.js) and other seed scripts for test data
- **Config caching**: In-memory cache (60s TTL) for Config table in [server.js](server.js) lines 80-95

### Credit System & Plans
- **Plan tiers**: free (300), pro (1000), business (10000), enterprise (unlimited) - see [planService.ts](services/planService.ts)
- **Credit costs**: Post generation (30), image (30), publish (5), upload video (15) - defined in [server.js](server.js) lines 25-34
- **Enforcement**: `canUseFeature(plan, feature)` checks via [planService.ts](services/planService.ts)
- **Deduction**: POST `/api/user/credits/deduct` with `{userId, amount, action}`

## Critical Development Workflows

### Local Development
```bash
# Terminal 1: Backend
node server.js              # Runs on port 3001

# Terminal 2: Frontend  
npm run dev                 # Vite on port 5173

# Or combined:
npm run dev:all            # Runs both concurrently
```

### Database Operations
```bash
npm run db:migrate         # Run migrations (creates client)
npm run db:setup          # Migrate + seed config
npm run db:studio         # Open Prisma Studio GUI
npm run db:status         # Check migration status
```

### Production Setup - Required Seed Files
For proper production deployment, run these seed scripts in order:

**Core Configuration (Required)**
```bash
node scripts/seedConfig.js              # API keys, social tokens, app config from .env.local
```

**Content Management System (Required for public pages)**
```bash
node scripts/seedHeaderFooter.cjs       # Header/footer navigation, branding, social links
node scripts/seedAllPoliciesContent.cjs # Terms, Privacy, Cookies, GDPR, Security policies
node scripts/seedFAQContent.cjs         # FAQ page questions/answers
node scripts/seedContactContent.cjs     # Contact page content, support info
node scripts/seedLanguagesContent.cjs   # Language support page content
node scripts/seedPageContent.cjs        # Home page content (hero, features, pricing titles)
node scripts/seedPricingPlans.cjs       # Pricing plans data (Free, Pro, Business, Enterprise)
node scripts/seedFooterPages.cjs        # Footer pages (About, Blog, Careers, etc.)
node scripts/seedSEO.cjs                # SEO metadata for 42 pages (titles, descriptions, OG tags)
```

**Multi-Language Translation (Automatic AI Translation)**
```bash
node scripts/translateAllContent.js     # Translates all content to 12 languages using Gemini AI
```

**Optional Seeds (for testing/demo)**
```bash
node scripts/seedEmailLogs.js           # Sample email logs for admin panel
```

**Recommended Production Sequence**
```bash
# 1. Run migrations and generate Prisma client
npm run db:migrate

# 2. Seed core configuration (required)
node scripts/seedConfig.js

# 3. Seed CMS content (required for public-facing pages)
node scripts/seedHeaderFooter.cjs
node scripts/seedAllPoliciesContent.cjs
node scripts/seedFAQContent.cjs
node scripts/seedContactContent.cjs
node scripts/seedLanguagesContent.cjs
node scripts/seedPageContent.cjs
node scripts/seedPricingPlans.cjs
node scripts/seedFooterPages.cjs
node scripts/seedSEO.cjs

# 4. AI Translation (translates all English content to 11 other languages)
node scripts/translateAllContent.js

# 5. Verify setup
npm run db:studio  # Open Prisma Studio to verify data
```

**One-Command Setup**
```bash
npm run setup:fresh   # Interactive: creates DB, runs all seeds, translates, creates admin
npm run setup         # Same but skips npm install
```

**Note**: All seed scripts use upsert operations, so they're safe to run multiple times without creating duplicates.

### Testing Scripts
- 150+ utility scripts in [scripts/](scripts/) for debugging (e.g., `testEmail.js`, `checkTwitterConfig.js`, `testMonetizationFlow.cjs`)
- Run via `node scripts/<name>.js` - most require DB connection

### Environment Setup
- **Required**: Copy [.env.example](.env.example) to `.env.local`
- **Key vars**: `GEMINI_API_KEY` (required), `DATABASE_URL`, `VITE_BACKEND_API_URL`
- **API config**: [api.config.ts](api.config.ts) centralizes URL management with fallbacks

## Project-Specific Conventions

### Component Patterns
1. **Lazy loading**: Heavy components loaded via `lazy(() => import('./components/X'))` in [App.tsx](App.tsx)
2. **Translation hooks**: Always use `const { t } = useTranslation()` for user-facing strings
3. **Theme colors**: Get via `getThemeColors(userRole)` for role-specific styling
4. **Feature gates**: Wrap premium features with `<FeatureGate>` component ([FeatureGate.tsx](components/FeatureGate.tsx))
5. **Auth headers**: Use `getAuthHeaders()` helper in [gemini.client.ts](services/gemini.client.ts)

### API Integration
- **Frontend→Backend**: Relative paths (`/api/*`) proxied by Vite to backend (see [vite.config.ts](vite.config.ts) lines 12-24)
- **Gemini AI**: Two implementations: [gemini.client.ts](services/gemini.client.ts) (frontend) and [gemini.server.js](services/gemini.server.js) (backend)
- **Social platforms**: Platform-specific APIs in [twitterProxyApi.js](services/twitterProxyApi.js), [facebookTokenApi.js](services/facebookTokenApi.js)
- **Rate limiting**: Meta rate limiter ([metaRateLimiter.js](services/metaRateLimiter.js)) and Twitter rate limiter enforced

### State Management
- **No Redux/Context**: Props drilling and local state only
- **LocalStorage keys**: `posteds_auth`, `posteds_language`, `posteds_theme`
- **Auth persistence**: Check localStorage in useEffect hooks for auth state

### Styling Guidelines
- **Tailwind-first**: Use utility classes, avoid custom CSS except [styles.css](styles.css)
- **Dynamic colors**: Use `themeColors.primary`, `.primaryHex` for inline styles
- **RTL support**: Arabic translations trigger dir="rtl" automatically via i18n config
- **Icons**: Lucide React only (e.g., `<Sparkles />`, `<Zap />`)

## Integration Points

### Social Media APIs
- **Twitter OAuth 2.0**: Guided by [TWITTER_OAUTH2_GUIDE.md](TWITTER_OAUTH2_GUIDE.md), stores creds in Config table
- **Facebook Graph API**: Access tokens managed in [facebookTokenApi.js](services/facebookTokenApi.js)
- **Rate limits**: Enforced server-side, check [TWITTER_RATE_LIMIT_GUIDE.md](TWITTER_RATE_LIMIT_GUIDE.md)

### Payment Processing
- **HyperPay**: Integration via [hyperPayService.js](services/hyperPayService.js), config in [HYPERPAY_SETUP.md](HYPERPAY_SETUP.md)
- **Webhooks**: Handle payment status updates in [server.js](server.js)

### Email System
- **Nodemailer**: Configured in [emailService.js](services/emailService.js)
- **Email logs**: Stored in EmailLog table, viewable in admin panel
- **Templates**: HTML emails for notifications, welcome, credit warnings

## Common Pitfalls & Solutions

1. **Prisma client not found**: Run `npx prisma generate` after schema changes
2. **CORS errors**: Backend CORS configured in [server.js](server.js) - check origin settings
3. **Token expiry**: Sessions expire after 7 days, handle 401s by redirecting to login
4. **Credit deduction failures**: Always check user credits before actions, handle insufficient credits gracefully
5. **Translation missing**: Check [locales/en/translation.json](locales/en/translation.json) for key structure
6. **Role-based features**: Verify `userRole` state before rendering admin-only components

## Key Documentation Files
- [README.md](README.md) - Quick start and feature overview
- [AUTHENTICATION_GUIDE.md](AUTHENTICATION_GUIDE.md) - Complete auth implementation
- [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) - Schema documentation
- [TRANSLATION_GUIDE.md](TRANSLATION_GUIDE.md) - i18n implementation details
- [PERFORMANCE_GUIDE.md](PERFORMANCE_GUIDE.md) - Optimization strategies
- [API_CONFIGURATION_MIGRATION.md](API_CONFIGURATION_MIGRATION.md) - Backend URL management

## Build & Deployment
```bash
npm run build              # Vite production build → dist/
npm run preview            # Preview production build
npm run analyze            # Bundle size visualization
```

- **Output**: [dist/](dist/) contains optimized static files
- **Code splitting**: Configured in [vite.config.ts](vite.config.ts) lines 38-46 (react-vendor, icons, charts, i18n chunks)
- **Production**: Serve [dist/](dist/) as static files, backend as separate Node.js process
