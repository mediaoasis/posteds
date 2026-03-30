// Minimal Express server to use facebookTokenApi.js
import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import compression from 'compression';
import crypto from 'crypto';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import facebookTokenApi from './services/facebookTokenApi.js';
import twitterProxyApi from './services/twitterProxyApi.js';
import linkedinApi from './services/linkedinApi.js';
import snapchatApi from './services/snapchatApi.js';
import tiktokApi from './services/tiktokApi.js';
import authApi from './services/authApi.js';
import { PrismaClient } from '@prisma/client';
import * as geminiServer from './services/gemini.server.js';
import HyperPayService from './services/hyperPayService.js';
import emailService from './services/emailService.js';
import metaRateLimiter from './services/metaRateLimiter.js';
import { submitContactForm, getContactForms, updateContactStatus, deleteContactForm } from './services/contact.service.js';
import { subscribeToNewsletter, unsubscribeFromNewsletter, getSubscribers } from './services/newsletter.service.js';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import { swaggerOptions } from './swagger.config.js';

// Credit costs configuration (matches planService.ts)
const CREDIT_COSTS = {
  generatePost: 30,
  generateImage: 30,
  brandDNAAnalysis: 30,
  contentStrategy: 50,
  monetizationPlan: 30,
  publishPost: 5,
  uploadImage: 10,
  uploadVideo: 15
};

// Load environment variables from .env.local or .env (whichever exists)
// dotenv removed for Vercel/production. Use process.env only.

const app = express();
const prisma = new PrismaClient();

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error, null);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB limit for videos
  fileFilter: (req, file, cb) => {
    // Images
    const allowedImageTypes = /jpeg|jpg|png|gif|webp/;
    // Videos - expanded support
    const allowedVideoTypes = /mp4|mov|avi|wmv|flv|webm|mkv|m4v|3gp|mpeg|mpg/;
    const extname = path.extname(file.originalname).toLowerCase().substring(1);
    const isImage = allowedImageTypes.test(extname) || file.mimetype.startsWith('image/');
    const isVideo = allowedVideoTypes.test(extname) || file.mimetype.startsWith('video/');
    
    if (isImage || isVideo) {
      return cb(null, true);
    }
    cb(new Error('Only images and videos are allowed. Supported formats: JPG, PNG, GIF, WEBP, MP4, MOV, AVI, WMV, FLV, WEBM, MKV'));
  }
});

// In-memory cache for Config table and public content
const cacheManager = {
  config: new Map(),
  configTime: 0,
  configTTL: 60000, // 1 minute
  
  pageContent: new Map(), // key: pageId_language
  pageTTL: 300000, // 5 minutes
  
  seo: new Map(), // key: pageId_language  
  seoTTL: 300000, // 5 minutes
  
  pricing: new Map(), // key: language
  pricingTTL: 300000, // 5 minutes
  
  twitterCreds: { data: null, timestamp: 0 },
  twitterCredsTTL: 300000 // 5 minutes
};

// Helper functions for page content caching
function getCachedPageContent(pageId, language) {
  const key = `${pageId}_${language}`;
  const cached = cacheManager.pageContent.get(key);
  if (cached && (Date.now() - cached.timestamp) < cacheManager.pageTTL) {
    return cached.data;
  }
  return null;
}

function setCachedPageContent(pageId, language, data) {
  const key = `${pageId}_${language}`;
  cacheManager.pageContent.set(key, { data, timestamp: Date.now() });
}

// Helper functions for SEO caching
function getCachedSEO(pageId, language) {
  const key = `${pageId}_${language}`;
  const cached = cacheManager.seo.get(key);
  if (cached && (Date.now() - cached.timestamp) < cacheManager.seoTTL) {
    return cached.data;
  }
  return null;
}

function setCachedSEO(pageId, language, data) {
  const key = `${pageId}_${language}`;
  cacheManager.seo.set(key, { data, timestamp: Date.now() });
}

// Helper functions for pricing caching
function getCachedPricing(language) {
  const cached = cacheManager.pricing.get(language);
  if (cached && (Date.now() - cached.timestamp) < cacheManager.pricingTTL) {
    return cached.data;
  }
  return null;
}

function setCachedPricing(language, data) {
  cacheManager.pricing.set(language, { data, timestamp: Date.now() });
}

// Function to get config with caching
async function getCachedConfig(key) {
  const now = Date.now();
  if (now - cacheManager.configTime > cacheManager.configTTL) {
    cacheManager.config.clear();
    cacheManager.configTime = now;
  }
  
  if (cacheManager.config.has(key)) {
    return cacheManager.config.get(key);
  }
  
  const config = await prisma.config.findUnique({ where: { key } });
  if (config) {
    cacheManager.config.set(key, config.value);
    return config.value;
  }
  return null;
}

// Function to invalidate specific cache key
function invalidateConfigCache(key) {
  cacheManager.config.delete(key);
  // Also invalidate Twitter creds cache if Twitter-related
  if (key.startsWith('x_') || key.startsWith('twitter_')) {
    cacheManager.twitterCreds.data = null;
    cacheManager.twitterCreds.timestamp = 0;
  }
  // Clear content caches if content-related
  if (key.includes('page') || key.includes('seo')) {
    cacheManager.pageContent.clear();
    cacheManager.seo.clear();
    cacheManager.pricing.clear();
  }
}

// Fast Twitter credentials fetch with caching
async function getTwitterCredentials() {
  const now = Date.now();
  if (cacheManager.twitterCreds.data && (now - cacheManager.twitterCreds.timestamp) < cacheManager.twitterCredsTTL) {
    return cacheManager.twitterCreds.data;
  }
  
  const configs = await prisma.config.findMany({
    where: {
      key: { 
        in: [
          'x_api_key', 'x_api_secret', 'x_access_token', 'x_access_secret',
          'x_oauth2_client_id', 'x_oauth2_client_secret', 'x_oauth2_access_token',
          'twitter_api_url', 'twitter_auth_method'
        ] 
      }
    }
  });
  
  const creds = Object.fromEntries(configs.map(c => [c.key, c.value]));
  cacheManager.twitterCreds.data = creds;
  cacheManager.twitterCreds.timestamp = now;
  return creds;
}

// Initialize Swagger
const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Attach prisma to app so routes can access it
app.set('prisma', prisma);

// HyperPay service will be initialized on-demand from database config
let hyperPayService = null;

// Load HyperPay config from database
async function getHyperPayService() {
  if (hyperPayService) return hyperPayService;
  
  try {
    const configs = await prisma.config.findMany({
      where: {
        key: {
          in: ['hyperpay_entity_id', 'hyperpay_access_token', 'hyperpay_mode', 'hyperpay_brands']
        }
      }
    });
    
    const configMap = {};
    configs.forEach(c => configMap[c.key] = c.value);
    
    if (!configMap.hyperpay_entity_id || !configMap.hyperpay_access_token) {
      return null;
    }
    
    const hyperPayConfig = {
      entityId: configMap.hyperpay_entity_id,
      accessToken: configMap.hyperpay_access_token,
      mode: configMap.hyperpay_mode || 'test',
      brands: (configMap.hyperpay_brands || 'VISA,MASTER').split(',')
    };
    
    hyperPayService = new HyperPayService(hyperPayConfig);
    return hyperPayService;
  } catch (error) {
    console.error('Failed to load HyperPay config:', error);
    return null;
  }
}

// Helper function to normalize language codes
// Converts locale variants (en-GB, en-US, ar-SA, es-ES) to base language (en, ar, es)
function normalizeLanguage(lang) {
  if (!lang) return 'en';
  // Extract base language code (first 2 characters)
  const baseLang = lang.toLowerCase().split('-')[0];
  // Map to supported languages
  const supportedLanguages = ['en', 'ar', 'es'];
  return supportedLanguages.includes(baseLang) ? baseLang : 'en';
}

app.use(cors());
app.use(compression()); // Enable gzip compression
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Health check endpoint for debugging
app.get('/api/health', async (req, res) => {
  try {
    // Test database connection
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      success: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: 'connected',
      environment: process.env.NODE_ENV || 'development',
      vercel: process.env.VERCEL === '1'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 'unhealthy',
      error: error.message,
      database: 'disconnected'
    });
  }
});

// TikTok Developer Site Verification (root path for older apps)
app.get('/tiktok-developers-site-verification/', (req, res) => {
  res.setHeader('Content-Type', 'text/plain');
  res.send('tiktok-developers-site-verification=WiHIbAuwkYOthj1Rd1dSQNEsRP9J7wqe');
});

// TikTok Developer Site Verification (well-known path for new apps)
app.get('/.well-known/tiktok-developers-verification.txt', (req, res) => {
  res.setHeader('Content-Type', 'text/plain');
  res.send('tiktok-developers-site-verification=fQTvLjVkqXQYiXShkzI5ZQoglGfModW9');
});

// Cache clear endpoint for CI/CD
app.post('/api/cache/clear', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const token = authHeader.substring(7);
    const session = await prisma.session.findUnique({
      where: { token },
      include: { user: true }
    });

    if (!session || session.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin access required' });
    }

    // Clear all caches
    cacheManager.pageContent.clear();
    cacheManager.seo.clear();
    cacheManager.pricing.clear();
    
    res.json({
      success: true,
      message: 'All caches cleared',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Server metrics endpoint
app.get('/api/metrics', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const token = authHeader.substring(7);
    const session = await prisma.session.findUnique({
      where: { token },
      include: { user: true }
    });

    if (!session || session.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin access required' });
    }

    const memUsage = process.memoryUsage();
    const uptime = process.uptime();
    
    res.json({
      success: true,
      metrics: {
        memory: {
          heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024) + ' MB',
          heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024) + ' MB',
          external: Math.round(memUsage.external / 1024 / 1024) + ' MB',
          rss: Math.round(memUsage.rss / 1024 / 1024) + ' MB'
        },
        uptime: {
          seconds: uptime,
          formatted: `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m`
        },
        cache: {
          pageContent: cacheManager.pageContent.size,
          seo: cacheManager.seo.size,
          pricing: cacheManager.pricing.size
        },
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Swagger UI setup - accessible at /api-docs
app.use('/api-docs', swaggerUi.serve);
app.get('/api-docs', swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Posteds API Docs',
  customfavIcon: '/favicon.ico',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansion: 'none',
    filter: true,
    showExtensions: true,
    showCommonExtensions: true,
    tryItOutEnabled: true
  }
}));

// Swagger JSON endpoint
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

/**
 * @swagger
 * /api/test-connection:
 *   get:
 *     summary: Test API connection
 *     description: Verify that the frontend can successfully connect to the backend API
 *     tags: [System]
 *     security: []
 *     responses:
 *       200:
 *         description: Connection successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: connected
 *                 message:
 *                   type: string
 *                   example: Frontend successfully connected to backend!
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 serverPort:
 *                   type: integer
 *                   example: 3001
 */
// Test endpoint to verify frontend-backend connection
app.get('/api/test-connection', (req, res) => {
  console.log('🧪 Test connection endpoint called from frontend');
  res.json({ 
    status: 'connected', 
    message: 'Frontend successfully connected to backend!',
    timestamp: new Date().toISOString(),
    serverPort: 3001
  });
});

// API statistics tracking
const apiStats = {
  totalRequests: 0,
  successfulRequests: 0,
  failedRequests: 0,
  totalLatency: 0,
  requestsLast24h: 0,
  last24hTimestamp: Date.now()
};

// Middleware to track API statistics
app.use((req, res, next) => {
  const startTime = Date.now();
  
  // Track request
  apiStats.totalRequests++;
  
  // Reset 24h counter if needed
  if (Date.now() - apiStats.last24hTimestamp > 24 * 60 * 60 * 1000) {
    apiStats.requestsLast24h = 0;
    apiStats.last24hTimestamp = Date.now();
  }
  apiStats.requestsLast24h++;
  
  // Track response
  const originalSend = res.send;
  res.send = function(data) {
    const latency = Date.now() - startTime;
    apiStats.totalLatency += latency;
    
    if (res.statusCode >= 200 && res.statusCode < 400) {
      apiStats.successfulRequests++;
    } else {
      apiStats.failedRequests++;
    }
    
    originalSend.call(this, data);
  };
  
  next();
});

// Authentication middleware
async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    // Look up session in database
    const session = await prisma.session.findUnique({ 
      where: { token },
      include: { user: true }
    });

    if (!session) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // Check if session has expired
    if (session.expiresAt && new Date() > session.expiresAt) {
      // Clean up expired session
      await prisma.session.delete({ where: { token } });
      return res.status(401).json({ error: 'Token expired' });
    }

    // Add user info to request
    req.user = session.user;
    req.sessionId = session.id;
    next();
  } catch (error) {
    console.error('Token validation error:', error);
    return res.status(403).json({ error: 'Token validation failed' });
  }
}

// Admin role middleware (use after authenticateToken)
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

app.use('/api', facebookTokenApi);
app.use('/api', twitterProxyApi);
app.use('/api', linkedinApi);
app.use('/api', snapchatApi);
app.use('/api', tiktokApi);
app.use('/api', authApi);

// Import rate limiter
import twitterRateLimiter from './services/twitterRateLimiter.js';
import twitterOAuth2 from './services/twitterOAuth2.js';

