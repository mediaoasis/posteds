# CI/CD Pipeline Visual Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                     POSTEDS CI/CD PIPELINE                          │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│  TRIGGER: Git Push to main/master or Manual Workflow Dispatch      │
└──────────────────────┬──────────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    STAGE 1: BUILD & TEST                            │
├─────────────────────────────────────────────────────────────────────┤
│  1. ✅ Checkout code from repository                                │
│  2. ✅ Setup Node.js 20.x with npm cache                            │
│  3. ✅ Install dependencies (npm ci)                                │
│  4. ✅ Generate Prisma Client                                       │
│  5. ✅ Run linter (ESLint)                                          │
│  6. ✅ Build frontend (Vite)                                        │
│     • VITE_BACKEND_API_URL injected from secrets                   │
│     • Outputs to dist/ with hashed filenames                       │
│  7. ✅ Upload build artifacts                                       │
│     • dist/ folder                                                  │
│     • server.js, services/, prisma/                                │
└──────────────────────┬──────────────────────────────────────────────┘
                       │
                       ▼
                   ┌───┴───┐
                   │Success?│
                   └───┬───┘
                  YES  │  NO
                       │  └──────────> ❌ FAIL (Notify & Exit)
                       ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      STAGE 2: DEPLOY                                │
├─────────────────────────────────────────────────────────────────────┤
│  1. ✅ Download build artifacts                                     │
│  2. ✅ Setup SSH connection to server                               │
│     • Use SSH_PRIVATE_KEY from secrets                             │
│     • Add server to known_hosts                                    │
│  3. ✅ Create backup on server                                      │
│     • Timestamp: dist.backup.YYYYMMDD_HHMMSS                       │
│     • Cleanup old backups (>7 days)                                │
│  4. ✅ Deploy frontend                                              │
│     • rsync dist/ to /var/www/posteds/dist/                        │
│     • ALL assets including index.html                              │
│  5. ✅ Deploy backend files                                         │
│     • server.js, package.json, package-lock.json                   │
│     • services/, prisma/ folders                                   │
│  6. ✅ Install dependencies on server                               │
│     • npm ci --production                                           │
│     • npx prisma generate                                           │
│  7. ✅ Run database migrations                                      │
│     • npx prisma db push --skip-generate                            │
│  8. ✅ Restart PM2 application                                      │
│     • pm2 restart posteds                                           │
│     • pm2 save (persist PM2 state)                                  │
│  9. ✅ Health check                                                 │
│     • Wait 10 seconds for startup                                   │
│     • GET https://posteds.net/api/health                            │
│     • Expect HTTP 200                                               │
└──────────────────────┬──────────────────────────────────────────────┘
                       │
                       ▼
                   ┌───┴───────┐
                   │Health OK? │
                   └───┬───────┘
                  YES  │  NO
                       │  └────────────┐
                       ▼               ▼
┌───────────────────────────┐  ┌──────────────────────────────┐
│  STAGE 3: POST-DEPLOY     │  │  ROLLBACK PROCEDURE          │
├───────────────────────────┤  ├──────────────────────────────┤
│  1. ✅ Clear server cache │  │  1. ❌ Restore backup        │
│     • POST /api/cache/    │  │     • rm -rf dist            │
│       clear (admin token) │  │     • mv backup to dist      │
│  2. ✅ Monitor PM2 logs   │  │  2. ❌ Restart PM2           │
│     • pm2 logs --lines 50 │  │     • pm2 restart posteds    │
│  3. ✅ Cleanup old backups│  │  3. ❌ Notify failure        │
│     • Keep last 7 days    │  └──────────────────────────────┘
└───────────┬───────────────┘               │
            │                               │
            ▼                               ▼
┌─────────────────────┐          ┌──────────────────────┐
│  ✅ SUCCESS         │          │  ❌ FAILED           │
│  Deployment done!   │          │  Rolled back!        │
└─────────────────────┘          └──────────────────────┘


┌─────────────────────────────────────────────────────────────────────┐
│                   CONTINUOUS HEALTH MONITORING                      │
├─────────────────────────────────────────────────────────────────────┤
│  Workflow: .github/workflows/health-check.yml                       │
│  Schedule: Every 5 minutes (cron: */5 * * * *)                      │
│                                                                      │
│  1. Check API Health                                                │
│     └─> GET https://posteds.net/api/health                          │
│                                                                      │
│  2. Check Homepage                                                  │
│     └─> GET https://posteds.net                                     │
│                                                                      │
│  3. Measure Response Time                                           │
│     └─> Alert if > 2 seconds                                        │
│                                                                      │
│  4. Notify on Failure                                               │
│     └─> GitHub Actions failure notification                         │
└─────────────────────────────────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────┐
│                     MANUAL DEPLOYMENT OPTIONS                       │
└─────────────────────────────────────────────────────────────────────┘

