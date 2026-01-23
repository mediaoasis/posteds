import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import SEO from './SEO';
import { getSEOConfig, getSEOConfigSync, PageSEO } from '../config/seo.config';
import DynamicHeader from './DynamicHeader';
import DynamicFooter from './DynamicFooter';
import { 
  Sparkles, 
  Zap, 
  TrendingUp, 
  Calendar, 
  Target, 
  Globe, 
  BarChart3, 
  Check,
  Crown,
  Building2,
  ArrowRight,
  Instagram,
  Facebook,
  Twitter,
  Brain,
  Rocket,
  Shield,
  Users,
  Loader2
} from 'lucide-react';

interface HomeProps {
  onGetStarted: () => void;
  onViewPricing: () => void;
  onNavigate?: (page: 'policies' | 'contact' | 'languages' | 'faq' | 'about' | 'blog' | 'careers' | 'press' | 'help' | 'docs' | 'tutorials' | 'partners' | 'affiliates' | 'community' | 'case-studies' | 'terms' | 'privacy' | 'cookies' | 'gdpr' | 'acceptable-use' | 'security') => void;
  isAuthenticated?: boolean;
  onUpgradePlan?: (planId: string) => void;
}

interface PageContent {
  [section: string]: {
    [key: string]: string;
  };
}

