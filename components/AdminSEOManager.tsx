import React, { useState, useEffect } from 'react';
import { Search, Save, Globe, Image, Twitter, Facebook, AlertCircle, CheckCircle, Loader2, FileText } from 'lucide-react';

interface PageSEO {
  pageId: string;
  pageName: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  seoOgImage: string;
  seoOgType: string;
  seoTwitterCard: string;
  seoNoindex: boolean;
}

const PAGES = [
  { id: 'home', name: 'Home Page' },
  { id: 'about', name: 'About Us' },
  { id: 'pricing', name: 'Pricing' },
  { id: 'features', name: 'Features' },
  { id: 'contact', name: 'Contact Us' },
  { id: 'faq', name: 'FAQ' },
  { id: 'languages', name: 'Language Support' },
  { id: 'terms', name: 'Terms of Service' },
  { id: 'privacy', name: 'Privacy Policy' },
  { id: 'cookies', name: 'Cookie Policy' },
  { id: 'gdpr', name: 'GDPR Compliance' },
  { id: 'acceptable-use', name: 'Acceptable Use Policy' },
  { id: 'security', name: 'Security Policy' },
  { id: 'login', name: 'Login Page' },
  { id: 'signup', name: 'Sign Up Page' },
  { id: 'dashboard', name: 'Dashboard' },
  { id: 'brand-dna', name: 'Brand DNA' },
  { id: 'content-strategist', name: 'Content Strategist' },
  { id: 'content-engine', name: 'Content Engine' },
  { id: 'calendar', name: 'Content Calendar' },
  { id: 'media', name: 'Media Library' },
  { id: 'analytics', name: 'Analytics' },
  { id: 'monetization', name: 'Monetization' },
  { id: 'connections', name: 'Social Connections' },
  { id: 'profile', name: 'Profile Settings' },
  { id: 'credits', name: 'Credits Management' },
  { id: 'blog', name: 'Blog' },
  { id: 'careers', name: 'Careers' },
  { id: 'press', name: 'Press & Media' },
  { id: 'help', name: 'Help Center' },
  { id: 'docs', name: 'Documentation' },
  { id: 'tutorials', name: 'Tutorials' },
  { id: 'partners', name: 'Partners' },
  { id: 'affiliates', name: 'Affiliate Program' },
  { id: 'community', name: 'Community' },
  { id: 'case-studies', name: 'Case Studies' }
];

