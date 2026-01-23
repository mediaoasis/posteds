<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# 🚀 Posteds - AI-Powered Social Media Management Platform

<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

## 🎯 Overview

Posteds is a comprehensive AI-powered social media management platform that helps brands create, schedule, and optimize their social media presence across multiple platforms. Built with React, TypeScript, Node.js, and powered by Google's Gemini AI.

**View your app in AI Studio**: https://ai.studio/apps/drive/1C_G-0lIVwA1ptsFcO6QGNfwfV42XM4bV

---

## ✨ Key Features

### 🧬 Brand DNA Analysis
- AI-powered brand personality analysis
- Content strategy generation based on brand identity
- Audience targeting and engagement optimization

### 🎨 Content Creation
- AI-generated social media posts
- Custom image generation
- Platform-specific content optimization (Twitter/X, Instagram, Facebook)

### 💰 Monetization Intelligence
- AI-driven monetization strategy recommendations  
- Revenue opportunity analysis
- Business growth planning

### 📅 Smart Scheduling
- Advanced post scheduling system
- Automated publishing with agent-based background tasks
- Multi-platform content distribution

### 🔐 Enterprise Security
- **Complete Bearer token authentication**
- Role-based access control (Admin/User)
- Secure session management
- SHA-256 password encryption

### 🌐 Multi-Language Support
- **12 languages** with automatic AI translation
- Right-to-left (RTL) support for Arabic
- 2,484 translated content items across all pages
- Powered by Google Gemini 2.0 Flash

### 📊 Analytics & Performance
- **Google Analytics (GA4)** integration with 50+ event tracking
- Real-time engagement tracking
- Performance analytics dashboard
- Credit usage monitoring
- Email notification system
- Automatic page view tracking
- E-commerce and conversion tracking

### 💳 Flexible Pricing System (NEW!)
- **Admin-managed pricing plans** via dedicated dashboard
- **4 Plan Tiers**: Free (300 credits), Pro (1,000 credits), Business (10,000 credits), Enterprise (Unlimited)
- **Multilingual pricing** (English, Arabic, Spanish)
- **Dynamic plan features** editable without code changes
- **Seamless upgrade flow** with auto-triggered payment forms
- **HyperPay payment integration**

### 🎨 Advanced SEO & Marketing
- **Pre-configured SEO** meta tags for all pages
- **Dynamic Open Graph** tags for social sharing
- **Twitter Card** integration
- **Canonical URLs** for proper indexing
- **Structured data** support
- **Customizable per-page** SEO settings

### 🌍 Multi-Language Support
- **12 Languages** with automatic AI translation
- Right-to-left (RTL) support for Arabic
- 2,484+ translated content items across all pages
- Powered by Google Gemini 2.0 Flash
- **Automatic language detection** from browser settings
- **Persistent preferences** saved to localStorage
- **Easy language switching** via sidebar or navbar
- **Scalable architecture** - easy to add more languages

---

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for lightning-fast development
- **Tailwind CSS** for responsive design
- **Lucide React** for consistent icons

### Backend  
- **Node.js** with Express server
- **Prisma ORM** with SQLite database
- **JWT-style Bearer token** authentication
- **Swagger/OpenAPI** documentation

### AI Integration
- **Google Gemini AI** for content generation
- **AI image generation** capabilities
- **Natural language processing** for brand analysis

### Social Platforms
- **Twitter/X API** integration
- **Facebook Graph API** support  
- **Instagram Business API** connectivity

---

## 🚀 Quick Start

### ⚡ ONE Command Setup (Recommended)

The fastest way to get started - just **one command** sets up everything!

```bash
# 1. Clone repository
git clone <repository-url>
cd posteds

# 2. Run complete setup (installs dependencies, creates database, seeds everything!)
npm run setup:fresh

# The script will interactively prompt you for:
# - PostgreSQL host, port, username, password
# - Database name (default: posted)
# - Save to .env file? (Y/n)
```

