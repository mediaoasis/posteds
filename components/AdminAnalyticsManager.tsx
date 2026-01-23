import React, { useState, useEffect } from 'react';
import { BarChart3, Save, AlertCircle, CheckCircle, Loader2, ExternalLink, Info } from 'lucide-react';

interface AnalyticsConfig {
  gaId: string;
  gaEnabled: boolean;
  anonymizeIp: boolean;
  cookieFlags: string;
}

const AdminAnalyticsManager: React.FC = () => {
  const [config, setConfig] = useState<AnalyticsConfig>({
    gaId: '',
    gaEnabled: true,
    anonymizeIp: true,
    cookieFlags: 'SameSite=None;Secure'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/analytics-config', {
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('posteds_auth') || '{}').token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setConfig({
          gaId: data.gaId || '',
          gaEnabled: data.gaEnabled !== false,
          anonymizeIp: data.anonymizeIp !== false,
          cookieFlags: data.cookieFlags || 'SameSite=None;Secure'
        });
      }
    } catch (error) {
      console.error('Failed to fetch analytics config:', error);
      setMessage({ type: 'error', text: 'Failed to load analytics configuration' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch('/api/admin/analytics-config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('posteds_auth') || '{}').token}`
        },
        body: JSON.stringify(config)
      });

      if (response.ok) {
        setMessage({ type: 'success', text: '✅ Analytics configuration saved! Refresh the page to apply changes.' });
        setTimeout(() => setMessage({ type: '', text: '' }), 5000);
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.error || 'Failed to save configuration' });
      }
    } catch (error) {
      console.error('Failed to save analytics config:', error);
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: keyof AnalyticsConfig, value: string | boolean) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <BarChart3 className="w-8 h-8 text-purple-600" />
            <h1 className="text-3xl font-bold text-gray-900">Google Analytics Configuration</h1>
          </div>
          <p className="text-gray-600">Configure Google Analytics (GA4) tracking for your application</p>
        </div>

        {/* Configuration Form */}
        {loading ? (
          <div className="bg-white rounded-xl shadow-lg p-12 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="space-y-6">
              {/* Info Banner */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-1">Google Analytics 4 (GA4) Setup</p>
                  <p>To get your GA4 Measurement ID:</p>
                  <ol className="list-decimal ml-4 mt-2 space-y-1">
                    <li>Go to <a href="https://analytics.google.com" target="_blank" rel="noopener noreferrer" className="underline">Google Analytics</a></li>
                    <li>Admin → Data Streams → Web stream</li>
                    <li>Copy the Measurement ID (format: G-XXXXXXXXXX)</li>
                  </ol>
                </div>
              </div>

              {/* GA Measurement ID */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <BarChart3 className="w-4 h-4" />
                  GA4 Measurement ID
                </label>
                <input
                  type="text"
                  value={config.gaId}
                  onChange={(e) => updateField('gaId', e.target.value)}
                  placeholder="G-XXXXXXXXXX"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Format: G-XXXXXXXXXX (leave empty to disable tracking)
                </p>
              </div>

              {/* Enable/Disable Tracking */}
              <div className="border-t pt-6">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.gaEnabled}
                    onChange={(e) => updateField('gaEnabled', e.target.checked)}
                    className="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                  />
                  <div>
                    <span className="text-sm font-medium text-gray-700">Enable Google Analytics</span>
                    <p className="text-sm text-gray-500">Track page views and user interactions</p>
                  </div>
                </label>
              </div>

              {/* Privacy Settings */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Privacy Settings</h3>
                
                {/* Anonymize IP */}
                <label className="flex items-center gap-3 cursor-pointer mb-4">
                  <input
                    type="checkbox"
                    checked={config.anonymizeIp}
                    onChange={(e) => updateField('anonymizeIp', e.target.checked)}
                    className="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                  />
                  <div>
                    <span className="text-sm font-medium text-gray-700">Anonymize IP Addresses</span>
                    <p className="text-sm text-gray-500">Comply with GDPR by anonymizing user IPs</p>
                  </div>
                </label>

                {/* Cookie Flags */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cookie Flags
                  </label>
                  <input
                    type="text"
                    value={config.cookieFlags}
                    onChange={(e) => updateField('cookieFlags', e.target.value)}
                    placeholder="SameSite=None;Secure"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Cookie security flags (default: SameSite=None;Secure)
                  </p>
                </div>
              </div>

              {/* Testing Links */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Testing & Verification</h3>
                <div className="space-y-2">
                  <a
                    href="https://analytics.google.com/analytics/web/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-purple-600 hover:text-purple-700 text-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open Google Analytics Dashboard
                  </a>
                  <a
                    href="https://tagassistant.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-purple-600 hover:text-purple-700 text-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Google Tag Assistant (Chrome Extension)
                  </a>
                </div>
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
                    Save Configuration
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Implementation Notes */}
        <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">How It Works</h3>
          <div className="space-y-3 text-sm text-gray-600">
            <p>
              <strong>Automatic Tracking:</strong> Once configured, Google Analytics will automatically track:
            </p>
            <ul className="list-disc ml-6 space-y-1">
              <li>Page views (on route changes)</li>
              <li>User sessions and engagement</li>
              <li>Geographic location (anonymized)</li>
              <li>Device and browser information</li>
              <li>Traffic sources and referrals</li>
            </ul>
            <p className="mt-4">
              <strong>Custom Events:</strong> The app also tracks custom events like button clicks, 
              form submissions, and feature usage for detailed insights.
            </p>
            <p className="mt-4">
              <strong>Privacy Compliance:</strong> IP anonymization and cookie flags help comply with 
              GDPR, CCPA, and other privacy regulations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsManager;
