import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, X, Search, Bell } from 'lucide-react';
import { getThemeColors, getUserRole, getRoleGradientStyle, getRoleDisplayName } from '../services/themeService';
import LanguageSelector from './LanguageSelector';

interface HeaderContent {
  id: string;
  section: string;
  contentKey: string;
  contentValue: string;
  contentType: string;
}

interface NavItem {
  label: string;
  href: string;
  icon?: string;
}

interface DynamicHeaderProps {
  onGetStarted?: () => void;
  isAuthenticated?: boolean;
}

const DynamicHeader: React.FC<DynamicHeaderProps> = ({ onGetStarted, isAuthenticated = false }) => {
  const { i18n } = useTranslation();
  const [content, setContent] = useState<HeaderContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  
  // Get user role for theme colors
  const userRole = getUserRole();
  const themeColors = getThemeColors(userRole);
  const roleDisplayName = getRoleDisplayName(userRole);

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
        const parsed = JSON.parse(valueStr);
        console.log(`✅ Parsed ${section}.${key}:`, parsed);
        return parsed;
      } catch (e) {
        console.error(`❌ Failed to parse ${section}.${key}:`, e, 'Value:', valueStr);
        return fallback;
      }
    }
    return valueStr;
  };

  useEffect(() => {
    fetchContent();
    
    // Handle scroll for sticky header
    const handleScroll = () => {
      setIsSticky(window.scrollY > 0);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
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
      const response = await fetch(`/api/pages/header?language=${currentLanguage}`);
      if (response.ok) {
        const data = await response.json();
        console.log('📋 Header content loaded:', data.length, 'items for language:', currentLanguage);
        setContent(data);
      }
    } catch (error) {
      console.error('Error fetching header content:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get all settings with role-based theme fallbacks
  const logoUrl = getContent('branding', 'logo_url', '/logo.png');
  const logoAlt = getContent('branding', 'logo_alt', 'Logo');
  const brandName = getContent('branding', 'brand_name', 'Posteds');
  const tagline = getContent('branding', 'tagline', '');
  
  // Use role-based colors instead of CMS colors for better differentiation
  const primaryColor = themeColors.primaryHex;
  const secondaryColor = themeColors.secondaryHex;
  
  const navItemsRaw = getContent('navigation', 'nav_items', []);
  
  // Debug the raw value
  console.log('🔍 Navigation items raw:', navItemsRaw);
  console.log('🔍 Type check:', typeof navItemsRaw, Array.isArray(navItemsRaw));
  
  // Ensure navItems is always an array
  const navItems: NavItem[] = Array.isArray(navItemsRaw) ? navItemsRaw : [];
  
  console.log('🔍 Navigation items (array):', navItems, 'Length:', navItems.length);
  
  const ctaText = getContent('navigation', 'cta_button_text', 'Get Started');
  const ctaLink = getContent('navigation', 'cta_button_link', '/signup');
  const stickyEnabled = getContent('settings', 'sticky_header', 'true') === 'true';
  const showSearch = getContent('settings', 'show_search', 'false') === 'true';
  const showNotifications = getContent('settings', 'show_notifications', 'true') === 'true';

  // Debug navigation items
  console.log(`🎨 Theme for ${roleDisplayName}:`, { primary: primaryColor, secondary: secondaryColor });

  if (loading) {
    return (
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="animate-pulse flex items-center justify-between">
            <div className="h-10 w-40 bg-gray-200 rounded"></div>
            <div className="flex gap-4">
              <div className="h-10 w-20 bg-gray-200 rounded"></div>
              <div className="h-10 w-20 bg-gray-200 rounded"></div>
              <div className="h-10 w-20 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header
      className={`bg-white transition-all duration-300 ${
        stickyEnabled && isSticky ? 'sticky top-0 z-50 shadow-lg' : 'shadow-sm'
      }`}
      style={{
        borderBottom: `3px solid ${primaryColor}`
      }}
    >
      {/* Role indicator bar for authenticated users */}
      {isAuthenticated && userRole && (
        <div 
          className="text-center py-1 text-xs font-medium text-white"
          style={{
            background: getRoleGradientStyle(userRole)
          }}
        >
          {userRole === 'admin' ? '👑 Administrator Panel' : '👤 User Dashboard'}
        </div>
      )}
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div 
              onClick={(e) => {
                e.preventDefault();
                // For SPA navigation, just scroll to top of current page
                // Don't change URL or reload page
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <img 
                src={logoUrl} 
                alt={logoAlt} 
                className="h-10 w-auto"
                onError={(e) => {
                  // Fallback if logo fails to load
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <div>
                <h1 
                  className="text-xl font-bold"
                  style={{
                    background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}
                >
                  {brandName}
                </h1>
                {tagline && (
                  <p className="text-xs text-gray-500 hidden sm:block">{tagline}</p>
                )}
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems && navItems.length > 0 ? (
              navItems.map((item: NavItem, index: number) => (
                <a
                  key={index}
                  href={item.href}
                  onClick={(e) => {
                    if (item.href.startsWith('#') && item.href !== '#') {
                      e.preventDefault();
                      const element = document.querySelector(item.href);
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    } else if (item.href === '#') {
                      e.preventDefault();
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  className="text-gray-700 hover:text-gray-900 font-medium transition-colors cursor-pointer"
                  style={{
                    borderBottom: `2px solid transparent`,
                    paddingBottom: '4px'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderBottomColor = primaryColor;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderBottomColor = 'transparent';
                  }}
                >
                  {item.label}
                </a>
              ))
            ) : (
              <span className="text-gray-400 text-sm">No navigation items</span>
            )}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center gap-4">
            {/* Search */}
            {showSearch && (
              <button className="p-2 text-gray-600 hover:text-gray-900 transition-colors">
                <Search className="w-5 h-5" />
              </button>
            )}

            {/* Notifications */}
            {showNotifications && (
              <button className="p-2 text-gray-600 hover:text-gray-900 transition-colors relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
            )}

            {/* Language Selector */}
            <LanguageSelector />

            {/* CTA Button */}
            <button
              onClick={(e) => {
                e.preventDefault();
                if (onGetStarted) {
                  onGetStarted();
                } else if (ctaLink.startsWith('#')) {
                  const element = document.querySelector(ctaLink);
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                } else {
                  window.location.href = ctaLink;
                }
              }}
              className="hidden md:block px-6 py-2 rounded-lg text-white font-medium shadow-md hover:shadow-lg transition-all cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`
              }}
            >
              {isAuthenticated 
                ? (userRole === 'admin' ? 'Admin Panel' : 'Dashboard') 
                : ctaText
              }
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:text-gray-900"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <nav className="flex flex-col gap-3">
              {navItems && navItems.length > 0 ? (
                navItems.map((item: NavItem, index: number) => (
                  <a
                    key={index}
                    href={item.href}
                    onClick={(e) => {
                      if (item.href.startsWith('#') && item.href !== '#') {
                        e.preventDefault();
                        const element = document.querySelector(item.href);
                        if (element) {
                          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                      } else if (item.href === '#') {
                        e.preventDefault();
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                      setMobileMenuOpen(false);
                    }}
                    className="px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                  >
                    {item.label}
                  </a>
                ))
              ) : (
                <span className="px-4 text-gray-400 text-sm">No navigation items</span>
              )}
              
              {/* Language Selector in Mobile Menu */}
              <div className="px-4 py-2">
                <LanguageSelector />
              </div>
              
              <button
                onClick={(e) => {
                  e.preventDefault();
                  if (onGetStarted) {
                    onGetStarted();
                  } else if (ctaLink.startsWith('#')) {
                    const element = document.querySelector(ctaLink);
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  } else {
                    window.location.href = ctaLink;
                  }
                  setMobileMenuOpen(false);
                }}
                className="mx-4 mt-2 px-6 py-2 rounded-lg text-white font-medium text-center shadow-md cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`
                }}
              >
                {isAuthenticated ? 'Go to Dashboard' : ctaText}
              </button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default DynamicHeader;