**That's it!** ✨ This single command:
- ✅ Installs all dependencies
- ✅ Creates PostgreSQL database automatically
- ✅ Generates Prisma Client
- ✅ Creates database schema and tables
- ✅ Imports production configuration (52 settings)
- ✅ Seeds CMS content (150+ items)
- ✅ Seeds pricing plans (Free, Pro, Business, Enterprise)
- ✅ Translates content to 12 languages
- ✅ Pre-configures SEO meta tags for all pages
- ✅ Sets up Google Analytics (GA4) tracking
- ✅ Creates admin user (interactive prompt for password)
- ✅ Verifies everything works

**Time:** ~2-3 minutes | **Result:** Production-ready with admin access!

**See:** [FRESH_SETUP_GUIDE.md](FRESH_SETUP_GUIDE.md) for complete setup documentation

---

### 📖 Manual Setup (Alternative)

<details>
<summary>Click to expand manual setup steps</summary>

### Prerequisites
- **Node.js 18+** 
- **PostgreSQL** (for production)
- **npm** or **yarn**
- **Gemini API Key** (from Google AI Studio)

### 1. Installation
```bash
# Clone repository
git clone <repository-url>
cd posteds

# Install dependencies
npm install
```

### 2. Environment Setup
Create `.env.local` file:
```bash
# Database (PostgreSQL for production)
DATABASE_URL="postgresql://postgres:password@localhost:5432/posted"

# Required: Gemini AI API Key
GEMINI_API_KEY=your_gemini_api_key_here

# Optional: Backend URL (defaults to localhost:3001)
VITE_BACKEND_API_URL=http://localhost:3001
```

### 3. Database Setup
```bash
# Generate Prisma client and create database
npx prisma generate
npx prisma db push

# Seed configuration and content
npm run setup:config
npm run setup:cms
```

### 4. Verify Setup
```bash
npm run setup:verify
```

</details>

---

### 4. Start Development
```bash
# Start both frontend and backend
npm run dev:all

# Or start separately:
# Terminal 1: Backend
npm run server

# Terminal 2: Frontend
npm run dev
```

### 5. Access Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Swagger Docs**: http://localhost:3001/api-docs
- **Database Admin**: http://localhost:5555 (run `npm run db:studio`)

---

## 📚 Documentation

### Setup Guides
- [⚡ Single Command Setup](SINGLE_COMMAND_SETUP.md) - **ONE command to set up everything!**
- [🏭 Production Setup Guide](PRODUCTION_SETUP.md) - Complete production deployment guide
- [📋 Setup Complete Summary](SETUP_COMPLETE.md) - What's included in the setup

### Core Guides
- [🔐 Authentication Guide](AUTHENTICATION_GUIDE.md) - Complete authentication implementation
- [📖 API Documentation](SWAGGER_API_DOCS.md) - Interactive Swagger/OpenAPI docs
- [🗄️ Database Schema](DATABASE_SCHEMA.md) - Database structure and relationships

### Translation & Internationalization (i18n) 🌍
- [🌍 Translation Guide](TRANSLATION_GUIDE.md) - Complete i18n implementation guide
- [📝 Translation Examples](TRANSLATION_EXAMPLES.md) - Practical code examples  
- [✅ Translation Implementation](TRANSLATION_IMPLEMENTATION.md) - Summary & status

### Feature Documentation  
- [🤖 Auto-Post Guide](AUTO_POST_GUIDE.md) - Automated posting system
- [💳 Payment Integration](PAYMENT_INTEGRATION_README.md) - Payment processing setup
- [💰 Credits System](CREDITS_SYSTEM_README.md) - Credit management system
- [📧 Email System](EMAIL_SETUP.md) - Email configuration and troubleshooting

### Advanced Setup
- [💳 HyperPay Setup](HYPERPAY_SETUP.md) - Payment gateway configuration
- [🔍 Plan Features](PLAN_FEATURES_VERIFICATION.md) - Subscription plan verification
- [📊 Email Logs](EMAIL_LOGS_README.md) - Email system monitoring

---

## 🏗️ Architecture Overview

