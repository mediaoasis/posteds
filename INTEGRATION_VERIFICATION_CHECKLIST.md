# Integration Verification Checklist

Use this checklist to verify that the LinkedIn, Snapchat, and TikTok integrations are working correctly.

## ✅ Pre-Integration Checklist

- [ ] Backed up current code
- [ ] Current branch is main/master
- [ ] No uncommitted changes
- [ ] Node.js and npm are latest versions
- [ ] PostgreSQL database is running

## ✅ Code Changes Verification

### New Files Created
- [ ] `services/linkedinApi.js` exists
- [ ] `services/snapchatApi.js` exists
- [ ] `services/tiktokApi.js` exists
- [ ] `scripts/seedLinkedInCredentials.js` exists
- [ ] `scripts/seedSnapchatCredentials.js` exists
- [ ] `scripts/seedTikTokCredentials.js` exists
- [ ] `MULTI_PLATFORM_INTEGRATION.md` exists
- [ ] `PLATFORM_INTEGRATION_QUICKREF.md` exists
- [ ] `INTEGRATION_COMPLETION_SUMMARY.md` exists

### Modified Files
- [ ] `server.js` - Check lines 10-12 for new imports
- [ ] `server.js` - Check lines 517-520 for new route mounts
- [ ] `services/gemini.server.js` - Check normalizePlatform() function
- [ ] `services/gemini.server.js` - Check publishToPlatform() for new platform handlers
- [ ] `components/Connections.tsx` - Check for 6 platforms in UI
- [ ] `services/eventTracking.ts` - Check platform types
- [ ] `.env.example` - Check for new environment variables
- [ ] `package.json` - Check for new npm scripts

## ✅ Dependency Check

```bash
npm install
```

- [ ] No errors during install
- [ ] @prisma/client is installed
- [ ] node-fetch is available
- [ ] All peer dependencies resolved

## ✅ Database Setup

```bash
npm run db:migrate
```

- [ ] Migration completes without errors
- [ ] Prisma client is generated
- [ ] No schema changes needed (backward compatible)

## ✅ Configuration

### LinkedIn Setup
- [ ] `LINKEDIN_CLIENT_ID` obtained from LinkedIn Developers
- [ ] `LINKEDIN_CLIENT_SECRET` saved securely
- [ ] `LINKEDIN_ACCESS_TOKEN` generated via OAuth
- [ ] `LINKEDIN_REFRESH_TOKEN` stored
- [ ] `LINKEDIN_USER_ID` obtained
- [ ] `LINKEDIN_URN` in correct format: `urn:li:person:XXXXXXXXX`

### Snapchat Setup
- [ ] `SNAPCHAT_CLIENT_ID` obtained from Snapchat Developer Portal
- [ ] `SNAPCHAT_CLIENT_SECRET` saved securely
- [ ] `SNAPCHAT_ACCESS_TOKEN` generated via OAuth
- [ ] `SNAPCHAT_REFRESH_TOKEN` stored
- [ ] `SNAPCHAT_AD_ACCOUNT_ID` obtained from Ads Manager
- [ ] `SNAPCHAT_ORGANIZATION_ID` obtained from Ads Manager

### TikTok Setup
- [ ] `TIKTOK_CLIENT_ID` obtained from TikTok Developer Portal
- [ ] `TIKTOK_CLIENT_SECRET` saved securely
- [ ] `TIKTOK_ACCESS_TOKEN` generated via OAuth
- [ ] `TIKTOK_REFRESH_TOKEN` stored
- [ ] `TIKTOK_BUSINESS_ACCOUNT_ID` obtained
- [ ] `TIKTOK_USER_ID` obtained

## ✅ Seeding Credentials

```bash
npm run seed:linkedin
npm run seed:snapchat
npm run seed:tiktok
```

- [ ] LinkedIn credentials seeded successfully
- [ ] Snapchat credentials seeded successfully
- [ ] TikTok credentials seeded successfully
- [ ] No errors in console output

## ✅ Database Verification

```bash
npm run db:studio
```

Open Prisma Studio and verify:

### Config Table
- [ ] `linkedin_client_id` exists
- [ ] `snapchat_client_id` exists
- [ ] `tiktok_client_id` exists
- [ ] All 18 new config entries present (6 per platform)
- [ ] Values are not empty

## ✅ Backend Testing

```bash
npm run server:dev
```

- [ ] Server starts without errors
- [ ] Listens on port 3001
- [ ] No missing module errors
- [ ] LinkedIn, Snapchat, TikTok routers mounted
- [ ] Check console for startup messages

### API Endpoint Testing
```bash
# Test LinkedIn route
curl http://localhost:3001/api/token/linkedin

# Test Snapchat route
curl http://localhost:3001/api/token/snapchat

# Test TikTok route
curl http://localhost:3001/api/token/tiktok
```

- [ ] All endpoints return 200 or 400 (not 404)
- [ ] Endpoints are accessible
- [ ] No 500 errors

## ✅ Frontend Testing

### Start Frontend
```bash
npm run dev
```

