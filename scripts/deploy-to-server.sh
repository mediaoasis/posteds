#!/bin/bash

# Automated Deployment Script for Posteds
# Server: 165.232.95.155
# Usage: bash deploy-to-server.sh

set -e

echo "🚀 Starting Posteds Deployment to Server..."
echo "============================================"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Server details
SERVER_IP="165.232.95.155"
SERVER_USER="root"
APP_DIR="/var/www/posteds"
DB_NAME="posteds"
DB_USER="posteds_user"
DB_PASS="P0st3ds_S3cur3_P@ssw0rd"

echo -e "${YELLOW}📦 Step 1: Updating server packages...${NC}"
ssh $SERVER_USER@$SERVER_IP << 'ENDSSH'
apt update && apt upgrade -y
ENDSSH

echo -e "${YELLOW}📦 Step 2: Installing Node.js 20...${NC}"
ssh $SERVER_USER@$SERVER_IP << 'ENDSSH'
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt install -y nodejs
fi
node --version
npm --version
ENDSSH

echo -e "${YELLOW}📦 Step 3: Installing PostgreSQL...${NC}"
ssh $SERVER_USER@$SERVER_IP << 'ENDSSH'
if ! command -v psql &> /dev/null; then
    apt install -y postgresql postgresql-contrib
    systemctl start postgresql
    systemctl enable postgresql
fi
ENDSSH

echo -e "${YELLOW}📦 Step 4: Installing PM2 and Nginx...${NC}"
ssh $SERVER_USER@$SERVER_IP << 'ENDSSH'
npm install -g pm2
apt install -y nginx git
ENDSSH

echo -e "${YELLOW}🗄️  Step 5: Setting up PostgreSQL database...${NC}"
ssh $SERVER_USER@$SERVER_IP << ENDSSH
sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" | grep -q 1 || sudo -u postgres psql << EOF
CREATE DATABASE $DB_NAME;
CREATE USER $DB_USER WITH ENCRYPTED PASSWORD '$DB_PASS';
GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;
ALTER DATABASE $DB_NAME OWNER TO $DB_USER;
\q
EOF
echo "✅ Database setup complete"
ENDSSH

echo -e "${YELLOW}📁 Step 6: Creating app directory...${NC}"
ssh $SERVER_USER@$SERVER_IP << ENDSSH
mkdir -p $APP_DIR
cd $APP_DIR
ENDSSH

echo -e "${YELLOW}📤 Step 7: Uploading application files...${NC}"
rsync -avz --exclude 'node_modules' --exclude '.git' --exclude 'dist' \
    ./ $SERVER_USER@$SERVER_IP:$APP_DIR/

echo -e "${YELLOW}⚙️  Step 8: Creating .env file...${NC}"
ssh $SERVER_USER@$SERVER_IP << ENDSSH
cd $APP_DIR
cat > .env << 'EOF'
# Database
DATABASE_URL="postgresql://$DB_USER:$DB_PASS@localhost:5432/$DB_NAME?schema=public"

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
APP_URL=http://$SERVER_IP
BACKEND_URL=http://$SERVER_IP:3001
FRONTEND_URL=http://$SERVER_IP
EOF
ENDSSH

echo -e "${YELLOW}📦 Step 9: Installing npm packages...${NC}"
ssh $SERVER_USER@$SERVER_IP << ENDSSH
cd $APP_DIR
npm install
ENDSSH

echo -e "${YELLOW}🔧 Step 10: Setting up database schema...${NC}"
ssh $SERVER_USER@$SERVER_IP << ENDSSH
cd $APP_DIR
npx prisma generate
npx prisma db push --accept-data-loss
ENDSSH

echo -e "${YELLOW}🏗️  Step 11: Building frontend...${NC}"
ssh $SERVER_USER@$SERVER_IP << ENDSSH
cd $APP_DIR
npm run build
ENDSSH

echo -e "${YELLOW}🌱 Step 12: Seeding database...${NC}"
ssh $SERVER_USER@$SERVER_IP << ENDSSH
cd $APP_DIR
node scripts/seedAllConfig.js || true
node scripts/loadCredentials.cjs || true
node scripts/seedHeaderFooter.cjs || true
node scripts/seedPageContent.cjs || true
node scripts/seedPricingPlans.cjs || true
node scripts/seedSEO.cjs || true
node scripts/createAdminUser.js || true
ENDSSH

echo -e "${YELLOW}🔧 Step 13: Configuring Nginx...${NC}"
ssh $SERVER_USER@$SERVER_IP << 'ENDSSH'
cat > /etc/nginx/sites-available/posteds << 'EOF'
server {
    listen 80;
    server_name _;

    root /var/www/posteds/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location /uploads {
        proxy_pass http://localhost:3001;
    }
}
EOF

ln -sf /etc/nginx/sites-available/posteds /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl restart nginx
ENDSSH

echo -e "${YELLOW}🚀 Step 14: Starting application with PM2...${NC}"
ssh $SERVER_USER@$SERVER_IP << ENDSSH
cd $APP_DIR
pm2 stop all || true
pm2 delete all || true
pm2 start server.js --name posteds-backend
pm2 save
pm2 startup | tail -1 | bash
ENDSSH

echo -e "${YELLOW}🔥 Step 15: Configuring firewall...${NC}"
ssh $SERVER_USER@$SERVER_IP << ENDSSH
ufw --force enable
ufw allow 22
ufw allow 80
ufw allow 443
ufw allow 3001
ENDSSH

echo ""
echo -e "${GREEN}============================================${NC}"
echo -e "${GREEN}✅ Deployment Complete!${NC}"
echo -e "${GREEN}============================================${NC}"
echo ""
echo -e "🌐 Frontend: ${GREEN}http://$SERVER_IP${NC}"
echo -e "🔌 Backend:  ${GREEN}http://$SERVER_IP:3001/api${NC}"
echo -e "👤 Admin:    ${GREEN}admin@posteds.net / Admin@123${NC}"
echo ""
echo -e "📊 View logs: ${YELLOW}ssh $SERVER_USER@$SERVER_IP 'pm2 logs'${NC}"
echo -e "🔄 Restart:   ${YELLOW}ssh $SERVER_USER@$SERVER_IP 'pm2 restart all'${NC}"
echo ""