### Authentication System
- **Secure Bearer Token** authentication with 7-day sessions
- **Role-based access** (Admin/User permissions)
- **Complete frontend coverage** - all components authenticated
- **Universal API protection** - all endpoints secured

### Backend Services
- **RESTful API** with comprehensive error handling
- **Prisma ORM** for type-safe database operations  
- **Modular service architecture** (auth, email, AI, payments)
- **Background task processing** for automated posting

### Frontend Architecture
- **Component-based React** with TypeScript
- **Centralized state management** for authentication
- **Service layer abstraction** for API calls
- **Responsive UI** with Tailwind CSS

---

## 🔐 Security Features

### Authentication & Authorization
- ✅ Bearer token authentication on all endpoints
- ✅ SHA-256 password hashing
- ✅ Session-based authorization with database storage
- ✅ Role-based access control (Admin/User)
- ✅ Automatic session expiry (7 days)
- ✅ Secure token validation on every request

### Data Protection
- ✅ SQL injection prevention via Prisma ORM
- ✅ Input validation and sanitization
- ✅ Error handling without information leakage
- ✅ Secure configuration management

---

## 📊 API Coverage

### Authentication Endpoints
- `POST /api/login` - User authentication
- `GET /api/me` - Get current user
- `POST /api/validate-token` - Validate session
- `POST /api/logout` - End session

### Content & AI Features  
- `POST /api/brand-dna` - Generate Brand DNA analysis
- `POST /api/content-strategy` - Create content strategy
- `POST /api/monetization-plan` - Generate monetization plan
- `POST /api/generate-post` - Create social media posts
- `POST /api/generate-image` - Generate AI images
- `POST /api/publish` - Publish to social platforms

### Management & Analytics
- `GET /api/users` - User management (Admin)
- `GET /api/posts/all` - Content overview  
- `GET /api/analytics/:userId` - Performance metrics
- `GET /api/payment/history` - Payment transactions

**Total**: 40+ secured API endpoints with full authentication

---

## 🚀 Deployment

### Production Checklist
- [ ] Update `VITE_BACKEND_API_URL` to production URL
- [ ] Set up HTTPS for secure token transmission
- [ ] Configure production database (PostgreSQL recommended)
- [ ] Set up proper environment variables
- [ ] Enable CORS for production domains
- [ ] Set up monitoring and logging

### Environment Variables
```bash
# Production .env
GEMINI_API_KEY=prod_gemini_key
DATABASE_URL=postgresql://user:pass@host:5432/Posteds
NODE_ENV=production
PORT=3001
```

---

## 🤝 Development

### Project Structure
```
posteds/
├── components/          # React components
├── services/            # API service layer  
├── prisma/             # Database schema & migrations
├── scripts/            # Utility scripts
├── docs/               # Documentation
├── server.js           # Express backend server
└── App.tsx            # Main React application
```

### Development Commands
```bash
# Database operations
npx prisma migrate dev --name migration_name
npx prisma studio

# Testing
node scripts/testCompleteSystem.cjs
node scripts/checkUserPlan.js

# Production build
npm run build
```

---

## 📞 Support & Resources

### Getting Help
1. **Check Documentation** - Start with relevant `.md` files
2. **Swagger UI** - Test APIs at `/api-docs`  
3. **Database Studio** - View data with `npx prisma studio`
4. **Console Logs** - Check browser dev tools for frontend issues

### Common Issues
- **Authentication**: See [AUTHENTICATION_GUIDE.md](AUTHENTICATION_GUIDE.md)
- **Email Setup**: See [EMAIL_TROUBLESHOOTING.md](EMAIL_TROUBLESHOOTING.md)
- **Payment Issues**: See [HYPERPAY_TROUBLESHOOTING.md](HYPERPAY_TROUBLESHOOTING.md)

---

## 📄 License & Credits

Built with modern web technologies and powered by Google's Gemini AI. 

**Core Technologies:**
- React + TypeScript + Vite
- Node.js + Express + Prisma
- Google Gemini AI + OpenAPI
- Tailwind CSS + Lucide Icons

---

*Last Updated: January 17, 2026 - Complete authentication implementation with comprehensive security coverage*
