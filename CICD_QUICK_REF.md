# 🚀 Posteds CI/CD Quick Reference

## 📋 Daily Commands

### Deploy to Production
```bash
# Via Git (Automatic)
git push origin main

# Via Script (Manual)
./scripts/deploy.sh production
```

### Check Status
```bash
# Health check
curl https://posteds.net/api/health

# PM2 status
ssh root@165.232.95.155 "pm2 status"

# View logs
ssh root@165.232.95.155 "pm2 logs posteds --lines 50"
```

### Rollback
```bash
# List backups
./scripts/rollback.sh

# Rollback to specific backup
./scripts/rollback.sh dist.backup.20260131_143000
```

### Monitoring
```bash
# Continuous monitoring (every 5 min)
./scripts/monitor.sh

# Custom interval (every 60 seconds)
./scripts/monitor.sh 60
```

## 🔑 GitHub Secrets (Required)

| Secret Name | Value | Where to Get |
|-------------|-------|--------------|
| `SSH_PRIVATE_KEY` | SSH private key | `cat ~/.ssh/posteds_deploy` |
| `SERVER_IP` | `165.232.95.155` | Server IP |
| `SERVER_USER` | `root` | Server username |
| `VITE_BACKEND_API_URL` | `https://posteds.net` | Backend URL |
| `ADMIN_API_TOKEN` | Admin bearer token | Browser DevTools → localStorage → `posteds_auth` |

**Setup:** Repository → Settings → Secrets and variables → Actions → New secret

## 🔧 First-Time Setup

```bash
# 1. Generate SSH key
ssh-keygen -t ed25519 -C "github-actions@posteds.net" -f ~/.ssh/posteds_deploy

# 2. Copy public key to server
ssh-copy-id -i ~/.ssh/posteds_deploy.pub root@165.232.95.155

# 3. Add private key to GitHub Secrets
cat ~/.ssh/posteds_deploy
# Copy entire output to GitHub Secret: SSH_PRIVATE_KEY

# 4. Make scripts executable
chmod +x scripts/deploy.sh scripts/rollback.sh scripts/monitor.sh

# 5. Test deployment
./scripts/deploy.sh production
```

## 📊 Server Management

### Access Server
```bash
ssh root@165.232.95.155
# Password: loTus$123s (if needed)
```

### PM2 Commands
```bash
pm2 status              # View all processes
pm2 logs posteds        # View logs
pm2 restart posteds     # Restart app
pm2 stop posteds        # Stop app
pm2 start posteds       # Start app
pm2 monit              # Real-time monitoring
```

### View Backups
```bash
ssh root@165.232.95.155 "ls -lh /var/www/posteds/dist.backup.*"
```

### Clear Cache
```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  https://posteds.net/api/cache/clear
```

## 🚨 Troubleshooting

### Build Failed
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Deployment Failed
```bash
# Check GitHub Actions logs
# Repository → Actions → Failed workflow → View logs

# Check server logs
ssh root@165.232.95.155 "pm2 logs posteds --err --lines 100"
```

### Health Check Failed
```bash
# Check PM2 status
ssh root@165.232.95.155 "pm2 status"

# Restart application
ssh root@165.232.95.155 "pm2 restart posteds"

# Check error logs
ssh root@165.232.95.155 "pm2 logs posteds --err --lines 50"
```

### Site Shows Old Version
```bash
# Clear server cache
curl -X POST -H "Authorization: Bearer TOKEN" \
  https://posteds.net/api/cache/clear

# Hard refresh browser: Ctrl+Shift+R

# Verify deployed files
ssh root@165.232.95.155 "ls -lh /var/www/posteds/dist/assets/ | head"
```

## 📈 Monitoring Endpoints

```bash
# Health check (public)
curl https://posteds.net/api/health

# Server metrics (admin only)
curl -H "Authorization: Bearer TOKEN" \
     https://posteds.net/api/metrics

# Response:
# {
#   "success": true,
#   "metrics": {
#     "memory": { "heapUsed": "150 MB", ... },
#     "uptime": { "seconds": 3600, "formatted": "1h 0m" },
#     "cache": { "pageContent": 15, "seo": 42, "pricing": 3 }
#   }
# }
```

## 🔄 Workflow Files

| File | Purpose | Trigger |
|------|---------|---------|
| [deploy.yml](.github/workflows/deploy.yml) | Full deployment pipeline | Push to main/master |
| [health-check.yml](.github/workflows/health-check.yml) | Continuous monitoring | Every 5 minutes |

## 📦 Deployment Includes

**Frontend:**
- `dist/` - Built Vite assets

**Backend:**
- `server.js` - Main server
- `services/` - Backend services
- `prisma/` - Database schema
- `package.json` - Dependencies

**Excluded:**
- `node_modules/` (installed on server)
- `.env.local` (server has its own)
- `scripts/` (except seed scripts)
- `components/` (compiled into dist)

## ⏱️ Deployment Timeline

| Stage | Time | Description |
|-------|------|-------------|
| Build | 10-15s | npm ci + build frontend |
| Upload | 5-10s | Transfer assets to server |
| Install | 10-20s | npm ci on server |
| Migrate | 1-3s | Database schema updates |
| Restart | 2-5s | PM2 reload |
| Health | 5-10s | Validate deployment |
| **Total** | **~40s** | End-to-end deployment |

## 🎯 Emergency Procedures

### Emergency Rollback
```bash
# Fastest method
./scripts/rollback.sh

# Or via SSH
ssh root@165.232.95.155
cd /var/www/posteds
LATEST_BACKUP=$(ls -dt dist.backup.* | head -1)
rm -rf dist
mv $LATEST_BACKUP dist
pm2 restart posteds
```

### Emergency Stop
```bash
ssh root@165.232.95.155 "pm2 stop posteds"
```

### Emergency Restart
```bash
ssh root@165.232.95.155 "pm2 restart posteds"
```

## 📚 Documentation

- [CICD_PIPELINE.md](CICD_PIPELINE.md) - Complete pipeline documentation
- [GITHUB_SECRETS_SETUP.md](GITHUB_SECRETS_SETUP.md) - Secrets configuration
- [DEPLOY_SERVER.md](DEPLOY_SERVER.md) - Server setup guide

## 🔗 Quick Links

- **GitHub Actions:** https://github.com/YOUR_USERNAME/posteds/actions
- **Production Site:** https://posteds.net
- **API Health:** https://posteds.net/api/health
- **API Docs:** https://posteds.net/api-docs

---

**💡 Pro Tips:**
- Always test in staging first (when available)
- Monitor logs after deployment
- Keep GitHub secrets updated
- Run health checks after deployments
- Document any manual interventions
- Backup before major changes

**🆘 Need Help?**
1. Check [CICD_PIPELINE.md](CICD_PIPELINE.md) troubleshooting section
2. Review GitHub Actions logs
3. Check PM2 logs on server
4. Verify all GitHub secrets are configured
5. Test SSH connection manually
