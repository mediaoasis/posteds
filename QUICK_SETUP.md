# Posteds - Quick Setup Reference

## 🚀 Quick Start

```bash
# Fresh installation (recommended)
npm run setup:fresh

# Without npm install
npm run setup

# Verify setup
npm run setup:verify
```

## 📋 Setup Checklist

### Required (Must Have)
- [ ] PostgreSQL database running
- [ ] `.env.local` configured with `DATABASE_URL`
- [ ] Gemini API key (for AI content generation)

### Recommended (Optional)
- [ ] `.env.credentials` file with all API keys
- [ ] `credentials/google-cloud-key.json` (for image generation)
- [ ] Social media API tokens (Twitter, Facebook, Instagram)
- [ ] Email service credentials
- [ ] Payment provider credentials (HyperPay)

## 🔧 Development Commands

### Setup
| Command | Purpose |
|---------|---------|
| `npm run setup:fresh` | Complete fresh setup with validation |
| `npm run setup` | Setup without npm install |
| `npm run setup:verify` | Validate current setup |
| `npm run setup:cms` | Seed CMS content only |
| `npm run setup:admin` | Create admin user |
| `npm run setup:db` | Create database |

### Development
| Command | Purpose |
|---------|---------|
| `npm run dev:all` | Run backend + frontend |
| `npm run dev` | Run frontend only (Vite) |
| `npm run server` | Run backend only |
| `npm run server:dev` | Run backend with auto-reload |

### Database
| Command | Purpose |
|---------|---------|
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:studio` | Open Prisma Studio GUI |
| `npm run db:status` | Check migration status |

### Build
| Command | Purpose |
|---------|---------|
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |

## 🔐 Credentials Files

### `.env.local` (Required)
```env
DATABASE_URL="postgresql://user:pass@localhost:5432/Posteds"
VITE_BACKEND_API_URL="http://localhost:3001"
PORT=3001
VITE_PORT=5173
```

### `.env.credentials` (Recommended)
Contains 48+ API keys and configuration values. See [SETUP_GUIDE.md](SETUP_GUIDE.md) for complete template.

**Key sections:**
- Gemini AI (required)
- Google Cloud Imagen (for image generation)
- Twitter/X OAuth 1.0a & 2.0
- Facebook & Instagram
- Cloudinary (media storage)
- Email service (SMTP)
- HyperPay (payments)

### `credentials/google-cloud-key.json` (Optional)
Google Cloud service account JSON key for Imagen AI image generation.

## ✅ Validation Output

### All Systems Ready ✅
```
🎉 ✅ SETUP COMPLETE - All systems ready!
```

### Partial Setup ⚠️
```
✅ Core setup complete. You can start the application.
⚠️  Some optional features are not configured.
```

### Critical Issues ❌
```
❌ Setup incomplete. Please fix the following issues:
```

## 🌐 Access Points

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:5173 | Main application |
| Backend | http://localhost:3001 | API server |
| API Docs | http://localhost:3001/api-docs | Swagger documentation |
| Prisma Studio | Opens in browser | Database GUI |

## 👤 Default Admin

```
Email: admin@posteds.net
Username: admin
Password: Admin@123
```

⚠️ **Change immediately in production!**

## 🛠️ Troubleshooting

### Database Connection Failed
```bash
# Check PostgreSQL is running
psql --version

# Test connection
psql -U username -d Posteds -c "SELECT 1"

# Recreate database
npm run setup:db
```

### Missing Configurations
```bash
# Check current configs
npm run db:studio
# Browse to Config table

# Reload credentials
node scripts/loadCredentials.cjs
node scripts/storeImagenCredentials.cjs
```

### CMS Content Missing
```bash
npm run setup:cms
```

### Prisma Issues
```bash
npx prisma generate
npx prisma db push
```

### Port Already in Use
Change ports in `.env.local`:
```env
PORT=3002
VITE_PORT=5174
```

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [SETUP_GUIDE.md](SETUP_GUIDE.md) | Complete setup instructions |
| [VALIDATION_GUIDE.md](VALIDATION_GUIDE.md) | Validation system details |
| [CREDENTIALS_MANAGEMENT.md](CREDENTIALS_MANAGEMENT.md) | Credentials security |
| [README.md](README.md) | Project overview |
| [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) | Database structure |
| [AUTHENTICATION_GUIDE.md](AUTHENTICATION_GUIDE.md) | Auth system |
| [TRANSLATION_GUIDE.md](TRANSLATION_GUIDE.md) | i18n implementation |

## 🔄 Setup Flow

```mermaid
graph TD
    A[npm run setup:fresh] --> B[Install Dependencies]
    B --> C[Create Database]
    C --> D[Generate Prisma Client]
    D --> E[Push Schema]
    E --> F[Seed Config Defaults]
    F --> G[Load .env.credentials]
    G --> H[Load Google Cloud Key]
    H --> I[Seed CMS Content]
    I --> J[Translate Content]
    J --> K[Create Admin User]
    K --> L[Validate Setup]
    L --> M{All OK?}
    M -->|Yes| N[✅ Ready to Run]
    M -->|No| O[⚠️ Show Warnings]
```

## 🎯 Next Steps After Setup

1. **Verify**: `npm run setup:verify`
2. **Start**: `npm run dev:all`
3. **Login**: http://localhost:5173
4. **Configure**: Add missing API keys as needed
5. **Test**: Try creating a post
6. **Deploy**: See production setup in [SETUP_GUIDE.md](SETUP_GUIDE.md)

## 🆘 Quick Help

```bash
# Full reset (⚠️ deletes all data)
npm run db:migrate reset

# Fresh start
npm run setup:fresh

# Check what's wrong
npm run setup:verify

# View database
npm run db:studio
```

---

**Need Help?** See [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed instructions.

**Last Updated**: 2024
