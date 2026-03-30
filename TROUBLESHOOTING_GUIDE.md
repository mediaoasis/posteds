# Troubleshooting Guide - LinkedIn, Snapchat, TikTok Integration

Quick solutions for common issues during setup and operation.

## Installation & Setup Issues

### Issue: "Module not found: linkedinApi"

**Cause**: Service files not created or path incorrect

**Solution**:
```bash
# Verify files exist
ls -la services/linkedinApi.js
ls -la services/snapchatApi.js
ls -la services/tiktokApi.js

# If missing, check git status
git status

# Reinstall from source
git pull
npm install
```

---

### Issue: "Cannot find module '@prisma/client'"

**Cause**: Dependencies not installed

**Solution**:
```bash
npm install
npx prisma generate
npm run db:migrate
```

---

### Issue: "ENOENT: no such file or directory, open '.env.local'"

**Cause**: Missing environment file

**Solution**:
```bash
# Copy from example
cp .env.example .env.local

# Add your platform credentials
nano .env.local  # or edit in your editor
```

---

## Database Issues

### Issue: "Credentials not seeding"

**Cause**: Credentials missing from .env.local

**Solution**:
```bash
# Verify .env.local has values
cat .env.local | grep LINKEDIN

# Add missing values
echo "LINKEDIN_CLIENT_ID=your_value" >> .env.local

# Run seed again
npm run seed:linkedin

# Verify in database
npm run db:studio
# Check Config table for linkedin_* entries
```

---

### Issue: "Database migration fails"

**Cause**: Schema mismatch or pending migrations

**Solution**:
```bash
# Check status
npm run db:status

# Push schema
npm run db:push

# Or reset (development only!)
npm run db:reset --force  # WARNING: Deletes all data!

# Regenerate client
npx prisma generate
```

---

## Frontend Issues

### Issue: "Connections page shows only 3 platforms"

**Cause**: Frontend not updated or cached

**Solution**:
```bash
# Clear browser cache
# Ctrl+Shift+R (Chrome/Firefox)
# Cmd+Shift+R (Mac)

# Or hard refresh
# Check DevTools: Disable cache while DevTools open

# Verify component is updated
cat components/Connections.tsx | grep "LinkedIn"

# Rebuild frontend
npm run build
npm run preview
```

---

### Issue: "Platform UI shows but says 'Not configured'"

**Cause**: Credentials not seeded to database

**Solution**:
```bash
# Run seed script
npm run seed:linkedin

# Verify in Prisma Studio
npm run db:studio

# Refresh browser
# Hard refresh if needed
```

---

## API & Publishing Issues

### Issue: "Cannot POST /api/publish - error: 404"

**Cause**: Backend not running or routes not mounted

**Solution**:
```bash
# Start backend
npm run server:dev

# Verify server output shows:
# "✅ LinkedIn API mounted"
# "✅ Snapchat API mounted"
# "✅ TikTok API mounted"

# Check imports in server.js
grep -n "linkedinApi\|snapchatApi\|tiktokApi" server.js

# Verify route mounting
grep -n "app.use('/api'" server.js | head -10
```

---

### Issue: "Error: 'LinkedIn credentials not configured'"

**Cause**: Missing credentials in database

**Solution**:
```bash
# Check database
npm run db:studio

# Look for:
# linkedin_access_token
# linkedin_client_id
# linkedin_client_secret
# linkedin_refresh_token
# linkedin_user_id
# linkedin_urn

# If missing, run seed
npm run seed:linkedin

# If still missing, manually add via Prisma Studio
# Config table → Add new record
# key: linkedin_access_token
# value: your_token_here
```

---

### Issue: "LinkedIn: Invalid URN format"

**Cause**: URN not in correct format

**Solution**:
```bash
# Correct format: urn:li:person:XXXXXXXXX
# Example: urn:li:person:123456789

# Get correct URN from LinkedIn:
# 1. Go to LinkedIn API docs
# 2. Call /me endpoint
# 3. Extract 'id' field
# 4. Format as: urn:li:person:{id}

# Update in .env.local
LINKEDIN_URN=urn:li:person:123456789

# Seed again
npm run seed:linkedin
```

---

