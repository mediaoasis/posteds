# CI/CD Pipeline Documentation

## Overview
Automated deployment pipeline for Posteds using GitHub Actions with manual deployment scripts as backup.

## 🚀 Quick Start

### Automated Deployment (GitHub Actions)
**Triggered automatically on push to main/master branch**

1. Push your changes:
   ```bash
   git add .
   git commit -m "Your changes"
   git push origin main
   ```

2. Monitor deployment:
   - Go to GitHub repository → **Actions** tab
   - Click on latest workflow run
   - Watch build and deployment progress

### Manual Deployment (Bash Script)
**For emergency deployments or when GitHub Actions is unavailable**

```bash
# Make scripts executable (first time only)
chmod +x scripts/deploy.sh
chmod +x scripts/rollback.sh
chmod +x scripts/monitor.sh

# Deploy to production
./scripts/deploy.sh production
```

## 📋 Pipeline Architecture

### GitHub Actions Workflow
Location: [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)

#### Stage 1: Build & Test
- ✅ Checkout code
- ✅ Install dependencies (`npm ci`)
- ✅ Generate Prisma Client
- ✅ Run linter (if available)
- ✅ Build frontend (`npm run build`)
- ✅ Upload artifacts

#### Stage 2: Deploy
- ✅ Download build artifacts
- ✅ Setup SSH connection
- ✅ Create timestamped backup
- ✅ Deploy frontend assets
- ✅ Deploy backend files
- ✅ Install dependencies on server
- ✅ Run database migrations
- ✅ Restart PM2 application
- ✅ Health check validation
- ✅ Auto-rollback on failure

#### Stage 3: Post-Deploy
- ✅ Clear server cache
- ✅ Monitor PM2 logs
- ✅ Cleanup old backups (7+ days)

### Deployment Flow Diagram
```
┌─────────────────┐
│  Git Push       │
│  (main/master)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ GitHub Actions  │
│ Build & Test    │
└────────┬────────┘
         │
         ▼
    ┌────┴────┐
    │ Success? │
    └────┬────┘
         │ Yes
         ▼
┌─────────────────┐
│ Create Backup   │
│ on Server       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Deploy Frontend │
│ + Backend       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Restart PM2     │
└────────┬────────┘
         │
         ▼
    ┌────┴────┐
    │ Health? │
    └────┬────┘
         │ OK
         ▼
┌─────────────────┐
│ ✅ Success!     │
│ Clear Cache     │
└─────────────────┘
         │ FAIL
         ▼
┌─────────────────┐
│ ❌ Rollback to  │
│ Previous Backup │
└─────────────────┘
```

## 🔧 Setup Instructions

### 1. Configure GitHub Secrets
Follow: [GITHUB_SECRETS_SETUP.md](GITHUB_SECRETS_SETUP.md)

Required secrets:
- `SSH_PRIVATE_KEY` - Server SSH private key
- `SERVER_IP` - `165.232.95.155`
- `SERVER_USER` - `root`
- `VITE_BACKEND_API_URL` - `https://posteds.net`
- `ADMIN_API_TOKEN` - Admin bearer token

### 2. Setup SSH Keys (One-time)

```bash
# Generate SSH key pair
ssh-keygen -t ed25519 -C "github-actions@posteds.net" -f ~/.ssh/posteds_deploy

# Copy public key to server
ssh-copy-id -i ~/.ssh/posteds_deploy.pub root@165.232.95.155

# Test connection
ssh -i ~/.ssh/posteds_deploy root@165.232.95.155 "pm2 status"

# Add private key to GitHub Secrets
cat ~/.ssh/posteds_deploy
# Copy entire output including BEGIN/END markers
```

### 3. Enable GitHub Actions

1. Go to repository **Settings → Actions → General**
2. Under "Actions permissions", select: **Allow all actions and reusable workflows**
3. Under "Workflow permissions", select: **Read and write permissions**
4. Click **Save**

### 4. Verify Deployment

After setup, trigger a test deployment:

```bash
# Make a small change
echo "# CI/CD Test" >> README.md
git add README.md
git commit -m "test: CI/CD pipeline"
git push origin main

# Monitor in GitHub Actions tab
```

## 📜 Available Scripts

### `scripts/deploy.sh`
**Full production deployment with health checks**

```bash
./scripts/deploy.sh production

# What it does:
# ✅ Pre-flight checks (SSH, npm, etc.)
# ✅ Install dependencies locally
# ✅ Build frontend
# ✅ Create server backup
# ✅ Deploy frontend + backend
# ✅ Install dependencies on server
# ✅ Run migrations
# ✅ Restart PM2
# ✅ Health check
# ✅ Show logs
```

### `scripts/rollback.sh`
**Rollback to previous deployment**

```bash
# List available backups
./scripts/rollback.sh

# Rollback to specific backup
./scripts/rollback.sh dist.backup.20260131_143000

# What it does:
# ✅ Show available backups
# ✅ Confirm rollback
# ✅ Backup current state
# ✅ Restore selected backup
# ✅ Restart PM2
# ✅ Health check
```

### `scripts/monitor.sh`
**Continuous health monitoring**

```bash
# Check every 5 minutes (default)
./scripts/monitor.sh

# Check every 60 seconds
./scripts/monitor.sh 60

# What it monitors:
# ✅ HTTP health check
# ✅ PM2 status
# ✅ CPU usage
# ✅ Memory usage
# ✅ Disk usage
# ✅ Error logs on failure
```

