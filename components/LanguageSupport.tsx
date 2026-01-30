import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Globe, CheckCircle, Zap, Users, TrendingUp, Loader2 } from 'lucide-react';
import DynamicHeader from './DynamicHeader';
import SEO from './SEO';
import { getSEOConfig, getSEOConfigSync, PageSEO } from '../config/seo.config';

interface LanguageSupportProps {
  onBack: () => void;
  isAuthenticated?: boolean;
  onDashboard?: () => void;
}

interface PageContent {
  [section: string]: {
    [key: string]: any;
  };
}

const LanguageSupport: React.FC<LanguageSupportProps> = ({ onBack, isAuthenticated = false, onDashboard }) => {
  const { i18n } = useTranslation();
  const [content, setContent] = useState<PageContent>({});
  const [loading, setLoading] = useState(true);
  const [seo, setSeo] = useState<PageSEO>(getSEOConfigSync('languages'));

  useEffect(() => {
    getSEOConfig('languages', i18n.language).then(setSeo);
  }, [i18n.language]);

  useEffect(() => {
    const fetchPageContent = async () => {
      try {
        const currentLanguage = i18n.language || 'en';
        const response = await fetch(`/api/pages/languages?language=${currentLanguage}`);
        
        if (response.ok) {
          const data = await response.json();
          const contentMap: PageContent = {};
          
          data.forEach((item: any) => {
            if (!contentMap[item.section]) {
              contentMap[item.section] = {};
            }
            
            if (item.contentType === 'json') {
              contentMap[item.section][item.contentKey] = JSON.parse(item.contentValue);
            } else {
              contentMap[item.section][item.contentKey] = item.contentValue;
            }
          });
          
          setContent(contentMap);
        }
      } catch (error) {
        console.error('Error fetching language support content:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPageContent();
  }, []);

  // Refetch content when language changes
  useEffect(() => {
    if (!loading) {
      const fetchPageContent = async () => {
        try {
          const currentLanguage = i18n.language || 'en';
          const response = await fetch(`/api/pages/languages?language=${currentLanguage}`);
          
          if (response.ok) {
            const data = await response.json();
            const contentMap: PageContent = {};
            
            data.forEach((item: any) => {
              if (!contentMap[item.section]) {
                contentMap[item.section] = {};
              }
              
              if (item.contentType === 'json') {
                contentMap[item.section][item.contentKey] = JSON.parse(item.contentValue);
              } else {
                contentMap[item.section][item.contentKey] = item.contentValue;
              }
            });
            
            setContent(contentMap);
          }
        } catch (error) {
          console.error('Error fetching language support content:', error);
        }
      };
      fetchPageContent();
    }
  }, [i18n.language]);

  const languages = content.languages?.items || [
    { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸', status: 'Available' },
    { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', status: 'Available' },
    { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', status: 'Available' },
    { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷', status: 'Available' },
    { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', status: 'Available' },
    { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', status: 'Available' },
    { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹', status: 'Available' },
    { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳', status: 'Available' },
    { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', status: 'Available' },
    { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷', status: 'Available' },
    { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', status: 'Available' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', status: 'Available' },
  ];

  const features = content.features?.items || [
    {
      icon: 'Globe',
      title: 'Multi-Language Interface',
      description: 'Switch between languages seamlessly with our intuitive language selector. All UI elements are fully translated.'
    },
    {
      icon: 'Zap',
      title: 'AI Content Generation',
      description: 'Generate social media content in any supported language with context-aware AI that understands cultural nuances.'
    },
    {
      icon: 'Users',
      title: 'Global Audience Reach',
      description: 'Create and schedule posts in multiple languages to engage with diverse audiences across different markets.'
    },
    {
      icon: 'TrendingUp',
      title: 'Localized Analytics',
      description: 'View performance metrics and insights in your preferred language with culturally relevant benchmarks.'
    }
  ];

  const iconMap: { [key: string]: any } = {
    Globe,
    Zap,
    Users,
    TrendingUp
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
      <SEO 
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords}
        ogType={seo.ogType}
        twitterCard={seo.twitterCard}
      />
      <DynamicHeader onGetStarted={onBack} isAuthenticated={isAuthenticated} />
      
      {/* Back navigation section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back to Home</span>
            </button>
              {isAuthenticated && onDashboard && (
                <button
                  onClick={onDashboard}
                  className="ml-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                >
                  Go to Dashboard
                </button>
              )}
            </div>
          </div>
        </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{content.header?.title || 'Global'}</span> {content.header?.title_suffix || 'Language Support'}
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            {content.header?.subtitle || 'Connect with audiences worldwide in their native language. Posteds supports 12+ languages for both interface and content creation.'}
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {features.map((feature) => {
            const IconComponent = iconMap[feature.icon] || Globe;
            return (
              <div key={feature.title} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center mb-4">
                  <IconComponent className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{feature.description}</p>
              </div>
            );
          })}
        </div>

        {/* Supported Languages */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 mb-16">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Supported Languages</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {languages.map((lang) => (
              <div
                key={lang.code}
                className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all group"
              >
                <span className="text-3xl">{lang.flag}</span>
                <div className="flex-1">
                  <div className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {lang.name}
                  </div>
                  <div className="text-sm text-slate-600">{lang.nativeName}</div>
                </div>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
            ))}
          </div>
        </div>

        {/* How to Use */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl shadow-lg p-8 md:p-12 text-white mb-16">
          <h2 className="text-3xl font-bold mb-8 text-center">How to Change Language</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                1
              </div>
              <h3 className="font-bold text-lg mb-2">Open Settings</h3>
              <p className="text-indigo-100">
                Click on the language selector in the top navigation bar
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                2
              </div>
              <h3 className="font-bold text-lg mb-2">Choose Language</h3>
              <p className="text-indigo-100">
                Select your preferred language from the dropdown menu
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                3
              </div>
              <h3 className="font-bold text-lg mb-2">Start Creating</h3>
              <p className="text-indigo-100">
                Interface updates instantly and AI generates content in your language
              </p>
            </div>
          </div>
        </div>

        {/* Content Generation Languages */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 mb-16">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">AI Content Generation</h2>
          <p className="text-slate-600 mb-6">
            Our AI can generate social media content in all supported languages. Simply set your language
            preference, and the AI will create culturally appropriate, native-sounding content for your
            brand.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100">
              <h3 className="font-bold text-slate-900 mb-3">✨ Smart Translation</h3>
              <p className="text-slate-700 text-sm leading-relaxed">
                Not just word-for-word translation - our AI understands context, idioms, and cultural
                nuances to create authentic content in each language.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100">
              <h3 className="font-bold text-slate-900 mb-3">🎯 Localized Messaging</h3>
              <p className="text-slate-700 text-sm leading-relaxed">
                Content is adapted to local preferences, holidays, and trending topics to maximize
                engagement in each market.
              </p>
            </div>
          </div>
        </div>

        {/* RTL Support */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Right-to-Left (RTL) Support</h2>
          <p className="text-slate-600 mb-6">
            Full support for RTL languages like Arabic and Hebrew. The entire interface automatically
            adjusts layout, text direction, and UI elements for optimal reading experience.
          </p>
          <div className="flex items-center gap-3 p-4 rounded-lg bg-green-50 border border-green-200">
            <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
            <p className="text-green-800 font-medium">
              Arabic (العربية) is fully supported with proper RTL layout and typography
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-8 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-slate-400 text-sm">© 2026 Posteds. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LanguageSupport;
