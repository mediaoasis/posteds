# Deployment Commands for Posteds Server
# Copy and paste these commands one by one into your SSH session

Write-Host "======================================" -ForegroundColor Green
Write-Host "Posteds Deployment Commands" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green
Write-Host ""
Write-Host "Copy these commands to your SSH session (root@165.232.95.155):" -ForegroundColor Yellow
Write-Host ""

# Step 1: Check existing installations
Write-Host "# Step 1: Check what's already installed" -ForegroundColor Cyan
Write-Host "node --version"
Write-Host "npm --version"
Write-Host "psql --version"
Write-Host "pm2 --version"
Write-Host "nginx -v"
Write-Host ""

# Step 2: Install Node.js 20
Write-Host "# Step 2: Install Node.js 20 (if not installed)" -ForegroundColor Cyan
Write-Host "curl -fsSL https://deb.nodesource.com/setup_20.x | bash -"
Write-Host "apt install -y nodejs"
Write-Host ""

# Step 3: Install PostgreSQL
Write-Host "# Step 3: Install PostgreSQL" -ForegroundColor Cyan
Write-Host "apt install -y postgresql postgresql-contrib"
Write-Host "systemctl start postgresql"
Write-Host "systemctl enable postgresql"
Write-Host ""

# Step 4: Install PM2 and Nginx
Write-Host "# Step 4: Install PM2 and Nginx" -ForegroundColor Cyan
Write-Host "npm install -g pm2"
Write-Host "apt install -y nginx git"
Write-Host ""

# Step 5: Setup PostgreSQL Database
Write-Host "# Step 5: Setup PostgreSQL Database" -ForegroundColor Cyan
Write-Host "sudo -u postgres psql << 'EOF'"
Write-Host "CREATE DATABASE posteds;"
Write-Host "CREATE USER posteds_user WITH ENCRYPTED PASSWORD 'Posteds@2026';"
Write-Host "GRANT ALL PRIVILEGES ON DATABASE posteds TO posteds_user;"
Write-Host "ALTER DATABASE posteds OWNER TO posteds_user;"
Write-Host "\q"
Write-Host "EOF"
Write-Host ""

# Step 6: Create app directory
Write-Host "# Step 6: Create app directory" -ForegroundColor Cyan
Write-Host "mkdir -p /var/www/posteds"
Write-Host "cd /var/www/posteds"
Write-Host ""

Write-Host "======================================" -ForegroundColor Green
Write-Host "After running above commands, we'll upload files from your local machine" -ForegroundColor Yellow
Write-Host "======================================" -ForegroundColor Green
