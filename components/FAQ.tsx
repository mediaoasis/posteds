import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ChevronDown, ChevronUp, Search, Loader2 } from 'lucide-react';
import DynamicHeader from './DynamicHeader';
import DynamicFooter from './DynamicFooter';
import SEO from './SEO';
import { getSEOConfigSync } from '../config/seo.config';

interface FAQProps {
  onBack: () => void;
  onNavigate?: (page: 'policies' | 'contact' | 'languages' | 'faq' | 'about' | 'blog' | 'careers' | 'press' | 'help' | 'docs' | 'tutorials' | 'partners' | 'affiliates' | 'community' | 'case-studies' | 'terms' | 'privacy' | 'cookies' | 'gdpr' | 'acceptable-use' | 'security') => void;
  isAuthenticated?: boolean;
  onDashboard?: () => void;
}

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  title: string;
  icon: string;
  items: FAQItem[];
}

interface PageContent {
  [section: string]: {
    [key: string]: any;
  };
}

const FAQ: React.FC<FAQProps> = ({ onBack, onNavigate, isAuthenticated = false, onDashboard }) => {
  const { i18n } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<number>(0);
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set([0]));
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [content, setContent] = useState<PageContent>({});
  const [loading, setLoading] = useState(true);
  const seo = getSEOConfigSync('faq');

  useEffect(() => {
    const fetchPageContent = async () => {
      try {
        const currentLanguage = i18n.language || 'en';
        const response = await fetch(`/api/pages/faq?language=${currentLanguage}`);
        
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
        console.error('Error fetching FAQ content:', error);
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
          const response = await fetch(`/api/pages/faq?language=${currentLanguage}`);
          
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
          console.error('Error fetching FAQ content:', error);
        }
      };
      fetchPageContent();
    }
  }, [i18n.language]);

  const categories: FAQCategory[] = content.categories?.items || [
    {
      title: 'Getting Started',
      icon: '🚀',
      items: [
        {
          question: 'What is Posteds?',
          answer: 'Posteds is an AI-powered social media management platform that helps you create, schedule, and analyze content across multiple social media platforms. It uses artificial intelligence to generate engaging content based on your brand identity and automates your posting schedule.'
        },
        {
          question: 'How do I get started?',
          answer: 'Simply sign up for a free account, connect your social media accounts (Instagram, Facebook, Twitter), define your brand DNA (voice, values, goals), and start generating content. Our AI will guide you through each step.'
        },
        {
          question: 'Which social media platforms are supported?',
          answer: 'Posteds currently supports Instagram, Facebook, and Twitter. We\'re actively working on adding LinkedIn and YouTube support in the near future.'
        },
        {
          question: 'Do I need coding knowledge to use Posteds?',
          answer: 'Not at all! Posteds is designed for everyone, from social media beginners to marketing professionals. The interface is intuitive and user-friendly, requiring zero coding knowledge.'
        }
      ]
    },
    {
      title: 'Pricing & Plans',
      icon: '💰',
      items: [
        {
          question: 'What are the different pricing plans?',
          answer: 'We offer four plans: Free (SR0/month with 100 posts), Pro (SR100/month with 1,000 posts), Business (SR300/month with 5,000 posts), and Enterprise (SR1,000/month with unlimited posts). Each plan includes all core features with varying post limits and priority support levels.'
        },
        {
          question: 'Can I try Posteds before purchasing?',
          answer: 'Yes! Our Free plan gives you 100 posts to explore all features. No credit card required. You can upgrade anytime when you\'re ready for more posts.'
        },
        {
          question: 'How does the credit system work?',
          answer: 'Each post you generate or publish uses credits. Different actions consume different amounts: generating content (10 credits), scheduling a post (5 credits), publishing immediately (15 credits). Credits refresh monthly based on your plan.'
        },
        {
          question: 'Can I change plans anytime?',
          answer: 'Absolutely! You can upgrade or downgrade your plan at any time. Changes take effect immediately, and we\'ll prorate any charges.'
        },
        {
          question: 'Is there a refund policy?',
          answer: 'Yes, we offer a 14-day money-back guarantee for all paid plans. If you\'re not satisfied, contact support for a full refund within the first 14 days.'
        }
      ]
    },
    {
      title: 'Features & Capabilities',
      icon: '⚡',
      items: [
        {
          question: 'What is Brand DNA?',
          answer: 'Brand DNA is your brand\'s unique identity profile that includes your voice, values, target audience, and content preferences. Our AI uses this to generate content that perfectly matches your brand personality across all platforms.'
        },
        {
          question: 'How does AI content generation work?',
          answer: 'Our AI analyzes your Brand DNA, current trends, and best practices to create engaging, platform-optimized content. You can generate posts, captions, hashtags, and even get content suggestions based on your goals.'
        },
        {
          question: 'Can I schedule posts in advance?',
          answer: 'Yes! Our Smart Scheduling feature lets you plan posts days, weeks, or months ahead. The AI can also suggest optimal posting times based on your audience\'s activity patterns.'
        },
        {
          question: 'What analytics are available?',
          answer: 'You get comprehensive analytics including views, likes, shares, comments, engagement rates, reach, and audience demographics. The Performance Brain analyzes trends and provides actionable insights to improve your strategy.'
        },
        {
          question: 'Does Posteds support video content?',
          answer: 'Yes! You can upload and schedule video content for Instagram Reels and Facebook. Videos are automatically optimized for each platform\'s requirements.'
        },
        {
          question: 'Can I use Posteds in multiple languages?',
          answer: 'Absolutely! Posteds supports 12+ languages including English, Arabic, Spanish, French, German, Chinese, and more. The AI can generate content in any supported language with proper cultural context.'
        }
      ]
    },
    {
      title: 'Technical & Security',
      icon: '🔒',
      items: [
        {
          question: 'Is my data secure?',
          answer: 'Yes, security is our top priority. We use industry-standard encryption (SSL/TLS) for all data transmission, encrypt passwords and tokens, and never store your social media passwords. All data is hosted on secure servers with regular backups.'
        },
        {
          question: 'How do you connect to my social media accounts?',
          answer: 'We use official OAuth authentication provided by each platform. This means you authorize Posteds directly through the social media platform without sharing your password with us. You can revoke access anytime.'
        },
        {
          question: 'What permissions does Posteds need?',
          answer: 'We only request permissions necessary for posting content and reading analytics: create posts, upload media, and read insights. We never access your messages, personal data, or perform actions without your explicit instruction.'
        },
        {
          question: 'Can I export my data?',
          answer: 'Yes! You can export all your content, analytics, and Brand DNA data at any time in CSV or JSON format from your account settings.'
        },
        {
          question: 'What happens if I disconnect a social media account?',
          answer: 'Scheduled posts for that platform will be paused, but your content and analytics history remain in Posteds. You can reconnect the account anytime to resume posting.'
        }
      ]
    },
    {
      title: 'Content Creation',
      icon: '✍️',
      items: [
        {
          question: 'Can I edit AI-generated content?',
          answer: 'Of course! Every piece of AI-generated content is fully editable. Think of the AI as your creative assistant - it provides a strong foundation that you can customize to perfection.'
        },
        {
          question: 'How do I add images to my posts?',
          answer: 'You can upload images directly, choose from our media library, or use AI-suggested stock photos. We support all common formats (JPG, PNG, GIF) and automatically optimize images for each platform.'
        },
        {
          question: 'Can I create content series or campaigns?',
          answer: 'Yes! The Content Strategist feature helps you plan and execute multi-post campaigns, content series, and themed collections. Schedule related posts and track campaign performance all in one place.'
        },
        {
          question: 'Does Posteds suggest hashtags?',
          answer: 'Absolutely! Our AI suggests relevant, trending hashtags based on your content and industry. You can also save custom hashtag sets for quick reuse.'
        }
      ]
    },
    {
      title: 'Support & Help',
      icon: '💬',
      items: [
        {
          question: 'How can I get help if I\'m stuck?',
          answer: 'We offer multiple support channels: email support (support@posteds.net), live chat (Pro plans and above), comprehensive documentation, and video tutorials. Pro and above plans also get priority support with faster response times.'
        },
        {
          question: 'Do you offer training or onboarding?',
          answer: 'Yes! Free plans get access to our video tutorials and documentation. Business and Enterprise plans include personalized onboarding sessions and ongoing training resources.'
        },
        {
          question: 'What are your support hours?',
          answer: 'Email support is available 24/7 with responses within 24 hours. Live chat is available Monday-Friday, 9 AM - 6 PM (GMT+3). Enterprise customers have access to priority 24/7 support.'
        },
        {
          question: 'Is there a community or forum?',
          answer: 'Yes! Join our user community to share tips, get inspiration, and connect with other Posteds users. Access the community from your dashboard.'
        }
      ]
    },
    {
      title: 'Troubleshooting',
      icon: '🔧',
      items: [
        {
          question: 'Why isn\'t my post publishing?',
          answer: 'Common causes: expired social media token (reconnect account), insufficient credits (check your balance), content violates platform policies (review content), or platform API issues (check platform status). Try reconnecting your account first.'
        },
        {
          question: 'My analytics aren\'t updating. What should I do?',
          answer: 'Analytics typically update every 30 minutes. Click "Sync Analytics" to force a refresh. If data is still missing, try disconnecting and reconnecting the social media account.'
        },
        {
          question: 'I\'m hitting rate limits. What does this mean?',
          answer: 'Social media platforms have posting limits (e.g., Twitter allows 17 posts per 24 hours on free tier). Posteds will queue your posts and publish them when the limit resets. Upgrade your social media plan for higher limits.'
        },
        {
          question: 'Can I recover deleted content?',
          answer: 'Scheduled or draft posts are backed up for 30 days. Contact support to recover accidentally deleted content. Published posts can only be recovered from the social media platform itself.'
        }
      ]
    }
  ];

  const toggleItem = (index: number) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedItems(newExpanded);
  };

  const filteredCategories = categories.map(category => ({
    ...category,
    items: category.items.filter(item =>
      searchQuery === '' ||
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.items.length > 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
      {/* eslint-disable-next-line react/jsx-pascal-case */}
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
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            {content.header?.title || 'Frequently Asked'} <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{content.header?.title_highlight || 'Questions'}</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto mb-8">
            {content.header?.subtitle || "Find answers to common questions about Posteds. Can't find what you're looking for? Contact our support team."}
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder={content.header?.search_placeholder || "Search for answers..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-slate-900 placeholder-slate-400"
              />
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Category Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sticky top-24">
              <h3 className="font-bold text-slate-900 mb-4 px-2">Categories</h3>
              <nav className="space-y-1">
                {categories.map((category, index) => (
                  <button
                    key={`category-${category.title}-${index}`}
                    onClick={() => {
                      setActiveCategory(index);
                      setSearchQuery('');
                    }}
                    className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center gap-3 ${
                      activeCategory === index
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-xl">{category.icon}</span>
                    <span className="font-medium text-sm">{category.title}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* FAQ Content */}
          <div className="lg:col-span-3 space-y-8">
            {searchQuery ? (
              // Search Results
              <>
                <div className="text-sm text-slate-600 mb-4">
                  Found {filteredCategories.reduce((acc, cat) => acc + cat.items.length, 0)} results for "{searchQuery}"
                </div>
                {filteredCategories.map((category, catIndex) => (
                  <div key={`search-cat-${category.title}`}>
                    <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <span>{category.icon}</span>
                      {category.title}
                    </h2>
                    <div className="space-y-3">
                      {category.items.map((item, itemIndex) => (
                        <div
                          key={`search-${catIndex}-${item.question.slice(0, 30)}`}
                          className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
                        >
                          <button
                            onClick={() => toggleItem(catIndex * 100 + itemIndex)}
                            className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
                          >
                            <span className="font-semibold text-slate-900 pr-4">{item.question}</span>
                            {expandedItems.has(catIndex * 100 + itemIndex) ? (
                              <ChevronUp className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />
                            )}
                          </button>
                          {expandedItems.has(catIndex * 100 + itemIndex) && (
                            <div className="px-6 pb-4 text-slate-700 leading-relaxed border-t border-slate-100 pt-4">
                              {item.answer}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </>
            ) : (
              // Category View
              <>
                <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <span>{categories[activeCategory].icon}</span>
                  {categories[activeCategory].title}
                </h2>
                <div className="space-y-3">
                  {categories[activeCategory].items.map((item, index) => (
                    <div
                      key={`faq-${item.question.slice(0, 30)}`}
                      className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
                    >
                      <button
                        onClick={() => toggleItem(index)}
                        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
                      >
                        <span className="font-semibold text-slate-900 pr-4">{item.question}</span>
                        {expandedItems.has(index) ? (
                          <ChevronUp className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />
                        )}
                      </button>
                      {expandedItems.has(index) && (
                        <div className="px-6 pb-4 text-slate-700 leading-relaxed border-t border-slate-100 pt-4">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Still Need Help */}
        <div className="mt-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl shadow-lg p-8 md:p-12 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Still Need Help?</h2>
          <p className="text-indigo-100 mb-6 max-w-2xl mx-auto">
            Can't find the answer you're looking for? Our support team is here to help you succeed with Posteds.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => {
                if (onNavigate) {
                  onNavigate('contact');
                } else {
                  onBack();
                }
              }}
              className="px-8 py-3 bg-white text-indigo-600 rounded-xl font-semibold hover:bg-indigo-50 transition-colors"
            >
              Contact Support
            </button>
            <button
              onClick={() => {
                if (onNavigate) {
                  onNavigate('docs');
                } else {
                  onBack();
                }
              }}
              className="px-8 py-3 bg-indigo-700 text-white rounded-xl font-semibold hover:bg-indigo-800 transition-colors"
            >
              View Documentation
            </button>
          </div>
        </div>
      </main>

      {/* Dynamic Footer */}
      <DynamicFooter onNavigate={(page) => {
        console.log('[FAQ] Footer navigation requested:', page);
        
        // Handle home page sections - scroll not applicable here, navigate to home
        const homeSections = ['home', 'features', 'pricing', 'platforms', 'how-it-works', 'testimonials', 'cta'];
        if (homeSections.includes(page)) {
          console.log('[FAQ] Navigating to home page for section:', page);
          onBack(); // Go back to home, section scroll will happen there
          return;
        }
        
        // Handle other pages - pass to parent
        if (onNavigate) {
          console.log('[FAQ] Navigating to page:', page);
          onNavigate(page);
        } else {
          onBack();
        }
      }} />
    </div>
  );
};

export default FAQ;
