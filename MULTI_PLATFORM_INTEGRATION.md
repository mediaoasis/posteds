# Multi-Platform Integration Guide: LinkedIn, Snapchat, TikTok

This guide covers integrating LinkedIn, Snapchat, and TikTok into Posteds alongside the existing Instagram, Facebook, and Twitter integrations.

## Platform Overview

### LinkedIn
- **Type**: Professional social network
- **Content**: Text, images, documents, articles
- **Rate Limits**: Varies by plan (standard: 100 posts/month)
- **Best For**: B2B, professional content, thought leadership

### Snapchat
- **Type**: Messaging and advertising platform
- **Content**: Images, videos, stories, ads
- **Rate Limits**: Varies by ad account
- **Best For**: Visual storytelling, younger audiences, ephemeral content

### TikTok
- **Type**: Short-form video platform
- **Content**: Videos (15 seconds - 10 minutes)
- **Rate Limits**: Varies by account level
- **Best For**: Trending audio, viral content, entertainment

## Setup Instructions

### 1. Environment Variables

Add these to your `.env.local` file:

```env
# LinkedIn
LINKEDIN_CLIENT_ID=your_client_id
LINKEDIN_CLIENT_SECRET=your_client_secret
LINKEDIN_ACCESS_TOKEN=your_access_token
LINKEDIN_REFRESH_TOKEN=your_refresh_token
LINKEDIN_USER_ID=your_user_id
LINKEDIN_URN=urn:li:person:XXXXXXXXX

# Snapchat
SNAPCHAT_CLIENT_ID=your_client_id
SNAPCHAT_CLIENT_SECRET=your_client_secret
SNAPCHAT_ACCESS_TOKEN=your_access_token
SNAPCHAT_REFRESH_TOKEN=your_refresh_token
SNAPCHAT_AD_ACCOUNT_ID=your_ad_account_id
SNAPCHAT_ORGANIZATION_ID=your_organization_id

# TikTok
TIKTOK_CLIENT_ID=your_client_id
TIKTOK_CLIENT_SECRET=your_client_secret
TIKTOK_ACCESS_TOKEN=your_access_token
TIKTOK_REFRESH_TOKEN=your_refresh_token
TIKTOK_BUSINESS_ACCOUNT_ID=your_business_account_id
TIKTOK_USER_ID=your_user_id
```

### 2. Seed Credentials

```bash
# Seed LinkedIn credentials
npm run seed:linkedin

# Seed Snapchat credentials
npm run seed:snapchat

# Seed TikTok credentials
npm run seed:tiktok

# Or seed all at once
npm run seed:all-platforms
```

### 3. Verify Setup

Use the Connections page in the dashboard to verify all platforms are configured:
- Navigate to Credentials → Connections
- You should see 6 platforms: X (Twitter), Facebook, Instagram, LinkedIn, Snapchat, TikTok

## API Integration Details

### LinkedIn API Setup

