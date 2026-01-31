#!/bin/bash

# Posteds Rollback Script
# Usage: ./rollback.sh [backup_name]
# Example: ./rollback.sh dist.backup.20260131_143000

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

SERVER_IP="165.232.95.155"
SERVER_USER="root"
DEPLOY_PATH="/var/www/posteds"
PM2_APP_NAME="posteds"
BACKUP_NAME=$1

echo -e "${YELLOW}🔄 Posteds Rollback Utility${NC}"
echo ""

# List available backups if no argument provided
if [ -z "$BACKUP_NAME" ]; then
    echo -e "${YELLOW}Available backups:${NC}"
    ssh ${SERVER_USER}@${SERVER_IP} "ls -lt ${DEPLOY_PATH}/dist.backup.* | head -10" || {
        echo -e "${RED}No backups found${NC}"
        exit 1
    }
    echo ""
    read -p "Enter backup name to restore: " BACKUP_NAME
fi

# Confirm rollback
echo -e "${RED}⚠️  WARNING: This will replace current deployment with: ${BACKUP_NAME}${NC}"
read -p "Are you sure? (yes/NO) " -r
echo
if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    echo "Rollback cancelled"
    exit 0
fi

echo -e "${YELLOW}🔄 Rolling back to ${BACKUP_NAME}...${NC}"

# Perform rollback
ssh ${SERVER_USER}@${SERVER_IP} bash << EOF
    set -e
    
    if [ ! -d ${DEPLOY_PATH}/${BACKUP_NAME} ]; then
        echo "Error: Backup ${BACKUP_NAME} not found"
        exit 1
    fi
    
    # Create backup of current state
    CURRENT_BACKUP="${DEPLOY_PATH}/dist.pre-rollback.\$(date +%Y%m%d_%H%M%S)"
    cp -r ${DEPLOY_PATH}/dist \$CURRENT_BACKUP
    echo "Current state backed up to: \$CURRENT_BACKUP"
    
    # Restore backup
    rm -rf ${DEPLOY_PATH}/dist
    cp -r ${DEPLOY_PATH}/${BACKUP_NAME} ${DEPLOY_PATH}/dist
    echo "Restored from: ${BACKUP_NAME}"
    
    # Restart PM2
    pm2 restart ${PM2_APP_NAME}
    pm2 save
    
    echo "Application restarted"
EOF

# Health check
echo -e "${YELLOW}🏥 Running health check...${NC}"
sleep 5

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" https://posteds.net/api/health || echo "000")

if [ "$HTTP_CODE" == "200" ]; then
    echo -e "${GREEN}✅ Rollback successful! Health check passed.${NC}"
else
    echo -e "${RED}⚠️  Warning: Health check failed (HTTP $HTTP_CODE)${NC}"
    echo "Check logs: ssh ${SERVER_USER}@${SERVER_IP} 'pm2 logs ${PM2_APP_NAME}'"
fi

echo -e "${GREEN}✅ Rollback completed${NC}"
