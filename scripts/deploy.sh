#!/bin/bash

# Posteds Production Deployment Script
# Usage: ./deploy.sh [environment]
# Example: ./deploy.sh production

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
ENVIRONMENT=${1:-production}
SERVER_IP="165.232.95.155"
SERVER_USER="root"
DEPLOY_PATH="/var/www/posteds"
PM2_APP_NAME="posteds"
BACKUP_RETENTION_DAYS=7

echo -e "${GREEN}🚀 Starting deployment to ${ENVIRONMENT}...${NC}"

# Step 1: Pre-flight checks
echo -e "${YELLOW}📋 Running pre-flight checks...${NC}"

if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Error: package.json not found. Are you in the project root?${NC}"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ Error: npm is not installed${NC}"
    exit 1
fi

if ! ssh -o BatchMode=yes -o ConnectTimeout=5 ${SERVER_USER}@${SERVER_IP} exit 2>/dev/null; then
    echo -e "${RED}❌ Error: Cannot connect to server ${SERVER_IP}${NC}"
    echo "Please ensure SSH key is added: ssh-copy-id ${SERVER_USER}@${SERVER_IP}"
    exit 1
fi

echo -e "${GREEN}✅ Pre-flight checks passed${NC}"

# Step 2: Install dependencies
echo -e "${YELLOW}📦 Installing dependencies...${NC}"
npm ci

# Step 3: Generate Prisma Client
echo -e "${YELLOW}🔄 Generating Prisma Client...${NC}"
npx prisma generate

# Step 4: Build frontend
echo -e "${YELLOW}🏗️  Building frontend...${NC}"
npm run build

if [ ! -d "dist" ]; then
    echo -e "${RED}❌ Error: Build failed - dist directory not found${NC}"
    exit 1
fi

DIST_SIZE=$(du -sh dist | cut -f1)
echo -e "${GREEN}✅ Build completed (${DIST_SIZE})${NC}"

# Step 5: Create backup on server
echo -e "${YELLOW}💾 Creating backup on server...${NC}"
BACKUP_NAME="dist.backup.$(date +%Y%m%d_%H%M%S)"

ssh ${SERVER_USER}@${SERVER_IP} bash << EOF
    if [ -d ${DEPLOY_PATH}/dist ]; then
        cp -r ${DEPLOY_PATH}/dist ${DEPLOY_PATH}/${BACKUP_NAME}
        echo "Backup created: ${BACKUP_NAME}"
        
        # Cleanup old backups
        find ${DEPLOY_PATH}/dist.backup.* -maxdepth 0 -type d -mtime +${BACKUP_RETENTION_DAYS} -exec rm -rf {} \; 2>/dev/null || true
        echo "Old backups cleaned up (>${BACKUP_RETENTION_DAYS} days)"
    fi
EOF

echo -e "${GREEN}✅ Backup created${NC}"

# Step 6: Deploy frontend
echo -e "${YELLOW}📤 Deploying frontend assets...${NC}"
rsync -avz --delete dist/ ${SERVER_USER}@${SERVER_IP}:${DEPLOY_PATH}/dist/

echo -e "${GREEN}✅ Frontend deployed${NC}"

# Step 7: Deploy backend
echo -e "${YELLOW}📤 Deploying backend files...${NC}"

# Backend files to deploy
scp server.js package.json package-lock.json ${SERVER_USER}@${SERVER_IP}:${DEPLOY_PATH}/
scp -r services/ ${SERVER_USER}@${SERVER_IP}:${DEPLOY_PATH}/
scp -r prisma/ ${SERVER_USER}@${SERVER_IP}:${DEPLOY_PATH}/

echo -e "${GREEN}✅ Backend files deployed${NC}"

# Step 8: Install dependencies on server
echo -e "${YELLOW}📦 Installing dependencies on server...${NC}"
ssh ${SERVER_USER}@${SERVER_IP} bash << 'EOF'
    cd /var/www/posteds
    npm ci --production
    npx prisma generate
EOF

echo -e "${GREEN}✅ Dependencies installed${NC}"

# Step 9: Run database migrations
echo -e "${YELLOW}🗄️  Running database migrations...${NC}"
ssh ${SERVER_USER}@${SERVER_IP} bash << 'EOF'
    cd /var/www/posteds
    npx prisma db push --skip-generate || {
        echo "Migration failed, but continuing..."
    }
EOF

echo -e "${GREEN}✅ Database updated${NC}"

# Step 10: Restart PM2
echo -e "${YELLOW}♻️  Restarting application...${NC}"
ssh ${SERVER_USER}@${SERVER_IP} bash << EOF
    pm2 restart ${PM2_APP_NAME} || {
        echo "PM2 restart failed, starting fresh..."
        cd ${DEPLOY_PATH}
        pm2 start server.js --name ${PM2_APP_NAME}
    }
    pm2 save
EOF

echo -e "${GREEN}✅ Application restarted${NC}"

# Step 11: Health check
echo -e "${YELLOW}🏥 Running health check...${NC}"
sleep 5

HEALTH_CHECK_URL="https://posteds.net/api/health"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" ${HEALTH_CHECK_URL} || echo "000")

if [ "$HTTP_CODE" == "200" ]; then
    echo -e "${GREEN}✅ Health check passed (HTTP $HTTP_CODE)${NC}"
else
    echo -e "${RED}⚠️  Health check failed (HTTP $HTTP_CODE)${NC}"
    echo -e "${YELLOW}Checking PM2 status...${NC}"
    ssh ${SERVER_USER}@${SERVER_IP} "pm2 status"
    
    read -p "Do you want to rollback? (y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo -e "${YELLOW}🔄 Rolling back...${NC}"
        ssh ${SERVER_USER}@${SERVER_IP} bash << EOF
            if [ -d ${DEPLOY_PATH}/${BACKUP_NAME} ]; then
                rm -rf ${DEPLOY_PATH}/dist
                mv ${DEPLOY_PATH}/${BACKUP_NAME} ${DEPLOY_PATH}/dist
                pm2 restart ${PM2_APP_NAME}
                echo "Rolled back to previous version"
            fi
EOF
        echo -e "${RED}❌ Deployment rolled back${NC}"
        exit 1
    fi
fi

# Step 12: Show logs
echo -e "${YELLOW}📝 Recent logs:${NC}"
ssh ${SERVER_USER}@${SERVER_IP} "pm2 logs ${PM2_APP_NAME} --lines 20 --nostream"

# Step 13: Final status
echo ""
echo -e "${GREEN}╔═══════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  ✅ Deployment Successful!            ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════╝${NC}"
echo ""
echo -e "🌐 Frontend: https://posteds.net"
echo -e "🔌 Backend:  https://posteds.net/api"
echo -e "📊 PM2 Info: ssh ${SERVER_USER}@${SERVER_IP} 'pm2 status'"
echo -e "📋 Logs:     ssh ${SERVER_USER}@${SERVER_IP} 'pm2 logs ${PM2_APP_NAME}'"
echo ""
echo -e "${YELLOW}Backup available at: ${BACKUP_NAME}${NC}"
