# Platform Integration Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         POSTEDS PLATFORM                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐  │
│  │   Frontend       │  │   Backend        │  │   Database       │  │
│  │   (React)        │  │   (Express)      │  │   (PostgreSQL)   │  │
│  ├──────────────────┤  ├──────────────────┤  ├──────────────────┤  │
│  │ Connections.tsx  │  │  server.js       │  │  Post table      │  │
│  │ Dashboard.tsx    │  │  gemini.server   │  │  Config table    │  │
│  │ ContentEngine    │  │  eventTracking   │  │  CreditTransaction
│  └──────────────────┘  └──────────────────┘  └──────────────────┘  │
│         │                      │                      │              │
│         └──────────────────────┼──────────────────────┘              │
│                                │                                     │
└────────────────────────────────┼─────────────────────────────────────┘
                                 │
                    ┌────────────┼────────────┐
                    │            │            │
         ┌──────────▼──────┐ ┌───▼─────────┐ │
         │  Social APIs    │ │  Services   │ │
         └─────────────────┘ └─────────────┘ │
              │                              │
    ┌─────────┼──────────────────────────┬───┘
    │         │                          │
    ▼         ▼                          ▼
┌────────┐ ┌────────────────┐ ┌──────────────────┐
│ Twitter│ │  EXISTING (3)  │ │   NEW (3)        │
│  API   │ │  ┌──────────┐  │ │  ┌────────────┐  │
├────────┤ │  │ Facebook │  │ │  │ LinkedIn   │  │
│Facebook│ │  │ Instagram│  │ │  │ Snapchat   │  │
│  API   │ │  │ Twitter  │  │ │  │ TikTok     │  │
├────────┤ │  └──────────┘  │ │  └────────────┘  │
│Instagram   └────────────────┘ └──────────────────┘
│  API   │
└────────┘
```

## Service Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                    Publishing Flow                                   │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  User Action                                                        │
│      │                                                              │
│      ▼                                                              │
│  ┌────────────────────────────────────────────────┐                │
│  │ Frontend: Select Platform & Add Content        │                │
│  └───────────────────┬────────────────────────────┘                │
│                      │                                              │
│                      ▼                                              │
│  ┌────────────────────────────────────────────────┐                │
│  │ Validate Input (Platform-Specific)             │                │
│  │ - LinkedIn: text/image/video                   │                │
│  │ - Snapchat: image/video                        │                │
│  │ - TikTok: video only                           │                │
│  └───────────────────┬────────────────────────────┘                │
│                      │                                              │
│                      ▼                                              │
│  ┌────────────────────────────────────────────────┐                │
│  │ API Call: POST /api/publish                    │                │
│  └───────────────────┬────────────────────────────┘                │
│                      │                                              │
│                      ▼                                              │
│  ┌────────────────────────────────────────────────┐                │
│  │ server.js: Authenticate & Check Credits       │                │
│  └───────────────────┬────────────────────────────┘                │
│                      │                                              │
│  ┌──────────────────┼──────────────────┐                           │
│  │                  │                  │                           │
│  ▼                  ▼                  ▼                           │
│ Twitter        Facebook/         LinkedIn/                        │
│ Handler        Instagram         Snapchat/                        │
│ (OAuth2)       Handler           TikTok                          │
│                (Meta API)        Handler                          │
│                                  (OAuth2)                         │
│  │                  │                  │                           │
│  └──────────────────┼──────────────────┘                           │
│                      │                                              │
│                      ▼                                              │
│  ┌────────────────────────────────────────────────┐                │
│  │ Media Upload (if needed)                       │                │
│  │ - Cloudinary for images                        │                │
│  │ - Chunked upload for large videos              │                │
│  └───────────────────┬────────────────────────────┘                │
│                      │                                              │
│                      ▼                                              │
│  ┌────────────────────────────────────────────────┐                │
│  │ Deduct Credits from User Account               │                │
│  │ - 5 credits base                               │                │
│  │ - +10 for image, +15 for video                 │                │
│  └───────────────────┬────────────────────────────┘                │
│                      │                                              │
│                      ▼                                              │
│  ┌────────────────────────────────────────────────┐                │
│  │ Save Post Record to Database                   │                │
│  │ - platform, content, platformPostId            │                │
│  │ - status: published/failed                     │                │
│  └───────────────────┬────────────────────────────┘                │
│                      │                                              │
│                      ▼                                              │
│  ┌────────────────────────────────────────────────┐                │
│  │ Return Response to Frontend                    │                │
│  │ - Post ID, URL, Status                         │                │
│  │ - Remaining credits                            │                │
│  └───────────────────┬────────────────────────────┘                │
│                      │                                              │
│                      ▼                                              │
│  ┌────────────────────────────────────────────────┐                │
│  │ Frontend: Display Success/Error to User        │                │
│  └────────────────────────────────────────────────┘                │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

## Integration Points

### LinkedIn Integration
```
┌──────────────────────────┐
│   LinkedIn API Flow      │
├──────────────────────────┤
│                          │
│  1. OAuth Authorization  │
│     ▼                    │
│  Get Access Token        │
│  & Refresh Token         │
│     │                    │
│     ▼                    │
│  2. Publish Content      │
│     ▼                    │
│  POST /ugcPosts          │
│     │                    │
│     ├─ Text             │
│     ├─ Images           │
│     └─ Videos           │
│     │                    │
│     ▼                    │
│  3. Get Metrics          │
│     ▼                    │
│  Likes, Comments,        │
│  Shares                  │
│                          │
└──────────────────────────┘
```

### Snapchat Integration
```
┌──────────────────────────┐
│  Snapchat API Flow       │
├──────────────────────────┤
│                          │
│  1. OAuth Authorization  │
│     ▼                    │
│  Get Access Token        │
│  & Refresh Token         │
│     │                    │
│     ▼                    │
│  2. Create Ad Creative   │
│     ▼                    │
│  Upload Media            │
│     │                    │
│     ├─ Image            │
│     └─ Video            │
│     │                    │
│     ▼                    │
│  Create Campaign         │
│     │                    │
│     ▼                    │
│  Create Ad (PAUSED)      │
│     │                    │
│     ▼                    │
│  3. Get Statistics       │
│     ▼                    │
│  Impressions, Clicks,    │
│  Conversions             │
│                          │
└──────────────────────────┘
```

### TikTok Integration
```
┌──────────────────────────┐
│   TikTok API Flow        │
├──────────────────────────┤
│                          │
│  1. OAuth Authorization  │
│     ▼                    │
│  Get Access Token        │
│  & Refresh Token         │
│     │                    │
│     ▼                    │
│  2. Upload Video         │
│     ▼                    │
│  Initialize Upload       │
│     │                    │
│     ▼                    │
│  Chunked Upload          │
│  (for large videos)      │
│     │                    │
│     ▼                    │
│  Complete Upload         │
│     │                    │
│     ▼                    │
│  Publish Video           │
│     │                    │
│     ▼                    │
│  3. Get Statistics       │
│     ▼                    │
│  Views, Likes, Shares,   │
│  Comments                │
│                          │
└──────────────────────────┘
```

## Data Flow

### Credential Management
```
┌─────────────────────────────────────────────┐
│         .env.local / Environment            │
├─────────────────────────────────────────────┤
│  LINKEDIN_CLIENT_ID                         │
│  SNAPCHAT_CLIENT_ID                         │
│  TIKTOK_CLIENT_ID                           │
└────────────┬────────────────────────────────┘
             │
             ▼
      npm run seed:linkedin
      npm run seed:snapchat
      npm run seed:tiktok
             │
             ▼