// Twitter OAuth 2.0 callback endpoint (no auth required)
app.get('/api/twitter/oauth2/callback', async (req, res) => {
  const { code, state, error } = req.query;
  
  if (error) {
    console.error('OAuth 2.0 authorization error:', error);
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Authorization Failed</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
          .error { background: #fee; border: 2px solid #f00; padding: 20px; border-radius: 8px; }
          code { background: #f5f5f5; padding: 2px 6px; border-radius: 3px; }
        </style>
      </head>
      <body>
        <div class="error">
          <h2>❌ Authorization Failed</h2>
          <p>Error: ${error}</p>
          <p>Please try again or check your Twitter Developer Portal settings.</p>
        </div>
      </body>
      </html>
    `);
  }
  
  if (!code) {
    return res.status(400).send('Missing authorization code');
  }
  
  // Display the authorization code for manual token exchange
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Twitter OAuth 2.0 - Authorization Success</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
        .success { background: #e8f5e9; border: 2px solid #4caf50; padding: 20px; border-radius: 8px; }
        .code-box { background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0; word-break: break-all; }
        .command { background: #263238; color: #aed581; padding: 15px; border-radius: 5px; margin: 15px 0; font-family: monospace; }
        .warning { background: #fff3cd; border: 2px solid #ffc107; padding: 15px; border-radius: 8px; margin: 15px 0; }
        h3 { margin-top: 20px; color: #333; }
        button { background: #4caf50; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; font-size: 16px; }
        button:hover { background: #45a049; }
      </style>
    </head>
    <body>
      <div class="success">
        <h2>✅ Authorization Successful!</h2>
        <p>Twitter has authorized your app. Now complete the token exchange:</p>
        
        <h3>📋 Your Authorization Code:</h3>
        <div class="code-box" id="authCode">${code}</div>
        <button onclick="copyCode()">📋 Copy Code</button>
        
        <div class="warning">
          <strong>⚠️ Important:</strong> This code expires in 30 seconds! Use it immediately.
        </div>
        
        <h3>🚀 Next Step - Exchange for Access Token:</h3>
        <div class="command">
node scripts/getTwitterOAuth2Token.js ${code}
        </div>
        
        <p>Run this command in your terminal to complete the setup.</p>
      </div>
      
      <script>
        function copyCode() {
          const code = document.getElementById('authCode').textContent;
          navigator.clipboard.writeText(code).then(() => {
            alert('Code copied to clipboard!');
          });
        }
      </script>
    </body>
    </html>
  `);
});

// Twitter rate limit status endpoint
app.get('/api/twitter/rate-limit-status', authenticateToken, async (req, res) => {
  try {
    // Check if user has permission to access Twitter rate limits
    const user = await prisma.user.findUnique({
      where: { id: req.userId }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Restrict Twitter access for free plan users and regular users (non-admin)
    if (user.plan === 'free' || user.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Twitter rate limit status is not available for your plan/role.',
        planRequired: 'pro',
        feature: 'Twitter access'
      });
    }
    
    const status = twitterRateLimiter.getStatus();
    res.json(status);
  } catch (error) {
    console.error('Error checking Twitter rate limit status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Meta (Facebook/Instagram) rate limit status endpoint
app.get('/api/meta/rate-limit-status', authenticateToken, (req, res) => {
  const status = metaRateLimiter.getStatus();
  res.json(status);
});

// Improved Twitter post endpoint with OAuth 2.0 and 1.0a support
app.post('/api/twitter/post', authenticateToken, async (req, res) => {
  console.log('=== /api/twitter/post endpoint hit ===');
  console.log('Request body:', req.body);
  
  try {
    // Check if user has permission to post to Twitter
    const user = await prisma.user.findUnique({
      where: { id: req.userId }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Restrict Twitter access for free plan users and regular users (non-admin)
    if (user.plan === 'free' || user.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Twitter posting is not available for your plan/role. Please upgrade to Pro or contact an administrator.',
        planRequired: 'pro',
        feature: 'Twitter posting'
      });
    }
    
    const { text, media, priority = 0 } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Missing tweet text' });
    }

    console.log('Tweet text:', text);
    if (media) {
      console.log('Media URL:', media);
    }

    // Enqueue the request with rate limiting
    const result = await twitterRateLimiter.enqueue(async () => {
      // Get credentials from database
      const configs = await prisma.config.findMany({
        where: {
          key: { 
            in: [
              'x_api_key', 'x_api_secret', 'x_access_token', 'x_access_secret',
              'x_oauth2_client_id', 'x_oauth2_client_secret', 'x_oauth2_access_token',
              'twitter_api_url', 'twitter_auth_method'
            ] 
          }
        }
      });
      const creds = Object.fromEntries(configs.map(c => [c.key, c.value]));
      
      const authMethod = creds.twitter_auth_method || 'oauth1'; // Default to OAuth 1.0a
      
      // Try OAuth 2.0 first if configured (higher rate limits)
      if (authMethod === 'oauth2' && creds.x_oauth2_access_token) {
        console.log('Using OAuth 2.0 for tweet posting (higher rate limits)');
        
        try {
          // Pass OAuth 1.0a credentials for media upload (media endpoint requires OAuth 1.0a)
          const oauth1Creds = media ? {
            apiKey: creds.x_api_key,
            apiSecret: creds.x_api_secret,
            accessToken: creds.x_access_token,
            accessSecret: creds.x_access_secret
          } : null;
          
          const data = await twitterOAuth2.postTweetOAuth2(creds.x_oauth2_access_token, text, media, oauth1Creds);
          return { ...data, authMethod: 'oauth2' };
        } catch (oauth2Error) {
          console.warn('OAuth 2.0 failed, falling back to OAuth 1.0a:', oauth2Error.message);
          // Fall through to OAuth 1.0a
        }
      }
      
      // OAuth 1.0a implementation (fallback or default)
      console.log('Using OAuth 1.0a for tweet posting');
      
      if (!creds.x_api_key || !creds.x_api_secret || !creds.x_access_token || !creds.x_access_secret) {
        throw new Error('Twitter credentials not configured');
      }

      const twitterApiUrl = creds.twitter_api_url || 'https://api.twitter.com';
      
      let mediaIds = [];
      
      // Upload media if provided (OAuth 1.0a)
      if (media) {
        try {
          console.log('Uploading media using OAuth 1.0a...');
          const https = await import('https');
          const http = await import('http');
          const FormData = (await import('form-data')).default;
          
          // Download image or convert data URL
          let imageBuffer;
          if (media.startsWith('data:')) {
            // Handle data URLs (base64 encoded images from local uploads)
            const base64Data = media.split(',')[1];
            if (!base64Data) {
              throw new Error('Invalid data URL format');
            }
            imageBuffer = Buffer.from(base64Data, 'base64');
          } else {
            // Download from HTTP/HTTPS URL
            imageBuffer = await new Promise((resolve, reject) => {
              const protocol = media.startsWith('https') ? https : http;
              protocol.get(media, (response) => {
                const chunks = [];
                response.on('data', (chunk) => chunks.push(chunk));
                response.on('end', () => resolve(Buffer.concat(chunks)));
                response.on('error', reject);
              });
            });
          }
          
          // Upload to Twitter
          const uploadUrl = 'https://upload.twitter.com/1.1/media/upload.json';
          const nonce = crypto.randomBytes(16).toString('hex');
          const timestamp = Math.floor(Date.now() / 1000).toString();

          const oauthParams = {
            oauth_consumer_key: creds.x_api_key,
            oauth_token: creds.x_access_token,
            oauth_nonce: nonce,
            oauth_timestamp: timestamp,
            oauth_signature_method: 'HMAC-SHA1',
            oauth_version: '1.0',
          };

          const rfc3986Encode = (str) => encodeURIComponent(str).replace(/[!*'()]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
          const paramString = Object.keys(oauthParams).sort().map(k => `${rfc3986Encode(k)}=${rfc3986Encode(oauthParams[k])}`).join('&');
          const baseString = `POST&${rfc3986Encode(uploadUrl)}&${rfc3986Encode(paramString)}`;
          const signingKey = `${rfc3986Encode(creds.x_api_secret)}&${rfc3986Encode(creds.x_access_secret)}`;
          const signature = crypto.createHmac('sha1', signingKey).update(baseString).digest('base64');
          oauthParams.oauth_signature = signature;

          const authHeader = 'OAuth ' + Object.keys(oauthParams).sort().map(k => `${rfc3986Encode(k)}="${rfc3986Encode(oauthParams[k])}"`).join(', ');

          const formData = new FormData();
          formData.append('media', imageBuffer, { filename: 'image.jpg' });

          const fetch = (await import('node-fetch')).default;
          const uploadRes = await fetch(uploadUrl, {
            method: 'POST',
            headers: {
              'Authorization': authHeader,
              ...formData.getHeaders()
            },
            body: formData
          });

          const uploadData = await uploadRes.json();
          if (!uploadRes.ok) {
            throw new Error(uploadData.errors?.[0]?.message || 'Media upload failed');
          }
          
          mediaIds.push(uploadData.media_id_string);
          console.log('Media uploaded successfully, media_id:', uploadData.media_id_string);
        } catch (err) {
          console.error('Failed to upload media:', err);
          throw new Error(`Media upload failed: ${err.message}`);
        }
      }
      
      const url = `${twitterApiUrl}/2/tweets`;

      // Generate OAuth 1.0a signature
      const nonce = crypto.randomBytes(16).toString('hex');
      const timestamp = Math.floor(Date.now() / 1000).toString();

      const oauthParams = {
        oauth_consumer_key: creds.x_api_key,
        oauth_token: creds.x_access_token,
        oauth_nonce: nonce,
        oauth_timestamp: timestamp,
        oauth_signature_method: 'HMAC-SHA1',
        oauth_version: '1.0',
      };

      // Generate signature
      const rfc3986Encode = (str) => encodeURIComponent(str).replace(/[!*'()]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
      const paramString = Object.keys(oauthParams).sort().map(k => `${rfc3986Encode(k)}=${rfc3986Encode(oauthParams[k])}`).join('&');
      const baseString = `POST&${rfc3986Encode(url)}&${rfc3986Encode(paramString)}`;
      const signingKey = `${rfc3986Encode(creds.x_api_secret)}&${rfc3986Encode(creds.x_access_secret)}`;
      const signature = crypto.createHmac('sha1', signingKey).update(baseString).digest('base64');
      oauthParams.oauth_signature = signature;

      const authHeader = 'OAuth ' + Object.keys(oauthParams).sort().map(k => `${rfc3986Encode(k)}="${rfc3986Encode(oauthParams[k])}"`).join(', ');

      // Prepare tweet body
      const tweetBody = { text };
      if (mediaIds.length > 0) {
        tweetBody.media = { media_ids: mediaIds };
      }

      // Post to Twitter
      const fetch = (await import('node-fetch')).default;
      const twitterRes = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tweetBody)
      });

      const data = await twitterRes.json();
      
      if (!twitterRes.ok) {
        console.error('Twitter API Error:', data);
        const error = new Error(data.detail || data.title || 'Twitter API error');
        error.status = twitterRes.status;
        error.headers = Object.fromEntries(twitterRes.headers.entries());
        error.data = data;
        
        // Add rate limit info if it's a 429 error
        if (twitterRes.status === 429) {
          const headers = error.headers;
          error.rateLimitInfo = {
            userLimit: headers['x-user-limit-24hour-limit'],
            userRemaining: headers['x-user-limit-24hour-remaining'],
            userResetTimestamp: headers['x-user-limit-24hour-reset'],
            appLimit: headers['x-app-limit-24hour-limit'],
            appRemaining: headers['x-app-limit-24hour-remaining'],
            appResetTimestamp: headers['x-app-limit-24hour-reset']
          };
        }
        
        throw error;
      }

      return { ...data, authMethod: 'oauth1' };
    }, priority);

    res.status(201).json(result);
  } catch (err) {
    console.error('Twitter post error:', err);
    
    // Better error messages for rate limiting
    if (err.status === 429) {
      // Calculate time until reset
      const rateLimitInfo = err.rateLimitInfo || {};
      const resetTimestamp = parseInt(rateLimitInfo.userResetTimestamp || rateLimitInfo.appResetTimestamp || '0');
      const now = Math.floor(Date.now() / 1000);
      const secondsUntilReset = resetTimestamp - now;
      const hoursUntilReset = Math.ceil(secondsUntilReset / 3600);
      const minutesUntilReset = Math.ceil(secondsUntilReset / 60);
      
      let timeMessage;
      if (hoursUntilReset > 1) {
        timeMessage = `${hoursUntilReset} hour${hoursUntilReset > 1 ? 's' : ''}`;
      } else if (minutesUntilReset > 0) {
        timeMessage = `${minutesUntilReset} minute${minutesUntilReset > 1 ? 's' : ''}`;
      } else {
        timeMessage = 'a few moments';
      }
      
      // Send email notification about rate limit
      console.log('🔍 Checking if we should send rate limit email...');
      console.log('req.user exists:', !!req.user);
      if (req.user) {
        console.log('User email:', req.user.email);
        console.log('User username:', req.user.username);
        try {
          console.log('📧 Attempting to send rate limit notification email...');
          const errorMessage = `Twitter rate limit exceeded. Please try again in ${timeMessage}. (Limit: ${rateLimitInfo.userLimit || '17'} posts per 24 hours)`;
          await emailService.sendPostFailedEmail(
            req.user.email,
            req.user.username,
            {
              platform: 'X (Twitter)',
              content: text,
              scheduledFor: new Date().toISOString()
            },
            errorMessage
          );
          console.log(`✅ Rate limit notification email sent to ${req.user.email}`);
        } catch (emailError) {
          console.error('❌ Failed to send rate limit notification email:', emailError.message);
          console.error('Email error stack:', emailError.stack);
        }
      } else {
        console.log('⚠️ No user found in request - skipping email notification');
      }
      
      const status = twitterRateLimiter.getStatus();
      return res.status(429).json({
        error: 'Rate limit exceeded',
        message: `You've reached your Twitter posting limit (${rateLimitInfo.userLimit || '17'} posts per 24 hours). Please try again in ${timeMessage}.`,
        rateLimitInfo: {
          limit: rateLimitInfo.userLimit || rateLimitInfo.appLimit,
          remaining: rateLimitInfo.userRemaining || rateLimitInfo.appRemaining,
          resetTime: resetTimestamp > 0 ? new Date(resetTimestamp * 1000).toLocaleString() : 'Unknown',
          hoursUntilReset,
          minutesUntilReset,
          timeMessage
        },
        rateLimitStatus: status,
        queuePosition: status.queueLength
      });
    }
    
    res.status(err.status || 500).json({ 
      error: err.message,
      details: err.data
    });
  }
});

// Token validation endpoint
app.post('/api/validate-token', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    
    // Check if session exists and is not expired
    const session = await prisma.session.findUnique({ 
      where: { token },
      include: { user: true }
    });
    
    if (!session) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    
    // Check if session is expired
    if (session.expiresAt && new Date(session.expiresAt) < new Date()) {
      // Delete expired session
      await prisma.session.delete({ where: { token } });
      return res.status(401).json({ error: 'Token expired' });
    }
    
    return res.json({ 
      valid: true, 
      user: {
        id: session.user.id,
        username: session.user.username,
        role: session.user.role,
        plan: session.user.plan,
        credits: session.user.credits,
        maxCredits: session.user.maxCredits,
        avatarStyle: session.user.avatarStyle || '6366f1'
      }
    });
  } catch (error) {
    console.error('Token validation error:', error);
    res.status(401).json({ error: 'Token validation failed' });
  }
});

// Config management endpoints
app.get('/api/config', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const configs = await prisma.config.findMany();
    res.json(configs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch configs' });
  }
});

app.post('/api/config', authenticateToken, requireAdmin, async (req, res) => {
  const { key, value } = req.body;
  if (!key || typeof value === 'undefined') {
    return res.status(400).json({ error: 'Key and value required' });
  }
  try {
    const config = await prisma.config.upsert({
      where: { key },
      update: { value },
      create: { key, value }
    });
    
    // Invalidate cache when config is updated
    invalidateConfigCache(key);
    
    res.json(config);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update config' });
  }
});

// Get single config value
app.get('/api/config/:key', authenticateToken, requireAdmin, async (req, res) => {
  const { key } = req.params;
  try {
    const config = await prisma.config.findUnique({
      where: { key }
    });
    if (!config) {
      return res.status(404).json({ error: 'Config not found' });
    }
    res.json(config);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch config' });
  }
});

// Get user-accessible config values (for regular users)
app.get('/api/user-config/:key', authenticateToken, async (req, res) => {
  const { key } = req.params;
  try {
    // Define which config keys regular users can access
    const userAccessibleKeys = [
      'auto_post_enabled',
      'system_maintenance',
      'max_posts_per_day',
      'platform_status'
    ];
    
    if (!userAccessibleKeys.includes(key)) {
      return res.status(403).json({ error: 'Access denied to this configuration' });
    }
    
    const config = await prisma.config.findUnique({
      where: { key }
    });
    
    if (!config) {
      // Return default values for missing configs
      const defaults = {
        'auto_post_enabled': 'true',
        'system_maintenance': 'false',
        'max_posts_per_day': '10',
        'platform_status': 'active'
      };
      
      return res.json({ 
        key, 
        value: defaults[key] || 'not_set' 
      });
    }
    
    res.json(config);
  } catch (err) {
    console.error('Error fetching user config:', err);
    res.status(500).json({ error: 'Failed to fetch config' });
  }
});

app.delete('/api/config/:key', authenticateToken, requireAdmin, async (req, res) => {
  const { key } = req.params;
  try {
    await prisma.config.delete({
      where: { key }
    });
    res.json({ success: true, message: `Config ${key} deleted` });
  } catch (err) {
    // If record doesn't exist, still return success
    res.json({ success: true, message: `Config ${key} not found or already deleted` });
  }
});

// Gemini API endpoints
app.post('/api/brand-dna', authenticateToken, async (req, res) => {
  try {
    const { pastPosts, userId } = req.body;
    
    console.log('📥 Brand DNA API called with:', {
      hasUserId: !!userId,
      userId: userId,
      hasPastPosts: !!pastPosts,
      pastPostsLength: pastPosts?.length
    });
    
    // Deduct credits if userId is provided
    if (userId) {
      console.log(`💳 Processing Brand DNA with credits for user: ${userId}`);
      const creditCost = CREDIT_COSTS.brandDNAAnalysis; // Cost for Brand DNA analysis
      
      // Check if user has enough credits
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      if (user.credits < creditCost) {
        return res.status(400).json({ 
          error: 'Insufficient credits', 
          required: creditCost,
          available: user.credits 
        });
      }
      
      // Deduct credits first
      const balanceBefore = user.credits;
      const balanceAfter = user.credits - creditCost;
      
      await prisma.$transaction([
        prisma.user.update({
          where: { id: userId },
          data: { credits: balanceAfter }
        }),
        prisma.creditTransaction.create({
          data: {
            userId,
            amount: -creditCost,
            action: 'brand_dna',
            description: 'Generated Brand DNA analysis',
            balanceBefore,
            balanceAfter
          }
        })
      ]);
      
      console.log(`Deducted ${creditCost} credits from user ${userId} for Brand DNA analysis. New balance: ${balanceAfter}`);
      
      // Try to analyze - if it fails, refund the credits
      try {
        console.log(`🤖 Calling Gemini AI to analyze Brand DNA...`);
        const result = await geminiServer.analyzeBrandDNA(pastPosts);
        console.log(`✅ Gemini AI returned Brand DNA result:`, {
          hasVoice: !!result.voice,
          hasPersonality: !!result.personality,
          hasContentPillars: !!result.contentPillars,
          hasAudienceType: !!result.audienceType,
          hasWritingStyle: !!result.writingStyle
        });
        
        // Save Brand DNA to database
        console.log(`💾 Deactivating old Brand DNA for user ${userId}...`);
        const deactivated = await prisma.brandDNA.updateMany({
          where: { userId, isActive: true },
          data: { isActive: false }
        });
        console.log(`   Deactivated ${deactivated.count} old Brand DNA record(s)`);
        
        console.log(`💾 Creating new Brand DNA record...`);
        const savedDNA = await prisma.brandDNA.create({
          data: {
            userId,
            voice: result.voice,
            personality: JSON.stringify(result.personality),
            contentPillars: JSON.stringify(result.contentPillars),
            audienceType: result.audienceType,
            writingStyle: result.writingStyle,
            inputData: pastPosts,
            isActive: true
          }
        });
        
        console.log(`✅ Saved Brand DNA for user ${userId}, record ID: ${savedDNA.id}`);
        
        // Send email notification
        if (user.email) {
          await emailService.sendBrandDNAGeneratedEmail(user.email, user.username);
        }
        
        return res.json({ ...result, credits: balanceAfter });
      } catch (analysisError) {
        console.error('Brand DNA analysis failed, refunding credits:', analysisError);
        
        // Refund the credits
        await prisma.$transaction([
          prisma.user.update({
            where: { id: userId },
            data: { credits: balanceBefore }
          }),
          prisma.creditTransaction.create({
            data: {
              userId,
              amount: creditCost,
              action: 'refund_brand_dna_failed',
              description: `Refund: Brand DNA analysis failed - ${analysisError.message}`,
              balanceBefore: balanceAfter,
              balanceAfter: balanceBefore
            }
          })
        ]);
        
        console.log(`Refunded ${creditCost} credits to user ${userId}. Balance restored to: ${balanceBefore}`);
        return res.status(500).json({ 
          error: analysisError.message || 'Brand DNA analysis failed',
          refunded: true,
          credits: balanceBefore
        });
      }
    }
    
    // No userId provided, analyze without credits (no saving to database)
    console.log('⚠️  No userId provided - generating Brand DNA without saving to database');
    const result = await geminiServer.analyzeBrandDNA(pastPosts);
    console.log('✅ Returning Brand DNA result (not saved to database)');
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Brand DNA for user
app.get('/api/brand-dna/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    
    const brandDNA = await prisma.brandDNA.findFirst({
      where: { userId, isActive: true },
      orderBy: { createdAt: 'desc' }
    });
    
    if (!brandDNA) {
      return res.status(404).json({ error: 'No Brand DNA found for user' });
    }
    
    res.json({
      dna: {
        voice: brandDNA.voice,
        personality: JSON.parse(brandDNA.personality),
        contentPillars: JSON.parse(brandDNA.contentPillars),
        audienceType: brandDNA.audienceType,
        writingStyle: brandDNA.writingStyle,
        createdAt: brandDNA.createdAt
      }
    });
  } catch (error) {
    console.error('Error fetching Brand DNA:', error);
    res.status(500).json({ error: 'Failed to fetch Brand DNA' });
  }
});

// DELETE Brand DNA - Reset/Delete user's Brand DNA
app.delete('/api/brand-dna/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Soft delete - mark all user's Brand DNA as inactive
    const result = await prisma.brandDNA.updateMany({
      where: { userId },
      data: { isActive: false }
    });
    
    console.log(`✅ Soft deleted ${result.count} Brand DNA records for user ${userId}`);
    res.json({ 
      success: true, 
      message: 'Brand DNA reset successfully',
      deletedCount: result.count 
    });
  } catch (error) {
    console.error('Error deleting Brand DNA:', error);
    res.status(500).json({ error: 'Failed to reset Brand DNA' });
  }
});

app.post('/api/content-strategy', authenticateToken, async (req, res) => {
  try {
    const { dna, userId } = req.body;
    console.log('🔍 Content Strategy API called with userId:', userId, 'dna:', !!dna);
    
    // Deduct credits if userId is provided
    if (userId) {
      const creditCost = CREDIT_COSTS.contentStrategy; // Cost for Content Strategy generation
      
      // Check if user has enough credits
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      if (user.credits < creditCost) {
        return res.status(400).json({ 
          error: 'Insufficient credits', 
          required: creditCost,
          available: user.credits 
        });
      }
      
      // Deduct credits first
      const balanceBefore = user.credits;
      const balanceAfter = user.credits - creditCost;
      
      await prisma.$transaction([
        prisma.user.update({
          where: { id: userId },
          data: { credits: balanceAfter }
        }),
        prisma.creditTransaction.create({
          data: {
            userId,
            amount: -creditCost,
            action: 'content_strategy',
            description: 'Generated Content Strategy',
            balanceBefore,
            balanceAfter
          }
        })
      ]);
      
      console.log(`Deducted ${creditCost} credits from user ${userId} for Content Strategy. New balance: ${balanceAfter}`);
      
      // Try to generate strategy - if it fails, refund credits
      try {
        const result = await geminiServer.generateContentStrategy(dna);
        
        // Save Content Strategy to database
        await prisma.contentStrategy.updateMany({
          where: { userId, isActive: true },
          data: { isActive: false }
        });
        
        await prisma.contentStrategy.create({
          data: {
            userId,
            dailyStrategy: result.dailyStrategy,
            platformFocus: JSON.stringify(result.platformFocus),
            suggestedHooks: JSON.stringify(result.suggestedHooks),
            recommendedMix: JSON.stringify(result.recommendedMix),
            brandDNASnapshot: JSON.stringify(dna),
            isActive: true
          }
        });
        
        console.log(`✅ Content Strategy saved for user ${userId}`);
        
        // Return result with updated credit balance
        res.json({
          ...result,
          credits: balanceAfter,
          creditCost
        });
        
      } catch (generationError) {
        console.error('❌ Content Strategy generation failed, refunding credits:', generationError);
        
        // Refund credits if generation failed
        await prisma.$transaction([
          prisma.user.update({
            where: { id: userId },
            data: { credits: balanceBefore }
          }),
          prisma.creditTransaction.create({
            data: {
              userId,
              amount: creditCost,
              action: 'refund_content_strategy',
              description: 'Refunded credits due to generation failure',
              balanceBefore: balanceAfter,
              balanceAfter: balanceBefore
            }
          })
        ]);
        
        throw generationError;
      }
    } else {
      // No userId provided, just generate without saving or credit deduction
      console.log('⚠️ No userId provided, generating without saving to database');
      const result = await geminiServer.generateContentStrategy(dna);
      res.json(result);
    }
    
  } catch (error) {
    console.error('❌ Content Strategy error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get Content Strategy for user
app.get('/api/content-strategy/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    
    const strategy = await prisma.contentStrategy.findFirst({
      where: { userId, isActive: true },
      orderBy: { createdAt: 'desc' }
    });
    
    if (!strategy) {
      return res.status(404).json({ error: 'No Content Strategy found for user' });
    }
    
    res.json({
      strategy: {
        dailyStrategy: strategy.dailyStrategy,
        platformFocus: JSON.parse(strategy.platformFocus),
        suggestedHooks: JSON.parse(strategy.suggestedHooks),
        recommendedMix: JSON.parse(strategy.recommendedMix),
        createdAt: strategy.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/generate-post', authenticateToken, async (req, res) => {
  try {
    const { platform, topic, dna, userId } = req.body;
    
    // Deduct credits if userId is provided
    if (userId) {
      const creditCost = CREDIT_COSTS.generatePost; // Cost for content generation
      
      try {
        // Check if user has enough credits
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
          return res.status(404).json({ error: 'User not found' });
        }
        
        if (user.credits < creditCost) {
          return res.status(400).json({ 
            error: 'Insufficient credits', 
            required: creditCost,
            available: user.credits 
          });
        }
        
        // Deduct credits
        const balanceBefore = user.credits;
        const balanceAfter = user.credits - creditCost;
        
        await prisma.$transaction([
          prisma.user.update({
            where: { id: userId },
            data: { credits: balanceAfter }
          }),
          prisma.creditTransaction.create({
            data: {
              userId,
              amount: -creditCost,
              action: 'content_generation',
              description: `Generated ${platform} post for topic: ${topic}`,
              balanceBefore,
              balanceAfter
            }
          })
        ]);
        
        console.log(`Deducted ${creditCost} credits from user ${userId} for content generation. New balance: ${balanceAfter}`);
        
        // Try to generate post - if it fails, refund the credits
        try {
          const result = await geminiServer.generatePost(platform, topic, dna);
          return res.json({ content: result, credits: balanceAfter });
        } catch (generateError) {
          console.error('Content generation failed, refunding credits:', generateError);
          
          // Refund the credits
          await prisma.$transaction([
            prisma.user.update({
              where: { id: userId },
              data: { credits: balanceBefore }
            }),
            prisma.creditTransaction.create({
              data: {
                userId,
                amount: creditCost,
                action: 'refund_content_gen_failed',
                description: `Refund: Content generation failed - ${generateError.message}`,
                balanceBefore: balanceAfter,
                balanceAfter: balanceBefore
              }
            })
          ]);
          
          console.log(`Refunded ${creditCost} credits to user ${userId}. Balance restored to: ${balanceBefore}`);
          return res.status(500).json({ 
            error: generateError.message || 'Content generation failed',
            refunded: true,
            credits: balanceBefore
          });
        }
      } catch (creditError) {
        console.error('Credit deduction failed:', creditError);
        return res.status(500).json({ error: 'Failed to deduct credits' });
      }
    }
    
    const result = await geminiServer.generatePost(platform, topic, dna);
    res.json({ content: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/generate-image', authenticateToken, async (req, res) => {
  try {
    const { topic, dna, userId } = req.body;
    
    // Check credits if userId is provided, but DON'T deduct yet
    if (userId) {
      const creditCost = CREDIT_COSTS.generateImage; // Cost for image generation (30 credits)
      
      // Check if user has enough credits
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      if (user.credits < creditCost) {
        return res.status(400).json({ 
          error: 'Insufficient credits', 
          required: creditCost,
          available: user.credits 
        });
      }
      
      try {
        // FIRST: Try to generate the image
        console.log(`Attempting to generate image for user ${userId}...`);
        const result = await geminiServer.generateImage(topic, dna);
        
        // ONLY deduct credits if image generation succeeded
        const balanceBefore = user.credits;
        const balanceAfter = user.credits - creditCost;
        
        await prisma.$transaction([
          prisma.user.update({
            where: { id: userId },
            data: { credits: balanceAfter }
          }),
          prisma.creditTransaction.create({
            data: {
              userId,
              amount: -creditCost,
              action: 'image_generation',
              description: `Generated image for topic: ${topic}`,
              balanceBefore,
              balanceAfter
            }
          })
        ]);
        
        console.log(`✅ Image generated successfully. Deducted ${creditCost} credits from user ${userId}. New balance: ${balanceAfter}`);
        return res.json({ imageUrl: result, credits: balanceAfter });
      } catch (imageError) {
        console.error('❌ Image generation failed, no credits deducted:', imageError);
        return res.status(500).json({ 
          error: imageError.message || 'Failed to generate image',
          creditsDeducted: false // Explicitly state no credits were taken
        });
      }
    }
    
    // No userId, generate without credit tracking
    const result = await geminiServer.generateImage(topic, dna);
    res.json({ imageUrl: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/publish', authenticateToken, async (req, res) => {
  try {
    const { platform, content, metadata } = req.body;
    const startTime = Date.now();
    
    // Cache for Cloudinary uploads to avoid duplicate uploads for the same file
    if (!global.cloudinaryCache) {
      global.cloudinaryCache = new Map();
    }
    
    // For Twitter, use the dedicated Twitter endpoint with rate limiting
    if (platform === 'X (Twitter)' || platform === 'twitter') {
      // Parallel: Check user and get credentials simultaneously
      let user = null;
      const [userResult, creds] = await Promise.all([
        metadata?.userId ? prisma.user.findUnique({ where: { id: metadata.userId } }) : Promise.resolve(null),
        getTwitterCredentials() // Use cached credentials
      ]);
      
      user = userResult;
      
      // Deduct credits if userId is provided
      if (metadata?.userId) {
        // Detect if content includes video
        const hasVideo = metadata?.videoUrl || metadata?.media?.includes('.mp4') || metadata?.media?.includes('.mov') || metadata?.media?.includes('.avi');
        const hasMedia = metadata?.imageUrl || metadata?.media || hasVideo;
        
        // Calculate credit cost based on content type
        let creditCost = CREDIT_COSTS.publishPost; // Base publishing cost: 5 credits
        if (hasVideo) {
          creditCost += CREDIT_COSTS.uploadVideo; // Add 15 credits for video: total 20 credits
        } else if (hasMedia) {
          creditCost += CREDIT_COSTS.uploadImage; // Add 10 credits for image: total 15 credits
        }
        
        console.log(`📊 Publishing to ${platform}: ${hasVideo ? 'video' : hasMedia ? 'image' : 'text'} content, ${creditCost} credits`);
        
        if (!user) {
          return res.status(404).json({ error: 'User not found' });
        }
        
        if (user.credits < creditCost) {
          return res.status(400).json({ 
            error: 'Insufficient credits', 
            required: creditCost,
            available: user.credits 
          });
        }
        
        // Deduct credits in parallel with posting (fire and forget)
        const balanceBefore = user.credits;
        const balanceAfter = user.credits - creditCost;
        
        // Don't await - let it run in background
        prisma.$transaction([
          prisma.user.update({
            where: { id: metadata.userId },
            data: { credits: balanceAfter }
          }),
          prisma.creditTransaction.create({
            data: {
              userId: metadata.userId,
              amount: -creditCost,
              action: 'content_publish',
              description: `Published content to ${platform}`,
              balanceBefore,
              balanceAfter
            }
          })
        ]).catch(err => console.error('Credit deduction error:', err));
        
        // Update local user object for response
        user.credits = balanceAfter;
      }
      
      // Use the Twitter endpoint with rate limiting
      try {
        const twitterResult = await twitterRateLimiter.enqueue(async () => {
          // Credentials already fetched above in parallel
          const authMethod = creds.twitter_auth_method || 'oauth1';
          
          // Extract media URL from metadata if available
          let mediaUrl = metadata?.imageUrl || metadata?.media;
          
          // Upload local files to Cloudinary (Twitter requires publicly accessible URLs)
          if (mediaUrl && mediaUrl.startsWith('/uploads/')) {
            try {
              // Check cache first to avoid duplicate uploads
              if (global.cloudinaryCache.has(mediaUrl)) {
                const cachedUrl = global.cloudinaryCache.get(mediaUrl);
                console.log(`♻️  Using cached Cloudinary URL for ${mediaUrl}`);
                mediaUrl = cachedUrl;
              } else {
                const fs = await import('fs');
                const path = await import('path');
                const { uploadToCloudinary } = await import('./services/cloudinaryUpload.js');
                const filePath = path.join(process.cwd(), mediaUrl);
                const originalPath = mediaUrl; // Save original path for cache key
                
                if (fs.existsSync(filePath)) {
                  // Check file size before uploading
                  const stats = fs.statSync(filePath);
                  const fileSizeInBytes = stats.size;
                  const fileSizeInMB = (fileSizeInBytes / (1024 * 1024)).toFixed(2);
                  const cloudinaryLimit = 10 * 1024 * 1024; // 10MB limit for free tier
                  
                  if (fileSizeInBytes > cloudinaryLimit) {
                    console.warn(`⚠️  File size (${fileSizeInMB}MB) exceeds Cloudinary limit (10MB). Please compress the file or upgrade Cloudinary plan.`);
                    throw new Error(
                      `Media file (${fileSizeInMB}MB) is too large for Cloudinary free tier (10MB limit). ` +
                      `Please compress the file to under 10MB or upgrade at https://www.cloudinary.com/pricing`
                    );
                  }
                  
                  console.log(`📤 Uploading media to Cloudinary (${fileSizeInMB}MB)...`);
                  const fileBuffer = fs.readFileSync(filePath);
                  const isVideo = mediaUrl.includes('.mp4') || mediaUrl.includes('.mov') || mediaUrl.includes('.avi');
                  const mimeType = isVideo ? 'video/mp4' : 'image/png';
                  const base64Media = `data:${mimeType};base64,${fileBuffer.toString('base64')}`;
                  mediaUrl = await uploadToCloudinary(base64Media);
                  
                  // Cache the uploaded URL with 5 minute expiry
                  global.cloudinaryCache.set(originalPath, mediaUrl);
                  setTimeout(() => global.cloudinaryCache.delete(originalPath), 5 * 60 * 1000);
                  
                  console.log(`✅ Media uploaded to Cloudinary successfully and cached`);
                }
              }
            } catch (uploadError) {
              console.error('Cloudinary upload error:', uploadError.message);
            }
          }
          
          // Try OAuth 2.0 first if configured
          if (authMethod === 'oauth2' && creds.x_oauth2_access_token) {
            try {
              // Pass OAuth 1.0a credentials for media upload (media endpoint requires OAuth 1.0a)
              const oauth1Creds = mediaUrl ? {
                apiKey: creds.x_api_key,
                apiSecret: creds.x_api_secret,
                accessToken: creds.x_access_token,
                accessSecret: creds.x_access_secret
              } : null;
              
              const data = await twitterOAuth2.postTweetOAuth2(creds.x_oauth2_access_token, content, mediaUrl, oauth1Creds);
              return { ...data, authMethod: 'oauth2' };
            } catch (oauth2Error) {
              console.warn('OAuth 2.0 failed, falling back to OAuth 1.0a:', oauth2Error.message);
              // Fall through to OAuth 1.0a
            }
          }
          
          // OAuth 1.0a implementation
          if (!creds.x_api_key || !creds.x_api_secret || !creds.x_access_token || !creds.x_access_secret) {
            throw new Error('Twitter credentials not configured');
          }

          const twitterApiUrl = creds.twitter_api_url || 'https://api.twitter.com';
          
          let mediaIds = [];
          
          // Upload media if provided (OAuth 1.0a)
          if (mediaUrl) {
            try {
              console.log('🎬 Starting OAuth 1.0a media upload (supports images & videos)...');
              
              const https = await import('https');
              const http = await import('http');
              
              // Download media or convert data URL
              let mediaBuffer;
              if (mediaUrl.startsWith('data:')) {
                // Handle data URLs (base64 encoded images/videos from local uploads)
                const base64Data = mediaUrl.split(',')[1];
                if (!base64Data) {
                  throw new Error('Invalid data URL format');
                }
                mediaBuffer = Buffer.from(base64Data, 'base64');
              } else {
                // Download from HTTP/HTTPS URL
                mediaBuffer = await new Promise((resolve, reject) => {
                  const protocol = mediaUrl.startsWith('https') ? https : http;
                  protocol.get(mediaUrl, (response) => {
                    const chunks = [];
                    response.on('data', (chunk) => chunks.push(chunk));
                    response.on('end', () => resolve(Buffer.concat(chunks)));
                    response.on('error', reject);
                  });
                });
              }
              
              console.log(`📦 Downloaded media: ${mediaBuffer.length} bytes (${(mediaBuffer.length / 1024 / 1024).toFixed(2)} MB)`);
              
              // Use the proper uploadMediaOAuth1 function from twitterOAuth2.js
              // This handles both images (simple upload) and videos (chunked upload)
              const oauth1Creds = {
                apiKey: creds.x_api_key,
                apiSecret: creds.x_api_secret,
                accessToken: creds.x_access_token,
                accessSecret: creds.x_access_secret
              };
              
              const mediaId = await twitterOAuth2.uploadMediaOAuth1(mediaBuffer, oauth1Creds, mediaUrl);
              console.log('✅ Media uploaded successfully, media_id:', mediaId);
              
              mediaIds.push(mediaId);
            } catch (err) {
              console.error('❌ Failed to upload media:', err);
              throw new Error(`Media upload failed: ${err.message}`);
            }
          }
          
          const url = `${twitterApiUrl}/2/tweets`;

          const nonce = crypto.randomBytes(16).toString('hex');
          const timestamp = Math.floor(Date.now() / 1000).toString();

          const oauthParams = {
            oauth_consumer_key: creds.x_api_key,
            oauth_token: creds.x_access_token,
            oauth_nonce: nonce,
            oauth_timestamp: timestamp,
            oauth_signature_method: 'HMAC-SHA1',
            oauth_version: '1.0',
          };

          const rfc3986Encode = (str) => encodeURIComponent(str).replace(/[!*'()]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
          const paramString = Object.keys(oauthParams).sort().map(k => `${rfc3986Encode(k)}=${rfc3986Encode(oauthParams[k])}`).join('&');
          const baseString = `POST&${rfc3986Encode(url)}&${rfc3986Encode(paramString)}`;
          const signingKey = `${rfc3986Encode(creds.x_api_secret)}&${rfc3986Encode(creds.x_access_secret)}`;
          const signature = crypto.createHmac('sha1', signingKey).update(baseString).digest('base64');
          oauthParams.oauth_signature = signature;

          const authHeader = 'OAuth ' + Object.keys(oauthParams).sort().map(k => `${rfc3986Encode(k)}="${rfc3986Encode(oauthParams[k])}"`).join(', ');

          // Prepare tweet body
          const tweetBody = { text: content };
          if (mediaIds.length > 0) {
            tweetBody.media = { media_ids: mediaIds };
          }

          const fetch = (await import('node-fetch')).default;
          const twitterRes = await fetch(url, {
            method: 'POST',
            headers: {
              'Authorization': authHeader,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(tweetBody)
          });

          const data = await twitterRes.json();
          
          if (!twitterRes.ok) {
            const error = new Error(data.detail || data.title || 'Twitter API error');
            error.status = twitterRes.status;
            error.headers = Object.fromEntries(twitterRes.headers.entries());
            error.data = data;
            
            // Add rate limit info if it's a 429 error
            if (twitterRes.status === 429) {
              const headers = error.headers;
              error.rateLimitInfo = {
                userLimit: headers['x-user-limit-24hour-limit'],
                userRemaining: headers['x-user-limit-24hour-remaining'],
                userResetTimestamp: headers['x-user-limit-24hour-reset'],
                appLimit: headers['x-app-limit-24hour-limit'],
                appRemaining: headers['x-app-limit-24hour-remaining'],
                appResetTimestamp: headers['x-app-limit-24hour-reset']
              };
            }
            
            throw error;
          }

          return { ...data, authMethod: 'oauth1' };
        }, 0);
        
        // twitterResult structure: { data: { id, text }, authMethod }
        const tweetId = twitterResult.data?.id;
        const responseTime = Date.now() - startTime;
        
        // Return immediately with cached user credits (already updated above)
        return res.json({ 
          status: 201, 
          id: tweetId, 
          url: `https://twitter.com/user/status/${tweetId}`,
          credits: user?.credits,
          responseTime: `${responseTime}ms`
        });
      } catch (err) {
        // Refund credits async (non-blocking)
        if (metadata?.userId && user) {
          // Recalculate the same credit cost that was deducted
          const hasVideo = metadata?.videoUrl || metadata?.media?.includes('.mp4') || metadata?.media?.includes('.mov') || metadata?.media?.includes('.avi');
          const hasMedia = metadata?.imageUrl || metadata?.media || hasVideo;
          const mediaAlreadyCharged = (metadata?.videoUrl && metadata.videoUrl.startsWith('/uploads/')) ||
                                       (metadata?.imageUrl && metadata.imageUrl.startsWith('/uploads/'));
          let creditCost = CREDIT_COSTS.publishPost;
          if (!mediaAlreadyCharged) {
            if (hasVideo) {
              creditCost += CREDIT_COSTS.uploadVideo;
            } else if (hasMedia) {
              creditCost += CREDIT_COSTS.uploadImage;
            }
          }

          const balanceBefore = user.credits;
          const balanceAfter = user.credits + creditCost;
          
          prisma.$transaction([
            prisma.user.update({
              where: { id: metadata.userId },
              data: { credits: balanceAfter }
            }),
            prisma.creditTransaction.create({
              data: {
                userId: metadata.userId,
                amount: creditCost,
                action: 'refund_publish_failed',
                description: `Refund: Publishing to ${platform} failed - ${err.message}`,
                balanceBefore,
                balanceAfter
              }
            })
          ]).catch(refundErr => console.error('Credit refund error:', refundErr));
          
          // Send email async (non-blocking) - not for rate limits
          if (err.status !== 429) {
            emailService.sendPostFailedEmail(
              user.email,
              user.username,
              { platform, content, scheduledFor: new Date().toISOString() },
              err.message
            ).catch(emailError => console.error('Email error:', emailError.message));
          }
        }
        
        // Handle rate limit errors specially
        if (err.status === 429) {
          let resetTimestamp, secondsUntilReset, hoursUntilReset, minutesUntilReset, timeMessage;
          
          // Calculate reset time
          if (err.rateLimitInfo?.secondsUntilReset) {
            secondsUntilReset = err.rateLimitInfo.secondsUntilReset;
          } else if (err.rateLimitInfo?.userResetTimestamp || err.rateLimitInfo?.appResetTimestamp) {
            resetTimestamp = parseInt(err.rateLimitInfo.userResetTimestamp || err.rateLimitInfo.appResetTimestamp || '0');
            secondsUntilReset = resetTimestamp - Math.floor(Date.now() / 1000);
          }
          
          // Calculate friendly time
          if (secondsUntilReset > 0) {
            hoursUntilReset = Math.ceil(secondsUntilReset / 3600);
            minutesUntilReset = Math.ceil(secondsUntilReset / 60);
            timeMessage = hoursUntilReset > 1 
              ? `${hoursUntilReset} hour${hoursUntilReset > 1 ? 's' : ''}` 
              : minutesUntilReset > 0
                ? `${minutesUntilReset} minute${minutesUntilReset > 1 ? 's' : ''}`
                : 'a few moments';
          } else {
            timeMessage = 'a few moments';
          }
          
          // Send rate limit email async (non-blocking)
          if (user) {
            const errorMessage = `Twitter rate limit exceeded. Please try again in ${timeMessage}. (Limit: 17 posts per 24 hours)`;
            emailService.sendPostFailedEmail(
              user.email,
              user.username,
              { platform, content, scheduledFor: new Date().toISOString() },
              errorMessage
            ).catch(emailError => console.error('Rate limit email error:', emailError.message));
          }
          
          return res.status(429).json({
            error: 'Rate limit exceeded',
            message: `You've reached your Twitter posting limit (17 posts per 24 hours). Please try again in ${timeMessage}.`,
            rateLimitInfo: {
              limit: err.rateLimitInfo?.userLimit || err.rateLimitInfo?.appLimit || '17',
              remaining: err.rateLimitInfo?.userRemaining || err.rateLimitInfo?.appRemaining || '0',
              resetTime: err.rateLimitInfo?.resetTime || (resetTimestamp > 0 ? new Date(resetTimestamp * 1000).toLocaleString() : 'Unknown'),
              hoursUntilReset: hoursUntilReset || 0,
              minutesUntilReset: minutesUntilReset || 0,
              timeMessage
            },
            refunded: metadata?.userId ? true : false,
            credits: metadata?.userId ? (await prisma.user.findUnique({ where: { id: metadata.userId } })).credits : undefined
          });
        }
        
        return res.status(err.status || 500).json({ 
          error: err.message,
          refunded: metadata?.userId ? true : false,
          credits: metadata?.userId ? (await prisma.user.findUnique({ where: { id: metadata.userId } })).credits : undefined
        });
      }
    }
    
    // For other platforms, use the original geminiServer.publishToPlatform
    // Deduct credits if userId is provided
    if (metadata?.userId) {
      const userId = metadata.userId;
      
      // Detect if content includes video
      const hasVideo = metadata?.videoUrl || metadata?.media?.includes('.mp4') || metadata?.media?.includes('.mov') || metadata?.media?.includes('.avi');
      const hasMedia = metadata?.imageUrl || metadata?.media || hasVideo;

      // Check if media was already uploaded via /api/media/upload (local path = already charged)
      const mediaAlreadyCharged = (metadata?.videoUrl && metadata.videoUrl.startsWith('/uploads/')) ||
                                   (metadata?.imageUrl && metadata.imageUrl.startsWith('/uploads/'));

      // Calculate credit cost based on content type
      let creditCost = CREDIT_COSTS.publishPost; // Base publishing cost: 5 credits
      if (!mediaAlreadyCharged) {
        if (hasVideo) {
          creditCost += CREDIT_COSTS.uploadVideo; // Add 15 credits for video: total 20 credits
        } else if (hasMedia) {
          creditCost += CREDIT_COSTS.uploadImage; // Add 10 credits for image: total 15 credits
        }
      }
      
      console.log(`📊 Publishing to ${platform}: ${hasVideo ? 'video' : hasMedia ? 'image' : 'text'} content, ${creditCost} credits`);
      
      // Check if user has enough credits
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      if (user.credits < creditCost) {
        return res.status(400).json({ 
          error: 'Insufficient credits', 
          required: creditCost,
          available: user.credits 
        });
      }
      
      // Deduct credits first
      const balanceBefore = user.credits;
      const balanceAfter = user.credits - creditCost;
      
      await prisma.$transaction([
        prisma.user.update({
          where: { id: userId },
          data: { credits: balanceAfter }
        }),
        prisma.creditTransaction.create({
          data: {
            userId,
            amount: -creditCost,
            action: 'content_publish',
            description: `Published content to ${platform}`,
            balanceBefore,
            balanceAfter
          }
        })
      ]);
      
      console.log(`Deducted ${creditCost} credits from user ${userId}. New balance: ${balanceAfter}`);
      
      // Try to publish - if it fails, refund the credits
      try {
        // Wrap Meta platform requests with rate limiter
        const result = await metaRateLimiter.enqueue(async () => {
          return await geminiServer.publishToPlatform(platform, content, metadata);
        }, 0);
        
        return res.json({ ...result, credits: balanceAfter });
      } catch (publishError) {
        console.error('Publishing failed, refunding credits:', publishError);
        
        // Refund the credits
        await prisma.$transaction([
          prisma.user.update({
            where: { id: userId },
            data: { credits: balanceBefore }
          }),
          prisma.creditTransaction.create({
            data: {
              userId,
              amount: creditCost,
              action: 'refund_publish_failed',
              description: `Refund: Publishing to ${platform} failed - ${publishError.message}`,
              balanceBefore: balanceAfter,
              balanceAfter: balanceBefore
            }
          })
        ]);
        
        console.log(`Refunded ${creditCost} credits to user ${userId}. Balance restored to: ${balanceBefore}`);
        
        // Send email notification about posting failure (skip for rate limits - handled separately)
        if (!publishError.isRateLimitError) {
          try {
            await emailService.sendPostFailedEmail(
              user.email,
              user.username,
              {
                platform,
                content,
                scheduledFor: new Date().toISOString()
              },
              publishError.message
            );
            console.log(`📧 Failure notification email sent to ${user.email}`);
          } catch (emailError) {
            console.error('Failed to send failure notification email:', emailError.message);
            // Don't block the response if email fails
          }
        }
        
        // Handle Meta rate limit errors specially
        if (publishError.isRateLimitError) {
          const rateLimitInfo = publishError.rateLimitInfo || {};
          let secondsUntilReset, timeMessage;
          
          // Get reset time from rate limiter or error
          if (rateLimitInfo.secondsUntilReset) {
            secondsUntilReset = rateLimitInfo.secondsUntilReset;
          } else if (rateLimitInfo.estimatedTimeToRegain) {
            secondsUntilReset = rateLimitInfo.estimatedTimeToRegain * 60; // Convert minutes to seconds
          } else {
            secondsUntilReset = 60 * 60; // Default to 60 minutes
          }
          
          const hoursUntilReset = Math.ceil(secondsUntilReset / 3600);
          const minutesUntilReset = Math.ceil(secondsUntilReset / 60);
          
          if (hoursUntilReset > 1) {
            timeMessage = `${hoursUntilReset} hour${hoursUntilReset > 1 ? 's' : ''}`;
          } else if (minutesUntilReset > 0) {
            timeMessage = `${minutesUntilReset} minute${minutesUntilReset > 1 ? 's' : ''}`;
          } else {
            timeMessage = 'a few moments';
          }
          
          // Send email notification about rate limit
          console.log('🔍 Checking if we should send rate limit email...');
          console.log('user exists:', !!user);
          if (user) {
            console.log('User email:', user.email);
            console.log('User username:', user.username);
            try {
              console.log('📧 Attempting to send rate limit notification email...');
              const errorMessage = `${platform} rate limit exceeded. Please try again in ${timeMessage}. (Error code: ${rateLimitInfo.errorCode || 'Unknown'})`;
              await emailService.sendPostFailedEmail(
                user.email,
                user.username,
                {
                  platform,
                  content,
                  scheduledFor: new Date().toISOString()
                },
                errorMessage
              );
              console.log(`✅ Rate limit notification email sent to ${user.email}`);
            } catch (emailError) {
              console.error('❌ Failed to send rate limit notification email:', emailError.message);
              console.error('Email error stack:', emailError.stack);
            }
          } else {
            console.log('⚠️ No user found - skipping email notification');
          }
          
          return res.status(429).json({
            error: 'Rate limit exceeded',
            message: `You've reached your ${platform} posting limit. Please try again in ${timeMessage}.`,
            rateLimitInfo: {
              errorCode: rateLimitInfo.errorCode,
              errorMessage: rateLimitInfo.errorMessage,
              estimatedTimeToRegain: rateLimitInfo.estimatedTimeToRegain,
              resetTime: rateLimitInfo.resetTime,
              timeMessage
            },
            refunded: true,
            credits: balanceBefore
          });
        }
        
        return res.status(500).json({ 
          error: publishError.message || 'Publishing failed',
          refunded: true,
          credits: balanceBefore
        });
      }
    }
    
    // No userId provided, publish without credits
    const result = await metaRateLimiter.enqueue(async () => {
      return await geminiServer.publishToPlatform(platform, content, metadata);
    }, 0);
    res.json(result);
  } catch (error) {
    console.error('Publish error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/monetization-plan', authenticateToken, async (req, res) => {
  try {
    const { dna, metrics, userId } = req.body;
    console.log('🔍 Monetization API called with userId:', userId, 'dna:', !!dna);
    
    // Deduct credits if userId is provided
    if (userId) {
      const creditCost = CREDIT_COSTS.monetizationPlan; // Cost for Monetization Plan generation
      
      // Check if user has enough credits
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      if (user.credits < creditCost) {
        return res.status(400).json({ 
          error: 'Insufficient credits', 
          required: creditCost,
          available: user.credits 
        });
      }
      
      // Deduct credits first
      const balanceBefore = user.credits;
      const balanceAfter = user.credits - creditCost;
      
      await prisma.$transaction([
        prisma.user.update({
          where: { id: userId },
          data: { credits: balanceAfter }
        }),
        prisma.creditTransaction.create({
          data: {
            userId,
            amount: -creditCost,
            action: 'monetization_plan',
            description: 'Generated Monetization Plan',
            balanceBefore,
            balanceAfter
          }
        })
      ]);
      
      console.log(`Deducted ${creditCost} credits from user ${userId} for Monetization Plan. New balance: ${balanceAfter}`);
      
      // Try to generate plan - if it fails, refund credits
      try {
        const result = await geminiServer.getMonetizationPlan(dna, metrics);
        console.log('✅ Monetization plan generated, ideas count:', result.length);
        
        // Save Monetization Plan to database
        await prisma.monetizationPlan.updateMany({
          where: { userId, isActive: true },
          data: { isActive: false }
        });
        
        await prisma.monetizationPlan.create({
          data: {
            userId,
            ideas: JSON.stringify(result),
            dnaSnapshot: JSON.stringify(dna),
            metricsSnapshot: JSON.stringify(metrics),
            isActive: true
          }
        });
        
        console.log('✅ Monetization Plan saved for user', userId);
        
        // Transform API response to UI-expected format
        const transformedPlans = result.map(plan => ({
          title: plan.idea_name || plan.title,
          description: plan.description,
          readiness: plan.readiness || 'Medium', // Default readiness
          estimatedRevenue: plan.estimatedRevenue || '$2K-5K/mo', // Default revenue estimate  
          type: plan.type
        }));
        
        // Return result with updated credit balance
        res.json({
          plans: transformedPlans,
          credits: balanceAfter,
          creditCost
        });
        
      } catch (generationError) {
        console.error('❌ Monetization generation failed, refunding credits:', generationError);
        
        // Refund credits if generation failed
        await prisma.$transaction([
          prisma.user.update({
            where: { id: userId },
            data: { credits: balanceBefore }
          }),
          prisma.creditTransaction.create({
            data: {
              userId,
              amount: creditCost,
              action: 'refund_monetization_plan',
              description: 'Refunded credits due to generation failure',
              balanceBefore: balanceAfter,
              balanceAfter: balanceBefore
            }
          })
        ]);
        
        throw generationError;
      }
    } else {
      // No userId provided, just generate without saving or credit deduction
      console.log('⚠️ No userId provided, generating without saving to database');
      const result = await geminiServer.getMonetizationPlan(dna, metrics);
      console.log('✅ Monetization plan generated without user context');
      
      // Transform API response to UI-expected format
      const transformedPlans = result.map(plan => ({
        title: plan.idea_name || plan.title,
        description: plan.description,
        readiness: plan.readiness || 'Medium', // Default readiness
        estimatedRevenue: plan.estimatedRevenue || '$2K-5K/mo', // Default revenue estimate
        type: plan.type
      }));
      
      res.json(transformedPlans);
    }
    
  } catch (error) {
    console.error('❌ Monetization plan error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get Monetization Plan for user
app.get('/api/monetization-plan/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    console.log('📥 GET monetization plan for userId:', userId);
    
    const plan = await prisma.monetizationPlan.findFirst({
      where: { userId, isActive: true },
      orderBy: { createdAt: 'desc' }
    });
    
    if (!plan) {
      console.log('❌ No Monetization Plan found for user:', userId);
      return res.status(404).json({ error: 'No Monetization Plan found for user' });
    }
    
    console.log('✅ Found monetization plan for user:', userId, 'created at:', plan.createdAt);
    
    // Transform API response to UI-expected format
    const rawPlans = JSON.parse(plan.ideas);
    const transformedPlans = rawPlans.map(plan => ({
      title: plan.idea_name || plan.title,
      description: plan.description,
      readiness: plan.readiness || 'Medium', // Default readiness
      estimatedRevenue: plan.estimatedRevenue || '$2K-5K/mo', // Default revenue estimate
      type: plan.type
    }));
    
    res.json({
      plans: transformedPlans,
      createdAt: plan.createdAt
    });
  } catch (error) {
    console.error('❌ GET monetization plan error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/posts', authenticateToken, async (req, res) => {
  try {
    console.log('Creating post:', req.body);
    const result = await geminiServer.createPost(req.body);
    console.log('Post created successfully:', result);
    res.json(result);
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/posts/all', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const skip = parseInt(req.query.skip) || 0;
    const result = await geminiServer.getAllPosts(limit, skip);
    res.json(result);
  } catch (error) {
    console.error('Error fetching all posts:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/posts/:userId', authenticateToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const skip = parseInt(req.query.skip) || 0;
    const result = await geminiServer.getUserPosts(req.params.userId, limit, skip);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET lightweight dashboard stats (minimal data for fast loading)
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    // Prevent caching
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    
    // Fetch only minimal fields for dashboard stats
    const result = await geminiServer.getDashboardStats(req.user.id);
    res.json(result);
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET user's own posts (for regular users in dashboard)
app.get('/api/posts', authenticateToken, async (req, res) => {
  try {
    // Prevent any caching of posts data
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    
    // Reduce default limit for better performance
    const limit = parseInt(req.query.limit) || 50; // Reduced from 100 to 50
    const skip = parseInt(req.query.skip) || 0;
    const result = await geminiServer.getUserPosts(req.user.id, limit, skip);
    res.json(result);
  } catch (error) {
    console.error('Error fetching user posts:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update post status
app.patch('/api/posts/:postId', authenticateToken, async (req, res) => {
  try {
    const { postId } = req.params;
    const { 
      status, 
      publishedAt, 
      platformPostId, 
      platformResponse, 
      platformError,
      publishAttempts,
      lastPublishAttempt
    } = req.body;
    
    const updateData = { status };
    if (publishedAt) {
      updateData.publishedAt = new Date(publishedAt);
    }
    if (platformPostId !== undefined) {
      updateData.platformPostId = platformPostId;
    }
    if (platformResponse !== undefined) {
      updateData.platformResponse = platformResponse;
    }
    if (platformError !== undefined) {
      updateData.platformError = platformError;
    }
    if (publishAttempts !== undefined) {
      updateData.publishAttempts = publishAttempts;
    }
    if (lastPublishAttempt) {
      updateData.lastPublishAttempt = new Date(lastPublishAttempt);
    }
    
    const updatedPost = await prisma.post.update({
      where: { id: postId },
      data: updateData,
      include: { user: true }
    });
    
    console.log(`Post ${postId} updated to status: ${status}`, { platformPostId, platformError: platformError?.substring(0, 100) });
    
    // Send email notification for published or failed posts
    if (updatedPost.user.email) {
      console.log(`📧 Attempting to send email to: ${updatedPost.user.email}`);
      try {
        if (status === 'published' && !platformError) {
          // Post published successfully
          console.log('📧 Sending post published email...');
          const result = await emailService.sendPostPublishedEmail(
            updatedPost.user.email,
            updatedPost.user.username,
            {
              platform: updatedPost.platform,
              content: updatedPost.content,
              platformPostId: platformPostId
            }
          );
          console.log('📧 Email result:', result);
        } else if (status === 'failed' && platformError) {
          // Post publishing failed
          console.log('📧 Sending post failed email...');
          const result = await emailService.sendPostFailedEmail(
            updatedPost.user.email,
            updatedPost.user.username,
            {
              platform: updatedPost.platform,
              scheduledFor: updatedPost.scheduledFor
            },
            platformError
          );
          console.log('📧 Email result:', result);
        }
      } catch (emailError) {
        console.error('❌ Failed to send email notification:', emailError.message);
        // Don't fail the request if email fails
      }
    } else {
      console.log('⚠️ No email address for user, skipping notification');
    }
    
    res.json(updatedPost);
  } catch (error) {
    console.error('Error updating post:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/logs', authenticateToken, async (req, res) => {
  try {
    const result = await geminiServer.createLog(req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/logs/:userId', authenticateToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const skip = parseInt(req.query.skip) || 0;
    const result = await geminiServer.getUserLogs(req.params.userId, limit, skip);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Email logs endpoint - accessible to business+ users
app.get('/api/email-logs', authenticateToken, async (req, res) => {
  try {
    const { limit = '50', status, type } = req.query;
    const userId = req.user.id;
    const userRole = req.user.role;
    
    // Build where clause
    const where = {};
    
    // If not admin, only show their own email logs
    if (userRole !== 'admin') {
      // Find user's email for filtering
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true }
      });
      
      if (user) {
        where.recipient = user.email;
      }
    }
    
    // Apply filters
    if (status) where.status = status;
    if (type) where.type = type;
    
    const logs = await prisma.emailLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit)
    });
    
    // Get statistics for the filtered logs
    const statsWhere = userRole !== 'admin' ? { recipient: where.recipient } : {};
    const stats = await prisma.emailLog.groupBy({
      where: statsWhere,
      by: ['status'],
      _count: true
    });
    
    const totalSent = stats.find(s => s.status === 'sent')?._count || 0;
    const totalFailed = stats.find(s => s.status === 'failed')?._count || 0;
    
    res.json({
      logs,
      stats: {
        totalSent,
        totalFailed,
        total: totalSent + totalFailed,
        successRate: totalSent + totalFailed > 0 
          ? ((totalSent / (totalSent + totalFailed)) * 100).toFixed(2)
          : 0
      }
    });
  } catch (error) {
    console.error('Error fetching email logs:', error);
    res.status(500).json({ error: error.message });
  }
});

// User management endpoints for admin panel

// GET all users with statistics
app.get('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const skip = parseInt(req.query.skip) || 0;
    
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        plan: true,
        credits: true,
        maxCredits: true,
        avatarStyle: true,
        createdAt: true,
        _count: {
          select: { posts: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: skip
    });
    
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST create new user
app.post('/api/users', async (req, res) => {
  try {
    const { username, password, email, role, plan, credits, maxCredits } = req.body;
    
    // Plan credit limits
    const planLimits = {
      free: 300,
      pro: 1000,
      business: 10000,
      enterprise: 100000
    };
    
    // Validation
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    
    if (role && !['admin', 'user'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role. Must be admin or user.' });
    }
    
    if (plan && !['free', 'pro', 'business', 'enterprise'].includes(plan)) {
      return res.status(400).json({ error: 'Invalid plan.' });
    }
    
    // Check if username already exists
    const existingUser = await prisma.user.findUnique({
      where: { username }
    });
    
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    // Check if email already exists (if email is provided)
    if (email) {
      const existingEmailUser = await prisma.user.findFirst({
        where: { email: email }
      });
      
      if (existingEmailUser) {
        return res.status(400).json({ error: 'Email address already exists' });
      }
    }
    
    // Hash password using SHA-256 (same as login)
    const passwordHash = crypto.createHash('sha256').update(password).digest('hex');
    
    // Generate random avatar color
    const avatarStyle = Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    
    // Determine plan and credits
    const userPlan = plan || 'free';
    const planLimit = planLimits[userPlan];
    
    // Set maxCredits based on plan (override user input to enforce plan limits)
    const userMaxCredits = maxCredits && parseInt(maxCredits) <= planLimit 
      ? parseInt(maxCredits) 
      : planLimit;
    
    // Set credits (default to maxCredits, but don't exceed plan limit)
    const userCredits = credits 
      ? Math.min(parseInt(credits), userMaxCredits) 
      : userMaxCredits;
    
    // Create user
    const newUser = await prisma.user.create({
      data: {
        username,
        passwordHash,
        email: email || null,
        role: role || 'user',
        plan: userPlan,
        credits: userCredits,
        maxCredits: userMaxCredits,
        avatarStyle
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        plan: true,
        credits: true,
        maxCredits: true,
        avatarStyle: true,
        createdAt: true
      }
    });
    
    console.log(`✅ User created: ${newUser.username} (${newUser.id}) - ${newUser.role} / ${newUser.plan} - ${newUser.credits}/${newUser.maxCredits} credits`);
    
    // Send welcome email if email is provided
    if (newUser.email) {
      try {
        console.log(`📧 Sending welcome email to ${newUser.email}...`);
        const emailResult = await emailService.sendWelcomeEmail(
          newUser.email, 
          newUser.username, 
          password, // Send plain password in welcome email
          newUser.plan
        );
        
        if (emailResult.success) {
          console.log(`✅ Welcome email sent successfully to ${newUser.email}`);
        } else {
          console.log(`⚠️  Welcome email failed: ${emailResult.reason}`);
        }
      } catch (emailError) {
        console.error(`❌ Error sending welcome email to ${newUser.email}:`, emailError.message);
        // Don't fail user creation if email fails
      }
    } else {
      console.log('⏭️  No email provided - skipping welcome email');
    }
    
    res.status(201).json(newUser);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: error.message });
  }
});

// PATCH update user (role, plan, credits, etc.)
app.patch('/api/users/:userId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const { username, email, role, plan, credits, maxCredits } = req.body;
    
    // Plan credit limits
    const planLimits = {
      free: 300,
      pro: 1000,
      business: 10000,
      enterprise: 100000
    };
    
    // Get current user data
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { plan: true, credits: true, maxCredits: true }
    });
    
    if (!currentUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const updateData = {};
    
    // Check username uniqueness if username is being updated
    if (username !== undefined) {
      const existingUser = await prisma.user.findFirst({
        where: { 
          username: username,
          id: { not: userId } // Exclude current user from check
        }
      });
      
      if (existingUser) {
        return res.status(400).json({ error: 'Username already exists' });
      }
      updateData.username = username;
    }
    
    // Check email uniqueness if email is being updated
    if (email !== undefined) {
      if (email) { // Only check if email is not null/empty
        const existingEmailUser = await prisma.user.findFirst({
          where: { 
            email: email,
            id: { not: userId } // Exclude current user from check
          }
        });
        
        if (existingEmailUser) {
          return res.status(400).json({ error: 'Email address already exists' });
        }
      }
      updateData.email = email || null;
    }
    if (role !== undefined) {
      if (!['admin', 'user'].includes(role)) {
        return res.status(400).json({ error: 'Invalid role. Must be admin or user.' });
      }
      updateData.role = role;
    }
    
    // Handle plan change with automatic credit adjustment
    if (plan !== undefined) {
      if (!['free', 'pro', 'business', 'enterprise'].includes(plan)) {
        return res.status(400).json({ error: 'Invalid plan.' });
      }
      updateData.plan = plan;
      
      // Automatically set maxCredits based on new plan
      const newMaxCredits = planLimits[plan];
      updateData.maxCredits = newMaxCredits;
      
      // If upgrading plan, give user the new plan's credits
      // If downgrading, cap credits at new plan's limit
      if (currentUser.plan !== plan) {
        if (planLimits[plan] > planLimits[currentUser.plan]) {
          // Upgrading - give full credits of new plan
          updateData.credits = newMaxCredits;
          console.log(`📈 Plan upgraded from ${currentUser.plan} to ${plan}, credits set to ${newMaxCredits}`);
        } else {
          // Downgrading - cap credits at new limit
          updateData.credits = Math.min(currentUser.credits, newMaxCredits);
          console.log(`📉 Plan downgraded from ${currentUser.plan} to ${plan}, credits capped at ${newMaxCredits}`);
        }
      }
    }
    
    // Handle manual credit updates (only if not changing plan)
    if (credits !== undefined && plan === undefined) {
      const effectiveMaxCredits = maxCredits !== undefined ? parseInt(maxCredits) : currentUser.maxCredits;
      const requestedCredits = parseInt(credits);
      
      // Don't allow credits to exceed maxCredits
      if (requestedCredits > effectiveMaxCredits) {
        return res.status(400).json({ 
          error: `Credits (${requestedCredits}) cannot exceed maxCredits (${effectiveMaxCredits})` 
        });
      }
      updateData.credits = requestedCredits;
    }
    
    // Handle manual maxCredits updates (only if not changing plan)
    if (maxCredits !== undefined && plan === undefined) {
      const requestedMaxCredits = parseInt(maxCredits);
      const currentPlanLimit = planLimits[currentUser.plan];
      
      // Don't allow maxCredits to exceed plan limit
      if (requestedMaxCredits > currentPlanLimit) {
        return res.status(400).json({ 
          error: `MaxCredits (${requestedMaxCredits}) cannot exceed plan limit for ${currentUser.plan} plan (${currentPlanLimit})` 
        });
      }
      updateData.maxCredits = requestedMaxCredits;
      
      // Cap current credits if they exceed new maxCredits
      if (currentUser.credits > requestedMaxCredits) {
        updateData.credits = requestedMaxCredits;
      }
    }
    
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        plan: true,
        credits: true,
        maxCredits: true,
        avatarStyle: true,
        createdAt: true
      }
    });
    
    console.log(`✅ User updated: ${updatedUser.username} (${updatedUser.id}) - ${updatedUser.plan} plan - ${updatedUser.credits}/${updatedUser.maxCredits} credits`);
    res.json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE user
app.delete('/api/users/:userId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Delete user and all related data (cascades via Prisma schema)
    await prisma.user.delete({
      where: { id: userId }
    });
    
    console.log(`🗑️ User deleted: ${user.username} (${userId})`);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: error.message });
  }
});

// Credit management endpoints
app.get('/api/user/:userId/credits', authenticateToken, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.userId },
      select: { credits: true, maxCredits: true, plan: true }
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/user/credits/deduct', authenticateToken, async (req, res) => {
  try {
    const { userId, amount, action, description } = req.body;
    
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    if (user.credits < amount) {
      return res.status(400).json({ error: 'Insufficient credits', credits: user.credits });
    }
    
    const balanceBefore = user.credits;
    const balanceAfter = user.credits - amount;
    
    // Update user credits and create transaction in a single transaction
    const [updatedUser, transaction] = await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { credits: balanceAfter }
      }),
      prisma.creditTransaction.create({
        data: {
          userId,
          amount: -amount,
          action,
          description: description || `Deducted ${amount} credits for ${action}`,
          balanceBefore,
          balanceAfter
        }
      })
    ]);
    
    // Also log in the old Log table for backwards compatibility
    await prisma.log.create({
      data: {
        userId,
        action: 'credit_deduction',
        details: JSON.stringify({ amount, action, remainingCredits: updatedUser.credits })
      }
    });
    
    // Send low credits warning if below 20%
    const creditPercentage = (balanceAfter / user.maxCredits) * 100;
    console.log(`💰 Credit check: ${balanceAfter}/${user.maxCredits} = ${creditPercentage.toFixed(2)}%`);
    
    if (creditPercentage <= 20 && creditPercentage > 0 && user.email) {
      console.log('⚠️ Credits below 20%! Sending warning email...');
      try {
        await emailService.sendCreditsLowEmail(
          user.email,
          user.username,
          {
            currentCredits: balanceAfter,
            maxCredits: user.maxCredits
          }
        );
        console.log('✅ Credits low email sent successfully');
      } catch (emailError) {
        console.error('❌ Failed to send credits low email:', emailError.message);
        // Don't fail the request if email fails
      }
    } else if (creditPercentage <= 20 && !user.email) {
      console.log('⚠️ Credits below 20% but user has no email address');
    }
    
    res.json({ 
      success: true, 
      credits: updatedUser.credits,
      transaction: {
        id: transaction.id,
        balanceBefore,
        balanceAfter
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/user/:userId/post-count', authenticateToken, async (req, res) => {
  try {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    const count = await prisma.post.count({
      where: {
        userId: req.params.userId,
        createdAt: { gte: startOfMonth }
      }
    });
    
    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/user/upgrade-plan', authenticateToken, async (req, res) => {
  try {
    const { userId, newPlan, stripeCustomerId, stripeSubscriptionId } = req.body;
    
    console.log('Upgrade plan request:', { userId, newPlan });
    
    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }
    
    if (!newPlan) {
      return res.status(400).json({ error: 'newPlan is required' });
    }
    
    const planCredits = {
      free: 300,
      pro: 1000,
      business: 10000,
      enterprise: 999999
    };
    
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
    
    // Update user and create subscription record
    const [updatedUser, subscription] = await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: {
          plan: newPlan,
          maxCredits: planCredits[newPlan] || 1000,
          credits: planCredits[newPlan] || 1000,
          creditsResetAt: now
        }
      }),
      prisma.subscription.create({
        data: {
          userId,
          plan: newPlan,
          status: 'active',
          stripeCustomerId: stripeCustomerId || null,
          stripeSubscriptionId: stripeSubscriptionId || null,
          currentPeriodStart: now,
          currentPeriodEnd: nextMonth
        }
      })
    ]);
    
    console.log('User updated:', { id: updatedUser.id, plan: updatedUser.plan, credits: updatedUser.credits });
    
    // Log credit reset
    await prisma.creditTransaction.create({
      data: {
        userId,
        amount: planCredits[newPlan] || 1000,
        action: 'plan_upgrade',
        description: `Upgraded to ${newPlan} plan - credits reset to ${planCredits[newPlan]}`,
        balanceBefore: 0,
        balanceAfter: planCredits[newPlan] || 1000
      }
    });
    
    res.json({ success: true, user: updatedUser, subscription });
  } catch (error) {
    console.error('Upgrade plan error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get credit transaction history
app.get('/api/user/:userId/credit-history', authenticateToken, async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;
    
    const [transactions, total] = await Promise.all([
      prisma.creditTransaction.findMany({
        where: { userId: req.params.userId },
        orderBy: { createdAt: 'desc' },
        take: parseInt(limit),
        skip: parseInt(offset)
      }),
      prisma.creditTransaction.count({
        where: { userId: req.params.userId }
      })
    ]);
    
    res.json({ transactions, total });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user details by ID (for verification)
app.get('/api/user/:userId', authenticateToken, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.userId },
      select: {
        id: true,
        username: true,
        role: true,
        plan: true,
        credits: true,
        maxCredits: true,
        createdAt: true,
        updatedAt: true
      }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get subscription info
app.get('/api/user/:userId/subscription', authenticateToken, async (req, res) => {
  try {
    const subscription = await prisma.subscription.findFirst({
      where: { 
        userId: req.params.userId,
        status: 'active'
      },
      orderBy: { createdAt: 'desc' }
    });
    
    res.json({ subscription });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cancel subscription
app.post('/api/user/subscription/cancel', authenticateToken, async (req, res) => {
  try {
    const { userId, subscriptionId } = req.body;
    
    const subscription = await prisma.subscription.update({
      where: { id: subscriptionId },
      data: { 
        status: 'cancelled',
        cancelAtPeriodEnd: true
      }
    });
    
    res.json({ success: true, subscription });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== HyperPay Payment Integration =====

// Create payment checkout
app.post('/api/payment/checkout', authenticateToken, async (req, res) => {
  try {
    const { plan, billingCycle, amount, currency, userEmail } = req.body;
    
    console.log('Creating HyperPay checkout:', { plan, billingCycle, amount, currency, userEmail });
    
    if (!plan || !billingCycle || !amount || !userEmail) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Get HyperPay service
    const service = await getHyperPayService();
    if (!service) {
      return res.status(503).json({ error: 'Payment service not configured. Please configure HyperPay settings.' });
    }
    
    // Get user ID from email
    const user = await prisma.user.findFirst({
      where: { username: userEmail }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Clean up old pending payments (older than 30 minutes - likely abandoned)
    const oldPendingPayments = await prisma.paymentTransaction.findMany({
      where: {
        userId: user.id,
        status: 'pending',
        createdAt: {
          lt: new Date(Date.now() - 30 * 60 * 1000) // Older than 30 minutes
        }
      }
    });
    
    if (oldPendingPayments.length > 0) {
      console.log(`🧹 Cleaning up ${oldPendingPayments.length} old pending payments for user ${user.id}`);
      await prisma.paymentTransaction.updateMany({
        where: {
          userId: user.id,
          status: 'pending',
          createdAt: {
            lt: new Date(Date.now() - 30 * 60 * 1000)
          }
        },
        data: { status: 'cancelled' }
      });
    }
    
    // Check if there's already a recent pending payment for this user and plan (within last 5 minutes)
    // Allow force=true query parameter to bypass this check
    const force = req.query.force === 'true';
    
    if (!force) {
      const existingPendingPayment = await prisma.paymentTransaction.findFirst({
        where: {
          userId: user.id,
          plan: plan,
          status: 'pending',
          createdAt: {
            gte: new Date(Date.now() - 5 * 60 * 1000) // Within last 5 minutes
          }
        }
      });
      
      if (existingPendingPayment) {
        console.log('Found existing pending payment (created', Math.round((Date.now() - existingPendingPayment.createdAt.getTime()) / 1000), 'seconds ago), returning existing checkout');
        // Return existing checkout instead of creating a new one
        return res.json({
          success: true,
          checkoutId: existingPendingPayment.checkoutId,
          amount,
          scriptUrl: service.getWidgetScriptUrl(),
          brands: service.config.brands
        });
      }
    } else {
      console.log('🔄 Force flag enabled, creating new checkout even if pending payment exists');
    }
    
    // Determine frontend URL for payment redirect - must include checkout ID
    const frontendUrl = process.env.VITE_FRONTEND_URL || process.env.FRONTEND_URL || 'http://localhost:5173';
    
    // HyperPay will redirect to payment-processing page for verification
    const shopperResultUrl = `${frontendUrl}/payment-processing`;
    
    console.log('Creating checkout with redirect URL:', shopperResultUrl);
    
    // Create checkout with HyperPay
    const checkout = await service.createCheckout(
      amount,
      currency,
      userEmail,
      plan,
      user.id,
      shopperResultUrl
    );
    
    console.log('HyperPay checkout created:', checkout.id);
    
    // Update: Now append the checkout ID to the shopperResultUrl
    // Note: HyperPay might not support this, in which case we rely on form action
    console.log('Checkout ID for frontend:', checkout.id);
    console.log('Frontend should redirect to:', `${shopperResultUrl}?id=${checkout.id}`);
    
    // Store pending payment in database
    const subscription = await prisma.subscription.create({
      data: {
        userId: user.id,
        plan,
        status: 'pending',
        stripeCustomerId: checkout.id, // Reusing this field for HyperPay checkout ID
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + (billingCycle === 'monthly' ? 30 : 365) * 24 * 60 * 60 * 1000)
      }
    });
    
    // Create payment transaction record
    await prisma.paymentTransaction.create({
      data: {
        userId: user.id,
        checkoutId: checkout.id,
        plan: plan,
        billingCycle: billingCycle,
        amount: amount,
        currency: currency || 'SAR',
        status: 'pending'
      }
    });
    
    console.log('Subscription and payment transaction created');
    
    res.json({ 
      success: true,
      checkoutId: checkout.id,
      amount,
      scriptUrl: service.getWidgetScriptUrl(),
      brands: service.getSupportedBrands()
    });
  } catch (error) {
    console.error('Payment checkout error:', error);
    
    // Send user-friendly error message
    const errorMessage = error.message || 'Failed to create payment checkout. Please try again.';
    res.status(500).json({ 
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get payment history for user
app.get('/api/payment/history', authenticateToken, async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const session = await prisma.session.findUnique({ 
      where: { token },
      include: { user: true }
    });
    
    if (!session) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    
    const limit = parseInt(req.query.limit) || 50;
    const skip = parseInt(req.query.skip) || 0;
    
    const transactions = await prisma.paymentTransaction.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: skip
    });
    
    res.json({ success: true, transactions });
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Verify payment status
app.get('/api/payment/verify/:checkoutId', authenticateToken, async (req, res) => {
  const { checkoutId } = req.params; // Define outside try block
  
  try {
    console.log('Verifying payment:', checkoutId);
    
    const service = await getHyperPayService();
    if (!service) {
      return res.status(503).json({ error: 'Payment service not configured' });
    }
    
    // Check if payment was already verified
    const existingTransaction = await prisma.paymentTransaction.findUnique({
      where: { checkoutId: checkoutId }
    });
    
    if (existingTransaction && existingTransaction.status === 'success') {
      // Payment already verified, return success
      const user = await prisma.user.findUnique({
        where: { id: existingTransaction.userId }
      });
      return res.json({
        success: true,
        message: `Already verified - you're on ${user.plan.toUpperCase()} plan!`,
        user: {
          id: user.id,
          plan: user.plan,
          credits: user.credits,
          maxCredits: user.maxCredits
        }
      });
    }
    
    const paymentStatus = await service.getPaymentStatus(checkoutId);
    const isSuccessful = service.isPaymentSuccessful(paymentStatus.result.code);
    
    console.log('Payment status:', { 
      checkoutId, 
      code: paymentStatus.result.code, 
      isSuccessful 
    });
    
    if (isSuccessful) {
      // Find the pending subscription
      const subscription = await prisma.subscription.findFirst({
        where: { 
          stripeCustomerId: checkoutId,
          status: 'pending'
        },
        include: { user: true }
      });
      
      if (subscription) {
        const planCredits = {
          free: 300,
          pro: 1000,
          business: 10000,
          enterprise: 999999
        };
        
        // Upgrade user plan
        const [updatedUser, updatedSubscription, updatedTransaction, creditLog] = await prisma.$transaction([
          prisma.user.update({
            where: { id: subscription.userId },
            data: {
              plan: subscription.plan,
              maxCredits: planCredits[subscription.plan] || 1000,
              credits: planCredits[subscription.plan] || 1000,
              creditsResetAt: new Date()
            }
          }),
          prisma.subscription.update({
            where: { id: subscription.id },
            data: { 
              status: 'active',
              stripeSubscriptionId: paymentStatus.id,
              currentPeriodStart: new Date(),
              currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
            }
          }),
          prisma.paymentTransaction.update({
            where: { checkoutId: checkoutId },
            data: {
              status: 'success',
              paymentId: paymentStatus.id,
              paymentMethod: paymentStatus.paymentBrand,
              resultCode: paymentStatus.result.code,
              resultDescription: paymentStatus.result.description
            }
          }),
          prisma.creditTransaction.create({
            data: {
              userId: subscription.userId,
              amount: planCredits[subscription.plan] || 1000,
              action: 'plan_upgrade',
              description: `Upgraded to ${subscription.plan} plan via HyperPay - credits reset to ${planCredits[subscription.plan]}`,
              balanceBefore: 0,
              balanceAfter: planCredits[subscription.plan] || 1000
            }
          })
        ]);
        
        console.log('Plan upgraded successfully:', { 
          userId: updatedUser.id, 
          plan: updatedUser.plan 
        });
        
        // Send payment confirmation email
        if (subscription.user.email) {
          const paymentTransaction = await prisma.paymentTransaction.findUnique({
            where: { checkoutId: checkoutId }
          });
          
          await emailService.sendPaymentConfirmedEmail(
            subscription.user.email,
            subscription.user.username,
            {
              amount: paymentTransaction.amount,
              currency: paymentTransaction.currency,
              plan: subscription.plan,
              billingCycle: paymentTransaction.billingCycle,
              credits: planCredits[subscription.plan] || 1000,
              checkoutId: checkoutId
            }
          );
          
          // Also send plan upgraded email
          await emailService.sendPlanUpgradedEmail(
            subscription.user.email,
            subscription.user.username,
            {
              oldPlan: subscription.user.plan,
              newPlan: subscription.plan,
              credits: planCredits[subscription.plan] || 1000,
              maxCredits: planCredits[subscription.plan] || 1000
            }
          );
        }
        
        res.json({ 
          success: true, 
          message: `Successfully upgraded to ${subscription.plan.toUpperCase()} plan!`,
          user: updatedUser,
          subscription: updatedSubscription,
          transaction: updatedTransaction
        });
      } else {
        res.json({ success: false, error: 'Subscription not found' });
      }
    } else {
      // Payment failed - get subscription for user details
      const subscription = await prisma.subscription.findFirst({
        where: { 
          stripeCustomerId: checkoutId,
          status: 'pending'
        },
        include: { user: true }
      });
      
      // Update subscription and transaction to failed
      await prisma.$transaction([
        prisma.subscription.updateMany({
          where: { 
            stripeCustomerId: checkoutId,
            status: 'pending'
          },
          data: { status: 'failed' }
        }),
        prisma.paymentTransaction.update({
          where: { checkoutId: checkoutId },
          data: {
            status: 'failed',
            resultCode: paymentStatus.result.code,
            resultDescription: paymentStatus.result.description
          }
        })
      ]);
      
      // Send payment failed email
      if (subscription?.user?.email) {
        const paymentTransaction = await prisma.paymentTransaction.findUnique({
          where: { checkoutId: checkoutId }
        });
        
        await emailService.sendPaymentFailedEmail(
          subscription.user.email,
          subscription.user.username,
          {
            amount: paymentTransaction.amount,
            currency: paymentTransaction.currency,
            plan: subscription.plan
          },
          paymentStatus.result.description
        );
      }
      
      res.json({ 
        success: false, 
        message: 'Payment failed. Please try again.',
        error: paymentStatus.result.description 
      });
    }
  } catch (error) {
    // Check if it's a session expired error
    const errorMessage = error.message || '';
    const isSessionExpired = errorMessage.includes('No payment session found') || 
                             errorMessage.includes('session expired') || 
                             errorMessage.includes('30min ago');
    
    if (isSessionExpired) {
      // Don't log expired sessions as errors - they're expected
      console.log('Payment session expired or not found:', checkoutId);
      return res.status(400).json({ 
        success: false, 
        error: 'Payment session expired or not found. This is normal for old payment links.',
        sessionExpired: true
      });
    }
    
    // Log actual errors
    console.error('Payment verification error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Webhook endpoint for async payment notifications
app.post('/api/webhooks/hyperpay', async (req, res) => {
  try {
    // HyperPay sends payment result as query params
    const { id: checkoutId, resourcePath } = req.query;
    
    console.log('HyperPay webhook received:', { checkoutId, resourcePath });
    
    if (!checkoutId) {
      return res.status(400).json({ error: 'Missing checkout ID' });
    }
    
    const service = await getHyperPayService();
    if (!service) {
      console.error('Payment service not configured for webhook');
      return res.json({ success: false, error: 'Service not configured' });
    }
    
    // Verify payment status
    const paymentStatus = await service.getPaymentStatus(checkoutId);
    const isSuccessful = service.isPaymentSuccessful(paymentStatus.result.code);
    
    console.log('Webhook payment status:', { 
      checkoutId, 
      code: paymentStatus.result.code, 
      isSuccessful 
    });
    
    if (isSuccessful) {
      // Process payment (same logic as verify endpoint)
      const subscription = await prisma.subscription.findFirst({
        where: { 
          stripeCustomerId: checkoutId,
          status: 'pending'
        }
      });
      
      if (subscription) {
        const planCredits = {
          free: 300,
          pro: 1000,
          business: 10000,
          enterprise: 999999
        };
        
        await prisma.$transaction([
          prisma.user.update({
            where: { id: subscription.userId },
            data: {
              plan: subscription.plan,
              maxCredits: planCredits[subscription.plan] || 1000,
              credits: planCredits[subscription.plan] || 1000,
              creditsResetAt: new Date()
            }
          }),
          prisma.subscription.update({
            where: { id: subscription.id },
            data: { 
              status: 'active',
              stripeSubscriptionId: paymentStatus.id
            }
          }),
          prisma.creditTransaction.create({
            data: {
              userId: subscription.userId,
              amount: planCredits[subscription.plan] || 1000,
              action: 'plan_upgrade',
              description: `Upgraded to ${subscription.plan} plan via HyperPay webhook`,
              balanceBefore: 0,
              balanceAfter: planCredits[subscription.plan] || 1000
            }
          })
        ]);
        
        console.log('Webhook: Plan upgraded successfully');
      }
    }
    
    // Always return 200 to acknowledge webhook
    res.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    // Still return 200 to prevent retries
    res.json({ success: false, error: error.message });
  }
});

// Sync Analytics from Platforms
app.post('/api/analytics/sync', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.body;
    
    console.log('Syncing analytics for user:', userId);
    
    // Get platform configurations (using actual database field names)
    const configs = await prisma.config.findMany({
      where: {
        key: {
          in: ['facebook_token', 'instagram_token', 'x_oauth2_access_token', 'x_access_token']
        }
      }
    });
    
    const configMap = {};
    configs.forEach(c => configMap[c.key] = c.value);
    
    console.log('📋 Platform tokens configured:', {
      facebook: !!configMap.facebook_token,
      instagram: !!configMap.instagram_token,
      twitter: !!(configMap.x_oauth2_access_token || configMap.x_access_token)
    });
    
    // Get all published posts with platformPostId for this user
    const posts = await prisma.post.findMany({
      where: {
        userId,
        status: 'published',
        platformPostId: { not: null }
      },
      orderBy: {
        publishedAt: 'desc'
      }
    });
    
    console.log(`Found ${posts.length} published posts to sync`);
    
    let syncedCount = 0;
    let errorDetails = [];
    
    // Sort posts to prioritize Facebook (no rate limits), then Instagram, then Twitter (has rate limits)
    const sortedPosts = posts.sort((a, b) => {
      const getPriority = (platform) => {
        const p = platform.toLowerCase().replace(/[()]/g, '').trim();
        if (p === 'facebook') return 1; // Highest priority
        if (p === 'instagram') return 2;
        if (p === 'x' || p === 'x twitter' || p === 'twitter') return 3; // Lowest priority due to rate limits
        return 4;
      };
      return getPriority(a.platform) - getPriority(b.platform);
    });
    
    console.log('📊 Sync Priority: Facebook → Instagram → Twitter (rate limit aware)');
    
    for (const post of sortedPosts) {
      try {
        const platform = post.platform.toLowerCase().replace(/[()]/g, '').trim(); // Normalize platform name
        console.log(`\n🔄 Processing ${platform} post: ${post.platformPostId}`);
        let analytics = null;
        
        // Fetch analytics based on platform (ordered by priority)
        if (platform === 'facebook' && configMap.facebook_token) {
          try {
            // First, check if this is a video post
            const typeCheckResponse = await fetch(
              `https://graph.facebook.com/v18.0/${post.platformPostId}?fields=id,type&access_token=${configMap.facebook_token}`
            );
            
            let isVideo = false;
            if (typeCheckResponse.ok) {
              const typeData = await typeCheckResponse.json();
              isVideo = typeData.type === 'video';
              console.log(`📊 Facebook post ${post.platformPostId} type: ${typeData.type}`);
            }
            
            // Use appropriate fields based on post type
            const fields = isVideo 
              ? 'reactions.summary(true),shares,comments.summary(true),video_insights.metric(total_video_views,total_video_impressions,total_video_view_time)'
              : 'reactions.summary(true),shares,comments.summary(true)';
            
            const response = await fetch(
              `https://graph.facebook.com/v18.0/${post.platformPostId}?fields=${fields}&access_token=${configMap.facebook_token}`
            );
            
            if (response.ok) {
              const data = await response.json();
              const reactions = data.reactions?.summary?.total_count || 0;
              const shares = data.shares?.count || 0;
              const comments = data.comments?.summary?.total_count || 0;
              const totalEngagement = reactions + shares + comments;
              
              let views = 0;
              
              // For videos, try to get actual view count
              if (isVideo && data.video_insights?.data) {
                const videoViews = data.video_insights.data.find(m => m.name === 'total_video_views')?.values?.[0]?.value || 0;
                const videoImpressions = data.video_insights.data.find(m => m.name === 'total_video_impressions')?.values?.[0]?.value || 0;
                views = Math.max(videoViews, videoImpressions);
                
                if (views > 0) {
                  console.log(`🎥 Facebook video views: ${videoViews}, impressions: ${videoImpressions}`);
                } else {
                  console.log(`⏳ Facebook video ${post.platformPostId}: No view data yet (recently posted)`);
                }
              } else if (totalEngagement > 0) {
                // For regular posts, estimate views only if there's engagement
                views = totalEngagement * 10;
              }
              
              analytics = {
                views: views,
                likes: reactions,
                shares: shares,
                comments: comments,
                engagement: views > 0 ? ((totalEngagement / views) * 100) : 0
              };
              
              if (totalEngagement > 0 || views > 0) {
                console.log(`✅ Facebook ${isVideo ? 'video' : 'post'} ${post.platformPostId}: ${views} views, ${reactions} likes, ${shares} shares, ${comments} comments`);
              } else {
                console.log(`⏳ Facebook post ${post.platformPostId}: No engagement data yet (recently posted)`);
              }
            } else {
              const errorText = await response.text();
              console.error(`Facebook API error for post ${post.platformPostId}:`, response.status, errorText);
            }
          } catch (fbError) {
            console.error(`Facebook fetch error:`, fbError.message);
          }
        } 
        else if (platform === 'instagram' && configMap.instagram_token) {
          try {
            // Get basic Instagram metrics (doesn't require insights permission)
            const response = await fetch(
              `https://graph.facebook.com/v18.0/${post.platformPostId}?fields=like_count,comments_count,media_type&access_token=${configMap.instagram_token}`
            );
            if (response.ok) {
              const data = await response.json();
              const likes = data.like_count || 0;
              const comments = data.comments_count || 0;
              const totalEngagement = likes + comments;
              
              // Only create analytics if there's actual engagement data
              // Don't show fake views when there's no data yet
              const estimatedViews = totalEngagement > 0 ? totalEngagement * 15 : 0;
              
              analytics = {
                views: estimatedViews,
                likes: likes,
                shares: 0, // Instagram doesn't provide share count via API
                comments: comments,
                engagement: estimatedViews > 0 ? ((totalEngagement / estimatedViews) * 100) : 0
              };
              
              if (totalEngagement > 0) {
                console.log(`✅ Instagram post ${post.platformPostId}: ${likes} likes, ${comments} comments, ${estimatedViews} estimated views`);
              } else {
                console.log(`⏳ Instagram post ${post.platformPostId}: No engagement data yet (recently posted)`);
              }
            } else {
              const errorText = await response.text();
              console.error(`Instagram API error for post ${post.platformPostId}:`, response.status, errorText);
            }
          } catch (igError) {
            console.error(`Instagram fetch error:`, igError.message);
          }
        }
        else if ((platform === 'x' || platform === 'x twitter' || platform === 'twitter' || platform === 'X (Twitter)') && (configMap.x_bearer_token || configMap.x_access_token)) {
          try {
            console.log(`⚠️  Fetching Twitter analytics (rate limit aware - processed last)`);
            
            // Use Bearer Token first (more reliable for public metrics)
            // Falls back to OAuth 2.0 if Bearer Token not available
            const useBearerToken = configMap.x_bearer_token && configMap.x_bearer_token.length > 0;
            const authHeader = useBearerToken 
              ? `Bearer ${configMap.x_bearer_token}` 
              : `Bearer ${configMap.x_access_token}`;
              
            console.log(`   Using ${useBearerToken ? 'Bearer Token' : 'OAuth 2.0 Access Token'} for metrics`);
            
            const response = await fetch(
              `https://api.twitter.com/2/tweets/${post.platformPostId}?tweet.fields=public_metrics${useBearerToken ? '' : ',non_public_metrics'}`,
              {
                headers: {
                  'Authorization': authHeader,
                  'Content-Type': 'application/json'
                }
              }
            );
            if (response.ok) {
              const data = await response.json();
              const publicMetrics = data.data?.public_metrics;
              const nonPublicMetrics = data.data?.non_public_metrics; // Only available with OAuth 2.0
              
              if (publicMetrics) {
                const totalEngagement = publicMetrics.like_count + publicMetrics.retweet_count + publicMetrics.reply_count;
                
                // Use impression_count if available, otherwise estimate based on engagement
                // Bearer Token provides public metrics including impression_count for own tweets
                const views = publicMetrics.impression_count || 
                             nonPublicMetrics?.impression_count || 
                             (totalEngagement > 0 ? totalEngagement * 20 : 1); // Minimum 1 view
                
                analytics = {
                  views: views,
                  likes: publicMetrics.like_count || 0,
                  shares: publicMetrics.retweet_count || 0,
                  comments: publicMetrics.reply_count || 0,
                  engagement: views > 0 
                    ? (((publicMetrics.like_count + publicMetrics.retweet_count + publicMetrics.reply_count) / views) * 100)
                    : 0
                };
                
                const metricsSource = useBearerToken ? 'Bearer Token' : 'OAuth 2.0';
                console.log(`✅ Twitter post ${post.platformPostId} (${metricsSource}): ${views} views, ${publicMetrics.like_count} likes, ${publicMetrics.retweet_count} retweets`);
              }
            } else {
              const errorText = await response.text();
              let errorData;
              try {
                errorData = JSON.parse(errorText);
              } catch {
                errorData = { error: errorText };
              }
              
              if (response.status === 401) {
                console.error(`❌ Twitter 401 Unauthorized for post ${post.platformPostId}:`);
                console.error(`   Error: ${errorData.title || errorData.error || 'Unauthorized'}`);
                console.error(`   Detail: ${errorData.detail || 'Token may be expired or invalid'}`);
                console.error(`   Auth used: ${useBearerToken ? 'Bearer Token' : 'OAuth 2.0 Access Token'}`);
                
                if (!useBearerToken) {
                  console.error(`   💡 Try refreshing OAuth 2.0 tokens or use Bearer Token instead`);
                } else {
                  console.error(`   💡 Bearer Token may be invalid - regenerate in Twitter Developer Portal`);
                }
                
                errorDetails.push({ platform: 'Twitter', postId: post.id.slice(0, 8), reason: 'Unauthorized - Check token validity' });
              } else if (response.status === 429) {
                const rateLimitReset = response.headers.get('x-rate-limit-reset');
                const rateLimitRemaining = response.headers.get('x-rate-limit-remaining');
                const resetTime = rateLimitReset ? new Date(parseInt(rateLimitReset) * 1000) : null;
                
                console.warn(`⚠️  Twitter rate limit hit for post ${post.platformPostId}`);
                console.warn(`   Rate Limit Remaining: ${rateLimitRemaining || 'Unknown'}`);
                if (resetTime) {
                  const minutesUntilReset = Math.ceil((resetTime.getTime() - Date.now()) / (1000 * 60));
                  console.warn(`   Reset in: ${minutesUntilReset} minutes (${resetTime.toLocaleTimeString()})`);
                }
                console.warn(`   Skipping remaining Twitter posts to avoid further rate limiting`);
                
                errorDetails.push({ 
                  platform: 'Twitter', 
                  postId: post.id.slice(0, 8), 
                  reason: `Rate limit exceeded${resetTime ? ` - resets at ${resetTime.toLocaleTimeString()}` : ''}` 
                });
                
                // Skip remaining Twitter posts to avoid hitting rate limit repeatedly
                break;
              } else {
                console.error(`Twitter API error for post ${post.platformPostId}:`, response.status, errorData);
                errorDetails.push({ platform: 'Twitter', postId: post.id.slice(0, 8), reason: `API Error: ${response.status}` });
              }
            }
          } catch (twError) {
            console.error(`Twitter fetch error:`, twError.message);
            errorDetails.push({ platform: 'Twitter', postId: post.id.slice(0, 8), reason: twError.message });
          }
        }
        
        // Update post with analytics
        if (analytics) {
          await prisma.post.update({
            where: { id: post.id },
            data: {
              views: Math.round(analytics.views),
              likes: Math.round(analytics.likes),
              shares: Math.round(analytics.shares),
              comments: Math.round(analytics.comments),
              engagement: Math.round(analytics.engagement * 100) / 100
            }
          });
          console.log(`📊 Updated ${platform} post: ${Math.round(analytics.views)} views, ${Math.round(analytics.likes)} likes`);
          syncedCount++;
          errorDetails.push({ platform, postId: post.id.slice(0, 8), reason: 'No data returned from API' });
        }
        
        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 500));
        
      } catch (postError) {
        console.error(`❌ Error syncing post ${post.id}:`, postError.message);
        errorDetails.push({ platform: post.platform, postId: post.id.slice(0, 8), error: postError.message });
      }
    }
    
    console.log(`\n📈 Sync complete: ${syncedCount} of ${posts.length} posts updated\n`);
    
    if (errorDetails.length > 0) {
      console.log('❌ Errors encountered:');
      errorDetails.forEach(err => console.log(`   ${err.platform}: ${err.reason || err.error}`));
    }
    
    res.json({ 
      success: true, 
      synced: syncedCount, 
      total: posts.length,
      errors: errorDetails.length,
      message: `Successfully synced ${syncedCount} out of ${posts.length} posts${errorDetails.length > 0 ? ` (${errorDetails.length} errors)` : ''}`
    });
    
  } catch (error) {
    console.error('Analytics sync error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Analytics endpoint
app.get('/api/analytics/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const { platform } = req.query; // Get platform filter from query parameter
    
    console.log('Analytics endpoint called for userId:', userId, 'platform:', platform);
    
    // Build where clause with optional platform filter
    const whereClause = {
      userId,
      status: 'published'
    };
    
    // Add platform filter if specified
    if (platform && platform !== 'all') {
      // Normalize platform name for comparison
      const normalizedPlatform = platform.toLowerCase();
      if (normalizedPlatform === 'x') {
        // Handle X/Twitter variations
        whereClause.platform = {
          in: ['X (Twitter)', 'Twitter', 'X', 'twitter', 'x']
        };
      } else if (normalizedPlatform === 'facebook') {
        whereClause.platform = {
          in: ['Facebook', 'facebook']
        };
      } else if (normalizedPlatform === 'instagram') {
        whereClause.platform = {
          in: ['Instagram', 'instagram']
        };
      }
    }
    
    // Get all published posts for the user (with optional platform filter)
    const posts = await prisma.post.findMany({
      where: whereClause,
      select: {
        content: true,
        platform: true,
        views: true,
        likes: true,
        shares: true,
        comments: true,
        engagement: true,
        category: true
      }
    });
    
    console.log(`Found ${posts.length} published posts for user ${userId}${platform && platform !== 'all' ? ` on ${platform}` : ''}`);

    // Calculate total stats
    const totalStats = {
      views: posts.reduce((sum, p) => sum + p.views, 0),
      likes: posts.reduce((sum, p) => sum + p.likes, 0),
      shares: posts.reduce((sum, p) => sum + p.shares, 0),
      comments: posts.reduce((sum, p) => sum + p.comments, 0),
      posts: posts.length
    };

    // Group by category
    const categoryMap = {};
    posts.forEach(post => {
      const cat = post.category || 'Uncategorized';
      if (!categoryMap[cat]) {
        categoryMap[cat] = { totalEngagement: 0, count: 0, likes: 0, shares: 0 };
      }
      categoryMap[cat].totalEngagement += post.engagement;
      categoryMap[cat].count += 1;
      categoryMap[cat].likes += post.likes;
      categoryMap[cat].shares += post.shares;
    });

    const categoryStats = Object.entries(categoryMap)
      .map(([name, data]) => ({
        name,
        engagement: Math.round(data.totalEngagement / data.count) || 0,
        posts: data.count,
        color: data.totalEngagement / data.count > 50 ? '#10b981' : 
               data.totalEngagement / data.count > 30 ? '#6366f1' : 
               data.totalEngagement / data.count > 10 ? '#f59e0b' : '#ef4444'
      }))
      .sort((a, b) => b.engagement - a.engagement);

    // Group by platform
    const platformMap = {};
    posts.forEach(post => {
      if (!platformMap[post.platform]) {
        platformMap[post.platform] = { totalEngagement: 0, count: 0 };
      }
      platformMap[post.platform].totalEngagement += post.engagement;
      platformMap[post.platform].count += 1;
    });

    const platformStats = Object.entries(platformMap).map(([platform, data]) => ({
      platform,
      engagement: Math.round(data.totalEngagement / data.count) || 0,
      posts: data.count
    }));

    // Find top performing post
    const topPost = posts.length > 0 
      ? posts.reduce((max, post) => post.engagement > (max?.engagement || 0) ? post : max, null)
      : null;

    // Generate AI insights
    const avgEngagement = posts.length > 0 
      ? posts.reduce((sum, p) => sum + p.engagement, 0) / posts.length 
      : 0;
    
    const topCategory = categoryStats[0];
    const worstCategory = categoryStats[categoryStats.length - 1];
    
    const insights = {
      worked: posts.length === 0 
        ? 'Publish your first posts to get insights on what works for your audience.'
        : topCategory
          ? `${topCategory.name} content performs best with ${topCategory.engagement}% avg engagement. ${topCategory.posts > 1 ? 'Keep creating similar content!' : 'Create more posts in this category.'}`
          : 'Your content is performing consistently across categories.',
      failed: posts.length < 3
        ? 'Need more data to identify patterns. Keep publishing!'
        : worstCategory && worstCategory.engagement < avgEngagement * 0.5
          ? `${worstCategory.name} posts underperform at ${worstCategory.engagement}% engagement. Consider refreshing your approach or testing different angles.`
          : 'All content categories are performing well. Focus on volume and consistency.',
      recommendation: posts.length === 0
        ? 'Start with Instagram at 8 AM EST for maximum visibility with your target audience.'
        : platformStats.length > 0
          ? `${platformStats[0].platform} shows strongest engagement (${platformStats[0].engagement}%). ${platformStats.length > 1 ? `Cross-post to ${platformStats[1].platform} 4 hours later for maximum reach.` : 'Expand to other platforms to diversify your reach.'}`
          : 'Post consistently across multiple platforms to build your audience.'
    };

    res.json({
      categoryStats,
      totalStats,
      platformStats,
      topPost: topPost ? {
        content: topPost.content.slice(0, 200),
        engagement: Math.round(topPost.engagement),
        platform: topPost.platform
      } : null,
      insights
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: error.message });
  }
});

// API Statistics endpoint
app.get('/api/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const avgLatency = apiStats.totalRequests > 0 
      ? Math.round(apiStats.totalLatency / apiStats.totalRequests) 
      : 0;
    
    const successRate = apiStats.totalRequests > 0
      ? ((apiStats.successfulRequests / apiStats.totalRequests) * 100).toFixed(1)
      : 100;
    
    // Get connection count from config
    const configs = await prisma.config.findMany({
      where: {
        key: { in: ['TWITTER_API_KEY', 'FACEBOOK_ACCESS_TOKEN', 'INSTAGRAM_ACCESS_TOKEN'] }
      }
    });
    
    const connectedPlatforms = configs.filter(c => c.value && c.value.length > 0).length;
    
    res.json({
      totalRequests: apiStats.requestsLast24h,
      avgLatency: `${avgLatency}ms`,
      successRate: `${successRate}%`,
      encryption: 'AES-256',
      connectedPlatforms,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Page Content Management endpoints

// PUBLIC endpoint for fetching page content (no auth required) - WITH CACHING
app.get('/api/pages/:pageId', async (req, res) => {
  try {
    const { pageId } = req.params;
    const { language = 'en' } = req.query;
    const normalizedLang = normalizeLanguage(language);
    
    // Check cache first
    const cached = getCachedPageContent(pageId, normalizedLang);
    if (cached) {
      console.log(`[PUBLIC] Serving cached content for page: ${pageId}, language: ${normalizedLang}`);
      res.setHeader('X-Cache', 'HIT');
      return res.json(cached);
    }
    
    console.log(`[PUBLIC] Fetching content for page: ${pageId}, language: ${language} (normalized: ${normalizedLang})`);
    
    const content = await prisma.pageContent.findMany({
      where: {
        pageId,
        language: normalizedLang,
        isActive: true
      },
      select: {
        id: true,
        pageId: true,
        section: true,
        contentKey: true,
        contentValue: true,
        language: true
        // Exclude metadata fields for faster query
      },
      orderBy: [
        { section: 'asc' },
        { contentKey: 'asc' }
      ]
    });
    
    console.log(`[PUBLIC] Found ${content.length} content items for page: ${pageId}`);
    
    // Cache the result
    setCachedPageContent(pageId, normalizedLang, content);
    res.setHeader('X-Cache', 'MISS');
    res.json(content);
  } catch (error) {
    console.error('Error fetching page content:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all pages list (ADMIN)
app.get('/api/admin/pages', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const pages = await prisma.pageContent.groupBy({
      by: ['pageId'],
      _count: {
        id: true
      }
    });
    
    res.json(pages);
  } catch (error) {
    console.error('Error fetching pages:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all content for a specific page (ADMIN)
app.get('/api/admin/pages/:pageId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { pageId } = req.params;
    const { language = 'en' } = req.query;
    
    const content = await prisma.pageContent.findMany({
      where: {
        pageId,
        language,
        isActive: true
      },
      orderBy: [
        { section: 'asc' },
        { contentKey: 'asc' }
      ]
    });
    
    res.json(content);
  } catch (error) {
    console.error('Error fetching page content:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get content for a specific section
app.get('/api/admin/pages/:pageId/:section', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { pageId, section } = req.params;
    const { language = 'en' } = req.query;
    
    const content = await prisma.pageContent.findMany({
      where: {
        pageId,
        section,
        language,
        isActive: true
      },
      orderBy: {
        contentKey: 'asc'
      }
    });
    
    res.json(content);
  } catch (error) {
    console.error('Error fetching section content:', error);
    res.status(500).json({ error: error.message });
  }
});

// Upload image to Cloudinary (for logo upload, etc.)
app.post('/api/upload', authenticateToken, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Read the uploaded file
    const filePath = req.file.path;
    const fileBuffer = await fs.readFile(filePath);
    const base64Image = `data:${req.file.mimetype};base64,${fileBuffer.toString('base64')}`;

    // Upload to Cloudinary
    const { uploadToCloudinary } = await import('./services/cloudinaryUpload.js');
    const cloudinaryUrl = await uploadToCloudinary(base64Image);

    // Delete the local file
    await fs.unlink(filePath);

    res.json({ url: cloudinaryUrl });
  } catch (error) {
    console.error('Error uploading image:', error);
    // Try to clean up the file if it exists
    if (req.file?.path) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting temp file:', unlinkError);
      }
    }
    res.status(500).json({ error: error.message });
  }
});

// Create new page content
app.post('/api/admin/pages', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { pageId, section, contentKey, contentValue, contentType, language = 'en' } = req.body;
    
    if (!pageId || !section || !contentKey || !contentValue || !contentType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const content = await prisma.pageContent.create({
      data: {
        pageId,
        section,
        contentKey,
        contentValue,
        contentType,
        language
      }
    });
    
    // Clear page content cache
    cacheManager.pageContent.clear();
    console.log('✨ Page content cache cleared after creation');
    
    res.json(content);
  } catch (error) {
    console.error('Error creating page content:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update page content
app.put('/api/admin/pages/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { contentValue, contentType, isActive } = req.body;
    
    const updateData = {};
    if (contentValue !== undefined) updateData.contentValue = contentValue;
    if (contentType !== undefined) updateData.contentType = contentType;
    if (isActive !== undefined) updateData.isActive = isActive;
    
    const content = await prisma.pageContent.update({
      where: { id },
      data: updateData
    });
    
    // Clear page content cache to reflect changes immediately
    cacheManager.pageContent.clear();
    console.log('✨ Page content cache cleared after update');
    
    res.json(content);
  } catch (error) {
    console.error('Error updating page content:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete page content
app.delete('/api/admin/pages/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    await prisma.pageContent.delete({
      where: { id }
    });
    
    // Clear page content cache
    cacheManager.pageContent.clear();
    console.log('✨ Page content cache cleared after deletion');
    
    res.json({ message: 'Content deleted successfully' });
  } catch (error) {
    console.error('Error deleting page content:', error);
    res.status(500).json({ error: error.message });
  }
});

// Bulk update page content
app.post('/api/admin/pages/bulk', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { items } = req.body;
    
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Invalid items array' });
    }
    
    const operations = items.map(item => {
      if (item.id) {
        // Update existing
        return prisma.pageContent.update({
          where: { id: item.id },
          data: {
            contentValue: item.contentValue,
            contentType: item.contentType,
            isActive: item.isActive !== undefined ? item.isActive : true
          }
        });
      } else {
        // Create new
        return prisma.pageContent.create({
          data: {
            pageId: item.pageId,
            section: item.section,
            contentKey: item.contentKey,
            contentValue: item.contentValue,
            contentType: item.contentType,
            language: item.language || 'en'
          }
        });
      }
    });
    
    const results = await prisma.$transaction(operations);
    
    res.json({ message: 'Bulk update successful', count: results.length, items: results });
  } catch (error) {
    console.error('Error in bulk update:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== SEO MANAGEMENT API ====================

// Get SEO data for a specific page
app.get('/api/admin/seo/:pageId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { pageId } = req.params;
    const language = req.query.language || 'en';
    
    // Find content entry for this page and language with SEO data
    const seoContent = await prisma.pageContent.findFirst({
      where: {
        pageId,
        language,
        isActive: true,
        seoTitle: { not: null }
      },
      select: {
        seoTitle: true,
        seoDescription: true,
        seoKeywords: true,
        seoOgImage: true,
        seoOgType: true,
        seoTwitterCard: true,
        seoNoindex: true
      }
    });
    
    if (!seoContent) {
      return res.status(404).json({ error: 'No SEO data found for this page' });
    }
    
    res.json(seoContent);
  } catch (error) {
    console.error('Error fetching SEO data:', error);
    res.status(500).json({ error: error.message });
  }
});

// Save or update SEO data for a page
app.post('/api/admin/seo/:pageId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { pageId } = req.params;
    const { 
      seoTitle, 
      seoDescription, 
      seoKeywords, 
      seoOgImage, 
      seoOgType, 
      seoTwitterCard, 
      seoNoindex,
      language
    } = req.body;
    
    // Get language from query or body, default to 'en'
    const targetLanguage = req.query.language || language || 'en';
    
    // Update or create SEO entry
    // We'll store SEO data in a special "seo" section
    const result = await prisma.pageContent.upsert({
      where: {
        pageId_section_contentKey_language: {
          pageId,
          section: 'seo',
          contentKey: 'metadata',
          language: targetLanguage
        }
      },
      update: {
        seoTitle,
        seoDescription,
        seoKeywords,
        seoOgImage,
        seoOgType,
        seoTwitterCard,
        seoNoindex: seoNoindex || false,
        contentValue: 'SEO metadata for this page',
        contentType: 'text',
        updatedAt: new Date()
      },
      create: {
        pageId,
        section: 'seo',
        contentKey: 'metadata',
        contentValue: 'SEO metadata for this page',
        contentType: 'text',
        language: targetLanguage,
        seoTitle,
        seoDescription,
        seoKeywords,
        seoOgImage,
        seoOgType,
        seoTwitterCard,
        seoNoindex: seoNoindex || false,
        isActive: true
      }
    });
    
    res.json({ message: 'SEO settings saved successfully', data: result });
  } catch (error) {
    console.error('Error saving SEO data:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get SEO data for frontend (public) - WITH CACHING
app.get('/api/seo/:pageId', async (req, res) => {
  try {
    const { pageId } = req.params;
    const language = normalizeLanguage(req.query.language || 'en');
    
    // Check cache first
    const cached = getCachedSEO(pageId, language);
    if (cached) {
      console.log(`[PUBLIC SEO] Serving cached SEO for page: ${pageId}, language: ${language}`);
      res.setHeader('X-Cache', 'HIT');
      return res.json(cached);
    }
    
    // Try to get language-specific SEO first, fallback to English
    let seoContent = await prisma.pageContent.findFirst({
      where: {
        pageId,
        isActive: true,
        language,
        seoTitle: { not: null }
      },
      select: {
        seoTitle: true,
        seoDescription: true,
        seoKeywords: true,
        seoOgImage: true,
        seoOgType: true,
        seoTwitterCard: true,
        seoNoindex: true
      }
    });
    
    // Fallback to English if not found in requested language
    if (!seoContent && language !== 'en') {
      seoContent = await prisma.pageContent.findFirst({
        where: {
          pageId,
          isActive: true,
          language: 'en',
          seoTitle: { not: null }
        },
        select: {
          seoTitle: true,
          seoDescription: true,
          seoKeywords: true,
          seoOgImage: true,
          seoOgType: true,
          seoTwitterCard: true,
          seoNoindex: true
        }
      });
    }
    
    if (!seoContent) {
      return res.status(404).json({ error: 'No SEO data found for this page' });
    }
    
    // Cache the result
    setCachedSEO(pageId, language, seoContent);
    res.setHeader('X-Cache', 'MISS');
    res.json(seoContent);
  } catch (error) {
    console.error('Error fetching SEO data:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== ANALYTICS CONFIGURATION API ====================

// Get analytics configuration (admin only)
app.get('/api/admin/analytics-config', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const configs = await prisma.config.findMany({
      where: {
        key: {
          in: ['GA_MEASUREMENT_ID', 'GA_ENABLED', 'GA_ANONYMIZE_IP', 'GA_COOKIE_FLAGS']
        }
      }
    });

    const configMap = configs.reduce((acc, config) => {
      acc[config.key] = config.value;
      return acc;
    }, {});

    res.json({
      gaId: configMap.GA_MEASUREMENT_ID || '',
      gaEnabled: configMap.GA_ENABLED !== 'false',
      anonymizeIp: configMap.GA_ANONYMIZE_IP !== 'false',
      cookieFlags: configMap.GA_COOKIE_FLAGS || 'SameSite=None;Secure'
    });
  } catch (error) {
    console.error('Error fetching analytics config:', error);
    res.status(500).json({ error: error.message });
  }
});

// Save analytics configuration (admin only)
app.post('/api/admin/analytics-config', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { gaId, gaEnabled, anonymizeIp, cookieFlags } = req.body;

    // Update or create each config key
    await prisma.config.upsert({
      where: { key: 'GA_MEASUREMENT_ID' },
      update: { value: gaId || '', updatedAt: new Date() },
      create: { key: 'GA_MEASUREMENT_ID', value: gaId || '' }
    });

    await prisma.config.upsert({
      where: { key: 'GA_ENABLED' },
      update: { value: String(gaEnabled), updatedAt: new Date() },
      create: { key: 'GA_ENABLED', value: String(gaEnabled) }
    });

    await prisma.config.upsert({
      where: { key: 'GA_ANONYMIZE_IP' },
      update: { value: String(anonymizeIp), updatedAt: new Date() },
      create: { key: 'GA_ANONYMIZE_IP', value: String(anonymizeIp) }
    });

    await prisma.config.upsert({
      where: { key: 'GA_COOKIE_FLAGS' },
      update: { value: cookieFlags || 'SameSite=None;Secure', updatedAt: new Date() },
      create: { key: 'GA_COOKIE_FLAGS', value: cookieFlags || 'SameSite=None;Secure' }
    });

    // Clear config cache
    cacheManager.config.clear();

    res.json({ success: true, message: 'Analytics configuration updated' });
  } catch (error) {
    console.error('Error saving analytics config:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get public analytics configuration (for frontend script)
app.get('/api/analytics-config', async (req, res) => {
  try {
    const configs = await prisma.config.findMany({
      where: {
        key: {
          in: ['GA_MEASUREMENT_ID', 'GA_ENABLED', 'GA_ANONYMIZE_IP', 'GA_COOKIE_FLAGS']
        }
      }
    });

    const configMap = configs.reduce((acc, config) => {
      acc[config.key] = config.value;
      return acc;
    }, {});

    res.json({
      gaId: configMap.GA_MEASUREMENT_ID || '',
      gaEnabled: configMap.GA_ENABLED !== 'false',
      anonymizeIp: configMap.GA_ANONYMIZE_IP !== 'false',
      cookieFlags: configMap.GA_COOKIE_FLAGS || 'SameSite=None;Secure'
    });
  } catch (error) {
    console.error('Error fetching analytics config:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== CONTACT FORM API ====================

// Submit contact form (public)
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, subject, message, phone, company } = req.body;
    
    // Get IP and user agent
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('user-agent');
    
    const contact = await submitContactForm({
      name,
      email,
      subject,
      message,
      phone,
      company,
      ipAddress,
      userAgent
    });
    
    res.json({ 
      success: true, 
      message: 'Thank you for contacting us! We\'ll get back to you soon.',
      id: contact.id
    });
  } catch (error) {
    console.error('Error submitting contact form:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all contact forms (admin only)
app.get('/api/admin/contacts', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status, priority, limit, offset } = req.query;
    
    const result = await getContactForms({
      status,
      priority,
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0
    });
    
    res.json(result);
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update contact form status (admin only)
app.patch('/api/admin/contacts/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const contact = await updateContactStatus(id, updates);
    
    res.json({ success: true, contact });
  } catch (error) {
    console.error('Error updating contact:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete contact form (admin only)
app.delete('/api/admin/contacts/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    await deleteContactForm(id);
    
    res.json({ success: true, message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Error deleting contact:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== PRICING PLANS API ====================

// Get pricing plans for a specific language (admin)
app.get('/api/admin/pricing-plans', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { language = 'en' } = req.query;
    
    console.log(`[ADMIN] Fetching pricing plans for language: ${language}`);
    
    // Fetch from PageContent where pageId='home', section='pricing', contentKey='plans'
    const pricingContent = await prisma.pageContent.findFirst({
      where: {
        pageId: 'home',
        section: 'pricing',
        contentKey: 'plans',
        language,
        isActive: true
      }
    });
    
    if (!pricingContent) {
      console.log(`[ADMIN] No pricing plans found for language: ${language}`);
      return res.json([]);
    }
    
    // Parse the JSON content
    const plans = JSON.parse(pricingContent.contentValue);
    console.log(`[ADMIN] Found ${plans.length} pricing plans for language: ${language}`);
    
    res.json(plans);
  } catch (error) {
    console.error('Error fetching pricing plans:', error);
    res.status(500).json({ error: error.message });
  }
});

// Save/Update pricing plans for a specific language (admin)
app.post('/api/admin/pricing-plans', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { plans, language = 'en' } = req.body;
    
    if (!Array.isArray(plans)) {
      return res.status(400).json({ error: 'Plans must be an array' });
    }
    
    console.log(`[ADMIN] Saving ${plans.length} pricing plans for language: ${language}`);
    
    // Use upsert to create or update the pricing plans
    const result = await prisma.pageContent.upsert({
      where: {
        pageId_section_contentKey_language: {
          pageId: 'home',
          section: 'pricing',
          contentKey: 'plans',
          language
        }
      },
      create: {
        pageId: 'home',
        section: 'pricing',
        contentKey: 'plans',
        contentValue: JSON.stringify(plans),
        contentType: 'json',
        language,
        isActive: true
      },
      update: {
        contentValue: JSON.stringify(plans),
        updatedAt: new Date()
      }
    });
    
    console.log(`[ADMIN] Successfully saved pricing plans for language: ${language}`);
    res.json({ success: true, plans });
  } catch (error) {
    console.error('Error saving pricing plans:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete a specific pricing plan from a language (admin)
app.delete('/api/admin/pricing-plans/:planId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { planId } = req.params;
    const { language = 'en' } = req.query;
    
    console.log(`[ADMIN] Deleting pricing plan ${planId} from language: ${language}`);
    
    // Fetch existing plans
    const pricingContent = await prisma.pageContent.findFirst({
      where: {
        pageId: 'home',
        section: 'pricing',
        contentKey: 'plans',
        language,
        isActive: true
      }
    });
    
    if (!pricingContent) {
      return res.status(404).json({ error: 'No pricing plans found' });
    }
    
    // Parse and filter out the plan to delete
    const plans = JSON.parse(pricingContent.contentValue);
    const filteredPlans = plans.filter(plan => plan.id !== planId);
    
    if (plans.length === filteredPlans.length) {
      return res.status(404).json({ error: 'Plan not found' });
    }
    
    // Update with filtered plans
    await prisma.pageContent.update({
      where: { id: pricingContent.id },
      data: {
        contentValue: JSON.stringify(filteredPlans),
        updatedAt: new Date()
      }
    });
    
    console.log(`[ADMIN] Successfully deleted pricing plan ${planId} from language: ${language}`);
    res.json({ success: true, message: 'Plan deleted successfully' });
  } catch (error) {
    console.error('Error deleting pricing plan:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== NEWSLETTER API ====================

// Subscribe to newsletter (public)
app.post('/api/newsletter/subscribe', async (req, res) => {
  try {
    const { email, name, source } = req.body;
    
    // Get IP and user agent
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('user-agent');
    
    const result = await subscribeToNewsletter({
      email,
      name,
      source: source || 'footer',
      ipAddress,
      userAgent
    });
    
    res.json(result);
  } catch (error) {
    console.error('Error subscribing to newsletter:', error);
    res.status(500).json({ error: error.message });
  }
});

// Unsubscribe from newsletter (public)
app.post('/api/newsletter/unsubscribe', async (req, res) => {
  try {
    const { email } = req.body;
    
    const result = await unsubscribeFromNewsletter(email);
    
    res.json(result);
  } catch (error) {
    console.error('Error unsubscribing:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get newsletter subscribers (admin only)
app.get('/api/admin/newsletter', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status, source, limit, offset } = req.query;
    
    const result = await getSubscribers({
      status,
      source,
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0
    });
    
    res.json(result);
  } catch (error) {
    console.error('Error fetching subscribers:', error);
    res.status(500).json({ error: error.message });
  }
});

// User Profile endpoints
app.get('/api/user/stats/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        email: true,
        avatarStyle: true,
        createdAt: true
      }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Get post stats
    const posts = await prisma.post.findMany({
      where: { userId }
    });
    
    const totalPosts = posts.length;
    const publishedPosts = posts.filter(p => p.status === 'published').length;
    
    // Get total credits used
    const transactions = await prisma.creditTransaction.findMany({
      where: { userId, amount: { lt: 0 } }
    });
    
    const totalCreditsUsed = Math.abs(
      transactions.reduce((sum, tx) => sum + tx.amount, 0)
    );
    
    res.json({
      ...user,
      totalPosts,
      publishedPosts,
      totalCreditsUsed,
      accountCreated: user.createdAt
    });
  } catch (error) {
    console.error('User stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/user/profile/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const { username, email, avatarStyle, currentPassword, newPassword } = req.body;
    
    const user = await prisma.user.findUnique({ where: { id: userId } });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // If changing password, verify current password
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ error: 'Current password required' });
      }
      
      // Simple password check (in production, use bcrypt)
      if (user.passwordHash !== currentPassword) {
        return res.status(401).json({ error: 'Current password incorrect' });
      }
      
      if (newPassword.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' });
      }
    }
    
    // Check if username is taken (if changing)
    if (username && username !== user.username) {
      const existingUser = await prisma.user.findUnique({
        where: { username }
      });
      
      if (existingUser) {
        return res.status(400).json({ error: 'Username already taken' });
      }
    }
    
    // Update user
    const updateData = {};
    if (username) updateData.username = username;
    if (email !== undefined) updateData.email = email;
    if (avatarStyle) updateData.avatarStyle = avatarStyle;
    if (newPassword) updateData.passwordHash = newPassword;
    
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        plan: true,
        credits: true,
        maxCredits: true,
        avatarStyle: true
      }
    });
    
    res.json(updatedUser);
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ========================================
// MEDIA LIBRARY ENDPOINTS
// ========================================

// Get all media assets for a user
app.get('/api/media', authenticateToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const skip = parseInt(req.query.skip) || 0;
    
    const assets = await prisma.mediaAsset.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: skip
    });
    
    res.json({ assets });
  } catch (error) {
    console.error('Error fetching media:', error);
    res.status(500).json({ error: error.message });
  }
});

// Upload media file
app.post('/api/media/upload', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    const type = req.body.type || (req.file.mimetype.startsWith('video/') ? 'video' : 'image');
    const userId = req.user.id;

    // Determine credit cost based on media type
    const isVideo = type === 'video' || req.file.mimetype.startsWith('video/');
    const creditCost = isVideo ? 15 : 10; // Videos cost more than images
    const action = isVideo ? 'upload_video' : 'upload_image';
    const description = isVideo 
      ? `Uploaded video: ${req.file.originalname}` 
      : `Uploaded image: ${req.file.originalname}`;

    // Check if user has enough credits
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.credits < creditCost) {
      return res.status(400).json({ 
        error: 'Insufficient credits', 
        required: creditCost,
        available: user.credits,
        mediaType: isVideo ? 'video' : 'image'
      });
    }

    try {
      // Create media asset and deduct credits in a transaction
      const balanceBefore = user.credits;
      const balanceAfter = user.credits - creditCost;

      const result = await prisma.$transaction([
        prisma.mediaAsset.create({
          data: {
            userId: userId,
            filename: req.file.originalname,
            url: fileUrl,
            type,
            mimeType: req.file.mimetype,
            size: req.file.size,
            source: 'upload'
          }
        }),
        prisma.user.update({
          where: { id: userId },
          data: { credits: balanceAfter }
        }),
        prisma.creditTransaction.create({
          data: {
            userId,
            amount: -creditCost,
            action,
            description,
            balanceBefore,
            balanceAfter
          }
        })
      ]);

      const asset = result[0];
      console.log(`✅ ${isVideo ? 'Video' : 'Image'} uploaded successfully. Deducted ${creditCost} credits from user ${userId}. New balance: ${balanceAfter}`);

      res.json({ 
        asset,
        credits: balanceAfter,
        creditCost,
        mediaType: isVideo ? 'video' : 'image'
      });
    } catch (uploadError) {
      console.error('❌ Media upload failed, no credits deducted:', uploadError);
      // Clean up uploaded file if database operation failed
      try {
        const fs = await import('fs');
        const path = await import('path');
        const filePath = path.join(process.cwd(), 'uploads', req.file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log('🗑️ Cleaned up uploaded file due to database error');
        }
      } catch (cleanupError) {
        console.warn('Warning: Failed to cleanup uploaded file:', cleanupError.message);
      }
      
      throw uploadError;
    }

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Search Unsplash
app.get('/api/media/unsplash/search', authenticateToken, async (req, res) => {
  try {
    const query = req.query.query || 'business';
    const unsplashAccessKey = process.env.UNSPLASH_ACCESS_KEY;

    if (!unsplashAccessKey) {
      return res.status(500).json({ error: 'Unsplash API key not configured' });
    }

    const response = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=20`,
      {
        headers: {
          'Authorization': `Client-ID ${unsplashAccessKey}`
        }
      }
    );

    if (!response.ok) {
      throw new Error('Unsplash API error');
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Unsplash search error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Import from Unsplash
app.post('/api/media/unsplash/import', authenticateToken, async (req, res) => {
  try {
    const { photoId, url, thumbnailUrl, width, height, filename, sourceUrl } = req.body;

    const asset = await prisma.mediaAsset.create({
      data: {
        userId: req.user.id,
        filename: filename || `unsplash-${photoId}`,
        url,
        thumbnailUrl,
        type: 'image',
        mimeType: 'image/jpeg',
        size: 0, // Unsplash doesn't provide file size
        width,
        height,
        source: 'unsplash',
        sourceId: photoId,
        sourceUrl
      }
    });

    res.json({ asset });
  } catch (error) {
    console.error('Unsplash import error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete media asset
app.delete('/api/media/:id', authenticateToken, async (req, res) => {
  try {
    const asset = await prisma.mediaAsset.findUnique({
      where: { id: req.params.id }
    });

    if (!asset || asset.userId !== req.user.id) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    // Delete file from disk if it's an upload
    if (asset.source === 'upload' && asset.url.startsWith('/uploads/')) {
      const filePath = path.join(process.cwd(), asset.url);
      try {
        await fs.unlink(filePath);
      } catch (err) {
        console.error('File deletion error:', err);
      }
    }

    await prisma.mediaAsset.delete({
      where: { id: req.params.id }
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update tags
app.patch('/api/media/:id/tags', authenticateToken, async (req, res) => {
  try {
    const { tags } = req.body;

    const asset = await prisma.mediaAsset.findUnique({
      where: { id: req.params.id }
    });

    if (!asset || asset.userId !== req.user.id) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    const updated = await prisma.mediaAsset.update({
      where: { id: req.params.id },
      data: { tags }
    });

    res.json({ asset: updated });
  } catch (error) {
    console.error('Tag update error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Track asset usage
app.patch('/api/media/:id/use', authenticateToken, async (req, res) => {
  try {
    const asset = await prisma.mediaAsset.findUnique({
      where: { id: req.params.id }
    });

    if (!asset || asset.userId !== req.user.id) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    const updated = await prisma.mediaAsset.update({
      where: { id: req.params.id },
      data: {
        usageCount: { increment: 1 },
        lastUsedAt: new Date()
      }
    });

    res.json({ asset: updated });
  } catch (error) {
    console.error('Usage tracking error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Serve static files (public folder)
app.use(express.static(path.join(process.cwd(), 'public')));

// Serve uploaded files
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Export the app for Vercel serverless
export default app;

// Only start server if not in Vercel serverless environment
if (process.env.VERCEL !== '1') {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}