Option 1: Bash Script (Recommended for local)
┌──────────────────────────────────────────┐
│  $ ./scripts/deploy.sh production        │
│                                           │
│  • Pre-flight checks                     │
│  • Build locally                         │
│  • Create backup                         │
│  • Deploy via rsync/scp                  │
│  • Restart PM2                           │
│  • Health check                          │
│  • Interactive rollback on failure       │
└──────────────────────────────────────────┘

Option 2: NPM Script
┌──────────────────────────────────────────┐
│  $ npm run deploy                        │
│                                           │
│  • Calls deploy.sh internally           │
└──────────────────────────────────────────┘

Option 3: GitHub Actions Manual Trigger
┌──────────────────────────────────────────┐
│  1. Go to Actions tab                    │
│  2. Select "Deploy to Production"        │
│  3. Click "Run workflow"                 │
│  4. Select branch (main/master)          │
│  5. Click "Run workflow"                 │
└──────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────┐
│                        ROLLBACK PROCEDURES                          │
└─────────────────────────────────────────────────────────────────────┘

Automatic Rollback (Built into deploy workflow)
┌──────────────────────────────────────────┐
│  Triggered when:                         │
│  • Health check fails (HTTP != 200)      │
│  • PM2 restart fails                     │
│  • Database migration fails              │
│                                           │
│  Action:                                 │
│  • Restore latest backup                 │
│  • Restart PM2                           │
│  • Mark workflow as failed               │
└──────────────────────────────────────────┘

Manual Rollback
┌──────────────────────────────────────────┐
│  $ ./scripts/rollback.sh                 │
│                                           │
│  1. Lists available backups              │
│  2. Select backup to restore             │
│  3. Confirms action                      │
│  4. Backs up current state               │
│  5. Restores selected backup             │
│  6. Restarts PM2                         │
│  7. Health check                         │
└──────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────┐
│                       MONITORING & METRICS                          │
└─────────────────────────────────────────────────────────────────────┘

Health Endpoint (Public)
┌──────────────────────────────────────────┐
│  GET /api/health                         │
│                                           │
│  Response:                               │
│  {                                       │
│    "success": true,                      │
│    "status": "healthy",                  │
│    "database": "connected",              │
│    "timestamp": "..."                    │
│  }                                       │
└──────────────────────────────────────────┘

Metrics Endpoint (Admin)
┌──────────────────────────────────────────┐
│  GET /api/metrics                        │
│  Authorization: Bearer <admin_token>     │
│                                           │
│  Response:                               │
│  {                                       │
│    "memory": { "heapUsed": "150 MB" },   │
│    "uptime": { "formatted": "1h 0m" },   │
│    "cache": {                            │
│      "pageContent": 15,                  │
│      "seo": 42,                          │
│      "pricing": 3                        │
│    }                                     │
│  }                                       │
└──────────────────────────────────────────┘

Cache Clear Endpoint (Admin)
┌──────────────────────────────────────────┐
│  POST /api/cache/clear                   │
│  Authorization: Bearer <admin_token>     │
│                                           │
│  Action: Clears all in-memory caches     │
│  Used by: CI/CD post-deployment          │
└──────────────────────────────────────────┘

Monitoring Script
┌──────────────────────────────────────────┐
│  $ ./scripts/monitor.sh 60               │
│                                           │
│  Every 60 seconds:                       │
│  • HTTP health check                     │
│  • PM2 status                            │
│  • CPU usage                             │
│  • Memory usage                          │
│  • Disk usage                            │
│  • Error logs (on failure)               │
└──────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────┐
│                       SERVER ARCHITECTURE                           │
└─────────────────────────────────────────────────────────────────────┘