┌─────────────────────────────────────────────┐
│    PostgreSQL Config Table                  │
├─────────────────────────────────────────────┤
│  key: linkedin_client_id                    │
│  key: linkedin_access_token                 │
│  ...                                        │
│  key: snapchat_client_id                    │
│  key: snapchat_access_token                 │
│  ...                                        │
│  key: tiktok_client_id                      │
│  key: tiktok_access_token                   │
│  ...                                        │
└─────────────────────────────────────────────┘
```

### Publishing Data Flow
```
User Input
    │
    ▼
Frontend Validation
    │
    ▼
API Request → server.js
    │
    ▼
Platform Selection
    │
    ├─ LinkedIn → linkedinApi.js
    │                   │
    │                   ▼
    │            LinkedIn OAuth Flow
    │                   │
    │                   ▼
    │            Publish Content
    │
    ├─ Snapchat → snapchatApi.js
    │                   │
    │                   ▼
    │            Snapchat OAuth Flow
    │                   │
    │                   ▼
    │            Create Ad
    │
    └─ TikTok → tiktokApi.js
                        │
                        ▼
                 TikTok OAuth Flow
                        │
                        ▼
                 Upload & Publish
    │
    └────────────────┬──────────────────┘
                     │
                     ▼
            Deduct Credits
                     │
                     ▼
            Save to Database
                     │
                     ▼
            Return Response