const Home: React.FC<HomeProps> = ({ onGetStarted, onViewPricing, onNavigate, isAuthenticated = false, onUpgradePlan }) => {
  const { i18n } = useTranslation();
  const [content, setContent] = useState<PageContent>({});
  const [loading, setLoading] = useState(true);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [seo, setSeo] = useState<PageSEO>(getSEOConfigSync('home'));

  // Fetch dynamic SEO data
  useEffect(() => {
    getSEOConfig('home', i18n.language).then(setSeo);
  }, [i18n.language]);

  useEffect(() => {
    fetchPageContent();
  }, []);

  // Refetch content when language changes
  useEffect(() => {
    if (!loading) {
      fetchPageContent();
    }
  }, [i18n.language]);

  const fetchPageContent = async () => {
    try {
      const currentLanguage = i18n.language || 'en';
      const response = await fetch(`/api/pages/home?language=${currentLanguage}`);
      if (response.ok) {
        const data = await response.json();
        
        // Convert array to nested object for easier access
        const contentMap: PageContent = {};
        data.forEach((item: any) => {
          if (!contentMap[item.section]) {
            contentMap[item.section] = {};
          }
          contentMap[item.section][item.contentKey] = item.contentValue;
        });
        
        setContent(contentMap);
      }
    } catch (error) {
      console.error('Error fetching page content:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to parse JSON content
  const parseJSON = (jsonString: string, fallback: any = []) => {
    try {
      return JSON.parse(jsonString);
    } catch {
      return fallback;
    }
  };

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-slate-600 font-medium">Loading content...</p>
        </div>
      </div>
    );
  }
  // Get features from CMS or use defaults
  const featuresData = content.features?.features_list 
    ? parseJSON(content.features.features_list, [])
    : [];

  const iconMap: { [key: string]: any } = {
    'Brain': Brain,
    'Calendar': Calendar,
    'BarChart3': BarChart3,
    'Target': Target,
    'Globe': Globe,
    'Zap': Zap,
    'Sparkles': Sparkles,
    'Rocket': Rocket,
    'Shield': Shield,
    'Users': Users
  };

  const features = featuresData.length > 0 
    ? featuresData.map((f: any) => ({
        icon: iconMap[f.icon] || Brain,
        title: f.title,
        description: f.description
      }))
    : [
        {
          icon: Brain,
          title: 'AI-Powered Content',
          description: 'Generate engaging posts with advanced AI that understands your brand voice and audience'
        },
        {
          icon: Calendar,
          title: 'Smart Scheduling',
          description: 'Schedule posts across multiple platforms and let our AI optimize posting times'
        },
        {
          icon: BarChart3,
          title: 'Performance Analytics',
          description: 'Track engagement, reach, and conversions with real-time analytics and insights'
        },
        {
          icon: Target,
          title: 'Brand DNA',
          description: 'Define your brand identity once and maintain consistency across all platforms'
        },
        {
          icon: Globe,
          title: 'Multi-Platform',
          description: 'Manage Instagram, Facebook, Twitter, LinkedIn, and YouTube from one dashboard'
        },
        {
          icon: Zap,
          title: 'Auto-Posting',
          description: 'Set it and forget it - automated posting to keep your content flowing'
        }
      ];

  // Get steps from CMS or use defaults
  const stepsData = content.how_it_works?.steps 
    ? parseJSON(content.how_it_works.steps, [])
    : [];

  // Get plans from CMS or use defaults
  const plansFromCMS = content.pricing?.plans 
    ? parseJSON(content.pricing.plans, [])
    : [];

  const plans = plansFromCMS.length > 0 ? plansFromCMS.map((plan: any) => ({
    ...plan,
    price: plan.id === 'free' ? plan.price : (billingCycle === 'monthly' ? plan.priceMonthly : plan.priceYearly),
    period: plan.id === 'free' ? plan.period : (billingCycle === 'monthly' ? plan.periodMonthly : plan.periodYearly),
    icon: plan.id === 'free' ? Sparkles : plan.id === 'pro' ? Zap : plan.id === 'business' ? Crown : Building2,
    features: plan.features || []
  })) : [
    {
      id: 'free',
      name: 'Free',
      price: 'FREE',
      priceMonthly: 0,
      period: 'forever',
      icon: Sparkles,
      color: 'slate',
      description: 'Perfect for testing and personal projects',
      features: [
        '300 AI credits/month',
        'Up to 10 posts/month',
        '2 social platforms',
        'Basic AI content generation',
        'Image & video uploads',
        'Media library',
        'Manual posting only',
        'Community support'
      ],
      cta: 'Get Started',
      highlighted: false
    },
    {
      id: 'pro',
      name: 'Pro',
      price: billingCycle === 'monthly' ? 'SR 100' : 'SR 90',
      priceMonthly: billingCycle === 'monthly' ? 100 : 90,
      period: billingCycle === 'monthly' ? '/month' : '/month (billed yearly)',
      icon: Zap,
      color: 'indigo',
      description: 'For serious creators and influencers',
      features: [
        '1,000 AI credits/month',
        'Up to 33 posts/month',
        '3 social platforms',
        'Image & video uploads',
        'Media library with management',
        'Brand DNA analysis',
        'Content Strategist',
        'Monetization planner',
        'Advanced AI generation',
        'Auto-posting & scheduling',
        'Performance insights',
        'Priority support'
      ],
      cta: 'Start Free Trial',
      highlighted: true
    },
    {
      id: 'business',
      name: 'Business',
      price: billingCycle === 'monthly' ? 'SR 300' : 'SR 250',
      priceMonthly: billingCycle === 'monthly' ? 300 : 250,
      period: billingCycle === 'monthly' ? '/month' : '/month (billed yearly)',
      icon: Crown,
      color: 'purple',
      description: 'For agencies and growing teams',
      features: [
        '10,000 AI credits/month',
        'Up to 333 posts/month',
        '3 social platforms',
        'Unlimited image & video uploads',
        'Advanced media library',
        'Brand DNA analysis',
        'Content Strategist',
        'Monetization planner',
        'API access',
        'Team features',
        'Multi-brand management',
        'Advanced analytics & reporting',
        'Custom workflows',
        '24/7 priority support'
      ],
      cta: 'Start Free Trial',
      highlighted: false
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 'Custom',
      priceMonthly: 0,
      period: 'pricing',
      icon: Building2,
      color: 'emerald',
      description: 'For large organizations',
      features: [
        'Unlimited AI credits',
        'Unlimited posts & media',
        'Unlimited image & video uploads',
        'Enterprise media CDN',
        'Dedicated account manager',
        'Custom AI model training',
        'On-premise deployment option',
        'SLA guarantees',
        'Advanced security & compliance',
        'Custom integrations',
        'Training & onboarding',
        'Multi-team management',
        'Custom analytics dashboards',
        'Priority feature requests'
      ],
      cta: 'Contact Sales',
      highlighted: false
    }
  ];

  const platforms = [
    { icon: Instagram, name: 'Instagram', color: 'text-pink-600' },
    { icon: Facebook, name: 'Facebook', color: 'text-blue-600' },
    { icon: Twitter, name: 'Twitter', color: 'text-sky-500' }
  ];

  // Get stats from CMS or use defaults
  const statsData = content.stats?.stats_data 
    ? parseJSON(content.stats.stats_data, [])
    : [];

  const stats = statsData.length > 0 
    ? statsData 
    : [
        { value: '10K+', label: 'Posts Generated' },
        { value: '500+', label: 'Active Users' },
        { value: '98%', label: 'Satisfaction Rate' },
        { value: '3+', label: 'Platforms Supported' }
      ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
      <SEO 
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords}
        ogType={seo.ogType}
        twitterCard={seo.twitterCard}
      />
      
      {/* Dynamic Header */}
      <DynamicHeader onGetStarted={onGetStarted} isAuthenticated={isAuthenticated} />

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden pt-20 pb-32">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-100/20 via-purple-100/20 to-pink-100/20"></div>
        <div className="absolute top-20 right-20 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 left-20 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 rounded-full text-indigo-700 font-semibold text-sm mb-6">
              <Rocket className="w-4 h-4" />
              <span>AI-Powered Social Media Management</span>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-bold text-slate-900 mb-6 leading-tight">
              {content.hero?.title || 'Your AI-Powered Social Media Autopilot'}
            </h1>
            
            <p className="text-xl text-slate-600 mb-10 max-w-3xl mx-auto leading-relaxed">
              {isAuthenticated 
                ? 'Welcome back! Continue managing your social media presence and growing your brand with AI-powered insights.'
                : (content.hero?.subtitle || 'From strategy to execution, Posteds handles everything. Get a 30-day content calendar, automated posting, and AI-driven insights—all while you focus on growing your business.')
              }
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <button
                onClick={onGetStarted}
                className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all flex items-center gap-2"
              >
                {isAuthenticated ? 'Go to Dashboard' : (content.hero?.cta_primary || 'Start Free Trial')}
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  // Scroll to pricing section for demo/pricing
                  const section = document.getElementById('pricing');
                  if (section) {
                    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  } else {
                    // Fallback to pricing modal
                    onViewPricing();
                  }
                }}
                className="px-8 py-4 bg-white text-slate-700 rounded-xl font-bold text-lg border-2 border-slate-200 hover:border-indigo-300 hover:shadow-lg transition-all"
              >
                Watch Demo
              </button>
            </div>

            {/* Supported Platforms */}
            <div id="platforms" className="flex flex-wrap items-center justify-center gap-6 mb-8">
              {platforms.map((platform) => (
                <div key={platform.name} className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm">
                  <platform.icon className={`w-5 h-5 ${platform.color}`} />
                  <span className="text-slate-700 font-medium text-sm">{platform.name}</span>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
                    {stat.value}
                  </div>
                  <div className="text-slate-600 font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              {content.features?.title || 'Everything You Need to Succeed'}
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Powerful features designed to help you create, schedule, and optimize your social media presence
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="p-8 rounded-2xl bg-gradient-to-br from-slate-50 to-white border border-slate-200 hover:border-indigo-300 hover:shadow-lg transition-all group"
              >
                <div className="w-14 h-14 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-gradient-to-br from-indigo-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              {content.how_it_works?.title || 'How It Works'}
            </h2>
            <p className="text-xl text-slate-600">
              Get started in minutes with our intuitive workflow
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {(stepsData.length > 0 ? stepsData : [
              {
                step: '1',
                title: 'Define Your Brand',
                description: 'Set up your brand DNA with voice, tone, and target audience',
                icon: 'Target'
              },
              {
                step: '2',
                title: 'Generate Content',
                description: 'Let AI create engaging posts tailored to your brand and audience',
                icon: 'Sparkles'
              },
              {
                step: '3',
                title: 'Schedule & Analyze',
                description: 'Auto-post at optimal times and track performance across platforms',
                icon: 'TrendingUp'
              }
            ]).map((step: any) => {
              const stepIconMap: { [key: string]: any } = {
                'Target': Target,
                'Sparkles': Sparkles,
                'TrendingUp': TrendingUp,
                'Brain': Brain,
                'Calendar': Calendar,
                'Rocket': Rocket
              };
              const StepIcon = stepIconMap[step.icon] || Target;
              
              return (
                <div key={step.step || step.number} className="relative">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-6">
                      {step.step || step.number}
                    </div>
                    <div className="p-8 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
                      <StepIcon className="w-12 h-12 text-indigo-600 mx-auto mb-4" />
                      <h3 className="text-xl font-bold text-slate-900 mb-3">{step.title}</h3>
                      <p className="text-slate-600">{step.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              {content.pricing?.title || 'Choose Your Plan'}
            </h2>
            <p className="text-xl text-slate-600 mb-8">
              {content.pricing?.subtitle || 'Flexible pricing for creators, businesses, and enterprises'}
            </p>
            
            {/* Billing Cycle Toggle */}
            <div className="inline-flex items-center gap-3 bg-slate-100 rounded-full p-1.5 mb-8">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-6 py-2 rounded-full font-semibold transition-all ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-slate-900 shadow-md'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {content.pricing?.billing_monthly || 'Monthly'}
              </button>
              <button
                onClick={() => setBillingCycle('yearly')}
                className={`px-6 py-2 rounded-full font-semibold transition-all ${
                  billingCycle === 'yearly'
                    ? 'bg-white text-slate-900 shadow-md'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {content.pricing?.billing_yearly || 'Yearly'}
                <span className="ml-2 text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                  {content.pricing?.billing_save || 'Save 10-17%'}
                </span>
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`relative p-8 rounded-2xl ${
                  plan.highlighted
                    ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-2xl scale-105 border-4 border-indigo-400'
                    : 'bg-white border-2 border-slate-200 hover:border-indigo-300'
                } transition-all`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-yellow-400 text-slate-900 rounded-full text-sm font-bold">
                    {content.pricing?.most_popular_badge || 'Most Popular'}
                  </div>
                )}

                <div className="text-center mb-6">
                  <plan.icon className={`w-12 h-12 mx-auto mb-4 ${
                    plan.highlighted ? 'text-white' : `text-${plan.color}-600`
                  }`} />
                  <h3 className={`text-2xl font-bold mb-2 ${
                    plan.highlighted ? 'text-white' : 'text-slate-900'
                  }`}>
                    {plan.name}
                  </h3>
                  <div className={`text-4xl font-bold mb-1 ${
                    plan.highlighted ? 'text-white' : 'text-slate-900'
                  }`}>
                    {plan.price}
                  </div>
                  <div className={`text-sm ${
                    plan.highlighted ? 'text-indigo-100' : 'text-slate-600'
                  }`}>
                    {plan.period}
                  </div>
                  <p className={`mt-4 text-sm ${
                    plan.highlighted ? 'text-indigo-100' : 'text-slate-600'
                  }`}>
                    {plan.description}
                  </p>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                        plan.highlighted ? 'text-indigo-200' : 'text-indigo-600'
                      }`} />
                      <span className={`text-sm ${
                        plan.highlighted ? 'text-white' : 'text-slate-700'
                      }`}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => {
                    if (isAuthenticated && onUpgradePlan) {
                      onUpgradePlan(plan.id);
                    } else {
                      onGetStarted();
                    }
                  }}
                  className={`w-full py-3 rounded-xl font-bold transition-all ${
                    plan.highlighted
                      ? 'bg-white text-indigo-600 hover:bg-indigo-50'
                      : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg'
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section id="testimonials" className="py-20 bg-gradient-to-br from-slate-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            {[
              {
                icon: Shield,
                title: 'Secure & Private',
                description: 'Your data is encrypted and protected with enterprise-grade security'
              },
              {
                icon: Zap,
                title: 'Lightning Fast',
                description: 'Generate content in seconds with our optimized AI engine'
              },
              {
                icon: Users,
                title: 'Expert Support',
                description: '24/7 support from our team of social media experts'
              }
            ].map((item) => (
              <div key={item.title} className="p-8">
                <item.icon className="w-12 h-12 text-indigo-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                <p className="text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="cta" className="py-20 bg-gradient-to-r from-indigo-600 to-purple-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Transform Your Social Media?
          </h2>
          <p className="text-xl text-indigo-100 mb-10">
            Join thousands of creators and businesses using Posteds to grow their audience
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onGetStarted}
              className="px-8 py-4 bg-white text-indigo-600 rounded-xl font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all flex items-center gap-2"
            >
              {isAuthenticated ? 'Go to Dashboard' : 'Start Your Free Trial'}
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                // Scroll to pricing section to compare plans
                const section = document.getElementById('pricing');
                if (section) {
                  section.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                  // Fallback to pricing modal
                  onViewPricing();
                }
              }}
              className="px-8 py-4 bg-indigo-800 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all"
            >
              Compare Plans
            </button>
          </div>
          <p className="text-indigo-100 text-sm mt-6">
            {isAuthenticated 
              ? 'Continue building your brand • Manage your content • View analytics'
              : 'No credit card required • 14-day free trial • Cancel anytime'
            }
          </p>
        </div>
      </section>

      {/* Dynamic Footer */}
      <DynamicFooter onNavigate={(page) => {
        console.log('[Home] Footer navigation requested:', page);
        
        // Handle home page sections - scroll to them
        const homeSections = ['home', 'features', 'pricing', 'platforms', 'how-it-works', 'testimonials', 'cta'];
        if (homeSections.includes(page)) {
          console.log('[Home] Scrolling to section:', page);
          setTimeout(() => {
            const section = document.getElementById(page);
            if (section) {
              section.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else {
              console.warn(`[Home] Section #${page} not found`);
            }
          }, 100);
          return;
        }
        
        // Handle other pages - pass up to App.tsx
        if (onNavigate) {
          console.log('[Home] Navigating to page:', page);
          onNavigate(page as any);
        }
      }} />

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default Home;