### Issue: "Snapchat: Ad Account ID not found"

**Cause**: Wrong account ID format

**Solution**:
```bash
# Get correct ID from Snapchat Ads Manager:
# 1. Go to https://ads.snapchat.com
# 2. Settings → Ad Account
# 3. Copy Ad Account ID (not organization ID)

# Format should be numeric: 1234567890

# Update .env.local
SNAPCHAT_AD_ACCOUNT_ID=1234567890

# Verify
npm run seed:snapchat

# Check in database
npm run db:studio
```

---

### Issue: "TikTok: Video upload fails with 'File too large'"

**Cause**: File exceeds platform limits

**Solution**:
```bash
# TikTok limits:
# - Max size: 10GB
# - Max length: 10 minutes
# - Minimum: 3 seconds
# - Formats: MP4, MOV, AVI

# Check file size
ls -lh uploads/your_video.mp4

# Compress if needed
# Using ffmpeg:
ffmpeg -i input.mp4 -b:v 1000k output.mp4

# Or use online compressor
# https://www.onlineconverter.com/compress-mp4

# Try upload again
```

---

### Issue: "Platform returns 401 Unauthorized"

**Cause**: Token expired or invalid

**Solution**:
```bash
# Auto-refresh should handle this, but if not:
# 1. Check token expiration in database
npm run db:studio
# Config table → find platform_*_token

# 2. Delete expired token
# (Service will request new one)

# 3. Re-run OAuth flow or seed script
npm run seed:linkedin

# 4. Try publishing again
```

---

### Issue: "Rate limit error (429)"

**Cause**: Too many requests to platform

**Solution**:
```bash
# Different limits per platform:

# LinkedIn: 100 posts/month
# - Wait until next month
# - Or use organization posting (more limit)

# Snapchat: Variable by account
# - Check Ads Manager for limits
# - Reduce daily budget or frequency

# TikTok: Variable by account level
# - Check TikTok Creator Dashboard
# - Improve account age/reputation

# Exponential backoff for retries
# Service includes automatic retry logic
```

---

## Credential Issues

### Issue: "Token refresh fails"

**Cause**: Refresh token invalid or expired

**Solution**:
```bash
# Refresh tokens also expire (usually after 60+ days)

# Get new tokens via OAuth:
# 1. Go to Connections page
# 2. Click "Revoke Access"
# 3. Click "Configure API"
# 4. Complete OAuth flow
# 5. New token stored automatically

# Or manually via OAuth endpoints:
curl http://localhost:3001/api/linkedin/auth/linkedin
```

---

### Issue: "CSRF protection error: Invalid state"

**Cause**: OAuth state validation failed

**Solution**:
```bash
# This prevents CSRF attacks
# Usually means:
# 1. Cache issues
# 2. Multiple simultaneous OAuth flows
# 3. Session mismatch

# Solution:
# 1. Clear browser cache
# 2. Open fresh browser window
# 3. Try OAuth flow again
# 4. Don't open multiple auth windows simultaneously
```

---

## Credit System Issues

### Issue: "Publishing fails: Insufficient credits"

**Cause**: User doesn't have enough credits

**Solution**:
```bash
# Check user credits
npm run db:studio
# User table → look for 'credits' field

# Credit costs:
# - Text post: 5
# - With image: +10
# - With video: +15

# Examples:
# - LinkedIn with image: 15 credits
# - Snapchat with video: 20 credits
# - TikTok with video: 20 credits

# Upgrade plan or wait for monthly reset
```

---

### Issue: "Credits deducted but post failed"

**Cause**: Platform error after credit deduction

**Solution**:
```bash
# System should refund automatically
# Check database:
npm run db:studio

# CreditTransaction table:
# Look for 'refund_*' entries for your user

# If no refund found:
# Contact admin or manually refund via Studio

# Verify user balance
# User table → credits field
```

---

## Performance Issues

### Issue: "Upload takes very long"

**Cause**: Large file or slow connection

**Solution**:
```bash
# Check file size
ls -lh uploads/file

# For videos over 100MB:
# - TikTok uses chunked upload (5MB chunks)
# - Takes time but should complete

# Monitor progress:
# Check browser Network tab
# Look for chunk uploads (part 1, part 2, etc)

# Timeout issues:
# - Check server logs for timeouts
# - Increase timeout in service if needed
# - npm run server:dev (watch logs)
```