```

## File Organization

```
posteds/
├── services/
│   ├── linkedinApi.js          ← NEW
│   ├── snapchatApi.js          ← NEW
│   ├── tiktokApi.js            ← NEW
│   ├── gemini.server.js        ← MODIFIED
│   ├── eventTracking.ts        ← MODIFIED
│   └── ... (existing services)
│
├── scripts/
│   ├── seedLinkedInCredentials.js  ← NEW
│   ├── seedSnapchatCredentials.js  ← NEW
│   ├── seedTikTokCredentials.js    ← NEW
│   └── ... (existing scripts)
│
├── components/
│   ├── Connections.tsx         ← MODIFIED
│   └── ... (existing components)
│
├── server.js                   ← MODIFIED
├── package.json                ← MODIFIED
├── .env.example                ← MODIFIED
│
├── MULTI_PLATFORM_INTEGRATION.md          ← NEW
├── PLATFORM_INTEGRATION_QUICKREF.md       ← NEW
├── INTEGRATION_COMPLETION_SUMMARY.md      ← NEW
└── INTEGRATION_VERIFICATION_CHECKLIST.md  ← NEW
```

## API Gateway Architecture

```
┌────────────────────────────────────────────────────┐
│           Posteds Backend (server.js)              │
├────────────────────────────────────────────────────┤
│                                                    │
│  ┌────────────────────────────────────────────┐   │
│  │  API Router (/api)                         │   │
│  ├────────────────────────────────────────────┤   │
│  │                                            │   │
│  │  /api/publish              (POST)          │   │
│  │  ├─ Twitter  → twitterProxyApi             │   │
│  │  ├─ Facebook → facebookTokenApi            │   │
│  │  ├─ Instagram → facebookTokenApi           │   │
│  │  ├─ LinkedIn → linkedinApi        ← NEW   │   │
│  │  ├─ Snapchat → snapchatApi        ← NEW   │   │
│  │  └─ TikTok → tiktokApi            ← NEW   │   │
│  │                                            │   │
│  │  /api/token/:platform    (GET)            │   │
│  │  /api/update-token/:platform (POST)       │   │
│  │  /api/auth/:platform          (GET)       │   │
│  │  /api/auth/:platform/callback (GET)       │   │
│  │                                            │   │
│  └────────────────────────────────────────────┘   │
│           │                                        │
│           └─────────────────────┬──────────────┐   │
│                                 │              │   │
│                  ┌──────────────▼──┐  ┌────────▼──┐│
│                  │  Prisma ORM     │  │ Database  ││
│                  │  (PostgreSQL)   │  │           ││
│                  └─────────────────┘  └───────────┘│
│                                                    │
└────────────────────────────────────────────────────┘
```

## Configuration Management

```
┌─────────────────────────────────────────────────┐
│  Environment (DevOps)                           │
├─────────────────────────────────────────────────┤
│  DATABASE_URL                                   │
│  VITE_BACKEND_API_URL                           │
│  ...                                            │
└────────────────────┬────────────────────────────┘
                     │
                     ▼
          ┌──────────────────────┐
          │  .env.local File     │
          ├──────────────────────┤
          │  Platform Credentials│
          └────────────┬─────────┘
                       │
            npm run seed:* commands
                       │
                       ▼
          ┌──────────────────────┐
          │  Config Table (DB)   │
          ├──────────────────────┤
          │  Encrypted Storage   │
          └────────────┬─────────┘
                       │
                       ▼
          ┌──────────────────────┐
          │  Runtime Access      │
          │  by Services         │
          └──────────────────────┘
```

---

**Note**: This architecture ensures:
- ✅ Secure credential storage
- ✅ OAuth 2.0 compliance
- ✅ Consistent API patterns
- ✅ Extensible design
- ✅ Error handling
- ✅ Rate limiting
- ✅ Credit system integration
