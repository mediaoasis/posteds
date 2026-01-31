#!/bin/bash

# Posteds Health Check & Monitoring Script
# Usage: ./monitor.sh [interval_seconds]
# Example: ./monitor.sh 60  (check every 60 seconds)

set -e

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

SERVER_IP="165.232.95.155"
SERVER_USER="root"
PM2_APP_NAME="posteds"
HEALTH_URL="https://posteds.net/api/health"
INTERVAL=${1:-300}  # Default: 5 minutes

echo -e "${GREEN}🔍 Posteds Monitoring Started${NC}"
echo -e "Checking every ${INTERVAL} seconds. Press Ctrl+C to stop."
echo ""

while true; do
    TIMESTAMP=$(date "+%Y-%m-%d %H:%M:%S")
    
    # Health check
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 ${HEALTH_URL} || echo "000")
    
    if [ "$HTTP_CODE" == "200" ]; then
        echo -e "${TIMESTAMP} ${GREEN}✅ Healthy${NC} (HTTP $HTTP_CODE)"
    else
        echo -e "${TIMESTAMP} ${RED}❌ Unhealthy${NC} (HTTP $HTTP_CODE)"
        
        # Get PM2 status
        echo -e "${YELLOW}Checking PM2 status...${NC}"
        ssh ${SERVER_USER}@${SERVER_IP} "pm2 status ${PM2_APP_NAME}" || echo "PM2 check failed"
        
        # Get last 10 error logs
        echo -e "${YELLOW}Recent error logs:${NC}"
        ssh ${SERVER_USER}@${SERVER_IP} "pm2 logs ${PM2_APP_NAME} --err --lines 10 --nostream" || echo "Log retrieval failed"
        
        # Optional: Send alert (uncomment if you have notification setup)
        # ./scripts/send-alert.sh "Posteds health check failed at ${TIMESTAMP}"
    fi
    
    # Server metrics
    METRICS=$(ssh ${SERVER_USER}@${SERVER_IP} bash << 'EOF'
        CPU=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1)
        MEM=$(free -m | awk 'NR==2{printf "%.1f%%", $3*100/$2}')
        DISK=$(df -h / | awk 'NR==2{print $5}')
        echo "$CPU|$MEM|$DISK"
EOF
)
    
    IFS='|' read -r CPU MEM DISK <<< "$METRICS"
    echo -e "  📊 CPU: ${CPU}% | RAM: ${MEM} | Disk: ${DISK}"
    
    sleep ${INTERVAL}
done
