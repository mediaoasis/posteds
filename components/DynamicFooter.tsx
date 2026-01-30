import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Twitter, Facebook, Instagram, Linkedin, Youtube, Github, Mail, Phone, MapPin } from 'lucide-react';
import ContactFormModal from './ContactFormModal';
import { getThemeColors, getUserRole, getRoleGradientStyle } from '../services/themeService';

interface FooterContent {
  id: string;
  section: string;
  contentKey: string;
  contentValue: string;
  contentType: string;
}

interface FooterLink {
  label: string;
  href: string;
}

interface SocialLink {
  platform: string;
  url: string;
  icon: string;
}

interface DynamicFooterProps {
  onNavigate?: (page: string) => void;
}

const DynamicFooter: React.FC<DynamicFooterProps> = ({ onNavigate }) => {
  const { i18n } = useTranslation();
  const [content, setContent] = useState<FooterContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [subscribeError, setSubscribeError] = useState('');
  const [contactModalOpen, setContactModalOpen] = useState(false);
  
  // Get user role and theme colors for role-based styling
  const userRole = getUserRole();
  const themeColors = getThemeColors(userRole);
  const isAuthenticated = !!userRole;
  
  // Determine footer styling based on role
  const getFooterStyle = () => {
    if (!isAuthenticated) {
      // Guest/Public - use CMS colors or default dark theme
      return {
        background: footerBg,
        borderTop: '1px solid rgba(255, 255, 255, 0.1)'
      };
    }
    
    // Authenticated users - use role-based gradients
    if (userRole === 'admin') {
      return {
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)',
        borderTop: `3px solid ${themeColors.primaryHex}`
      };
    } else {
      return {
        background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #3730a3 100%)',
        borderTop: `3px solid ${themeColors.primaryHex}`
      };
    }
  };

  // Helper function to get content value
  const getContent = (section: string, key: string, fallback: any = '') => {
    const item = content.find(
      c => c.section === section && c.contentKey === key
    );
    if (!item) return fallback;
    
    // Try to parse JSON if contentType is 'json' OR if value looks like JSON
    const valueStr = item.contentValue;
    const looksLikeJson = typeof valueStr === 'string' && 
      (valueStr.trim().startsWith('[') || valueStr.trim().startsWith('{'));
    
    if (item.contentType === 'json' || looksLikeJson) {
      try {
        return JSON.parse(valueStr);
      } catch {
        return fallback;
      }
    }
    return valueStr;
  };

  useEffect(() => {
    fetchContent();
  }, []);

  // Refetch content when language changes
  useEffect(() => {
    if (!loading) {
      fetchContent();
    }
  }, [i18n.language]);

  const fetchContent = async () => {
    try {
      const currentLanguage = i18n.language || 'en';
      const response = await fetch(`/api/pages/footer?language=${currentLanguage}`);
      if (response.ok) {
        const data = await response.json();
        setContent(data);
      }
    } catch (error) {
      console.error('Error fetching footer content:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribing(true);
    setSubscribeError('');
    
    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          email,
          source: 'footer'
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSubscribed(true);
        setEmail('');
        setTimeout(() => setSubscribed(false), 5000);
      } else {
        setSubscribeError(data.error || 'Subscription failed. Please try again.');
        setTimeout(() => setSubscribeError(''), 5000);
      }
    } catch (error) {
      console.error('Error subscribing to newsletter:', error);
      setSubscribeError('Network error. Please try again.');
      setTimeout(() => setSubscribeError(''), 5000);
    } finally {
      setSubscribing(false);
    }
  };

  // Handle footer link clicks
  const handleLinkClick = (e: React.MouseEvent, href: string, label: string) => {
    console.log(`[DynamicFooter] Link clicked: ${label}, href: ${href}`);
    
    // Handle contact link
    if (label.toLowerCase().includes('contact')) {
      e.preventDefault();
      console.log(`[DynamicFooter] Opening contact modal`);
      setContactModalOpen(true);
      return;
    }
    
    // Handle hash links
    if (href.startsWith('#') && onNavigate) {
      e.preventDefault();
      const page = href.substring(1); // Remove the '#'
      console.log(`[DynamicFooter] Navigating to page: ${page}`);
      
      // Home page sections - scroll to section on home page
      const homeSections = ['home', 'features', 'pricing', 'platforms', 'how-it-works', 'testimonials', 'cta', 'integrations', 'api-docs', 'changelog', 'roadmap', 'status', 'get-started'];
      if (homeSections.includes(page)) {
        console.log(`[DynamicFooter] Navigating to home section: ${page}`);
        onNavigate('home');
        setTimeout(() => {
          const section = document.getElementById(page);
          if (section) {
            section.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            // If section doesn't exist, just stay on home page
            console.log(`[DynamicFooter] Section #${page} not found, staying on home page`);
          }
        }, 100);
        return;
      }
      
      // Policy pages - navigate to individual policy pages
      const policyPages = ['terms', 'privacy', 'cookies', 'gdpr', 'acceptable-use', 'security'];
      if (policyPages.includes(page)) {
        console.log(`[DynamicFooter] Navigating to policy page: ${page}`);
        onNavigate(page);
        return;
      }
      
      // Other footer pages (about, blog, careers, etc.)
      console.log(`[DynamicFooter] Navigating to footer page: ${page}`);
      onNavigate(page);
    }
  };

  // Get social icon component
  const getSocialIcon = (iconName: string) => {
    const icons: { [key: string]: any } = {
      twitter: Twitter,
      facebook: Facebook,
      instagram: Instagram,
      linkedin: Linkedin,
      youtube: Youtube,
      github: Github
    };
    const Icon = icons[iconName.toLowerCase()] || Mail;
    return <Icon className="w-5 h-5" />;
  };

  // Get all settings
  const companyName = getContent('company', 'company_name', 'Posteds');
  const description = getContent('company', 'description', '');
  const copyright = getContent('company', 'copyright_text', '© 2024 Posteds');
  const companyEmail = getContent('company', 'email', '');
  const phone = getContent('company', 'phone', '');
  const address = getContent('company', 'address', '');
  
  // Ensure all link arrays are actually arrays
  const productLinksRaw = getContent('links', 'product_links', []);
  const productLinks: FooterLink[] = Array.isArray(productLinksRaw) ? productLinksRaw : [];
  
  const companyLinksRaw = getContent('links', 'company_links', []);
  const companyLinks: FooterLink[] = Array.isArray(companyLinksRaw) ? companyLinksRaw : [];
  
  const resourceLinksRaw = getContent('links', 'resource_links', []);
  const resourceLinks: FooterLink[] = Array.isArray(resourceLinksRaw) ? resourceLinksRaw : [];
  
  const legalLinksRaw = getContent('links', 'legal_links', []);
  const legalLinks: FooterLink[] = Array.isArray(legalLinksRaw) ? legalLinksRaw : [];
  
  const socialLinksRaw = getContent('social', 'social_links', []);
  const socialLinks: SocialLink[] = Array.isArray(socialLinksRaw) ? socialLinksRaw : [];
  
  const newsletterTitle = getContent('newsletter', 'newsletter_title', 'Stay Updated');
  const newsletterDesc = getContent('newsletter', 'newsletter_description', '');
  const newsletterPlaceholder = getContent('newsletter', 'newsletter_placeholder', 'Enter your email');
  const newsletterButton = getContent('newsletter', 'newsletter_button', 'Subscribe');
  const showNewsletter = getContent('settings', 'show_newsletter', 'true') === 'true';
  const showSocial = getContent('settings', 'show_social_links', 'true') === 'true';
  const footerBg = getContent('settings', 'footer_background', '#1F2937');
  const footerTextColor = getContent('settings', 'footer_text_color', '#F9FAFB');

  if (loading) {
    return (
      <footer 
        className="text-white py-12"
        style={getFooterStyle()}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse grid grid-cols-1 md:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i}>
                <div className="h-6 w-24 bg-white/20 rounded mb-4"></div>
                <div className="space-y-2">
                  <div className="h-4 w-32 bg-white/20 rounded"></div>
                  <div className="h-4 w-28 bg-white/20 rounded"></div>
                  <div className="h-4 w-36 bg-white/20 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </footer>
    );
  }

  return (
    <>
      <ContactFormModal 
        isOpen={contactModalOpen} 
        onClose={() => setContactModalOpen(false)} 
      />
      
      <footer 
        className="py-12 text-white relative overflow-hidden"
        style={getFooterStyle()}
      >
      {/* Decorative gradient overlay for authenticated users */}
      {isAuthenticated && (
        <div 
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            background: `radial-gradient(circle at top right, ${themeColors.primaryHex}, transparent 70%)`
          }}
        />
      )}
      
      <div className="relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Role indicator badge for authenticated users */}
        {isAuthenticated && (
          <div className="flex justify-center mb-8">
            <div 
              className="px-4 py-2 rounded-full text-xs font-semibold backdrop-blur-sm"
              style={{
                background: getRoleGradientStyle(userRole),
                boxShadow: `0 4px 12px ${themeColors.primaryHex}40`
              }}
            >
              {userRole === 'admin' ? '👑 Administrator Portal' : '👤 User Dashboard'}
            </div>
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          {/* Company Info */}
          <div className="lg:col-span-2">
            <h3 
              className="text-2xl font-bold mb-4"
              style={isAuthenticated ? {
                background: `linear-gradient(135deg, ${themeColors.primaryHex}, ${themeColors.secondaryHex})`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              } : {}}
            >
              {companyName}
            </h3>
            <p className="text-sm opacity-80 mb-4">{description}</p>
            
            {/* Contact Info */}
            <div className="space-y-2 text-sm">
              {companyEmail && (
                <a 
                  href={`mailto:${companyEmail}`}
                  className="flex items-center gap-2 opacity-80 hover:opacity-100 transition-all group"
                  style={isAuthenticated ? {
                    color: 'inherit'
                  } : {}}
                  onMouseEnter={(e) => {
                    if (isAuthenticated) {
                      e.currentTarget.style.color = themeColors.primaryHex;
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'inherit';
                  }}
                >
                  <Mail className="w-4 h-4" />
                  <span>{companyEmail}</span>
                </a>
              )}
              {phone && (
                <a 
                  href={`tel:${phone}`}
                  className="flex items-center gap-2 opacity-80 hover:opacity-100 transition-all"
                  onMouseEnter={(e) => {
                    if (isAuthenticated) {
                      e.currentTarget.style.color = themeColors.primaryHex;
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'inherit';
                  }}
                >
                  <Phone className="w-4 h-4" />
                  <span>{phone}</span>
                </a>
              )}
              {address && (
                <div className="flex items-start gap-2 opacity-80">
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{address}</span>
                </div>
              )}
            </div>

            {/* Social Links */}
            {showSocial && socialLinks.length > 0 && (
              <div className="flex gap-3 mt-6">
                {socialLinks.map((social: SocialLink, index: number) => (
                  <a
                    key={index}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg opacity-80 hover:opacity-100 transition-all hover:scale-110"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.1)'
                    }}
                    onMouseEnter={(e) => {
                      if (isAuthenticated) {
                        e.currentTarget.style.backgroundColor = `${themeColors.primaryHex}40`;
                        e.currentTarget.style.transform = 'scale(1.1)';
                      } else {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                    aria-label={social.platform}
                  >
                    {getSocialIcon(social.icon)}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Product Links */}
          {productLinks.length > 0 && (
            <div>
              <h4 className="font-bold mb-4 text-white/90">Product</h4>
              <ul className="space-y-2 text-sm">
                {productLinks.map((link: FooterLink, index: number) => (
                  <li key={index}>
                    <a 
                      href={link.href}
                      onClick={(e) => handleLinkClick(e, link.href, link.label)}
                      className="opacity-80 hover:opacity-100 transition-all cursor-pointer inline-block hover:translate-x-1"
                      onMouseEnter={(e) => {
                        if (isAuthenticated) {
                          e.currentTarget.style.color = themeColors.primaryHex;
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'inherit';
                      }}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Company Links */}
          {companyLinks.length > 0 && (
            <div>
              <h4 className="font-bold mb-4 text-white/90">Company</h4>
              <ul className="space-y-2 text-sm">
                {companyLinks.map((link: FooterLink, index: number) => (
                  <li key={index}>
                    <a 
                      href={link.href}
                      onClick={(e) => handleLinkClick(e, link.href, link.label)}
                      className="opacity-80 hover:opacity-100 transition-all cursor-pointer inline-block hover:translate-x-1"
                      onMouseEnter={(e) => {
                        if (isAuthenticated) {
                          e.currentTarget.style.color = themeColors.primaryHex;
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'inherit';
                      }}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Resources Links */}
          {resourceLinks.length > 0 && (
            <div>
              <h4 className="font-bold mb-4 text-white/90">Resources</h4>
              <ul className="space-y-2 text-sm">
                {resourceLinks.map((link: FooterLink, index: number) => (
                  <li key={index}>
                    <a 
                      href={link.href}
                      onClick={(e) => handleLinkClick(e, link.href, link.label)}
                      className="opacity-80 hover:opacity-100 transition-all cursor-pointer inline-block hover:translate-x-1"
                      onMouseEnter={(e) => {
                        if (isAuthenticated) {
                          e.currentTarget.style.color = themeColors.primaryHex;
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'inherit';
                      }}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Newsletter */}
        {showNewsletter && (
          <div className="border-t border-white/10 pt-8 mb-8">
            <div className="max-w-md">
              <h4 
                className="font-bold mb-2 text-lg"
                style={isAuthenticated ? {
                  color: themeColors.accentHex
                } : {}}
              >
                {newsletterTitle}
              </h4>
              <p className="text-sm opacity-80 mb-4">{newsletterDesc}</p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={newsletterPlaceholder}
                  className="flex-1 px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 transition-all"
                  style={{
                    focusRing: isAuthenticated ? themeColors.primaryHex : 'rgba(255, 255, 255, 0.5)'
                  }}
                  onFocus={(e) => {
                    if (isAuthenticated) {
                      e.currentTarget.style.borderColor = themeColors.primaryHex;
                      e.currentTarget.style.boxShadow = `0 0 0 2px ${themeColors.primaryHex}40`;
                    }
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                  required
                  disabled={subscribing}
                />
                <button
                  type="submit"
                  disabled={subscribing}
                  className="px-6 py-3 rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95 shadow-lg"
                  style={isAuthenticated ? {
                    background: `linear-gradient(135deg, ${themeColors.primaryHex}, ${themeColors.secondaryHex})`,
                    color: 'white',
                    boxShadow: `0 4px 12px ${themeColors.primaryHex}60`
                  } : {
                    background: 'white',
                    color: '#111827'
                  }}
                >
                  {subscribing ? 'Subscribing...' : newsletterButton}
                </button>
              </form>
              {subscribed && (
                <p 
                  className="text-sm mt-3 flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
                  style={{
                    backgroundColor: 'rgba(34, 197, 94, 0.2)',
                    color: '#86efac',
                    border: '1px solid rgba(34, 197, 94, 0.3)'
                  }}
                >
                  <span className="text-lg">✓</span>
                  <span>Success! Check your email for confirmation.</span>
                </p>
              )}
              {subscribeError && (
                <p 
                  className="text-sm mt-3 flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
                  style={{
                    backgroundColor: 'rgba(239, 68, 68, 0.2)',
                    color: '#fca5a5',
                    border: '1px solid rgba(239, 68, 68, 0.3)'
                  }}
                >
                  <span className="text-lg">✗</span>
                  <span>{subscribeError}</span>
                </p>
              )}
            </div>
          </div>
        )}

        {/* Legal Links & Copyright */}
        <div className="border-t pt-8" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm opacity-60">{copyright}</p>
            {legalLinks.length > 0 && (
              <div className="flex gap-6 text-sm">
                {legalLinks.map((link: FooterLink, index: number) => (
                  <a
                    key={index}
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href, link.label)}
                    className="opacity-60 hover:opacity-100 transition-all cursor-pointer"
                    onMouseEnter={(e) => {
                      if (isAuthenticated) {
                        e.currentTarget.style.color = themeColors.accentHex;
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'inherit';
                    }}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </footer>
    </>
  );
};


export default DynamicFooter;
