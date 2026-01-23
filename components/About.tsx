import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Rocket, Target, Users, Heart, ArrowLeft } from 'lucide-react';
import DynamicHeader from './DynamicHeader';
import DynamicFooter from './DynamicFooter';
import SEO from './SEO';
import { getSEOConfig, getSEOConfigSync, PageSEO } from '../config/seo.config';

interface PageContent {
  section: string;
  contentKey: string;
  contentValue: string;
  contentType: string;
}

interface AboutProps {
  onBack: () => void;
  pageId?: string;
  onNavigate?: (page: string) => void;
  isAuthenticated?: boolean;
  onDashboard?: () => void;
}

const About: React.FC<AboutProps> = ({ onBack, pageId = 'about', onNavigate, isAuthenticated = false, onDashboard }) => {
  const { i18n } = useTranslation();
  const [content, setContent] = useState<PageContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [seo, setSeo] = useState<PageSEO>(getSEOConfigSync(pageId));

  // Fetch dynamic SEO data
  useEffect(() => {
    getSEOConfig(pageId, i18n.language).then(setSeo);
  }, [pageId, i18n.language]);

  useEffect(() => {
    const fetchContent = async () => {
      setLoading(true);
      const currentLanguage = i18n.language || 'en';
      console.log(`[About] Fetching content for page: ${pageId}, language: ${currentLanguage}`);
      try {
        const response = await fetch(`/api/pages/${pageId}?language=${currentLanguage}`);
        console.log(`[About] Response status for ${pageId}: ${response.status}`);
        if (response.ok) {
          const data = await response.json();
          console.log(`[About] Received ${data.length} content items for ${pageId}:`, data);
          setContent(data);
        } else {
          console.error(`[About] Failed to fetch ${pageId} content: ${response.status}`);
          setContent([]);
        }
      } catch (error) {
        console.error(`[About] Error fetching ${pageId} content:`, error);
        setContent([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchContent();
  }, [pageId, i18n.language]);

  const getContent = (section: string, key: string, fallback = '') => {
    const item = content.find(
      c => c.section === section && c.contentKey === key
    );
    return item ? item.contentValue : fallback;
  };

  const getUniqueSection = (): string[] => {
    const sections = new Set<string>(content.map(c => c.section));
    return Array.from(sections);
  };

  const hasSection = (section: string) => {
    return content.some(c => c.section === section);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <SEO 
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords}
        ogType={seo.ogType}
        twitterCard={seo.twitterCard}
      />
      <DynamicHeader onGetStarted={onBack} isAuthenticated={isAuthenticated} />
      
      {/* Back Button */}
      <div className="px-4 pt-8">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
          >
            <ArrowLeft size={20} />
            Back to Home
          </button>
          {isAuthenticated && onDashboard && (
            <button
              onClick={onDashboard}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
            >
              Go to Dashboard
            </button>
          )}
        </div>
      </div>
      
      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
            {getContent('hero', 'title', pageId.charAt(0).toUpperCase() + pageId.slice(1).replace(/-/g, ' '))}
          </h1>
          <p className="text-xl text-gray-600">
            {getContent('hero', 'subtitle', 'Empowering brands with AI-driven social media management')}
          </p>
        </div>
      </section>

      {/* Dynamic Content Sections - render based on what's in the database */}
      {hasSection('mission') && hasSection('vision') && (
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Mission */}
              <div className="bg-white rounded-2xl shadow-xl p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl">
                    <Target className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {getContent('mission', 'title', 'Our Mission')}
                  </h2>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  {getContent('mission', 'description', 'To democratize social media management...')}
                </p>
              </div>

              {/* Vision */}
              <div className="bg-white rounded-2xl shadow-xl p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl">
                    <Rocket className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {getContent('vision', 'title', 'Our Vision')}
                  </h2>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  {getContent('vision', 'description', 'To become the world\'s most trusted platform...')}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Team Section */}
      {hasSection('team') && (
        <section className="py-16 px-4 bg-white/50">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl">
                <Users className="w-8 h-8 text-white" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {getContent('team', 'title', 'Our Team')}
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {getContent('team', 'description', 'We\'re a diverse team of experts...')}
            </p>
          </div>
        </section>
      )}

      {/* Values Section */}
      {hasSection('values') && (
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              Our Values
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="inline-flex p-4 bg-purple-100 rounded-2xl mb-4">
                  <Heart className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Customer First</h3>
                <p className="text-gray-600">
                  We put our customers at the heart of everything we do
                </p>
              </div>
              <div className="text-center">
                <div className="inline-flex p-4 bg-pink-100 rounded-2xl mb-4">
                  <Rocket className="w-8 h-8 text-pink-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Innovation</h3>
                <p className="text-gray-600">
                  Constantly pushing boundaries with cutting-edge AI
                </p>
              </div>
              <div className="text-center">
                <div className="inline-flex p-4 bg-purple-100 rounded-2xl mb-4">
                  <Users className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Collaboration</h3>
                <p className="text-gray-600">
                  Working together to achieve remarkable results
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Generic content sections for other pages like Blog, Help, etc. */}
      {content.filter(c => !['hero', 'mission', 'vision', 'team', 'values'].includes(c.section)).length > 0 && (
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            {getUniqueSection().filter(s => !['hero', 'mission', 'vision', 'team', 'values'].includes(s)).map(section => {
              const sectionContent = content.filter(c => c.section === section);
              const title = sectionContent.find(c => c.contentKey === 'title')?.contentValue;
              const description = sectionContent.find(c => c.contentKey === 'description')?.contentValue;
              const listContent = sectionContent.find(c => c.contentKey === 'list')?.contentValue;
              
              // Get other text fields (like email, phone, etc.)
              const otherFields = sectionContent.filter(c => 
                c.contentKey !== 'title' && 
                c.contentKey !== 'description' && 
                c.contentKey !== 'list' &&
                c.contentType === 'text'
              );
              
              return (
                <div key={section} className="mb-12">
                  {title && (
                    <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">
                      {title}
                    </h2>
                  )}
                  {description && (
                    <p className="text-lg text-gray-600 mb-8 text-center max-w-3xl mx-auto">
                      {description}
                    </p>
                  )}
                  
                  {/* Render list content (objects or strings) */}
                  {listContent && (() => {
                    try {
                      const items = JSON.parse(listContent);
                      if (Array.isArray(items) && items.length > 0) {
                        // Check if items are objects or strings
                        const isObjectArray = typeof items[0] === 'object';
                        
                        if (isObjectArray) {
                          // Render as cards for objects
                          return (
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                              {items.map((item: any, idx: number) => (
                                <div key={idx} className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
                                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                                    {item.name || item.title || `Item ${idx + 1}`}
                                  </h3>
                                  {item.description && (
                                    <p className="text-gray-600 text-sm">
                                      {item.description}
                                    </p>
                                  )}
                                  {item.count !== undefined && (
                                    <p className="text-purple-600 text-sm mt-2 font-medium">
                                      {item.count} items
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          );
                        } else {
                          // Render as bullet list for strings
                          return (
                            <ul className="max-w-2xl mx-auto space-y-3">
                              {items.map((item: string, idx: number) => (
                                <li key={idx} className="flex items-start">
                                  <span className="text-purple-600 mr-3 mt-1">✓</span>
                                  <span className="text-gray-700">{item}</span>
                                </li>
                              ))}
                            </ul>
                          );
                        }
                      }
                    } catch (e) {
                      console.error('Error parsing list content:', e);
                    }
                    return null;
                  })()}
                  
                  {/* Render other text fields (like email, phone, etc.) */}
                  {otherFields.length > 0 && (
                    <div className="max-w-2xl mx-auto mt-6 space-y-2">
                      {otherFields.map((field, idx) => (
                        <div key={idx} className="text-center">
                          <span className="font-semibold text-gray-700 capitalize">
                            {field.contentKey.replace(/_/g, ' ')}:
                          </span>{' '}
                          <span className="text-gray-600">{field.contentValue}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Common Footer */}
      <DynamicFooter onNavigate={onNavigate} />
    </div>
  );
};

export default About;