---

### Issue: "API rate limit on posting"

**Cause**: Too many posts in short time

**Solution**:
```bash
# Built-in rate limiting:
# - Twitter: 17 posts/24h
# - LinkedIn: 100 posts/month
# - Snapchat: Custom per account
# - TikTok: Custom per account

# Check rate limit response:
# Error message includes reset time

# Solution:
# - Space posts over time
# - Use scheduling for bulk posts
# - Check platform dashboard for limits
```

---

## Logging & Debugging

### Enable Debug Logging

```bash
# Set debug env variable
export DEBUG=posteds:*

# Start server
npm run server:dev

# Look for detailed logs
# [linkedinApi] Publishing...
# [snapchatApi] Token refresh...
# [tiktokApi] Video upload...
```

---

### Check Browser Console

```
1. Open DevTools (F12)
2. Console tab
3. Look for errors:
   - Network errors (red)
   - Auth errors
   - Missing credentials

4. Network tab
   - Check API requests
   - Verify 200/201 responses
   - Check request/response bodies
```

---

### Check Server Logs

```bash
npm run server:dev

# Watch for:
# ✅ Successfully started
# ❌ Connection errors
# 🔄 API calls
# ⚠️ Warnings
```

---

## Common Solutions Reference

| Issue | Quick Fix |
|-------|-----------|
| Credentials not found | `npm run seed:all-platforms` |
| Frontend doesn't show platforms | Hard refresh browser (Ctrl+Shift+R) |
| Publishing fails (401) | Token expired - revoke & reconnect |
| File too large | Compress video, max 10GB |
| Rate limit hit | Wait for reset time (in error message) |
| Credits not deducted | Check CreditTransaction table |
| Server won't start | `npm install && npm run db:migrate` |
| Database issues | `npm run db:studio` and check Config |

---

## Getting Help

### Step 1: Check Logs
```bash
# Browser console (F12)
# Server logs (npm run server:dev)
# Database (npm run db:studio)
```

### Step 2: Verify Setup
```bash
# Checklist:
cat INTEGRATION_VERIFICATION_CHECKLIST.md

# Or run quick checks:
grep -n "linkedinApi" server.js  # Should find 2 matches
npm run seed:linkedin             # Should succeed
npm run db:studio                 # Check Config table
```

### Step 3: Review Documentation
- MULTI_PLATFORM_INTEGRATION.md - Comprehensive guide
- PLATFORM_INTEGRATION_QUICKREF.md - Quick reference
- PLATFORM_ARCHITECTURE.md - System design
- README.md - General project info

### Step 4: Check Platform Docs
- [LinkedIn API](https://docs.microsoft.com/en-us/linkedin/)
- [Snapchat API](https://marketingapi.snapchat.com/)
- [TikTok API](https://developers.tiktok.com/)

---

## Emergency Recovery

### Reset Credentials (Keep Data)
```bash
# Delete all platform credentials from database
npm run db:studio
# Config table → Filter: key like '%linkedin%'
# Delete all records

# Remove from .env.local
# Or set to empty

# Then re-seed when ready
npm run seed:linkedin
```

### Full Database Reset (LOSE ALL DATA)
```bash
# WARNING: This deletes everything!
npm run db:reset --force

# Then re-seed all data
npm run setup
```

---

## Still Not Working?

1. **Document the issue**:
   - What did you try?
   - What error message?
   - When did it happen?

2. **Collect diagnostics**:
   ```bash
   npm run db:status
   npm run db:studio  # Screenshot Config table
   # Copy server logs
   # Copy browser console errors
   ```

3. **Check resources**:
   - Verify all files were created
   - Compare with INTEGRATION_VERIFICATION_CHECKLIST.md
   - Review PLATFORM_ARCHITECTURE.md

4. **Contact support**:
   - Include diagnostics above
   - Link to specific issue in documentation
   - Include reproduction steps

---

**Last Updated**: February 7, 2026  
**Status**: Complete troubleshooting guide  
**Coverage**: 30+ common issues and solutions
