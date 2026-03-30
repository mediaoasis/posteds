#!/bin/bash

# TikTok Verification - Direct Server Deployment & Validation
# Run this script from your local machine to deploy and test

SERVER_USER="your_username"  # Change this
SERVER_HOST="posteds.net"
SERVER_PATH="/var/www/posteds"
VERIFICATION_TOKEN="tiktok-developers-site-verification=fQTvLjVkqXQYiXShkzI5ZQoglGfModW9"

echo "🚀 TikTok Verification - Direct Server Deployment"
echo "=================================================="
echo ""
echo "Server: $SERVER_HOST"
echo "Path: $SERVER_PATH"
echo ""

# Step 1: Create .well-known directory
echo "📁 Step 1: Creating .well-known directory..."
ssh ${SERVER_USER}@${SERVER_HOST} "sudo mkdir -p ${SERVER_PATH}/dist/.well-known && echo '✅ Directory created'"

# Step 2: Create verification file
echo ""
echo "📝 Step 2: Creating verification file..."
ssh ${SERVER_USER}@${SERVER_HOST} "sudo tee ${SERVER_PATH}/dist/.well-known/tiktok-developers-verification.txt > /dev/null << 'EOF'
${VERIFICATION_TOKEN}
EOF
echo '✅ File created'"

# Step 3: Verify file permissions
echo ""
echo "🔐 Step 3: Setting file permissions..."
ssh ${SERVER_USER}@${SERVER_HOST} "sudo chmod 644 ${SERVER_PATH}/dist/.well-known/tiktok-developers-verification.txt && echo '✅ Permissions set'"

# Step 4: Copy updated nginx config
echo ""
echo "⚙️  Step 4: Updating nginx configuration..."
scp nginx-posteds.conf ${SERVER_USER}@${SERVER_HOST}:/tmp/
ssh ${SERVER_USER}@${SERVER_HOST} "sudo cp /tmp/nginx-posteds.conf /etc/nginx/sites-available/posteds.net && echo '✅ Config updated'"

# Step 5: Test nginx config syntax
echo ""
echo "🧪 Step 5: Testing nginx configuration..."
ssh ${SERVER_USER}@${SERVER_HOST} "sudo nginx -t"

# Step 6: Reload nginx
echo ""
echo "🔄 Step 6: Reloading nginx..."
ssh ${SERVER_USER}@${SERVER_HOST} "sudo systemctl reload nginx && echo '✅ nginx reloaded'"

# Step 7: Verify file is accessible
echo ""
echo "✅ Step 7: Verifying file is accessible..."
RESPONSE=$(curl -s https://posteds.net/.well-known/tiktok-developers-verification.txt)

if [[ "$RESPONSE" == "$VERIFICATION_TOKEN" ]]; then
    echo "✅ SUCCESS! File is accessible and has correct content:"
    echo "   $RESPONSE"
    echo ""
    echo "🎉 Ready to verify in TikTok Developer Portal!"
else
    echo "❌ WARNING: Response doesn't match expected content"
    echo "   Expected: $VERIFICATION_TOKEN"
    echo "   Got: $RESPONSE"
fi

# Step 8: Check file on server
echo ""
echo "📋 Step 8: Verifying file on server..."
ssh ${SERVER_USER}@${SERVER_HOST} "cat ${SERVER_PATH}/dist/.well-known/tiktok-developers-verification.txt"

echo ""
echo "=================================================="
echo "Deployment complete!"
echo ""
echo "Next steps:"
echo "1. Go to TikTok Developer Portal"
echo "2. Click 'Verify' button"
echo "3. Once verified, run: git add . && git commit -m 'Add TikTok verification' && git push"
