# GitHub Secrets Configuration for CI/CD Pipeline

## Required Secrets

Navigate to your GitHub repository: **Settings → Secrets and variables → Actions → New repository secret**

### 1. Server Access Secrets

#### `SSH_PRIVATE_KEY`
Your SSH private key for server access.

**Generate on your local machine:**
```bash
# If you don't have SSH key pair
ssh-keygen -t ed25519 -C "github-actions@posteds.net" -f ~/.ssh/posteds_deploy

# Copy public key to server
ssh-copy-id -i ~/.ssh/posteds_deploy.pub root@165.232.95.155

# Copy private key content for GitHub secret
cat ~/.ssh/posteds_deploy
```

**Value**: Entire content of private key file including `-----BEGIN OPENSSH PRIVATE KEY-----` and `-----END OPENSSH PRIVATE KEY-----`

#### `SERVER_IP`
**Value**: `165.232.95.155`

#### `SERVER_USER`
**Value**: `root`

### 2. Application Secrets

#### `VITE_BACKEND_API_URL`
Backend API URL for frontend build.

**Value**: `https://posteds.net`

#### `ADMIN_API_TOKEN`
Admin API token for cache clearing and post-deployment tasks.

**How to get**:
1. Login to admin panel: https://posteds.net/admin/login
2. Open browser DevTools → Application → Local Storage
3. Copy the token from `posteds_auth` key

**Value**: `your-admin-token-here`

### 3. Optional Notification Secrets

#### `SLACK_WEBHOOK_URL` (Optional)
For Slack notifications on deployment status.

**Value**: `https://hooks.slack.com/services/YOUR/WEBHOOK/URL`

#### `DISCORD_WEBHOOK_URL` (Optional)
For Discord notifications.

**Value**: `https://discord.com/api/webhooks/YOUR/WEBHOOK/URL`

## Setting Up Secrets

### Method 1: GitHub Web Interface
1. Go to: `https://github.com/YOUR_USERNAME/posteds/settings/secrets/actions`
2. Click **New repository secret**
3. Enter Name and Value
4. Click **Add secret**

### Method 2: GitHub CLI
```bash
# Install GitHub CLI if not installed
# https://cli.github.com/

gh auth login

# Add secrets one by one
gh secret set SSH_PRIVATE_KEY < ~/.ssh/posteds_deploy
gh secret set SERVER_IP -b "165.232.95.155"
gh secret set SERVER_USER -b "root"
gh secret set VITE_BACKEND_API_URL -b "https://posteds.net"
gh secret set ADMIN_API_TOKEN -b "your-admin-token"
```

## Environment-Specific Secrets

If you have multiple environments (staging, production), use **Environments** feature:

1. Go to: **Settings → Environments**
2. Create environments: `production`, `staging`
3. Add environment-specific secrets
4. Configure deployment protection rules (require approval, etc.)

### Production Environment
```yaml
# In .github/workflows/deploy.yml
jobs:
  deploy:
    environment: production  # This line makes it use production secrets
```

## Verifying Secrets

After adding secrets, trigger a manual workflow run:

1. Go to **Actions** tab in GitHub
2. Select **Deploy to Production** workflow
3. Click **Run workflow**
4. Select branch (main/master)
5. Click **Run workflow**

Check the workflow logs to ensure all secrets are correctly loaded.

## Security Best Practices

1. **Never commit secrets** to repository
2. **Rotate SSH keys** regularly (every 3-6 months)
3. **Use environment-specific secrets** for staging/production
4. **Enable branch protection** on main/master branch
5. **Require PR reviews** before merging
6. **Use deployment environments** with approval gates for production

## Secret Rotation Checklist

When rotating secrets:
- [ ] Generate new SSH key pair
- [ ] Add new public key to server
- [ ] Update `SSH_PRIVATE_KEY` secret in GitHub
- [ ] Test deployment with new key
- [ ] Remove old public key from server
- [ ] Update `ADMIN_API_TOKEN` if admin password changed
- [ ] Update any API tokens if regenerated

## Troubleshooting

### "Permission denied (publickey)"
- Ensure SSH private key is correctly formatted in secret
- Verify public key is in server's `~/.ssh/authorized_keys`
- Check file permissions: `chmod 600 ~/.ssh/authorized_keys`

### "Health check failed"
- Verify `ADMIN_API_TOKEN` is valid
- Check if admin user exists and is active
- Test API manually: `curl -H "Authorization: Bearer <token>" https://posteds.net/api/health`

### "Build failed"
- Check `VITE_BACKEND_API_URL` is correct
- Ensure all required environment variables are set
- Review build logs in Actions tab
