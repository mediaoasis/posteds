# Deploy Posteds to Own Server

## Server Details
- **IP**: 165.232.95.155
- **User**: root
- **Password**: loTus$123s

## Deployment Steps

### 1. Connect to Server
```bash
ssh root@165.232.95.155
# Password: loTus$123s
```

### 2. Install Dependencies
```bash
# Update system
apt update && apt upgrade -y

# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Install PostgreSQL 15
apt install -y postgresql postgresql-contrib

# Install PM2 for process management
npm install -g pm2

# Install Nginx (optional - for reverse proxy)
apt install -y nginx

# Install Git
apt install -y git
```

### 3. Setup PostgreSQL Database
```bash
# Switch to postgres user
sudo -u postgres psql

# In PostgreSQL console, run:
CREATE DATABASE posteds;
CREATE USER posteds_user WITH ENCRYPTED PASSWORD 'Posteds@2026';
GRANT ALL PRIVILEGES ON DATABASE posteds TO posteds_user;
\q
```

### 4. Clone Repository
```bash
# Create app directory
mkdir -p /var/www/posteds
cd /var/www/posteds

# Clone from GitHub
git clone https://github.com/ankit19787/posteds.git .

# Or upload files via SCP from local machine:
# scp -r C:\cloud\posted root@165.232.95.155:/var/www/posteds
```

### 5. Configure Environment
```bash
# Create .env file
nano .env
```

**Copy this .env configuration:**
```env
# Database
DATABASE_URL="postgresql://posteds_user:your_secure_password_here@localhost:5432/posteds?schema=public"

# Server
PORT=3001
NODE_ENV=production

# API Keys
GEMINI_API_KEY=AIzaSyDil-IO-pGe__qfjb__5JADHwJiGFqsJoY

# Twitter OAuth 2.0
X_OAUTH2_CLIENT_ID=N1lYOHQtOEVrZG5GQ1J0S3ZWLTQ6MTpjaQ
X_OAUTH2_CLIENT_SECRET=4hEajwKQFtwHwtP31DQzTfuE0E7-YHhAOuWv_-jwbg19EKvBtP
X_OAUTH2_ACCESS_TOKEN=dVYyNGtORVVOdFY1a2FDNVdCdUEydVZXUVdoakFvd21ScHRYM25SY3lwbDgyOjE3Njg2NjY1MjM5OTE6MToxOmF0OjE
X_OAUTH2_REFRESH_TOKEN=aERydUZ5UE1hSEowU2lYTnhROXBLNzFCd3VxTXE1eVRCbzY2T0FYU1htSlJzOjE3Njg2NjY1MjM5OTE6MToxOnJ0OjE
TWITTER_AUTH_METHOD=oauth2

# Facebook
FACEBOOK_TOKEN=EAAM3MBgT7s4BQf5VLgZBRUPgk2TvgZCGZBflAgSb13kclCNoXPjTdx0KFKW4pbF2UoOzfbZBMgSoJcXWwdbZAiGrJZApz37wxSyIYHWaovoktPKI2TtHhxUnl7ZBqFkmPdZAwM6lVY1ezgxLXBSjPUnC5laLQChbe9Jy2wVZAtMhcOcVZC4JKGcEDFZCUWy0verHBO7NS7b
FACEBOOK_APP_ID=905104632049358
FACEBOOK_APP_SECRET=0b018e0f8887b45b650d95c533ff8b47
FACEBOOK_PAGE_ID=767683059766101

# Instagram
INSTAGRAM_TOKEN=EAAM3MBgT7s4BQUqEw1CvKXxMZAkN2JVeiA3I36TrW9Ny0zWpNlFsEFSOeqeu93sCnKZC7c80NXyZBjekpcNaE0xTWJ10fAZCi3cXvnyVl9bmhJxl6ZB3iRiyhjHTkjDa777JNS3HwdaHUdYSFBZCkPw6TQaR9WWZAgVs47OSqT8t8rCwcgXrwIZAg09YewiI1shYYwZDZD
INSTAGRAM_BUSINESS_ID=17841478383986099

# Cloudinary
CLOUDINARY_CLOUD_NAME=dbcobjgkv
CLOUDINARY_API_KEY=576315971575224
CLOUDINARY_API_SECRET=ICth7Yh-oC11z0mF6afINmPwchs
CLOUDINARY_UPLOAD_PRESET=Posteds

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=ankit19787@gmail.com
EMAIL_PASS=rcnl hetl qyph wuxd
EMAIL_FROM=noreply@posteds.net

# HyperPay
HYPERPAY_ENTITY_ID=8ac7a4c994aeea4d0194b1e58b280403
HYPERPAY_ACCESS_TOKEN=OGFjN2E0Yzk5NGFlZWE0ZDAxOTRiMWU0NWI2ZTAzZmZ8eDlqWjNxMkNOVUxOPVAlSG9waiU=
HYPERPAY_MODE=eu-test

# URLs
APP_URL=https://posteds.net
BACKEND_URL=https://posteds.net
FRONTEND_URL=https://posteds.net
```

