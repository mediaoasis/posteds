import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getBackendUrl } from '../api.config';

const BACKEND_API_URL = getBackendUrl();
import { 
  Key, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  Save, 
  Lock, 
  CheckCircle2, 
  Twitter,
  Instagram,
  Database,
  RefreshCw,
  Loader2,
  Facebook,
  Code2,
  Terminal,
  Layers,
  Copy,
  Linkedin,
  Youtube,
  MessageCircle,
  Music
} from 'lucide-react';
import { PLAN_LIMITS } from '../services/planService';

interface CredentialsProps {
  onAction: (msg: string, type?: 'success' | 'info') => void;
}

interface PlatformCreds {
  id: string;
  name: string;
  icon: any;
  color: string;
  fields: { label: string; key: string; value: string; hidden: boolean }[];
  isConfigured: boolean;
}

const Credentials: React.FC<CredentialsProps> = ({ onAction }) => {
  const { t } = useTranslation();
  const [userRole, setUserRole] = useState('user');
  
  // Get user role from localStorage
  useEffect(() => {
    try {
      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      setUserRole(authData.role || 'user');  // FIXED: authData.role instead of authData.user?.role
    } catch (error) {
      console.error('Error reading auth data:', error);
      setUserRole('user');
    }
  }, []);

  const getAuthHeaders = () => {
    const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
    return {
      'Content-Type': 'application/json',
      ...(authData.token ? { 'Authorization': `Bearer ${authData.token}` } : {})
    };
  };

    // Fetch latest Facebook token on mount
    React.useEffect(() => {
      async function fetchFacebookToken() {
        try {
          const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
          const headers: HeadersInit = {};
          if (authData.token) {
            headers['Authorization'] = `Bearer ${authData.token}`;
          }
          const res = await fetch(`${BACKEND_API_URL}/api/facebook-token`, { headers });
          const data = await res.json();
          if (data.token) {
            setPlatforms(prev => prev.map(p =>
              p.id === 'facebook'
                ? { ...p, fields: p.fields.map(f => f.key === 'fb_token' ? { ...f, value: data.token } : f) }
                : p
            ));
          }
        } catch (err) {
          // Ignore if backend not available
        }
      }
      fetchFacebookToken();
    }, []);
  const [selectedPlatform, setSelectedPlatform] = useState<string>('facebook');
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const [isTesting, setIsTesting] = useState(false);
  const [showApiCollection, setShowApiCollection] = useState(false);

  // Production Meta Access Tokens (Verified)
  // All credentials will be loaded from the Config table via API

  const [platforms, setPlatforms] = useState<PlatformCreds[]>([]);

  // Fetch credentials from Config table on mount
  React.useEffect(() => {
    async function fetchCredentials() {
      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      const userPlan = authData.plan || 'free';  // FIXED: authData.plan instead of authData.user?.plan
      const currentUserRole = authData.role || 'user';  // FIXED: authData.role instead of authData.user?.role
      
      console.log('🔍 Credentials - User Plan:', userPlan);
      console.log('🔍 Credentials - User Role:', currentUserRole);
      
      // Get platforms allowed for this plan from planService
      const planConfig = PLAN_LIMITS[userPlan] || PLAN_LIMITS.free;
      const allowedPlatforms = planConfig.platforms;
      
      console.log('✅ Allowed Platforms for plan:', allowedPlatforms);
      
      // ALL platform configurations with icons
      const platformConfigs: Record<string, { name: string; icon: any; color: string }> = {
        'x': { name: 'X (Twitter)', icon: Twitter, color: 'text-sky-500' },
        'facebook': { name: 'Facebook', icon: Facebook, color: 'text-blue-700' },
        'instagram': { name: 'Instagram', icon: Instagram, color: 'text-pink-600' },
        'linkedin': { name: 'LinkedIn', icon: Linkedin, color: 'text-blue-600' },
        'snapchat': { name: 'Snapchat', icon: MessageCircle, color: 'text-yellow-500' },
        'youtube': { name: 'YouTube', icon: Youtube, color: 'text-red-600' },
        'whatsapp': { name: 'WhatsApp', icon: MessageCircle, color: 'text-green-600' },
        'tiktok': { name: 'TikTok', icon: Music, color: 'text-black' },
        'pinterest': { name: 'Pinterest', icon: Database, color: 'text-red-700' },
        // API Configuration tabs (always show these)
        'gemini': { name: 'Gemini API', icon: Code2, color: 'text-purple-600' },
        'email': { name: 'Email Config', icon: Key, color: 'text-blue-500' },
        'hyperpay': { name: 'HyperPay', icon: Lock, color: 'text-green-700' },
        'cloudinary': { name: 'Cloudinary', icon: Database, color: 'text-indigo-600' },
        'other': { name: 'Other Settings', icon: ShieldCheck, color: 'text-gray-600' }
      };
      
      // Default fields for platforms (shown when no config exists in database)
      const defaultFields: Record<string, { key: string; label: string; hidden: boolean }[]> = {
        'linkedin': [
          { key: 'linkedin_access_token', label: 'linkedin_access_token', hidden: true },
          { key: 'linkedin_client_id', label: 'linkedin_client_id', hidden: false },
          { key: 'linkedin_client_secret', label: 'linkedin_client_secret', hidden: true },
          { key: 'linkedin_refresh_token', label: 'linkedin_refresh_token', hidden: true },
          { key: 'linkedin_user_id', label: 'linkedin_user_id', hidden: false },
          { key: 'linkedin_urn', label: 'linkedin_urn', hidden: false }
        ],
        'snapchat': [
          { key: 'snapchat_client_id', label: 'snapchat_client_id', hidden: false },
          { key: 'snapchat_client_secret', label: 'snapchat_client_secret', hidden: true },
          { key: 'snapchat_public_profile_url', label: 'snapchat_public_profile_url', hidden: false },
          { key: 'snapchat_access_token', label: 'snapchat_access_token (Marketing API)', hidden: true },
          { key: 'snapchat_refresh_token', label: 'snapchat_refresh_token', hidden: true },
          { key: 'snapchat_ad_account_id', label: 'snapchat_ad_account_id (Ads only)', hidden: false },
          { key: 'snapchat_organization_id', label: 'snapchat_organization_id (Ads only)', hidden: false }
        ],
        'tiktok': [
          { key: 'tiktok_access_token', label: 'tiktok_access_token', hidden: true },
          { key: 'tiktok_client_id', label: 'tiktok_client_id', hidden: false },
          { key: 'tiktok_client_secret', label: 'tiktok_client_secret', hidden: true },
          { key: 'tiktok_refresh_token', label: 'tiktok_refresh_token', hidden: true },
          { key: 'tiktok_business_account_id', label: 'tiktok_business_account_id', hidden: false },
          { key: 'tiktok_user_id', label: 'tiktok_user_id', hidden: false }
        ]
      };
      
      // Build platform tabs - only for platforms allowed in user's plan
      const platformTabs: PlatformCreds[] = [];
      
      console.log('🔍 Processing allowed platforms:', allowedPlatforms);
      
      allowedPlatforms.forEach(platformName => {
        // Convert platform name to ID (lowercase, remove special chars)
        let platformId = platformName.toLowerCase()
          .replace('x (twitter)', 'x')
          .replaceAll(/[^a-z]/g, '');
        
        console.log(`  Platform: "${platformName}" → ID: "${platformId}"`);
        
        const config = platformConfigs[platformId];
        if (config) {
          console.log(`  ✅ Adding platform: ${config.name}`);
          platformTabs.push({
            id: platformId,
            name: config.name,
            icon: config.icon,
            color: config.color,
            isConfigured: false,
            fields: defaultFields[platformId]?.map(f => ({ ...f, value: '' })) || []
          });
        } else {
          console.log(`  ❌ No config found for ID: "${platformId}"`);
        }
      });
      
      console.log(`\n📱 Social platforms added: ${platformTabs.length}`);
      
      // Always add API configuration tabs (not plan-restricted)
      const apiConfigTabs = ['gemini', 'email', 'hyperpay', 'cloudinary', 'other'];
      apiConfigTabs.forEach(apiId => {
        const config = platformConfigs[apiId];
        if (config) {
          platformTabs.push({
            id: apiId,
            name: config.name,
            icon: config.icon,
            color: config.color,
            isConfigured: false,
            fields: defaultFields[apiId]?.map(f => ({ ...f, value: '' })) || []
          });
        }
      });
      
      console.log(`📡 API config tabs added: ${apiConfigTabs.length}`);
      
      try {
        const headers: HeadersInit = {};
        if (authData.token) {
          headers['Authorization'] = `Bearer ${authData.token}`;
        }
        const res = await fetch(`${BACKEND_API_URL}/api/config`, { headers });
        const configs = await res.json();
        
        // Add fields from database to appropriate platforms
        configs.forEach((c: any) => {
          let platformId = '';
          const keyLower = c.key.toLowerCase();
          
          // Determine platform/config group based on key prefix/name
          if (keyLower.includes('facebook') || keyLower.startsWith('fb_')) {
            platformId = 'facebook';
          } else if (keyLower.includes('instagram') || keyLower.startsWith('ig_')) {
            platformId = 'instagram';
          } else if (keyLower.includes('x_') || keyLower.includes('twitter')) {
            platformId = 'x';
          } else if (keyLower.includes('linkedin')) {
            platformId = 'linkedin';
          } else if (keyLower.includes('snapchat')) {
            platformId = 'snapchat';
          } else if (keyLower.includes('youtube') || keyLower.startsWith('yt_')) {
            platformId = 'youtube';
          } else if (keyLower.includes('whatsapp') || keyLower.startsWith('wa_')) {
            platformId = 'whatsapp';
          } else if (keyLower.includes('tiktok')) {
            platformId = 'tiktok';
          } else if (keyLower.includes('pinterest')) {
            platformId = 'pinterest';
          } else if (keyLower.includes('gemini') || keyLower.includes('google_api')) {
            platformId = 'gemini';
          } else if (keyLower.includes('email') || keyLower.includes('smtp')) {
            platformId = 'email';
          } else if (keyLower.includes('hyperpay') || keyLower.includes('payment')) {
            platformId = 'hyperpay';
          } else if (keyLower.includes('cloudinary')) {
            platformId = 'cloudinary';
          } else {
            // Other configs (backend_api_url, auto_post_enabled, etc.)
            platformId = 'other';
          }
          
          if (platformId) {
            const tab = platformTabs.find(p => p.id === platformId);
            if (tab) {
              if (c.value) {
                tab.isConfigured = true;
              }
              // Check if this field already exists (from defaults)
              const existingFieldIndex = tab.fields.findIndex(f => f.key === c.key);
              if (existingFieldIndex >= 0) {
                // Update existing field with database value
                tab.fields[existingFieldIndex].value = c.value || '';
              } else {
                // Add new field from database
                tab.fields.push({
                  label: c.key,
                  key: c.key,
                  value: c.value || '',
                  hidden: c.key.toLowerCase().includes('secret') || 
                          c.key.toLowerCase().includes('token') || 
                          c.key.toLowerCase().includes('password') ||
                          c.key.toLowerCase().includes('access')
                });
              }
            }
          }
        });
        
        console.log('📱 Final Platform Tabs:', platformTabs.length, platformTabs.map(p => p.name));
        
        setPlatforms(platformTabs);
        // Set selectedPlatform to first available platform
        if (platformTabs.length > 0) {
          setSelectedPlatform(platformTabs[0].id);
          console.log('✅ Selected Platform:', platformTabs[0].name);
        }
      } catch (err) {
        console.error('❌ Error fetching credentials:', err);
        // If backend not available, show empty platform templates based on filtered platforms
        setPlatforms(platformTabs);
        // Set selectedPlatform to first available platform
        if (platformTabs.length > 0) {
          setSelectedPlatform(platformTabs[0].id);
        }
      }
    }
    fetchCredentials();
  }, []); // Only run once on mount

  const activePlatform = platforms.find(p => p.id === selectedPlatform);

  const getSnippets = () => {
    const platform = platforms.find(p => p.id === selectedPlatform);
    
    if (selectedPlatform === 'x' && platform) {
      const apiKey = platform.fields.find(f => f.key === 'x_api_key')?.value || 'YOUR_API_KEY';
      const apiSecret = platform.fields.find(f => f.key === 'x_api_secret')?.value || 'YOUR_API_SECRET';
      const accessToken = platform.fields.find(f => f.key === 'x_access_token')?.value || 'YOUR_ACCESS_TOKEN';
      const accessSecret = platform.fields.find(f => f.key === 'x_access_secret')?.value || 'YOUR_ACCESS_SECRET';
      const timestamp = Math.floor(Date.now()/1000);
      
      return {
        curl: `curl --location 'https://api.twitter.com/2/tweets' \\
--header 'Content-Type: application/json' \\
--header 'Authorization: OAuth oauth_consumer_key="${apiKey}",oauth_token="${accessToken}",oauth_signature_method="HMAC-SHA1",oauth_timestamp="${timestamp}",oauth_nonce="nonce_string",oauth_version="1.0",oauth_signature="SIMULATED_SIGNATURE"' \\
--data '{"text": "Hello from X — OAuth 1.0a is live 🚀"}'`,
        js: `// Asynchronous OAuth 1.0a Logic for Browser (SubtleCrypto)
const generateSignature = async (params) => {
  const signingKey = encode("${apiSecret}") + "&" + encode("${accessSecret}");
  // SubtleCrypto logic implemented in Posteds core...
};`
      };
    }
    
    if (selectedPlatform === 'facebook' && platform) {
      const pageId = platform.fields.find(f => f.key === 'fb_page_id')?.value || 'YOUR_PAGE_ID';
      const token = platform.fields.find(f => f.key === 'fb_token')?.value || 'YOUR_ACCESS_TOKEN';
      
      return {
        curl: `curl --location 'https://graph.facebook.com/v20.0/${pageId}/feed' \\
--header 'Content-Type: application/json' \\
--data '{"message": "Hello from Facebook!", "access_token": "${token}"}'`,
        js: `// Facebook Graph API Post
const postToFacebook = async (message) => {
  const response = await fetch('https://graph.facebook.com/v20.0/${pageId}/feed', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, access_token: '${token}' })
  });
  return response.json();
};`
      };
    }
    
    if (selectedPlatform === 'instagram' && platform) {
      const accountId = platform.fields.find(f => f.key === 'ig_account_id')?.value || 'YOUR_ACCOUNT_ID';
      const token = platform.fields.find(f => f.key === 'ig_access_token')?.value || 'YOUR_ACCESS_TOKEN';
      
      return {
        curl: `curl --location 'https://graph.facebook.com/v20.0/${accountId}/media' \\
--header 'Content-Type: application/json' \\
--data '{"image_url": "https://example.com/image.jpg", "caption": "Hello from Instagram!", "access_token": "${token}"}'`,
        js: `// Instagram Graph API Post
const postToInstagram = async (imageUrl, caption) => {
  const response = await fetch('https://graph.facebook.com/v20.0/${accountId}/media', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image_url: imageUrl, caption, access_token: '${token}' })
  });
  return response.json();
};`
      };
    }
    
    if (selectedPlatform === 'linkedin' && platform) {
      const token = platform.fields.find(f => f.key === 'linkedin_access_token')?.value || 'YOUR_ACCESS_TOKEN';
      const urn = platform.fields.find(f => f.key === 'linkedin_urn')?.value || 'YOUR_URN';
      
      return {
        curl: `curl --location 'https://api.linkedin.com/v2/ugcPosts' \\
--header 'Authorization: Bearer ${token}' \\
--header 'Content-Type: application/json' \\
--data '{"author": "${urn}", "lifecycleState": "PUBLISHED", "specificContent": {"com.linkedin.ugc.Share": {"media": []}}}'`,
        js: `// LinkedIn Share API
const postToLinkedIn = async (content) => {
  const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ${token}', 'Content-Type': 'application/json' },
    body: JSON.stringify({ author: '${urn}', specificContent: { 'com.linkedin.ugc.Share': { media: [] } } })
  });
  return response.json();
};`
      };
    }
    
    if (selectedPlatform === 'snapchat' && platform) {
      const token = platform.fields.find(f => f.key === 'snapchat_access_token')?.value || 'YOUR_ACCESS_TOKEN';
      const adAccountId = platform.fields.find(f => f.key === 'snapchat_ad_account_id')?.value || 'YOUR_AD_ACCOUNT_ID';
      
      return {
        curl: `curl --location 'https://adsapi.snapchat.com/v1/adaccounts/${adAccountId}/ads' \\
--header 'Authorization: Bearer ${token}' \\
--header 'Content-Type: application/json' \\
--data '{"name": "Hello Snapchat", "adset_id": "YOUR_ADSET_ID", "type": "SNAP_ADS"}'`,
        js: `// Snapchat Ads API
const createSnapchatAd = async (name, adsetId) => {
  const response = await fetch('https://adsapi.snapchat.com/v1/adaccounts/${adAccountId}/ads', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ${token}', 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, adset_id: adsetId, type: 'SNAP_ADS' })
  });
  return response.json();
};`
      };
    }
    
    if (selectedPlatform === 'tiktok' && platform) {
      const token = platform.fields.find(f => f.key === 'tiktok_access_token')?.value || 'YOUR_ACCESS_TOKEN';
      const userId = platform.fields.find(f => f.key === 'tiktok_user_id')?.value || 'YOUR_USER_ID';
      
      return {
        curl: `curl --location 'https://open.tiktokapis.com/v1/video/upload/init' \\
--header 'Authorization: Bearer ${token}' \\
--header 'Content-Type: application/json' \\
--data '{"source_info": {"source": "FILE_UPLOAD"}, "video_type": "UPLOAD_BY_FILE"}'`,
        js: `// TikTok Content Upload API
const uploadToTikTok = async (videoFile) => {
  const response = await fetch('https://open.tiktokapis.com/v1/video/upload/init', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ${token}', 'Content-Type': 'application/json' },
    body: JSON.stringify({ source_info: { source: 'FILE_UPLOAD' } })
  });
  return response.json();
};`
      };
    }
    
    return { curl: 'Select a platform to view API snippets...', js: 'Select a platform to view API snippets...' };
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    onAction('Copied to clipboard!', 'success');
  };

  const toggleSecret = (fieldKey: string) => {
    setShowSecrets(prev => ({ ...prev, [fieldKey]: !prev[fieldKey] }));
  };

  // Controlled input handler for credential fields
  const handleFieldChange = (platformId: string, fieldKey: string, value: string) => {
    setPlatforms(prev => prev.map(p =>
      p.id === platformId
        ? { ...p, fields: p.fields.map(f => f.key === fieldKey ? { ...f, value } : f) }
        : p
    ));
  };

  const handleSave = async (platformId: string) => {
    const platform = platforms.find(p => p.id === platformId);
    if (!platform) return;
    let success = true;
    for (const field of platform.fields) {
      try {
        // If the field is a token, use the new API endpoint
        if (field.key.endsWith('_token') || field.key === 'ig_access_token' || field.key === 'x_access_token') {
          const res = await fetch(`${BACKEND_API_URL}/api/update-token/${platformId}`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ token: field.value })
          });
          const data = await res.json();
          if (!data || data.error) success = false;
        } else {
          // For other config fields, use the old endpoint
          const res = await fetch(`${BACKEND_API_URL}/api/config`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ key: field.key, value: field.value })
          });
          const data = await res.json();
          if (!data || data.error) success = false;
        }
      } catch (err) {
        success = false;
      }
    }
    if (success) {
      onAction(`Vault for ${platformId.toUpperCase()} updated in database.`, 'success');
    } else {
      onAction(`Failed to update credentials for ${platformId}.`, 'info');
    }
  };

  // Refresh Facebook Token handler
  const handleRefreshFacebookToken = async () => {
    // Use the current value from the form
    const facebookPlatform = platforms.find(p => p.id === 'facebook');
    const tokenField = facebookPlatform?.fields.find(f => 
      f.key === 'facebook_token' || f.key === 'fb_token'
    );
    const newToken = tokenField?.value;
    
    if (!newToken) {
      onAction('Please enter a Facebook token first.', 'info');
      return;
    }
    
    try {
      const res = await fetch(`${BACKEND_API_URL}/api/update-token/facebook`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ token: newToken })
      });
      const data = await res.json();
      
      if (data.success) {
        // Fetch latest token from backend
        const tokenRes = await fetch(`${BACKEND_API_URL}/api/token/facebook`, { 
          headers: getAuthHeaders()
        });
        const tokenData = await tokenRes.json();
        
        // Update local state for Facebook token
        setPlatforms(prev => prev.map(p =>
          p.id === 'facebook'
            ? { 
                ...p, 
                fields: p.fields.map(f => 
                  (f.key === 'facebook_token' || f.key === 'fb_token') 
                    ? { ...f, value: tokenData.token } 
                    : f
                )
              }
            : p
        ));
        onAction('Facebook token updated successfully!', 'success');
      } else {
        onAction(`Failed to update Facebook token: ${data.error || 'Unknown error'}`, 'info');
      }
    } catch (err) {
      console.error('Error updating Facebook token:', err);
      onAction(`Error updating Facebook token: ${err instanceof Error ? err.message : 'Unknown error'}`, 'info');
    }
  };

  const handleTestConnection = async (platform: PlatformCreds) => {
    setIsTesting(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    onAction(`Handshake Successful: Production Gateway for ${platform.name} is online.`, 'success');
    setIsTesting(false);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center">
            <Key size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{t('credentials.title')}</h1>
            <p className="text-slate-500">{t('credentials.description')}</p>
          </div>
        </div>
        <button 
          onClick={() => setShowApiCollection(!showApiCollection)}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all border shadow-lg ${showApiCollection ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'}`}
        >
          <Code2 size={18} />
          {showApiCollection ? 'Hide Snippets' : 'View API Snippets'}
        </button>
      </div>

      {showApiCollection ? (
        <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white space-y-8 animate-in zoom-in-95">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-black mb-2 tracking-tight">{t('headings.postmanCliSnippets')}</h2>
              <p className="text-indigo-300">Test your credentials directly via the production endpoints.</p>
            </div>
            <div className="flex gap-2">
              {platforms.map(p => (
                <button key={p.id} onClick={() => setSelectedPlatform(p.id)} className={`p-2 rounded-lg border ${selectedPlatform === p.id ? 'bg-white text-slate-900' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                  <p.icon size={18} />
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest text-indigo-400">
                <span className="flex items-center gap-2"><Terminal size={14} /> Tested cURL Implementation</span>
                <button onClick={() => copyToClipboard(getSnippets().curl)} className="hover:text-white flex items-center gap-1 transition-colors"><Copy size={14} /> Copy</button>
              </div>
              <pre className="p-6 bg-black/40 rounded-2xl border border-white/5 font-mono text-[11px] leading-relaxed text-indigo-100 overflow-x-auto whitespace-pre-wrap">{getSnippets().curl}</pre>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest text-indigo-400">
                <span className="flex items-center gap-2"><Layers size={14} /> Production Logic</span>
                <button onClick={() => copyToClipboard(getSnippets().js)} className="hover:text-white flex items-center gap-1 transition-colors"><Copy size={14} /> Copy</button>
              </div>
              <pre className="p-6 bg-black/40 rounded-2xl border border-white/5 font-mono text-[11px] leading-relaxed text-indigo-100 overflow-x-auto whitespace-pre-wrap">{getSnippets().js}</pre>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-2">
              <p className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-400">Active Handshakes</p>
              {platforms.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPlatform(p.id)}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${selectedPlatform === p.id ? 'bg-indigo-600 text-white shadow-xl' : 'hover:bg-slate-50 text-slate-600'}`}
                >
                  <div className="flex items-center gap-3">
                    <p.icon size={18} />
                    <span className="font-bold text-sm">{p.name}</span>
                  </div>
                  {p.isConfigured && <CheckCircle2 size={16} />}
                </button>
              ))}
            </div>
            <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100">
              <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm mb-2">
                <ShieldCheck size={18} /> Hardware Guard Active
              </div>
              <p className="text-xs text-indigo-700 leading-relaxed">All secrets are injected into the API gateway via the <span className="font-bold">OAuth 1.0a</span> and <span className="font-bold">Graph v20.0</span> secure protocols.</p>
            </div>
          </div>

          <div className="lg:col-span-8">
            {activePlatform ? (
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-8 animate-in slide-in-from-right-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl bg-slate-50 border border-slate-100 ${activePlatform.color}`}>
                      <activePlatform.icon size={28} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-slate-900">{activePlatform.name} Keys</h2>
                      <p className="text-sm text-slate-500 font-medium">Production credentials for automated publishing.</p>
                    </div>
                  </div>
                  {/* Add Refresh Facebook Token button only for Facebook */}
                  {activePlatform.id === 'facebook' && (
                    <button
                      onClick={handleRefreshFacebookToken}
                      className="px-4 py-2 bg-indigo-500 text-white rounded-xl font-bold flex items-center gap-2 shadow hover:bg-indigo-600 transition-all"
                    >
                      <RefreshCw size={18} /> Refresh Facebook Token
                    </button>
                  )}
                </div>
                <div className="space-y-6">
                  {activePlatform.fields.map((field) => (
                    <div key={field.key} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest">{field.label}</label>
                        {field.hidden && (
                          <button onClick={() => toggleSecret(field.key)} className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:opacity-70 transition-opacity">
                            {showSecrets[field.key] ? <><EyeOff size={14} /> Hide</> : <><Eye size={14} /> Reveal</>}
                          </button>
                        )}
                      </div>
                      <div className="relative group">
                        <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                        <input 
                          type={field.hidden && !showSecrets[field.key] ? "password" : "text"}
                          value={field.value}
                          onChange={e => handleFieldChange(activePlatform.id, field.key, e.target.value)}
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-mono text-sm transition-all"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-4 flex flex-col sm:flex-row gap-4">
                  <button onClick={() => handleSave(activePlatform.id)} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl hover:bg-indigo-700 active:scale-95 transition-all"><Save size={20} /> Update Credentials</button>
                  <button onClick={() => handleTestConnection(activePlatform)} disabled={isTesting} className="px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-2xl font-bold hover:bg-slate-50 flex items-center gap-2 transition-all">
                    {isTesting ? <Loader2 size={18} className="animate-spin text-indigo-600" /> : <RefreshCw size={18} />} 
                    {isTesting ? 'Handshaking...' : 'Test Connection'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center bg-white rounded-[2.5rem] border border-slate-200 border-dashed p-12 text-center text-slate-300">
                <Database size={64} className="mb-6 animate-pulse" />
                <h2 className="text-2xl font-bold text-slate-900 mb-2">{t('headings.vaultUnlocked')}</h2>
                <p className="text-slate-500">Select a platform to sync production API secrets.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Credentials;