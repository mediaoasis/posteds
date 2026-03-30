# TikTok Site Verification - Signature File Method

## Verification Steps

### Step 1: Get Signature File Details from TikTok
In the TikTok Developer Portal, look for:
- **File name** (usually something like `tiktok-developers-verification-xxxxx.txt`)
- **Content/Token** to place in the file

The format will be similar to:
```
tiktok-developers-site-verification=fQTvLjVkqXQYiXShkzI5ZQoglGfModW9
```

### Step 2: Create Verification File

Create a text file named (replace with actual TikTok file name):
```
.well-known/tiktok-developers-verification.txt
```

**File Location**: Root of your domain's public directory

### Step 3: File Content

The file should contain exactly:
```
tiktok-developers-site-verification=fQTvLjVkqXQYiXShkzI5ZQoglGfModW9
```

### Step 4: Upload to Your Server

**For Vercel:**
```
/public/.well-known/tiktok-developers-verification.txt
```

**For Regular Server (nginx/Apache):**
```
/var/www/posteds/public/.well-known/tiktok-developers-verification.txt
```

**For Local Testing:**
```
dist/.well-known/tiktok-developers-verification.txt
```

### Step 5: Verify Accessibility

The file MUST be accessible at:
```
https://posteds.net/.well-known/tiktok-developers-verification.txt
```

Test it with:
```bash
curl https://posteds.net/.well-known/tiktok-developers-verification.txt
```

Or in PowerShell:
```powershell
Invoke-WebRequest -Uri "https://posteds.net/.well-known/tiktok-developers-verification.txt"
```

### Step 6: Click Verify in TikTok Portal

Once file is uploaded and accessible, return to TikTok Developer Portal and click **"Verify"**

---

## URL Prefix Verification

This method verifies **all URLs with the same leading prefix**, meaning:
- ✅ Verifies: `posteds.net`
- ✅ Verifies: `www.posteds.net`
- ✅ Verifies: `posteds.net/api/...`
- ✅ Verifies: `app.posteds.net` (if same root domain)

---

## Setup Instructions by Platform

### **If Using Vercel (Frontend)**

1. Create directory structure in your project:
```
public/
  .well-known/
    tiktok-developers-verification.txt
```

2. Add file content:
```
tiktok-developers-site-verification=fQTvLjVkqXQYiXShkzI5ZQoglGfModW9
```

3. Deploy to Vercel:
```bash
git add .
git commit -m "Add TikTok verification"
git push
```

4. Verify at: `https://posteds.net/.well-known/tiktok-developers-verification.txt`

### **If Using nginx (Backend Server)**

1. Create the file:
```bash
sudo mkdir -p /var/www/posteds/public/.well-known
sudo nano /var/www/posteds/public/.well-known/tiktok-developers-verification.txt
```

2. Add content:
```
tiktok-developers-site-verification=fQTvLjVkqXQYiXShkzI5ZQoglGfModW9
```

3. Make sure nginx can serve it - add to `nginx-posteds.conf`:
```nginx
location /.well-known/ {
    access_log off;
    try_files $uri =404;
}
```

4. Reload nginx:
```bash
sudo nginx -s reload
```

### **If Using Express (Backend)**

Add to `server.js`:
```javascript
// TikTok Site Verification
app.get('/.well-known/tiktok-developers-verification.txt', (req, res) => {
  res.type('text/plain').send('tiktok-developers-site-verification=fQTvLjVkqXQYiXShkzI5ZQoglGfModW9');
});
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| 404 error when accessing file | Make sure file path is correct and server is running |
| Content doesn't match | Copy-paste exact content from TikTok portal |
| Still shows as unverified | Wait 2-5 minutes and try again |
| CORS/Security error | File should be publicly accessible without authentication |

---

## Next Steps

1. ✅ Determine your platform (Vercel/nginx/Express)
2. ✅ Create the verification file
3. ✅ Upload/deploy to your domain
4. ✅ Test accessibility with curl/browser
5. ✅ Click "Verify" in TikTok Developer Portal