## 🔍 Monitoring & Debugging

### Check Deployment Status

**GitHub Actions:**
```
Repository → Actions → Latest workflow
```

**Server Logs:**
```bash
ssh root@165.232.95.155 "pm2 logs posteds --lines 50"
```

**PM2 Status:**
```bash
ssh root@165.232.95.155 "pm2 status"
```

### Health Check Endpoints

```bash
# Basic health
curl https://posteds.net/api/health

# Server metrics (requires admin token)
curl -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
     https://posteds.net/api/metrics

# Clear cache (requires admin token)
curl -X POST \
     -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
     https://posteds.net/api/cache/clear
```

### View Backups

```bash
ssh root@165.232.95.155 "ls -lh /var/www/posteds/dist.backup.*"
```

## 🚨 Troubleshooting

### Deployment Failed: "Permission denied (publickey)"
**Cause:** SSH key not properly configured

**Solution:**
```bash
# Re-add SSH key to server
ssh-copy-id -i ~/.ssh/posteds_deploy.pub root@165.232.95.155

# Update GitHub secret with correct private key
cat ~/.ssh/posteds_deploy
```

### Deployment Failed: "Health check failed"
**Cause:** Application not starting properly

**Solution:**
```bash
# Check PM2 logs
ssh root@165.232.95.155 "pm2 logs posteds --lines 100"

# Check if process is running
ssh root@165.232.95.155 "pm2 status"

# Manually restart
ssh root@165.232.95.155 "cd /var/www/posteds && pm2 restart posteds"
```

### Build Failed: "Module not found"
**Cause:** Missing dependencies

**Solution:**
```bash
# Clean install locally
rm -rf node_modules package-lock.json
npm install
npm run build

# Commit updated package-lock.json
git add package-lock.json
git commit -m "fix: Update dependencies"
git push
```

### Deployment Succeeded but Site Shows Old Version
**Cause:** Browser cache or CDN cache

**Solution:**
```bash
# Clear server cache
curl -X POST \
     -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
     https://posteds.net/api/cache/clear

# Hard refresh browser: Ctrl+Shift+R (Windows) / Cmd+Shift+R (Mac)

# Check if new files are deployed
ssh root@165.232.95.155 "ls -lh /var/www/posteds/dist/assets/ | head"
```

## 🔐 Security Considerations

### Production Checklist
- [ ] SSH keys are unique per environment
- [ ] GitHub secrets are properly configured
- [ ] Admin token is rotated regularly
- [ ] Branch protection rules enabled
- [ ] PR reviews required before merge
- [ ] Deployment notifications configured
- [ ] Backup retention policy set (7 days default)
- [ ] Firewall rules configured on server

### Best Practices
1. **Never commit secrets** to repository
2. **Use deployment environments** (production, staging)
3. **Require approvals** for production deployments
4. **Monitor logs** regularly
5. **Test rollback** procedures periodically
6. **Keep dependencies updated**
7. **Automate backups** before deployments
8. **Set up alerts** for failed deployments

## 📊 Deployment Metrics

### Expected Performance
- **Build time:** 10-15 seconds
- **Upload time:** 5-10 seconds (depends on assets)
- **Migration time:** 1-3 seconds
- **Restart time:** 2-5 seconds
- **Total deployment:** ~30-45 seconds

### Backup Strategy
- **Retention:** 7 days
- **Location:** `/var/www/posteds/dist.backup.*`
- **Naming:** `dist.backup.YYYYMMDD_HHMMSS`
- **Auto-cleanup:** Runs during each deployment

## 🔄 Rollback Procedures

### Automatic Rollback
GitHub Actions automatically rolls back if:
- Health check fails (HTTP != 200)
- PM2 restart fails
- Database migration fails

### Manual Rollback
```bash
# Quick rollback to latest backup
./scripts/rollback.sh

# Rollback via GitHub Actions (re-run previous successful workflow)
# 1. Go to Actions → Successful workflow
# 2. Click "Re-run all jobs"
```

## 📞 Emergency Contacts

### Quick Commands
```bash
# Stop application
ssh root@165.232.95.155 "pm2 stop posteds"

# Start application
ssh root@165.232.95.155 "pm2 start posteds"

# View real-time logs
ssh root@165.232.95.155 "pm2 logs posteds --raw"

# Check disk space
ssh root@165.232.95.155 "df -h"

# Check memory
ssh root@165.232.95.155 "free -h"
```

## 🎯 Next Steps

1. **Setup staging environment** for testing before production
2. **Configure Slack/Discord notifications** for deployment status
3. **Add automated tests** to pipeline (unit, integration, e2e)
4. **Implement blue-green deployment** for zero-downtime
5. **Setup monitoring** (Datadog, New Relic, or Prometheus)
6. **Configure CDN** (CloudFare) for static assets
7. **Add database backup automation** before migrations

## 📚 Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [PM2 Documentation](https://pm2.keymetrics.io/docs)
- [Prisma Migrations](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [Nginx Configuration](https://nginx.org/en/docs/)

---

**Last Updated:** January 31, 2026
**Pipeline Version:** 1.0.0
**Maintained by:** Posteds DevOps Team