Production Server: 165.232.95.155
┌─────────────────────────────────────────┐
│  Nginx (Port 80/443)                    │
│    ├─> HTTPS/SSL via Certbot            │
│    ├─> Static files: /dist/*            │
│    ├─> Uploads: /uploads/*              │
│    └─> API proxy: /api/* -> :3001       │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│  PM2 Process Manager                    │
│    └─> posteds (Node.js server)         │
│        • Port: 3001                     │
│        • Status: online                  │
│        • Auto-restart on crash          │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│  Node.js Express Server                 │
│    • Version: 20.x                       │
│    • Type: ES Module                     │
│    • Main: server.js                     │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│  PostgreSQL Database                    │
│    • Version: 15                         │
│    • Database: posteds                   │
│    • ORM: Prisma                         │
└─────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────┐
│                      FILE STRUCTURE ON SERVER                       │
└─────────────────────────────────────────────────────────────────────┘

/var/www/posteds/
├── dist/                          # Frontend build (deployed)
│   ├── index.html                 # Entry point
│   └── assets/                    # Vite assets with hashes
│       ├── index-[hash].js        # Main bundle
│       ├── Policies-[hash].js     # Lazy-loaded components
│       ├── DynamicHeader-[hash].js
│       └── ...
├── server.js                      # Backend server (deployed)
├── package.json                   # Dependencies (deployed)
├── services/                      # Backend services (deployed)
│   ├── gemini.server.js
│   ├── authApi.js
│   └── ...
├── prisma/                        # Database schema (deployed)
│   └── schema.prisma
├── node_modules/                  # Dependencies (installed on server)
├── uploads/                       # User uploads
├── .env                          # Environment variables (manual)
├── dist.backup.20260131_120000/  # Backup 1
├── dist.backup.20260131_130000/  # Backup 2
└── dist.backup.20260131_140000/  # Backup 3 (auto-cleanup >7 days)


┌─────────────────────────────────────────────────────────────────────┐
│                    DEPLOYMENT TIMELINE                              │
└─────────────────────────────────────────────────────────────────────┘

  0s ────┬──── Git Push
         │
  5s ────┼──── GitHub Actions triggered
         │
 10s ────┼──── Dependencies installed
         │
 15s ────┼──── Frontend built
         │
 20s ────┼──── Artifacts uploaded
         │
 22s ────┼──── SSH connection established
         │
 24s ────┼──── Backup created on server
         │
 30s ────┼──── Frontend deployed
         │
 32s ────┼──── Backend deployed
         │
 40s ────┼──── Dependencies installed on server
         │
 42s ────┼──── Database migrations run
         │
 45s ────┼──── PM2 restarted
         │
 55s ────┼──── Health check validated
         │
 60s ────┴──── ✅ Deployment complete!

Total Time: ~60 seconds (GitHub Actions)
           ~40 seconds (Manual script)


┌─────────────────────────────────────────────────────────────────────┐
│                      KEY FEATURES                                   │
└─────────────────────────────────────────────────────────────────────┘

✅ Automated deployment on git push
✅ Pre-deployment backups (7-day retention)
✅ Health check validation
✅ Auto-rollback on failure
✅ Manual deployment scripts
✅ Quick rollback capability (<30s)
✅ Continuous health monitoring (every 5 min)
✅ Server metrics tracking
✅ Cache management
✅ Zero-config setup (after initial secrets)
✅ Comprehensive documentation
✅ SSH key-based authentication
✅ Admin-only sensitive endpoints
✅ PM2 process management
✅ Database migration automation
✅ Old backup cleanup


┌─────────────────────────────────────────────────────────────────────┐
│                      GITHUB SECRETS REQUIRED                        │
└─────────────────────────────────────────────────────────────────────┘

┌────────────────────┬──────────────────────────────────────────────┐
│ Secret Name        │ Value / Where to Get                         │
├────────────────────┼──────────────────────────────────────────────┤
│ SSH_PRIVATE_KEY    │ cat ~/.ssh/posteds_deploy                    │
│ SERVER_IP          │ 165.232.95.155                               │
│ SERVER_USER        │ root                                         │
│ VITE_BACKEND_API_  │ https://posteds.net                          │
│ URL                │                                              │
│ ADMIN_API_TOKEN    │ localStorage.posteds_auth (after login)      │
└────────────────────┴──────────────────────────────────────────────┘

Setup: Repository → Settings → Secrets and variables → Actions
```

## Legend

- ✅ Success / Completed
- ❌ Failed / Error
- ┌─┐ Box/Container
- ├─┤ Connection
- └─┘ Connection
- ──> Flow direction
- │   Vertical flow
- ▼   Continue down
- ┬   Split
- ┴   Merge
