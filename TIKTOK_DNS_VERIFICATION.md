# TikTok Developer Site Verification - DNS Record

## DNS TXT Record to Add

**Domain**: `posteds.net`
**Type**: TXT
**Name/Host**: `@` (root domain) or `posteds.net`
**Value/Content**: 
```
tiktok-developers-site-verification=fQTvLjVkqXQYiXShkzI5ZQoglGfModW9
```

---

## How to Add This Record to Your DNS Provider

### For Different DNS Providers:

#### **1. Cloudflare**
1. Log in to Cloudflare dashboard
2. Select your domain `posteds.net`
3. Go to **DNS** tab
4. Click **+ Add record**
5. Select **Type**: TXT
6. **Name**: `@` (or leave blank)
7. **Content**: `tiktok-developers-site-verification=fQTvLjVkqXQYiXShkzI5ZQoglGfModW9`
8. Click **Save**

#### **2. Namecheap**
1. Log in to Namecheap
2. Go to **Domain List** → `posteds.net`
3. Click **Manage** → **Advanced DNS**
4. Click **Add New Record**
5. **Type**: TXT Record
6. **Host**: `@`
7. **Value**: `tiktok-developers-site-verification=fQTvLjVkqXQYiXShkzI5ZQoglGfModW9`
8. Click **Save**

#### **3. GoDaddy**
1. Log in to GoDaddy
2. Go to **My Products** → **Manage DNS**
3. Click **Add** → **TXT**
4. **Host**: `@`
5. **Value**: `tiktok-developers-site-verification=fQTvLjVkqXQYiXShkzI5ZQoglGfModW9`
6. Click **Save**

#### **4. AWS Route 53**
1. Log in to AWS Console
2. Go to **Route 53** → **Hosted zones** → `posteds.net`
3. Click **Create record**
4. **Name**: Leave blank (or `posteds.net`)
5. **Type**: TXT
6. **Value**: `"tiktok-developers-site-verification=fQTvLjVkqXQYiXShkzI5ZQoglGfModW9"`
7. Click **Create record**

#### **5. Vercel (if DNS managed there)**
1. Go to your Vercel project
2. **Settings** → **Domains**
3. Click your domain `posteds.net`
4. **DNS Records** → **Add DNS Record**
5. **Type**: TXT
6. **Name**: `@`
7. **Value**: `tiktok-developers-site-verification=fQTvLjVkqXQYiXShkzI5ZQoglGfModW9`
8. Click **Save**

---

## Verification Steps

1. ✅ Add the DNS TXT record above to your DNS provider
2. ⏳ Wait 5-30 minutes for DNS propagation (can take up to a few hours)
3. 🔗 Return to TikTok Developer Portal
4. Click **"Verify"** button in the app settings
5. ✅ If successful, you'll see verification confirmation

---

## Verify DNS Record Added Correctly

You can test if the DNS record is live using:

**PowerShell:**
```powershell
nslookup -type=TXT posteds.net
```

**Terminal (Mac/Linux):**
```bash
dig TXT posteds.net
nslookup -type=TXT posteds.net
```

**Online Tool:**
https://mxtoolbox.com/txt.aspx

Search for `posteds.net` and look for the TXT record starting with `tiktok-developers-site-verification`

---

## Common Issues

| Issue | Solution |
|-------|----------|
| DNS not propagating | Wait 24 hours, then try again |
| Wrong record format | Make sure quotes are NOT included in the value |
| Record already exists | Delete old records first, then add the new one |
| Verification still fails | Check domain registrar - sometimes registrar and DNS provider differ |

---

## Current Status

⏳ **Awaiting DNS Verification**
- Record to add: `tiktok-developers-site-verification=fQTvLjVkqXQYiXShkzI5ZQoglGfModW9`
- Next: Click "Verify" in TikTok Developer Portal after DNS propagation