### 6. Install Dependencies & Build
```bash
cd /var/www/posteds

# Install packages
npm install

# Generate Prisma Client
npx prisma generate

# Push database schema
npx prisma db push

# Build frontend
npm run build

# Seed database
node scripts/seedAllConfig.js
node scripts/loadCredentials.cjs
node scripts/seedHeaderFooter.cjs
node scripts/seedPageContent.cjs
node scripts/seedPricingPlans.cjs
node scripts/seedSEO.cjs
node scripts/createAdminUser.js
```

### 7. Start Application with PM2
```bash
# Start backend
pm2 start server.js --name posteds-backend

# Serve frontend (option 1: use serve package)
npm install -g serve
pm2 start "serve -s dist -l 80" --name posteds-frontend

# Save PM2 process list
pm2 save
pm2 startup
```

### 8. Configure Nginx (Recommended)
```bash
nano /etc/nginx/sites-available/posteds
```

**Nginx Configuration:**
```nginx
server {
    listen 80;
    server_name posteds.net www.posteds.net;

    root /var/www/posteds/dist;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    # Serve uploaded files
    location ^~ /uploads/ {
        alias /var/www/posteds/uploads/;
        try_files $uri =404;
        access_log off;
        expires 7d;
    }

    # Proxy API requests to backend
    location /api/ {
        proxy_pass http://127.0.0.1:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

**Enable site:**
```bash
ln -s /etc/nginx/sites-available/posteds /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

### 9. Configure Firewall
```bash
# Allow HTTP, HTTPS, SSH
ufw allow 22
ufw allow 80
ufw allow 443
ufw allow 3001
ufw enable
```

### 10. Setup SSL Certificate
```bash
# Install Certbot (if not already installed from nestauraa.com setup)
apt install -y certbot python3-certbot-nginx

# Make sure DNS is pointing to 165.232.95.155
# A record: posteds.net -> 165.232.95.155
# A record: www.posteds.net -> 165.232.95.155

# Test Nginx configuration
nginx -t && systemctl reload nginx

# Get SSL certificate (Certbot will auto-configure Nginx)
certbot --nginx -d posteds.net -d www.posteds.net
```

**Certbot will automatically:**
- Add SSL certificates
- Configure HTTPS redirect (HTTP -> HTTPS)
- Setup auto-renewal
- Similar to your existing nestauraa.com setup

## Access Application
- **Frontend**: https://posteds.net
- **Backend API**: https://posteds.net/api
- **Admin Login**: admin@posteds.net / Admin@123

**Note**: After SSL setup, the site will be accessible via HTTPS. All HTTP requests will automatically redirect to HTTPS.

## PM2 Commands
```bash
# View logs
pm2 logs posteds-backend
pm2 logs posteds-frontend

# Restart
pm2 restart posteds-backend
pm2 restart posteds-frontend

# Stop
pm2 stop posteds-backend
pm2 stop posteds-frontend

# Monitor
pm2 monit

# List processes
pm2 list
```

## Update Application
```bash
cd /var/www/posteds

# Pull latest code
git pull origin master

# Install new dependencies
npm install

# Regenerate Prisma Client
npx prisma generate

# Rebuild frontend
npm run build

# Restart services
pm2 restart posteds-backend
pm2 restart posteds-frontend
```

## Troubleshooting
```bash
# Check backend logs
pm2 logs posteds-backend --lines 100

# Check Nginx logs
tail -f /var/log/nginx/error.log
tail -f /var/log/nginx/access.log

# Check database connection
sudo -u postgres psql -d posteds -c "SELECT version();"

# Test backend directly
curl http://localhost:3001/api/pages/home?language=en
```

## Security Recommendations
1. Change PostgreSQL password
2. Setup firewall properly
3. Use SSL certificate
4. Change default admin password
5. Setup automated backups
6. Keep system updated: `apt update && apt upgrade`
7. Use environment-specific secrets