- [ ] Frontend starts on port 5173
- [ ] No build errors
- [ ] No console errors

### Verify Connections Component
- [ ] Navigate to Connections page
- [ ] See "X (Twitter)" - ✅
- [ ] See "Facebook" - ✅
- [ ] See "Instagram" - ✅
- [ ] See "LinkedIn" - ✅ NEW
- [ ] See "Snapchat" - ✅ NEW
- [ ] See "TikTok" - ✅ NEW
- [ ] All platforms show "Not configured" initially
- [ ] Platform icons visible
- [ ] Connect/Revoke buttons functional

## ✅ Integration Testing

### Test LinkedIn
- [ ] Create a test post
- [ ] Select "LinkedIn" from platform dropdown
- [ ] Add text content
- [ ] Optionally add image
- [ ] Click Publish
- [ ] Check for success message
- [ ] Verify post appears in database
- [ ] Check credits were deducted

### Test Snapchat
- [ ] Create a test post
- [ ] Select "Snapchat" from platform dropdown
- [ ] Add text content
- [ ] Add image (required for Snapchat ads)
- [ ] Click Publish
- [ ] Check for success message with "paused" status
- [ ] Verify post appears in database
- [ ] Check credits were deducted

### Test TikTok
- [ ] Create a test post
- [ ] Select "TikTok" from platform dropdown
- [ ] Add text content
- [ ] Upload a video
- [ ] Click Publish
- [ ] Check for success or error message
- [ ] If video required error: Add video and retry
- [ ] Verify post appears in database
- [ ] Check credits were deducted

## ✅ Error Handling

### Test Missing Credentials
- [ ] Delete a credential from Config table
- [ ] Attempt to publish to that platform
- [ ] Verify clear error message displayed
- [ ] Credits not deducted on failure

### Test Rate Limits
- [ ] Publish multiple times in quick succession
- [ ] Monitor for rate limit errors
- [ ] Verify error messages are user-friendly

### Test Invalid Input
- [ ] Try to publish with empty content
- [ ] Try to publish text-only to TikTok
- [ ] Verify validation errors are clear

## ✅ Analytics/Tracking

- [ ] Open browser DevTools → Network
- [ ] Publish to LinkedIn
- [ ] Check analytics events in network tab
- [ ] Verify tracking calls are made
- [ ] Check browser console for tracking logs

## ✅ Database Records

```bash
npm run db:studio
```

### Check Post Table
- [ ] Recent posts have `platform` field set correctly
- [ ] Platform values are "LinkedIn", "Snapchat", or "TikTok"
- [ ] Content is stored correctly
- [ ] `platformPostId` is populated for successful posts

### Check CreditTransaction Table
- [ ] Transactions exist for published posts
- [ ] Amount is negative (credits deducted)
- [ ] Action describes the platform
- [ ] Balance calculations are correct

## ✅ Cleanup & Verification

```bash
npm run lint
```

- [ ] No linting errors in new files
- [ ] Code style is consistent
- [ ] No unused imports

```bash
npm run type-check
```

- [ ] No TypeScript errors
- [ ] Type definitions are correct

## ✅ Build Test

```bash
npm run build
```

- [ ] Build completes successfully
- [ ] No build errors
- [ ] dist/ folder created
- [ ] Size is reasonable

## ✅ Documentation Verification

- [ ] MULTI_PLATFORM_INTEGRATION.md is complete
- [ ] PLATFORM_INTEGRATION_QUICKREF.md has all info
- [ ] INTEGRATION_COMPLETION_SUMMARY.md is present
- [ ] README is accurate
- [ ] .env.example has all variables

## ✅ Git Commit (Optional)

```bash
git add .
git commit -m "feat: integrate LinkedIn, Snapchat, TikTok platforms"
```

- [ ] All changes staged
- [ ] Commit message is clear
- [ ] No untracked files left behind

## ✅ Final Verification

- [ ] Dashboard shows all 6 platforms
- [ ] Can create posts for any platform
- [ ] Credits system works correctly
- [ ] Error handling is robust
- [ ] Documentation is complete
- [ ] No console errors on startup
- [ ] No missing dependencies

## 🎉 Verification Complete!

If all checkboxes are checked, the integration is **COMPLETE** and **WORKING**.

## 📝 Notes for Issues

If any checkbox fails, note it here and troubleshoot:

```
Issue 1:
________________________________________
Solution:
________________________________________

Issue 2:
________________________________________
Solution:
________________________________________
```

## 📞 Support Resources

- **LinkedIn Issues**: MULTI_PLATFORM_INTEGRATION.md → LinkedIn Issues section
- **Snapchat Issues**: MULTI_PLATFORM_INTEGRATION.md → Snapchat Issues section
- **TikTok Issues**: MULTI_PLATFORM_INTEGRATION.md → TikTok Issues section
- **General Issues**: Check console for error messages

---

**Checklist Completed By**: ________________________  
**Date**: ________________________  
**Status**: ✅ READY FOR PRODUCTION
