# TikTok Verification - Direct Server Deployment & Validation
# Run this script from your local machine to deploy and test

param(
    [string]$ServerUser = "your_username",  # Change this
    [string]$ServerHost = "posteds.net",
    [string]$ServerPath = "/var/www/posteds"
)

$VerificationToken = "tiktok-developers-site-verification=fQTvLjVkqXQYiXShkzI5ZQoglGfModW9"
$SSHHost = "${ServerUser}@${ServerHost}"

Write-Host "🚀 TikTok Verification - Direct Server Deployment" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Server: $ServerHost"
Write-Host "Path: $ServerPath"
Write-Host ""

# Step 1: Create .well-known directory
Write-Host "📁 Step 1: Creating .well-known directory..." -ForegroundColor Yellow
ssh $SSHHost "sudo mkdir -p ${ServerPath}/dist/.well-known; echo '✅ Directory created'"

# Step 2: Create verification file
Write-Host ""
Write-Host "📝 Step 2: Creating verification file..." -ForegroundColor Yellow
$fileContent = @"
$VerificationToken
"@

ssh $SSHHost "echo '$VerificationToken' | sudo tee ${ServerPath}/dist/.well-known/tiktok-developers-verification.txt"

# Step 3: Verify file permissions
Write-Host ""
Write-Host "🔐 Step 3: Setting file permissions..." -ForegroundColor Yellow
ssh $SSHHost "sudo chmod 644 ${ServerPath}/dist/.well-known/tiktok-developers-verification.txt; echo '✅ Permissions set'"

# Step 4: Copy updated nginx config
Write-Host ""
Write-Host "⚙️  Step 4: Updating nginx configuration..." -ForegroundColor Yellow
scp nginx-posteds.conf "${SSHHost}:/tmp/" 2>&1 | Out-Null
ssh $SSHHost "sudo cp /tmp/nginx-posteds.conf /etc/nginx/sites-available/posteds.net; echo '✅ Config updated'"

# Step 5: Test nginx config syntax
Write-Host ""
Write-Host "🧪 Step 5: Testing nginx configuration..." -ForegroundColor Yellow
ssh $SSHHost "sudo nginx -t"

# Step 6: Reload nginx
Write-Host ""
Write-Host "🔄 Step 6: Reloading nginx..." -ForegroundColor Yellow
ssh $SSHHost "sudo systemctl reload nginx; echo '✅ nginx reloaded'"

# Step 7: Verify file is accessible
Write-Host ""
Write-Host "✅ Step 7: Verifying file is accessible..." -ForegroundColor Yellow

$response = $null
try {
    $response = (Invoke-WebRequest -Uri "https://posteds.net/.well-known/tiktok-developers-verification.txt" -UseBasicParsing -ErrorAction Stop).Content.Trim()
} catch {
    Write-Host "❌ ERROR: Could not reach server" -ForegroundColor Red
    Write-Host $_.Exception.Message
}

if ($response -eq $VerificationToken) {
    Write-Host "✅ SUCCESS! File is accessible and has correct content:" -ForegroundColor Green
    Write-Host "   $response" -ForegroundColor Green
    Write-Host ""
    Write-Host "🎉 Ready to verify in TikTok Developer Portal!" -ForegroundColor Green
} else {
    Write-Host "❌ WARNING: Response doesn't match expected content" -ForegroundColor Red
    Write-Host "   Expected: $VerificationToken"
    Write-Host "   Got: $response"
}

# Step 8: Check file on server
Write-Host ""
Write-Host "📋 Step 8: Verifying file on server..." -ForegroundColor Yellow
ssh $SSHHost "cat ${ServerPath}/dist/.well-known/tiktok-developers-verification.txt"

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Deployment complete!" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Green
Write-Host "1. Go to TikTok Developer Portal"
Write-Host "2. Click Verify button"
Write-Host "3. Once verified, commit your changes with:"
Write-Host "   git add . , git commit -m TikTok verification , git push"