1. **Create Developer Application**:
   - Go to [LinkedIn Developers](https://www.linkedin.com/developers)
   - Create a new app
   - Get your Client ID and Client Secret

2. **Request OAuth Scopes**:
   - `w_member_social` - Post on behalf of member
   - `w_organization_social` - Post on behalf of organization

3. **Get Access Token**:
   - Implement OAuth 2.0 flow
   - Use refresh tokens to keep access valid
   - Token expires in 60 days

4. **Publishing Restrictions**:
   - Text posts: No restrictions
   - Image posts: Must have proper URN format
   - Rate limit: 100 organic posts per month

### Snapchat API Setup

1. **Create Ads Manager Account**:
   - Go to [Snapchat Ads Manager](https://ads.snapchat.com)
   - Create business account
   - Get Ad Account ID and Organization ID

2. **Create OAuth Application**:
   - Go to [Snapchat Developer Portal](https://developers.snap.com)
   - Create app and get Client ID/Secret
   - Set redirect URI: `{BACKEND_URL}/api/snapchat/auth/callback`

3. **Required Scopes**:
   - `snapchat-marketing-api` - Full API access

4. **Publishing**:
   - Creates ads in PAUSED state
   - User must activate from Ads Manager
   - Supports image and video creatives
   - Daily budget and bid required

### TikTok API Setup

1. **Create Business Account**:
   - Go to [TikTok for Business](https://ads.tiktok.com)
   - Create business account
   - Get Business Account ID

2. **Create Developer Application**:
   - Go to [TikTok Developer Portal](https://developers.tiktok.com)
   - Create app for "TikTok for Business"
   - Get Client ID and Client Secret

3. **Request Permissions**:
   - `user.info.basic` - User information
   - `video.upload` - Upload videos
   - `video.publish` - Publish videos

4. **Publishing Requirements**:
   - Video content is required (text-only posts not supported)
   - Supported formats: MP4, MOV, AVI (up to 10GB)
   - Minimum video length: 3 seconds
   - Maximum video length: 10 minutes

## Frontend Components Updated

### Connections Component
- Updated to show all 6 platforms
- Connect/Revoke functionality for new platforms
- Real-time status indicators

### Dashboard
- Support for posting to new platforms
- Platform-specific validation
- Error handling and credit deduction

## Backend Services

### New Service Files

1. **linkedinApi.js** (`services/linkedinApi.js`)
   - OAuth flow
   - Media upload
   - Post publishing
   - Metrics retrieval

2. **snapchatApi.js** (`services/snapchatApi.js`)
   - OAuth flow
   - Media upload
   - Ad creation (starts in PAUSED state)
   - Token refresh

3. **tiktokApi.js** (`services/tiktokApi.js`)
   - OAuth flow
   - Video chunked upload
   - Video publishing
   - Statistics retrieval

### Server Routes

All new platforms have standard routes mounted at `/api`:

```javascript
GET  /api/token/:platform          // Get stored token
POST /api/update-token/:platform   // Update token
GET  /api/auth/:platform           // Initiate OAuth flow
GET  /api/auth/:platform/callback  // OAuth callback
```

## Publishing Flow

### Text Content
- **LinkedIn**: ✅ Supported (text, images, articles)
- **Snapchat**: ❌ Not supported (ads require creatives)
- **TikTok**: ❌ Not supported (videos required)

### Images
- **LinkedIn**: ✅ Full support
- **Snapchat**: ✅ Full support (uploaded as ad creatives)
- **TikTok**: ❌ Not supported (video platform)

### Videos
- **LinkedIn**: ✅ Supported
- **Snapchat**: ✅ Supported (uploaded as ad creatives)
- **TikTok**: ✅ Required (chunked upload for large files)

## Credit System Integration

Credit costs for new platforms:
- **LinkedIn Post**: 5 credits (base) + 10 credits (with image) = 15 total
- **Snapchat Ad**: 5 credits (base) + 10 credits (with media) = 15 total
- **TikTok Post**: 5 credits (base) + 15 credits (with video) = 20 total

## Error Handling

### LinkedIn
- Token expiration: Auto-refresh with refresh token
- Rate limit: 429 error with reset time
- Invalid URN: Clear error message

### Snapchat
- Token expiration: Auto-refresh implementation
- Ad validation errors: Returned with error details
- File size: 10MB limit enforced by API

### TikTok
- Video required: Returns 400 error with clear message
- Token expiration: Auto-refresh implementation
- Chunk upload failures: Retry mechanism

## Testing

### Manual Testing
```bash
# Test LinkedIn
curl -X POST http://localhost:3001/api/linkedin/auth/linkedin

# Test Snapchat
curl -X POST http://localhost:3001/api/snapchat/auth/snapchat

# Test TikTok
curl -X POST http://localhost:3001/api/tiktok/auth/tiktok
```

### Automated Testing
Create test files in `scripts/`:
- `testLinkedInPublish.js`
- `testSnapchatAd.js`
- `testTikTokUpload.js`

## Analytics & Events

Updated event tracking for new platforms:
- `trackSocialConnect(platform)` - Now supports all 6 platforms
- `trackSocialDisconnect(platform)` - Now supports all 6 platforms
- `trackContentPublish(platform)` - Works with new platforms

## Rate Limits

| Platform | Limit | Period |
|----------|-------|--------|
| LinkedIn | 100 | Month |
| Snapchat | Variable | Day |
| TikTok | Variable | Day |

## Troubleshooting

### LinkedIn Issues
- **Token expired**: Automatically refreshed
- **URN format incorrect**: Use format `urn:li:person:XXXXXXXXX`
- **Media upload fails**: Check file size and format

### Snapchat Issues
- **Ad not appearing**: Check ad account status in Ads Manager
- **Token refresh fails**: Verify refresh token is valid
- **Media type error**: Use 'IMAGE' or 'VIDEO', case-sensitive

### TikTok Issues
- **Video upload fails**: Check video format and size
- **Chunk timeout**: Large videos may take time
- **Account not authorized**: Verify permissions in app settings

## Future Enhancements

1. **Bulk Publishing**: Schedule posts to multiple platforms at once
2. **Analytics Dashboard**: Unified metrics across all platforms
3. **Content Adaptation**: Auto-resize content for platform requirements
4. **A/B Testing**: Test variations across platforms
5. **Performance Optimization**: Batch requests to reduce API calls

## Support

For issues with specific platforms:
- **LinkedIn**: Check [LinkedIn Marketing Developer Docs](https://docs.microsoft.com/en-us/linkedin/marketing/)
- **Snapchat**: Check [Snapchat Marketing API Docs](https://marketingapi.snapchat.com/docs/)
- **TikTok**: Check [TikTok Developer Docs](https://developers.tiktok.com/doc/)

## References

- [LinkedIn OAuth 2.0](https://docs.microsoft.com/en-us/linkedin/shared/authentication/authentication)
- [Snapchat Marketing API](https://marketingapi.snapchat.com/docs/)
- [TikTok for Business](https://ads.tiktok.com/help/article/get-started)
- [Posteds README](../README.md)