const AdminSEOManager: React.FC = () => {
  const [selectedPage, setSelectedPage] = useState('home');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [seoData, setSeoData] = useState<PageSEO>({
    pageId: '',
    pageName: '',
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
    seoOgImage: '/og-image.png',
    seoOgType: 'website',
    seoTwitterCard: 'summary_large_image',
    seoNoindex: false
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const LANGUAGES = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' },
    { code: 'es', name: 'Español', flag: '🇪🇸' }
  ];

  useEffect(() => {
    fetchSEOData();
  }, [selectedPage, selectedLanguage]);

  const fetchSEOData = async () => {
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      const response = await fetch(`/api/admin/seo/${selectedPage}?language=${selectedLanguage}`, {
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('posteds_auth') || '{}').token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const pageName = PAGES.find(p => p.id === selectedPage)?.name || '';
        
        setSeoData({
          pageId: selectedPage,
          pageName,
          seoTitle: data.seoTitle || '',
          seoDescription: data.seoDescription || '',
          seoKeywords: data.seoKeywords || '',
          seoOgImage: data.seoOgImage || '/og-image.png',
          seoOgType: data.seoOgType || 'website',
          seoTwitterCard: data.seoTwitterCard || 'summary_large_image',
          seoNoindex: data.seoNoindex || false
        });
      } else {
        // Page doesn't have SEO data yet, use defaults
        const pageName = PAGES.find(p => p.id === selectedPage)?.name || '';
        setSeoData({
          pageId: selectedPage,
          pageName,
          seoTitle: '',
          seoDescription: '',
          seoKeywords: '',
          seoOgImage: '/og-image.png',
          seoOgType: 'website',
          seoTwitterCard: 'summary_large_image',
          seoNoindex: false
        });
      }
    } catch (error) {
      console.error('Failed to fetch SEO data:', error);
      setMessage({ type: 'error', text: 'Failed to load SEO data' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch(`/api/admin/seo/${selectedPage}?language=${selectedLanguage}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('posteds_auth') || '{}').token}`
        },
        body: JSON.stringify({ ...seoData, language: selectedLanguage })
      });

      if (response.ok) {
        setMessage({ type: 'success', text: '✅ SEO settings saved successfully!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.error || 'Failed to save SEO settings' });
      }
    } catch (error) {
      console.error('Failed to save SEO:', error);
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: keyof PageSEO, value: string | boolean) => {
    setSeoData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Search className="w-8 h-8 text-purple-600" />
            <h1 className="text-3xl font-bold text-gray-900">SEO Management</h1>
          </div>
          <p className="text-gray-600">Configure SEO meta tags for each page to improve search engine visibility</p>
        </div>

        {/* Page & Language Selectors */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Page Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Page</label>
              <select
                value={selectedPage}
                onChange={(e) => setSelectedPage(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {PAGES.map(page => (
                  <option key={page.id} value={page.id}>{page.name}</option>
                ))}
              </select>
            </div>

            {/* Language Selector */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Globe className="w-4 h-4" />
                Language
              </label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {LANGUAGES.map(lang => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
              <p className="text-sm text-gray-500 mt-1">
                Manage SEO tags for {LANGUAGES.find(l => l.code === selectedLanguage)?.name}
              </p>
            </div>
          </div>
        </div>

        {/* SEO Form */}
        {loading ? (
          <div className="bg-white rounded-xl shadow-lg p-12 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="space-y-6">
              {/* Title */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Globe className="w-4 h-4" />
                  Page Title (Title Tag)
                </label>
                <input
                  type="text"
                  value={seoData.seoTitle}
                  onChange={(e) => updateField('seoTitle', e.target.value)}
                  placeholder="e.g., Home - Posteds"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <p className="text-sm text-gray-500 mt-1">
                  {seoData.seoTitle.length}/60 characters (optimal: 50-60)
                </p>
              </div>

              {/* Description */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <FileText className="w-4 h-4" />
                  Meta Description
                </label>
                <textarea
                  value={seoData.seoDescription}
                  onChange={(e) => updateField('seoDescription', e.target.value)}
                  placeholder="A brief description of this page for search results..."
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                />
                <p className="text-sm text-gray-500 mt-1">
                  {seoData.seoDescription.length}/160 characters (optimal: 150-160)
                </p>
              </div>

              {/* Keywords */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Search className="w-4 h-4" />
                  Keywords (comma-separated)
                </label>
                <input
                  type="text"
                  value={seoData.seoKeywords}
                  onChange={(e) => updateField('seoKeywords', e.target.value)}
                  placeholder="social media, AI, content generation, brand management"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              {/* Social Sharing Section */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Social Media Sharing</h3>
                
                {/* OG Image */}
                <div className="mb-4">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <Image className="w-4 h-4" />
                    Open Graph Image URL
                  </label>
                  <input
                    type="text"
                    value={seoData.seoOgImage}
                    onChange={(e) => updateField('seoOgImage', e.target.value)}
                    placeholder="/og-image.png or https://example.com/image.jpg"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Recommended size: 1200x630px
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* OG Type */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <Facebook className="w-4 h-4" />
                      Open Graph Type
                    </label>
                    <select
                      value={seoData.seoOgType}
                      onChange={(e) => updateField('seoOgType', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="website">Website</option>
                      <option value="article">Article</option>
                    </select>
                  </div>

                  {/* Twitter Card */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <Twitter className="w-4 h-4" />
                      Twitter Card Type
                    </label>
                    <select
                      value={seoData.seoTwitterCard}
                      onChange={(e) => updateField('seoTwitterCard', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="summary">Summary</option>
                      <option value="summary_large_image">Summary Large Image</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Search Engine Indexing */}
              <div className="border-t pt-6">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={seoData.seoNoindex}
                    onChange={(e) => updateField('seoNoindex', e.target.checked)}
                    className="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                  />
                  <div>
                    <span className="text-sm font-medium text-gray-700">Prevent Search Engine Indexing</span>
                    <p className="text-sm text-gray-500">Add noindex tag (use for admin/private pages)</p>
                  </div>
                </label>
              </div>

              {/* Messages */}
              {message.text && (
                <div className={`flex items-center gap-2 p-4 rounded-lg ${
                  message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                }`}>
                  {message.type === 'success' ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <AlertCircle className="w-5 h-5" />
                  )}
                  <span>{message.text}</span>
                </div>
              )}

              {/* Save Button */}
              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-purple-700 hover:to-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Save SEO Settings
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSEOManager;
