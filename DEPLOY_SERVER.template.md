# Deploy Posteds to Own Server

## Server Details
- **IP**: YOUR_SERVER_IP
- **User**: root (or your server user)
- **Password**: YOUR_SERVER_PASSWORD

## Deployment Steps

### 1. Connect to Server
```bash
ssh root@YOUR_SERVER_IP
# Password: YOUR_SERVER_PASSWORD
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
CREATE USER posteds_user WITH ENCRYPTED PASSWORD 'YOUR_DB_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE posteds TO posteds_user;
\q
```

### 4. Clone Repository
```bash
# Create app directory
mkdir -p /var/www/posteds
cd /var/www/posteds

# Clone from GitHub
git clone https://github.com/YOUR_GITHUB_USERNAME/posteds.git .

# Or upload files via SCP from local machine:
# scp -r C:\cloud\posted root@YOUR_SERVER_IP:/var/www/posteds
```

### 5. Configure Environment
```bash
# Create .env file
nano .env
```

**Copy this .env configuration:**
```env
# Database
DATABASE_URL="postgresql://posteds_user:YOUR_DB_PASSWORD@localhost:5432/posteds?schema=public"

# Server
PORT=3001
NODE_ENV=production

# API Keys
GEMINI_API_KEY=YOUR_GEMINI_API_KEY

# Twitter OAuth 2.0
X_OAUTH2_CLIENT_ID=YOUR_TWITTER_CLIENT_ID
X_OAUTH2_CLIENT_SECRET=YOUR_TWITTER_CLIENT_SECRET
X_OAUTH2_ACCESS_TOKEN=YOUR_TWITTER_ACCESS_TOKEN
X_OAUTH2_REFRESH_TOKEN=YOUR_TWITTER_REFRESH_TOKEN
TWITTER_AUTH_METHOD=oauth2

# Facebook
FACEBOOK_TOKEN=YOUR_FACEBOOK_TOKEN
FACEBOOK_APP_ID=YOUR_FACEBOOK_APP_ID
FACEBOOK_APP_SECRET=YOUR_FACEBOOK_APP_SECRET
FACEBOOK_PAGE_ID=YOUR_FACEBOOK_PAGE_ID

# Instagram
INSTAGRAM_TOKEN=YOUR_INSTAGRAM_TOKEN
INSTAGRAM_BUSINESS_ID=YOUR_INSTAGRAM_BUSINESS_ID

# Cloudinary
CLOUDINARY_CLOUD_NAME=YOUR_CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY=YOUR_CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET=YOUR_CLOUDINARY_API_SECRET
CLOUDINARY_UPLOAD_PRESET=YOUR_CLOUDINARY_PRESET

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@yourdomain.com

# HyperPay
HYPERPAY_ENTITY_ID=YOUR_HYPERPAY_ENTITY_ID
HYPERPAY_ACCESS_TOKEN=YOUR_HYPERPAY_ACCESS_TOKEN
HYPERPAY_MODE=eu-test

# URLs
APP_URL=https://yourdomain.com
BACKEND_URL=https://yourdomain.com
FRONTEND_URL=https://yourdomain.com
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
    server_name yourdomain.com www.yourdomain.com;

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
# Install Certbot
apt install -y certbot python3-certbot-nginx

# Make sure DNS is pointing to YOUR_SERVER_IP
# A record: yourdomain.com -> YOUR_SERVER_IP
# A record: www.yourdomain.com -> YOUR_SERVER_IP

# Test Nginx configuration
nginx -t && systemctl reload nginx

# Get SSL certificate (Certbot will auto-configure Nginx)
certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

**Certbot will automatically:**
- Add SSL certificates
- Configure HTTPS redirect (HTTP -> HTTPS)
- Setup auto-renewal

## Access Application
- **Frontend**: https://yourdomain.com
- **Backend API**: https://yourdomain.com/api
- **Admin Login**: admin@yourdomain.com / YOUR_ADMIN_PASSWORD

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
8. Never commit .env files or credentials to git
9. Rotate API keys and tokens regularly
10. Use strong, unique passwords for all services
