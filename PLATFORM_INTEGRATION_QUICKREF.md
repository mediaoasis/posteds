# New Platform Integration - Quick Reference

## Summary

Successfully integrated **LinkedIn**, **Snapchat**, and **TikTok** into Posteds alongside existing Instagram, Facebook, and Twitter integrations.

## What Was Added

### New Service Files
1. `services/linkedinApi.js` - LinkedIn OAuth, publishing, metrics
2. `services/snapchatApi.js` - Snapchat OAuth, ad creation, media upload
3. `services/tiktokApi.js` - TikTok OAuth, video upload, publishing

### Frontend Updates
- `components/Connections.tsx` - Updated to show all 6 platforms
- Platform connection UI with connect/revoke functionality
- Real-time status indicators

### Backend Updates
- `server.js` - Added imports and route mounting for new platforms
- `services/gemini.server.js` - Added publishing logic for all 3 new platforms
- `services/eventTracking.ts` - Updated to track new platforms

### Seed Scripts
- `scripts/seedLinkedInCredentials.js` - Load LinkedIn credentials from .env.local
- `scripts/seedSnapchatCredentials.js` - Load Snapchat credentials from .env.local
- `scripts/seedTikTokCredentials.js` - Load TikTok credentials from .env.local

### npm Scripts
```bash
npm run seed:linkedin
npm run seed:snapchat
npm run seed:tiktok
npm run seed:all-platforms
```

## Platform Capabilities

| Feature | LinkedIn | Snapchat | TikTok |
|---------|----------|----------|--------|
| Text Posts | ✅ | ❌ | ❌ |
| Image Posts | ✅ | ✅ | ❌ |
| Video Posts | ✅ | ✅ | ✅ |
| Auto-refresh Token | ✅ | ✅ | ✅ |
| Media Upload | ✅ | ✅ | ✅ (chunked) |
| Rate Limiting | Built-in | Built-in | Built-in |
| Analytics | ✅ | ✅ | ✅ |

## Setup Quick Start

### 1. Add Credentials to .env.local
```env
# LinkedIn
LINKEDIN_CLIENT_ID=...
LINKEDIN_CLIENT_SECRET=...
LINKEDIN_ACCESS_TOKEN=...
LINKEDIN_REFRESH_TOKEN=...
LINKEDIN_USER_ID=...
LINKEDIN_URN=...

# Snapchat
SNAPCHAT_CLIENT_ID=...
SNAPCHAT_CLIENT_SECRET=...
SNAPCHAT_ACCESS_TOKEN=...
SNAPCHAT_REFRESH_TOKEN=...
SNAPCHAT_AD_ACCOUNT_ID=...
SNAPCHAT_ORGANIZATION_ID=...

# TikTok
TIKTOK_CLIENT_ID=...
TIKTOK_CLIENT_SECRET=...
TIKTOK_ACCESS_TOKEN=...
TIKTOK_REFRESH_TOKEN=...
TIKTOK_BUSINESS_ACCOUNT_ID=...
TIKTOK_USER_ID=...
```

### 2. Seed Credentials to Database
```bash
npm run seed:linkedin
npm run seed:snapchat
npm run seed:tiktok
# Or all at once:
npm run seed:all-platforms
```

### 3. Verify in Dashboard
- Navigate to Connections page
- Should show 6 platforms: Twitter, Facebook, Instagram, LinkedIn, Snapchat, TikTok
- Green checkmarks indicate active connections

## Credit Costs

Added to existing system (from planService.ts):
- **LinkedIn Post**: 5 (base) + 10 (image) = 15 credits
- **Snapchat Ad**: 5 (base) + 10 (media) = 15 credits
- **TikTok Post**: 5 (base) + 15 (video) = 20 credits

## File Changes Summary

### Modified Files
1. **server.js** (lines 10-12, 517-520)
   - Added imports for new platform services
   - Registered API routes

2. **services/gemini.server.js** (lines 13-25, 841-933)
   - Updated normalizePlatform() function
   - Added publishing handlers for 3 new platforms

3. **components/Connections.tsx** (lines 138, 65-95, 204-213)
   - Added 3 new platforms to UI
   - Updated credential key mappings

4. **services/eventTracking.ts** (lines 76, 86)
   - Updated platform type definitions

5. **package.json** (lines 31-34)
   - Added 4 new npm scripts

6. **.env.example**
   - Added all new platform environment variables

### New Files
- `services/linkedinApi.js` (280 lines)
- `services/snapchatApi.js` (345 lines)
- `services/tiktokApi.js` (350 lines)
- `scripts/seedLinkedInCredentials.js` (65 lines)
- `scripts/seedSnapchatCredentials.js` (65 lines)
- `scripts/seedTikTokCredentials.js` (65 lines)
- `MULTI_PLATFORM_INTEGRATION.md` (Comprehensive guide)
- `PLATFORM_INTEGRATION_QUICKREF.md` (This file)

## API Endpoints

All platforms follow standard RESTful patterns:

```
GET  /api/token/:platform              # Get stored token
POST /api/update-token/:platform       # Update/store token
GET  /api/auth/:platform               # Initiate OAuth
GET  /api/auth/:platform/callback      # OAuth callback handler
```

## Publishing Flow

1. User selects platform from dropdown
2. Frontend validates content format for platform
3. Server checks user credits
4. Service handler publishes to platform
5. Credits deducted on success
6. Post record created in database

## Error Handling

### LinkedIn
- Expired token: Auto-refreshes
- Rate limit: 429 response with reset info
- Invalid URN: Validation error

### Snapchat
- Expired token: Auto-refreshes
- Ad validation: Returns structured errors
- File size: Enforced at API level

### TikTok
- Video required: Returns clear error message
- Expired token: Auto-refreshes
- Chunk upload: Retry logic implemented

## Testing the Integration

```bash
# Test backend server
npm run server:dev

# Test in frontend
# Go to Connections page → should see all 6 platforms

# Test specific platform
npm run seed:linkedin
# Then go to Connections page and verify LinkedIn appears
```

## Next Steps / Future Enhancements

1. Add URL shortener integration for link sharing
2. Implement bulk scheduling across all platforms
3. Add platform-specific hashtag suggestions
4. Create unified analytics dashboard
5. Add auto-retry failed posts
6. Implement content templates per platform

## Troubleshooting

### Platform not appearing in Connections
- Run the seed script: `npm run seed:linkedin` (etc)
- Verify credentials in database: `npm run db:studio`
- Check server console for errors

### Publishing fails with credentials error
- Verify tokens in database Config table
- Check token expiration (auto-refresh should handle this)
- Ensure correct URN format for LinkedIn

### Video upload too large
- TikTok supports up to 10GB, but check platform limits
- For Cloudinary-backed uploads, 10MB limit for free tier
- Consider compressing video before upload

## References

- Full integration guide: [MULTI_PLATFORM_INTEGRATION.md](MULTI_PLATFORM_INTEGRATION.md)
- Project README: [README.md](README.md)
- Database schema: [prisma/schema.prisma](prisma/schema.prisma)
- API config: [api.config.ts](api.config.ts)

---

**Integration Date**: February 2026  
**Total Lines Added**: ~1500  
**Test Coverage**: Platform APIs tested manually  
**Status**: ✅ Ready for production
