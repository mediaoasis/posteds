import React, { useState, useEffect, lazy, Suspense } from 'react';
import './i18n'; // Initialize i18n
import Sidebar from './components/Sidebar';
import { ActiveTab, BrandDNA as BrandDNAType, ContentItem } from './types';
import { Search, Bell, CheckCircle, X, Sparkles, Zap } from 'lucide-react';
import { publishToPlatform, createPost, getUserPosts } from './services/gemini.client';
import LanguageSelector from './components/LanguageSelector';
import { getBackendUrl } from './api.config';
import { getThemeColors } from './services/themeService';
import { trackPageView, setUserProperties } from './services/analytics';

// Lazy load heavy components
const Dashboard = lazy(() => import('./components/Dashboard'));
const BrandDNA = lazy(() => import('./components/BrandDNA'));
const ContentStrategist = lazy(() => import('./components/ContentStrategist'));
const ContentEngine = lazy(() => import('./components/ContentEngine'));
const CalendarView = lazy(() => import('./components/CalendarView'));
const MediaLibrary = lazy(() => import('./components/MediaLibrary'));
const PerformanceBrain = lazy(() => import('./components/PerformanceBrain'));
const Monetization = lazy(() => import('./components/Monetization'));
const Connections = lazy(() => import('./components/Connections'));
const Credentials = lazy(() => import('./components/Credentials'));
const Documentation = lazy(() => import('./components/Documentation'));
const PaymentHistory = lazy(() => import('./components/PaymentHistory'));
const Credits = lazy(() => import('./components/Credits'));
const Profile = lazy(() => import('./components/Profile'));
const EmailLogs = lazy(() => import('./components/EmailLogs'));
const ManageUsers = lazy(() => import('./components/ManageUsers'));
const PlatformResponses = lazy(() => import('./components/PlatformResponses'));
const AdminLogin = lazy(() => import('./components/AdminLogin'));
const Signup = lazy(() => import('./components/Signup'));
const AdminPosts = lazy(() => import('./components/AdminPosts'));
const APIConnectionTest = lazy(() => import('./components/APIConnectionTest'));
const PlanModal = lazy(() => import('./components/PlanModal'));
const Home = lazy(() => import('./components/Home'));
const Policies = lazy(() => import('./components/Policies'));
const ContactUs = lazy(() => import('./components/ContactUs'));
const LanguageSupport = lazy(() => import('./components/LanguageSupport'));
const FAQ = lazy(() => import('./components/FAQ'));
const AdminContentManager = lazy(() => import('./components/AdminContentManager'));
const AdminSEOManager = lazy(() => import('./components/AdminSEOManager'));
const AdminAnalyticsManager = lazy(() => import('./components/AdminAnalyticsManager'));
const AdminContactsManager = lazy(() => import('./components/AdminContactsManager'));
const AdminPricingManager = lazy(() => import('./components/AdminPricingManager'));
const About = lazy(() => import('./components/About'));
const PaymentProcessing = lazy(() => import('./components/PaymentProcessing'));

// Loading fallback component with role-based theming
const LoadingFallback = ({ userRole }: { userRole?: string }) => {
  const themeColors = getThemeColors(userRole);
  return (
    <div className="flex items-center justify-center h-screen">
      <div className="flex flex-col items-center gap-4">
        <div 
          className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin"
          style={{
            borderColor: `${themeColors.primaryHex} transparent transparent transparent`
          }}
        ></div>
        <p className="text-slate-600 font-medium">Loading...</p>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  // Initialize currentPage based on URL to prevent flash of home page
  const getInitialPage = (): 'home' | 'login' | 'signup' | 'policies' | 'contact' | 'languages' | 'faq' | 'about' | 'blog' | 'careers' | 'press' | 'help' | 'docs' | 'tutorials' | 'partners' | 'affiliates' | 'community' | 'case-studies' | 'terms' | 'privacy' | 'cookies' | 'gdpr' | 'acceptable-use' | 'security' => {
    const path = window.location.pathname;
    if (path === '/signup') return 'signup';
    if (path === '/login') return 'login';
    if (path === '/dashboard') return 'home'; // Start with home, will determine dashboard vs home based on auth
    if (path === '/policies') return 'policies';
    if (path === '/contact') return 'contact';
    if (path === '/faq') return 'faq';
    if (path === '/about') return 'about';
    if (path === '/languages') return 'languages';
    if (path === '/terms') return 'terms';
    if (path === '/privacy') return 'privacy';
    if (path === '/cookies') return 'cookies';
    if (path === '/gdpr') return 'gdpr';
    if (path === '/acceptable-use') return 'acceptable-use';
    if (path === '/security') return 'security';
    return 'home';
  };
  
  const [showHome, setShowHome] = useState<boolean>(window.location.pathname !== '/dashboard');
  const [currentPage, setCurrentPage] = useState<'home' | 'login' | 'signup' | 'policies' | 'contact' | 'languages' | 'faq' | 'about' | 'blog' | 'careers' | 'press' | 'help' | 'docs' | 'tutorials' | 'partners' | 'affiliates' | 'community' | 'case-studies' | 'terms' | 'privacy' | 'cookies' | 'gdpr' | 'acceptable-use' | 'security'>(getInitialPage());
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [dna, setDna] = useState<BrandDNAType | null>(null);
  const [draftTopic, setDraftTopic] = useState<string>('');
  const [scheduledPosts, setScheduledPosts] = useState<ContentItem[]>([]);
  const [toasts, setToasts] = useState<{id: number, message: string, type: 'success' | 'info'}[]>([]);
  const [autoPost, setAutoPost] = useState<boolean>(false);
  const [processingPosts, setProcessingPosts] = useState<Set<string>>(new Set());
  const processingPostsRef = React.useRef<Set<string>>(new Set()); // Use ref to prevent stale closure issues
  const [auth, setAuth] = useState<{ token: string; role: string } | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [selectedMediaUrl, setSelectedMediaUrl] = useState<string>(''); // Track selected media from Media Library
  const [userPlan, setUserPlan] = useState<{ plan: string; credits: number; maxCredits: number }>({
    plan: 'pro',
    credits: 7500,
    maxCredits: 10000
  });

  const getAuthHeaders = () => {
    const authData = localStorage.getItem('posteds_auth');
    if (!authData) return { 'Content-Type': 'application/json' };
    const parsed = JSON.parse(authData);
    return {
      'Content-Type': 'application/json',
      ...(parsed.token ? { 'Authorization': `Bearer ${parsed.token}` } : {})
    };
  };
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [preSelectedPlan, setPreSelectedPlan] = useState<string | null>(null);

  const handleCreditsUpdate = (newCredits: number) => {
    setUserPlan(prev => ({ ...prev, credits: newCredits }));
  };

  const handlePlanUpgrade = (newPlan: string, credits: number, maxCredits: number) => {
    setUserPlan({ plan: newPlan, credits, maxCredits });
  };

  const handleOpenPlanModal = () => {
    setIsPlanModalOpen(true);
  };

  const addToast = (message: string, type: 'success' | 'info' = 'info') => {
    if (!message) return;
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Handle URL-based routing
  useEffect(() => {
    const handleRouteChange = () => {
      const path = window.location.pathname;
      console.log('🔄 Route changed to:', path);
      
      // Map URL paths to page states
      if (path === '/signup') {
        setCurrentPage('signup');
        setShowHome(false);
      } else if (path === '/login') {
        setCurrentPage('login');
        setShowHome(false);
      } else if (path === '/dashboard') {
        // Dashboard route - only accessible when authenticated
        if (auth) {
          setShowHome(false);
          setActiveTab('dashboard');
        } else {
          // Redirect to login if not authenticated
          setCurrentPage('login');
          setShowHome(false);
        }
      } else if (path === '/payment-processing') {
        console.log('💳💳💳 PAYMENT PROCESSING ROUTE DETECTED!');
        setCurrentPage('home');
        setShowHome(false);
        setActiveTab('payment-processing');
      } else if (path === '/policies') {
        setCurrentPage('policies');
        setShowHome(false);
      } else if (path === '/contact') {
        setCurrentPage('contact');
        setShowHome(false);
      } else if (path === '/faq') {
        setCurrentPage('faq');
        setShowHome(false);
      } else if (path === '/about') {
        setCurrentPage('about');
        setShowHome(false);
      } else if (path === '/languages') {
        setCurrentPage('languages');
        setShowHome(false);
      } else if (path === '/terms') {
        setCurrentPage('terms');
        setShowHome(false);
      } else if (path === '/privacy') {
        setCurrentPage('privacy');
        setShowHome(false);
      } else if (path === '/cookies') {
        setCurrentPage('cookies');
        setShowHome(false);
      } else if (path === '/gdpr') {
        setCurrentPage('gdpr');
        setShowHome(false);
      } else if (path === '/acceptable-use') {
        setCurrentPage('acceptable-use');
        setShowHome(false);
      } else if (path === '/security') {
        setCurrentPage('security');
        setShowHome(false);
      } else if (path === '/' || path === '/home') {
        setCurrentPage('home');
        if (!auth) {
          setShowHome(true);
        }
      }
    };

    // Handle initial route on mount
    handleRouteChange();

    // Listen for browser back/forward button
    window.addEventListener('popstate', handleRouteChange);

    return () => {
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, [auth]);

  // Track page views and user properties for analytics
  useEffect(() => {
    // Track page view
    const path = window.location.pathname;
    const pageName = currentPage === 'home' ? 'Home' : currentPage.charAt(0).toUpperCase() + currentPage.slice(1);
    trackPageView(path, pageName);
    
    // Track user properties if authenticated
    if (auth) {
      setUserProperties({
        user_id: auth.userId,
        user_plan: userPlan.plan,
        user_role: auth.role,
      });
    }
  }, [currentPage, auth, userPlan]);

  // Update browser URL when currentPage changes
  useEffect(() => {
    const path = window.location.pathname;
    
    console.log('🔧 URL sync check:', { path, currentPage, auth: !!auth, showHome });
    
    // Skip URL sync for payment-processing page completely
    if (path === '/payment-processing' || currentPage === 'payment-processing') {
      console.log('⏸️ Skipping URL sync for payment-processing page');
      return;
    }
    
    // For authenticated users, manage dashboard route
    if (auth && !showHome && activeTab === 'dashboard' && currentPage === 'home' && path !== '/dashboard') {
      window.history.pushState({}, '', '/dashboard');
      console.log('📍 Updated URL to: /dashboard');
      return;
    }
    
    // For unauthenticated users or specific pages
    const expectedPath = currentPage === 'home' ? '/' : `/${currentPage}`;
    
    if (path !== expectedPath && !auth) {
      // Update URL without reloading the page
      window.history.pushState({}, '', expectedPath);
      console.log('📍 Updated URL to:', expectedPath);
    }
  }, [currentPage, auth, showHome, activeTab]);

  // Old payment callback logic removed - now handled by PaymentProcessing page

  // Restore session on app load
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const storedAuth = localStorage.getItem('posteds_auth');
        if (storedAuth) {
          const authData = JSON.parse(storedAuth);
          
          // Validate the token with the server
          const backendUrl = getBackendUrl();
          const response = await fetch(`${backendUrl}/api/validate-token`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${authData.token}`
            }
          });

          if (response.ok) {
            const validationData = await response.json();
            
            // Update auth with userId from validation
            const enrichedAuth = {
              ...authData,
              userId: validationData.user.id,
              username: validationData.user.username,
              role: validationData.user.role,
              plan: validationData.user.plan,
              credits: validationData.user.credits,
              maxCredits: validationData.user.maxCredits,
              avatarStyle: validationData.user.avatarStyle || '6366f1'
            };
            
            setAuth(enrichedAuth);
            setUserPlan({
              plan: validationData.user.plan,
              credits: validationData.user.credits,
              maxCredits: validationData.user.maxCredits
            });
            
            // Update localStorage with complete data
            localStorage.setItem('posteds_auth', JSON.stringify(enrichedAuth));
            
            // Redirect to dashboard when session is restored
            setShowHome(false);
            setActiveTab('dashboard');
            
            // Only update URL if not already on a specific route
            const currentPath = window.location.pathname;
            if (currentPath === '/' || currentPath === '/home' || currentPath === '/login' || currentPath === '/signup') {
              window.history.replaceState({}, '', '/dashboard');
            }
            
            addToast('Session restored successfully', 'success');
          } else {
            // Token is invalid, clear it
            localStorage.removeItem('posteds_auth');
          }
        }
      } catch (error) {
        console.error('Session restoration failed:', error);
        localStorage.removeItem('posteds_auth');
      } finally {
        setIsCheckingAuth(false);
      }
    };

    restoreSession();
  }, []);

  // Load Brand DNA when user is authenticated
  useEffect(() => {
    const loadDNA = async () => {
      if (!auth?.userId || dna) return; // Skip if no user or DNA already loaded
      
      try {
        const backendUrl = getBackendUrl();
        const response = await fetch(`${backendUrl}/api/brand-dna/${auth.userId}`, {
          headers: {
            'Authorization': `Bearer ${auth.token}`
          }
        });
        
        if (response.ok) {
          const savedData = await response.json();
          console.log('✅ Loaded Brand DNA from App.tsx:', savedData);
          // API returns { dna: { ... } }, extract the dna object
          if (savedData.dna) {
            setDna(savedData.dna);
          } else {
            // If API returns DNA object directly (for backward compatibility)
            setDna(savedData);
          }
        }
      } catch (error) {
        console.log('ℹ️ No Brand DNA found for user');
      }
    };
    
    loadDNA();
  }, [auth?.userId]); // Load when userId becomes available

  // Save auth to localStorage whenever it changes
  useEffect(() => {
    if (auth) {
      localStorage.setItem('posteds_auth', JSON.stringify(auth));
    } else {
      localStorage.removeItem('posteds_auth');
    }
  }, [auth]);

  // Periodic token validation (check every 30 minutes instead of 5)
  useEffect(() => {
    if (!auth) return;

    const validateToken = async () => {
      try {
        const backendUrl = getBackendUrl();
        const response = await fetch(`${backendUrl}/api/validate-token`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${auth.token}`
          }
        });

        if (response.ok) {
          const validationData = await response.json();
          
          // Update user plan from validation if available
          if (validationData.user) {
            setUserPlan({
              plan: validationData.user.plan,
              credits: validationData.user.credits,
              maxCredits: validationData.user.maxCredits
            });
          }
        } else {
          // Token is invalid or expired
          localStorage.removeItem('posteds_auth');
          setAuth(null);
          addToast('Session expired. Please login again.', 'info');
        }
      } catch (error) {
        console.error('Token validation error:', error);
      }
    };

    // Validate on user interaction or page visibility change, not immediately
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        validateToken();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Also validate every 30 minutes
    const interval = setInterval(validateToken, 30 * 60 * 1000);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [auth]);

  // Fetch user's scheduled posts only when Calendar or Engine tab is active
  useEffect(() => {
    const fetchScheduledPosts = async () => {
      // Only fetch if user is viewing Calendar or Engine tab
      if (auth?.userId && (activeTab === 'calendar' || activeTab === 'engine')) {
        try {
          const posts = await getUserPosts(auth.userId);
          // Filter only scheduled posts
          const scheduled = posts.filter((p: any) => p.status === 'scheduled').map((p: any) => ({
            id: p.id,
            platform: p.platform,
            content: p.content,
            imageUrl: p.imageUrl || undefined,
            status: 'Scheduled',
            scheduledFor: p.scheduledFor,
            createdAt: p.createdAt
          }));
          setScheduledPosts(scheduled);
          console.log('Loaded scheduled posts:', scheduled.length);
        } catch (error) {
          console.error('Error fetching scheduled posts:', error);
        }
      }
    };
    
    fetchScheduledPosts();
  }, [auth?.userId, activeTab]); // Added activeTab dependency

  // Load auto-post setting only when Engine tab is active
  useEffect(() => {
    const loadAutoPostSetting = async () => {
      if (!auth?.token || activeTab !== 'engine') {
        console.log('Skipping auto-post setting load - no auth token or not on engine tab');
        return;
      }
      
      try {
        const response = await fetch('/api/user-config/auto_post_enabled', { 
          headers: getAuthHeaders() 
        });
        if (response.ok) {
          const data = await response.json();
          const isEnabled = data.value === 'true';
          setAutoPost(isEnabled);
          console.log('Auto-post setting loaded:', isEnabled);
        }
      } catch (error) {
        console.error('Error loading auto-post setting:', error);
      }
    };
    
    loadAutoPostSetting();
  }, [auth?.token, activeTab]); // Added activeTab dependency

  // Simulated Agentic Background Worker
  useEffect(() => {
    if (!autoPost) {
      console.log('[Agent] Auto-post is disabled');
      return;
    }

    if (!auth?.userId) {
      console.log('[Agent] No user ID available, auto-post monitoring paused');
      return;
    }

    console.log('[Agent] Auto-post monitoring enabled, checking every 5 seconds');
    const interval = setInterval(async () => {
      const now = new Date();
      console.log(`[Agent] Checking for due posts... Current time: ${now.toISOString()}`);
      
      try {
        // Fetch fresh scheduled posts from database - ONLY get 'scheduled' status posts
        const posts = await getUserPosts(auth.userId);
        const scheduled = posts.filter((p: any) => p.status === 'scheduled'); // Changed: only get 'scheduled', not 'publishing'
        
        console.log(`[Agent] Total scheduled posts: ${scheduled.length}`);
        
        const duePosts = scheduled.filter((post: any) => {
          const scheduledTime = new Date(post.scheduledFor);
          const isDue = scheduledTime <= now;
          const isNotProcessing = !processingPostsRef.current.has(post.id); // Use ref instead of state
          const isScheduledStatus = post.status === 'scheduled'; // ONLY process posts with 'scheduled' status
          if (post.status === 'scheduled') {
            console.log(`[Agent] Post ${post.id}: scheduled for ${scheduledTime.toISOString()}, due: ${isDue}, processing: ${!isNotProcessing}, ref has: ${processingPostsRef.current.has(post.id)}`);
          }
          // Triple check: must be scheduled status, must be due, must not be processing
          return isDue && isNotProcessing && isScheduledStatus;
        });

        if (duePosts.length > 0) {
          console.log(`[Agent] Found ${duePosts.length} due posts, publishing...`);
          
          for (const post of duePosts) {
            // Check one more time if already processing (double-check)
            if (processingPostsRef.current.has(post.id)) {
              console.log(`[Agent] ⚠️ Post ${post.id} already being processed, skipping...`);
              continue;
            }
            
            // IMMEDIATELY add to ref to block other checks
            processingPostsRef.current.add(post.id);
            
            try {
              console.log(`[Agent] Auto-publishing due post: ${post.id} to ${post.platform}`);
              
              // IMMEDIATELY mark post as 'publishing' in database to prevent duplicate attempts
              await fetch(`/api/posts/${post.id}`, {
                method: 'PATCH',
                headers: getAuthHeaders(),
                body: JSON.stringify({ 
                  status: 'publishing', 
                  publishAttempts: (post.publishAttempts || 0) + 1,
                  lastPublishAttempt: new Date().toISOString() 
                })
              });
              
              // THEN mark as processing in local state
              setProcessingPosts(prev => new Set([...prev, post.id]));
              
              // Use the provided imageUrl directly - don't generate fallback
              const imageUrl = post.imageUrl;
              
              // Only Instagram requires an image, Facebook allows text-only posts
              if (post.platform === 'Instagram' && !imageUrl) {
                console.warn(`[Agent] No image URL provided for Instagram post. Instagram requires images.`);
                addToast(`Instagram post requires an image. Skipping post: ${post.id}`);
                // Mark as failed in database with error details
                await fetch(`/api/posts/${post.id}`, {
                  method: 'PATCH',
                  headers: getAuthHeaders(),
                  body: JSON.stringify({ 
                    status: 'failed',
                    platformError: 'Instagram posts require an image URL',
                    publishAttempts: (post.publishAttempts || 0) + 1,
                    lastPublishAttempt: new Date().toISOString()
                  })
                });
                setScheduledPosts(prev => prev.map(p => 
                  p.id === post.id ? { ...p, status: 'Failed' as const } : p
                ));
                continue;
              }
              
              console.log(`[Agent] Publishing to ${post.platform}...`);
              
              // Publish to platform (database status already set to 'publishing' above)
              const result = await publishToPlatform(post.platform, post.content, { 
                imageUrl: imageUrl || undefined,
                userId: auth.userId
              });
              
              // Update database status with platform response data
              await fetch(`/api/posts/${post.id}`, {
                method: 'PATCH',
                headers: getAuthHeaders(),
                body: JSON.stringify({ 
                  status: 'published', 
                  publishedAt: new Date().toISOString(),
                  platformPostId: result.platformResponse?.platformPostId || result.id,
                  platformResponse: result.platformResponse ? JSON.stringify(result.platformResponse) : null
                })
              });
              
              
              console.log(`[Agent] ✅ Successfully published post ${post.id}`);
              addToast(`Agent successfully published scheduled post to ${post.platform}!`, 'success');
              
              // Remove from processing ref and state after successful publish
              processingPostsRef.current.delete(post.id);
              setProcessingPosts(prev => {
                const newSet = new Set(prev);
                newSet.delete(post.id);
                return newSet;
              });
            } catch (error: any) {
              const errorMsg = error?.message || "Background Task Error";
              console.error(`[Agent] ❌ Auto-post error for ${post.id}:`, error);
              
              // Update database to failed status with error details
              await fetch(`/api/posts/${post.id}`, {
                method: 'PATCH',
                headers: getAuthHeaders(),
                body: JSON.stringify({ 
                  status: 'failed',
                  platformError: errorMsg,
                  publishAttempts: (post.publishAttempts || 0) + 1,
                  lastPublishAttempt: new Date().toISOString()
                })
              });
              addToast(`Auto-post failed: ${errorMsg}`);
              
              // Remove from processing ref and state after failure
              processingPostsRef.current.delete(post.id);
              setProcessingPosts(prev => {
                const newSet = new Set(prev);
                newSet.delete(post.id);
                return newSet;
              });
            }
          }
        }
      } catch (error) {
        console.error('[Agent] Error checking for due posts:', error);
      }
    }, 30000); // Check every 30 seconds (optimized for performance)

    return () => clearInterval(interval);
  }, [autoPost, auth?.userId]);

  const navigateWithTopic = (tab: ActiveTab, topic: string) => {
    setDraftTopic(topic);
    setActiveTab(tab);
  };

  const handleMediaSelect = (mediaUrl: string, mediaType: 'image' | 'video' | 'logo' | 'other') => {
    setSelectedMediaUrl(mediaUrl);
    const mediaTypeLabel = mediaType === 'video' ? 'Video' : 'Image';
    addToast(`${mediaTypeLabel} added to Content Engine!`, 'success');
    setActiveTab('engine'); // Switch to Content Engine
  };

  const handlePostPublished = (postId?: string) => {
    // Clear selected media URL to prevent re-showing toast
    setSelectedMediaUrl('');
    // Redirect to platform responses (posts list)
    setActiveTab('platform-responses');
    // Could add logic here to highlight the specific post if needed
    if (postId) {
      console.log('Published post ID:', postId);
    }
  };

  const handleSchedulePost = async (post: ContentItem) => {
    try {
      if (!auth?.userId) {
        console.error('No user ID available for scheduling post');
        addToast('Please log in to schedule posts', 'info');
        return;
      }
      
      // Save to database
      const savedPost = await createPost({
        userId: auth.userId,
        platform: post.platform,
        content: post.content,
        imageUrl: post.imageUrl,
        status: 'scheduled',
        scheduledFor: new Date(post.scheduledFor)
      });
      
      // Update local state
      setScheduledPosts(prev => [...prev, {
        ...post,
        id: savedPost.id
      }]);
      
      console.log('Post scheduled successfully:', savedPost);
    } catch (error) {
      console.error('Error scheduling post:', error);
      addToast('Failed to schedule post', 'info');
    }
  };

  const handleLogout = async () => {
    if (auth?.token) {
      await fetch('/api/logout', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${auth.token}` }
      });
    }
    localStorage.removeItem('posteds_auth');
    setAuth(null);
    addToast('Logged out successfully', 'success');
  };

  const renderContent = () => {
    return (
      <Suspense fallback={<LoadingFallback />}>
        {(() => {
          switch (activeTab) {
            case 'dashboard': return <Dashboard onNavigate={navigateWithTopic} hasDNA={!!dna} auth={auth} userPlan={userPlan} onUpgrade={handleOpenPlanModal} />;
            case 'dna': return (
              <BrandDNA 
                dna={dna} 
                setDna={setDna} 
                userPlan={userPlan}
                onUpgrade={handleOpenPlanModal}
                onCreditsUpdate={handleCreditsUpdate}
                userId={auth?.userId}
              />
            );
            case 'strategist': return (
              <ContentStrategist 
                dna={dna} 
                onNavigate={navigateWithTopic}
                userPlan={userPlan}
                onUpgrade={handleOpenPlanModal}
                onCreditsUpdate={handleCreditsUpdate}
                userId={auth?.userId}
              />
            );
            case 'engine': return (
              <ContentEngine 
                dna={dna} 
                initialTopic={draftTopic} 
                selectedMediaUrl={selectedMediaUrl}
                onAction={addToast} 
                onSchedulePost={handleSchedulePost}
                onPostPublished={handlePostPublished}
                onNavigate={setActiveTab}
                autoPostEnabled={autoPost}
                onToggleAutoPost={async (val) => {
                  setAutoPost(val);
                  // Save to database
                  try {
                    await fetch('/api/config', {
                      method: 'POST',
                      headers: getAuthHeaders(),
                      body: JSON.stringify({ key: 'auto_post_enabled', value: String(val) })
                    });
                    console.log('Auto-post setting saved:', val);
                    addToast(val ? 'Auto-post enabled - monitoring scheduled posts' : 'Auto-post disabled', 'success');
                  } catch (error) {
                    console.error('Error saving auto-post setting:', error);
                  }
                }}
                userPlan={userPlan}
                onUpgrade={handleOpenPlanModal}
                onCreditsUpdate={handleCreditsUpdate}
                userId={auth?.userId}
              />
            );
            case 'calendar': return (
              <CalendarView 
                scheduledPosts={scheduledPosts} 
                onAction={addToast} 
                autoPostMode={autoPost}
                userId={auth?.userId || ''}
                userPlan={userPlan}
                onUpgrade={handleOpenPlanModal}
                onNavigate={navigateWithTopic}
              />
            );
            case 'media': return <MediaLibrary onAction={addToast} onSelectMedia={handleMediaSelect} userPlan={userPlan} onCreditsUpdate={handleCreditsUpdate} />;
            case 'connections': return <Connections onAction={addToast} onNavigate={(tab) => setActiveTab(tab)} />;
            case 'credentials': return <Credentials onAction={addToast} />;
            case 'performance': return <PerformanceBrain onNavigate={navigateWithTopic} userId={auth?.userId || ''} />;
            case 'monetization': return (
              <Monetization 
                dna={dna} 
                onAction={addToast}
                userPlan={userPlan}
                onUpgrade={handleOpenPlanModal}
                onCreditsUpdate={handleCreditsUpdate}
                userId={auth?.userId}
                onNavigate={navigateWithTopic}
              />
            );
            case 'payment-history': return <PaymentHistory onAction={addToast} />;
            case 'credits': return <Credits onAction={addToast} />;
            case 'payment-processing': return (
              <PaymentProcessing 
                onComplete={(success, plan, credits, maxCredits) => {
                  if (success && plan) {
                    setUserPlan({ plan, credits: credits || 0, maxCredits: maxCredits || 0 });
                    handlePlanUpgrade(plan, credits || 0, maxCredits || 0);
                    
                    // Show toast only once - check if it was already shown
                    const lastToastTime = sessionStorage.getItem('last_upgrade_toast');
                    const now = Date.now();
                    if (!lastToastTime || now - parseInt(lastToastTime) > 5000) {
                      addToast(`Successfully upgraded to ${plan.toUpperCase()} plan!`, 'success');
                      sessionStorage.setItem('last_upgrade_toast', now.toString());
                    }
                  }
                  setActiveTab('dashboard');
                  window.history.pushState({}, '', '/dashboard');
                }}
              />
            );
            case 'profile': return <Profile auth={auth} userPlan={userPlan} onAction={addToast} onUpdate={(newAuth) => setAuth(newAuth)} />;
            case 'email-logs': return <EmailLogs />;
            case 'manage-users': return <ManageUsers />;
            case 'content-manager': return <AdminContentManager />;
            case 'seo-manager': return <AdminSEOManager />;
            case 'analytics-manager': return <AdminAnalyticsManager />;
            case 'contacts-manager': return <AdminContactsManager />;
            case 'pricing-manager': return <AdminPricingManager />;
            case 'platform-responses': return <PlatformResponses onAction={addToast} auth={auth} />;
            case 'documentation': return <Documentation />;
            case 'adminposts': return <AdminPosts />;
            case 'api-test': return <APIConnectionTest />;
            default: return <Dashboard onNavigate={navigateWithTopic} hasDNA={!!dna} auth={auth} userPlan={userPlan} onUpgrade={handleOpenPlanModal} />;
          }
        })()}
      </Suspense>
    );
  };
  
// Show loading while checking auth
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading session...</p>
        </div>
      </div>
    );
  }

  
  if (!auth) {
    // Show footer pages
    const footerPages = ['about', 'blog', 'careers', 'press', 'help', 'docs', 'tutorials', 'partners', 'affiliates', 'community', 'case-studies'];
    if (footerPages.includes(currentPage)) {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <About 
            key={currentPage}
            pageId={currentPage}
            onBack={() => {
              setCurrentPage('home');
              setShowHome(true);
              window.scrollTo(0, 0);
            }}
            onNavigate={(page) => {
              console.log(`Navigating from ${currentPage} to ${page}`);
              setCurrentPage(page as typeof currentPage);
              setShowHome(false);
              window.history.pushState({}, '', `/${page}`);
              window.scrollTo(0, 0);
            }}
          />
        </Suspense>
      );
    }
    
    // Show policies page
    if (currentPage === 'policies') {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <Policies onBack={() => {
            setCurrentPage('home');
            setShowHome(true);
          }} />
        </Suspense>
      );
    }
    
    // Show individual policy pages
    const policyPages = ['terms', 'privacy', 'cookies', 'gdpr', 'acceptable-use', 'security'];
    if (policyPages.includes(currentPage)) {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <Policies 
            policyType={currentPage as 'terms' | 'privacy' | 'cookies' | 'gdpr' | 'acceptable-use' | 'security'}
            onBack={() => {
              setCurrentPage('home');
              setShowHome(true);
              window.scrollTo(0, 0);
            }}
            onNavigate={(page) => {
              setCurrentPage(page as any);
              setShowHome(false);
              window.history.pushState({}, '', `/${page}`);
              window.scrollTo(0, 0);
            }}
          />
        </Suspense>
      );
    }
    
    // Show contact us page
    if (currentPage === 'contact') {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <ContactUs 
            onBack={() => {
              setCurrentPage('home');
              setShowHome(true);
            }} 
            onNavigate={(page) => {
              setCurrentPage(page);
              window.history.pushState({}, '', `/${page}`);
            }}
          />
        </Suspense>
      );
    }
    
    // Show language support page
    if (currentPage === 'languages') {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <LanguageSupport onBack={() => {
            setCurrentPage('home');
            setShowHome(true);
          }} />
        </Suspense>
      );
    }
    
    // Show FAQ page
    if (currentPage === 'faq') {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <FAQ 
            onBack={() => {
              setCurrentPage('home');
              setShowHome(true);
            }}
            onNavigate={(page) => {
              console.log(`[App] FAQ navigating to: ${page}`);
              setCurrentPage(page as typeof currentPage);
              setShowHome(false);
              window.history.pushState({}, '', `/${page}`);
              window.scrollTo(0, 0);
            }}
          />
        </Suspense>
      );
    }
    
    // Show Signup page (MUST be checked BEFORE home page to handle routing properly)
    if (currentPage === 'signup' && !auth) {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <Signup 
            onSignupSuccess={(authData) => {
              console.log('🎉 Signup successful, setting auth with userId:', authData.userId);
              setAuth(authData);
              setUserPlan({
                plan: authData.plan,
                credits: authData.credits,
                maxCredits: authData.maxCredits
              });
              setShowHome(false);
              setActiveTab('dashboard');
              window.history.pushState({}, '', '/dashboard');
              addToast('Welcome to Posteds! Your account has been created.', 'success');
            }}
            onBackToLogin={() => {
              console.log('🔙 App.tsx: Going back to login');
              setCurrentPage('login');
              window.scrollTo(0, 0);
            }}
          />
        </Suspense>
      );
    }
    
    // Show Login page (check BEFORE home page)
    if (currentPage === 'login' && !auth) {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <AdminLogin 
            onLogin={(authData) => {
              console.log('🔐 Login successful, setting auth with userId:', authData.userId);
              setAuth(authData);
              setUserPlan({
                plan: authData.plan,
                credits: authData.credits,
                maxCredits: authData.maxCredits
              });
              setShowHome(false);
              setActiveTab('dashboard');
              window.history.pushState({}, '', '/dashboard');
            }}
            onBackToHome={() => {
              console.log('🏠 App.tsx: onBackToHome called from AdminLogin');
              setShowHome(true);
              setCurrentPage('home');
              window.scrollTo(0, 0);
            }}
            onSignupClick={() => {
              console.log('✍️ App.tsx: onSignupClick called from AdminLogin');
              setCurrentPage('signup');
              window.scrollTo(0, 0);
            }}
          />
        </Suspense>
      );
    }
    
    // Show home page (default for unauthenticated users)
    if (currentPage === 'home' || showHome) {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <Home 
            isAuthenticated={false}
            onGetStarted={() => {
              setShowHome(false);
              setCurrentPage('signup');
              window.history.pushState({}, '', '/signup');
            }}
            onViewPricing={() => {
              // Scroll to pricing section if on home page
              const pricingSection = document.getElementById('pricing');
              if (pricingSection) {
                pricingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
              } else {
                setIsPlanModalOpen(true);
              }
            }}
            onUpgradePlan={(planId) => {
              // Non-authenticated user clicked upgrade - redirect to login
              setShowHome(false);
              setCurrentPage('login');
            }}
            onNavigate={(page) => {
              // Home page sections - these are anchors on the home page, not separate pages
              const homeSections = ['features', 'pricing', 'platforms', 'how-it-works', 'testimonials', 'cta', 'integrations', 'api-docs', 'changelog', 'roadmap', 'status', 'get-started'];
              
              // Handle navigation to home page
              if (page === 'home') {
                // Ensure we're showing home
                if (!showHome || currentPage !== 'home') {
                  setCurrentPage('home');
                  setShowHome(true);
                  window.history.pushState({}, '', '/');
                }
                return;
              }
              
              // For home sections, stay on home page
              if (homeSections.includes(page)) {
                // Stay on home page, let the section scroll happen
                console.log(`[App] Staying on home for section: ${page}`);
                return;
              }
              
              // For actual pages, navigate normally
              setCurrentPage(page);
              setShowHome(false);
              window.history.pushState({}, '', `/${page}`);
            }}
          />
        </Suspense>
      );
    }
    
    // Fallback to login if somehow none of the above matched
    return (
      <Suspense fallback={<LoadingFallback />}>
        <AdminLogin 
          onLogin={(authData) => {
            console.log('🔐 Login successful, setting auth with userId:', authData.userId);
            setAuth(authData);
            setUserPlan({
              plan: authData.plan,
              credits: authData.credits,
              maxCredits: authData.maxCredits
            });
            setShowHome(false);
            setActiveTab('dashboard');
            window.history.pushState({}, '', '/dashboard');
          }}
          onBackToHome={() => {
            console.log('🏠 App.tsx: onBackToHome called from AdminLogin');
            setShowHome(true);
            setCurrentPage('home');
            window.scrollTo(0, 0);
          }}
          onSignupClick={() => {
            console.log('✍️ App.tsx: onSignupClick called from AdminLogin');
            setCurrentPage('signup');
            window.scrollTo(0, 0);
          }}
        />
      </Suspense>
    );
  }

  // If authenticated user wants to view public home page (from Sidebar button)
  if (auth && showHome && currentPage === 'home') {
    return (
      <>
        <Suspense fallback={<LoadingFallback />}>
          <Home 
            isAuthenticated={true}
            onGetStarted={() => {
              console.log('🔙 Authenticated user going to dashboard');
              setShowHome(false);
              setCurrentPage('home');
              setActiveTab('dashboard');
              window.history.pushState({}, '', '/dashboard');
            }}
            onViewPricing={() => {
              setIsPlanModalOpen(true);
            }}
            onUpgradePlan={(planId) => {
              // Authenticated user clicked upgrade - set pre-selected plan and open modal
              console.log('📊 Opening plan modal with pre-selected plan:', planId);
              setPreSelectedPlan(planId);
              setIsPlanModalOpen(true);
            }}
            onNavigate={(page) => {
            // Home page sections - these are anchors on the home page, not separate pages
            const homeSections = ['features', 'pricing', 'platforms', 'how-it-works', 'testimonials', 'cta', 'integrations', 'api-docs', 'changelog', 'roadmap', 'status', 'get-started'];
            
            // Handle navigation to home page
            if (page === 'home') {
              // If we're not already showing home, navigate to it
              if (!showHome) {
                setCurrentPage('home');
                setShowHome(true);
                window.history.pushState({}, '', '/');
              }
              return;
            }
            
            // For home sections, stay on home page
            if (homeSections.includes(page)) {
              // Stay on home page, let the section scroll happen
              console.log(`[App] Staying on home for section: ${page}`);
              return;
            }
            
            // For actual pages, navigate normally
            setCurrentPage(page);
            setShowHome(false);
            window.history.pushState({}, '', `/${page}`);
          }}
        />
        
        {/* Plan Modal - Available on authenticated home page */}
        {isPlanModalOpen && (
          <PlanModal
            isOpen={isPlanModalOpen}
            onClose={() => {
              setIsPlanModalOpen(false);
              setPreSelectedPlan(null);
            }}
            onAction={addToast}
            currentPlan={userPlan.plan as any}
            onPlanUpgrade={handlePlanUpgrade}
            preSelectedPlan={preSelectedPlan}
          />
        )}
      </Suspense>
      </>
    );
  }

  // Allow authenticated users to view public pages (policies, contact, FAQ, etc.)
  if (auth) {
    // Show footer pages for authenticated users
    const footerPages = ['about', 'blog', 'careers', 'press', 'help', 'docs', 'tutorials', 'partners', 'affiliates', 'community', 'case-studies'];
    if (footerPages.includes(currentPage)) {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <About 
            key={currentPage}
            pageId={currentPage}
            isAuthenticated={true}
            onBack={() => {
              setCurrentPage('home');
              setShowHome(true);
              window.history.pushState({}, '', '/');
              window.scrollTo(0, 0);
            }}
            onDashboard={() => {
              setShowHome(false);
              setCurrentPage('home');
              setActiveTab('dashboard');
              window.history.pushState({}, '', '/dashboard');
              window.scrollTo(0, 0);
            }}
            onNavigate={(page) => {
              console.log(`Navigating from ${currentPage} to ${page}`);
              if (page === 'home') {
                setCurrentPage('home');
                setShowHome(true);
                window.history.pushState({}, '', '/');
              } else {
                setCurrentPage(page as typeof currentPage);
                setShowHome(false);
                window.history.pushState({}, '', `/${page}`);
              }
              window.scrollTo(0, 0);
            }}
          />
        </Suspense>
      );
    }
    
    // Show policies page for authenticated users
    if (currentPage === 'policies') {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <Policies 
            isAuthenticated={true}
            onBack={() => {
              setCurrentPage('home');
              setShowHome(true);
              window.history.pushState({}, '', '/');
            }}
            onDashboard={() => {
              setShowHome(false);
              setCurrentPage('home');
              setActiveTab('dashboard');
              window.history.pushState({}, '', '/dashboard');
            }}
          />
        </Suspense>
      );
    }
    
    // Show individual policy pages for authenticated users
    const policyPages = ['terms', 'privacy', 'cookies', 'gdpr', 'acceptable-use', 'security'];
    if (policyPages.includes(currentPage)) {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <Policies 
            policyType={currentPage as 'terms' | 'privacy' | 'cookies' | 'gdpr' | 'acceptable-use' | 'security'}
            isAuthenticated={true}
            onBack={() => {
              setCurrentPage('home');
              setShowHome(true);
              window.history.pushState({}, '', '/');
              window.scrollTo(0, 0);
            }}
            onDashboard={() => {
              setShowHome(false);
              setCurrentPage('home');
              setActiveTab('dashboard');
              window.history.pushState({}, '', '/dashboard');
              window.scrollTo(0, 0);
            }}
            onNavigate={(page) => {
              if (page === 'home') {
                setCurrentPage('home');
                setShowHome(true);
                window.history.pushState({}, '', '/');
              } else {
                setCurrentPage(page as any);
                setShowHome(false);
                window.history.pushState({}, '', `/${page}`);
              }
              window.scrollTo(0, 0);
            }}
          />
        </Suspense>
      );
    }
    
    // Show contact us page for authenticated users
    if (currentPage === 'contact') {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <ContactUs 
            isAuthenticated={true}
            onBack={() => {
              setCurrentPage('home');
              setShowHome(true);
              window.history.pushState({}, '', '/');
            }}
            onDashboard={() => {
              setShowHome(false);
              setCurrentPage('home');
              setActiveTab('dashboard');
              window.history.pushState({}, '', '/dashboard');
            }}
            onNavigate={(page) => {
              if (page === 'home') {
                setCurrentPage('home');
                setShowHome(true);
                window.history.pushState({}, '', '/');
              } else {
                setCurrentPage(page);
                setShowHome(false);
                window.history.pushState({}, '', `/${page}`);
              }
            }}
          />
        </Suspense>
      );
    }
    
    // Show language support page for authenticated users
    if (currentPage === 'languages') {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <LanguageSupport 
            isAuthenticated={true}
            onBack={() => {
              setCurrentPage('home');
              setShowHome(true);
              window.history.pushState({}, '', '/');
            }}
            onDashboard={() => {
              setShowHome(false);
              setCurrentPage('home');
              setActiveTab('dashboard');
              window.history.pushState({}, '', '/dashboard');
            }}
          />
        </Suspense>
      );
    }
    
    // Show FAQ page for authenticated users
    if (currentPage === 'faq') {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <FAQ 
            isAuthenticated={true}
            onBack={() => {
              setCurrentPage('home');
              setShowHome(true);
              window.history.pushState({}, '', '/');
            }}
            onDashboard={() => {
              setShowHome(false);
              setCurrentPage('home');
              setActiveTab('dashboard');
              window.history.pushState({}, '', '/dashboard');
            }}
            onNavigate={(page) => {
              console.log(`[App] FAQ navigating to: ${page}`);
              if (page === 'home') {
                setCurrentPage('home');
                setShowHome(true);
                window.history.pushState({}, '', '/');
              } else {
                setCurrentPage(page as typeof currentPage);
                setShowHome(false);
                window.history.pushState({}, '', `/${page}`);
              }
              window.scrollTo(0, 0);
            }}
          />
        </Suspense>
      );
    }
  }

  // If authenticated user is on dashboard (not home page)
  if (auth && !showHome) {
    const themeColors = getThemeColors(auth?.role);
    
    return (
      <div 
        className="min-h-screen flex relative"
        style={{
          background: auth?.role === 'admin' 
            ? 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #e0e7ff 100%)'
            : auth?.role === 'user'
            ? 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #dbeafe 100%)'
            : '#f8fafc'
        }}
      >
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onAction={addToast} 
        handleLogout={handleLogout}
        userPlan={userPlan}
        onPlanUpgrade={handlePlanUpgrade}
        userRole={auth?.role}
        onBackToHome={() => {
          console.log('🏠 App.tsx: onBackToHome called from Sidebar');
          setShowHome(true);
          setCurrentPage('home');
          window.history.pushState({}, '', '/');
          window.scrollTo(0, 0);
        }}
      />
      
      <main className="flex-1 ml-64 min-h-screen pb-12">
        <header 
          className="sticky top-0 z-30 backdrop-blur-md px-8 py-4 flex justify-between items-center"
          style={{
            background: 'rgba(255, 255, 255, 0.8)',
            borderBottom: `2px solid ${themeColors.primaryHex}30`
          }}
        >
          <div 
            className="flex items-center gap-4 px-4 py-2 rounded-xl w-96 group transition-all"
            style={{
              backgroundColor: '#f1f5f9',
              ':focus-within': {
                backgroundColor: 'white',
                boxShadow: `0 0 0 2px ${themeColors.primaryHex}`
              }
            }}
            onFocus={(e) => {
              e.currentTarget.style.backgroundColor = 'white';
              e.currentTarget.style.boxShadow = `0 0 0 2px ${themeColors.primaryHex}`;
            }}
            onBlur={(e) => {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <Search size={18} className="text-slate-400" />
            <input 
              type="text" 
              placeholder="Search posts, analytics, or strategy..." 
              className="bg-transparent border-none outline-none text-sm w-full text-slate-600"
              onKeyDown={(e) => e.key === 'Enter' && addToast('Search results coming soon...')}
            />
          </div>
          
          <div className="flex items-center gap-6">
            <div 
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border font-bold text-sm transition-all ${
                autoPost ? 'text-white animate-pulse' : 'text-slate-600'
              }`}
              style={autoPost ? {
                background: `linear-gradient(135deg, ${themeColors.primaryHex}, ${themeColors.secondaryHex})`,
                borderColor: themeColors.primaryHex,
                boxShadow: `0 4px 12px ${themeColors.primaryHex}40`
              } : {
                backgroundColor: `${themeColors.primaryHex}10`,
                borderColor: `${themeColors.primaryHex}30`
              }}
            >
              {autoPost ? <Zap size={16} fill="currentColor" /> : <Sparkles size={16} />}
              AI Agent: {autoPost ? 'Active & Posting' : 'Idle'}
            </div>
            
            <button 
              onClick={() => addToast('No new notifications')}
              className="text-slate-400 hover:text-slate-600 transition-colors relative"
            >
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
            
            {/* Language Selector */}
            <LanguageSelector />
            
            <div className="flex items-center gap-3 pl-6 border-slate-200">
              <div className="text-right">
                <p className="text-sm font-bold text-slate-900">{auth?.username || 'User'}</p>
                <p className="text-xs text-slate-500 font-medium capitalize">{userPlan.plan} Plan</p>
              </div>
              <img 
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(auth?.username || 'User')}&background=${auth?.avatarStyle || themeColors.primaryHex.replace('#', '')}&color=fff&size=100&bold=true`}
                alt="Profile" 
                className="w-10 h-10 rounded-xl object-cover cursor-pointer hover:ring-2 transition-all"
                style={{
                  border: `2px solid ${themeColors.primaryHex}40`,
                  ':hover': {
                    boxShadow: `0 0 0 2px ${themeColors.primaryHex}`
                  }
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = `0 0 0 2px ${themeColors.primaryHex}`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = 'none';
                }}
                onClick={() => setActiveTab('profile')}
                title="View Profile Settings"
              />
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>

      {/* Toasts container */}
      <div className="fixed top-24 right-8 z-[100] flex flex-col gap-3">
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            className="flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border animate-in slide-in-from-right duration-300"
            style={toast.type === 'success' ? {
              backgroundColor: '#064e3b',
              borderColor: '#059669',
              color: 'white'
            } : {
              background: `linear-gradient(135deg, ${themeColors.primaryHex}, ${themeColors.secondaryHex})`,
              borderColor: themeColors.primaryHex,
              color: 'white',
              boxShadow: `0 10px 25px ${themeColors.primaryHex}40`
            }}
          >
            {toast.type === 'success' ? <CheckCircle className="text-emerald-400" size={20} /> : <Sparkles className="text-indigo-400" size={20} />}
            <p className="font-medium text-sm">{toast.message}</p>
            <button onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))} className="ml-2 text-slate-400 hover:text-white">
              <X size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Persistent AI Agent Floating Button */}
      <div className="fixed bottom-8 right-8 z-50">
        <div 
          className="w-16 h-16 text-white rounded-2xl flex items-center justify-center shadow-2xl hover:scale-105 transition-transform group relative"
          style={{
            background: `linear-gradient(135deg, ${themeColors.primaryHex}, ${themeColors.secondaryHex})`,
            boxShadow: `0 10px 25px ${themeColors.primaryHex}60`
          }}
        >
          <Sparkles className={autoPost ? "animate-spin text-indigo-400" : "animate-pulse"} size={28} />
          <div className="absolute bottom-full right-0 mb-4 w-64 bg-white p-4 rounded-2xl border border-slate-200 shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all text-left pointer-events-none group-hover:pointer-events-auto">
            <p className="text-xs font-bold text-indigo-600 uppercase mb-1">Agent Suggestion</p>
            <p className="text-sm text-slate-700 font-medium leading-tight">
              {autoPost 
                ? "I'm currently monitoring your schedule. Relax, I'll take care of the posting."
                : "Your audience is active right now. Should I draft a quick thread about your latest Brand DNA discovery?"}
            </p>
            {!autoPost && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  navigateWithTopic('engine', 'Insights from my latest Brand DNA discovery and how it changed my content strategy...');
                  addToast('Draft prepped by AI Agent!');
                }}
                className="mt-3 w-full py-2 text-white rounded-lg text-xs font-bold transition-colors"
                style={{
                  background: `linear-gradient(135deg, ${themeColors.primaryHex}, ${themeColors.secondaryHex})`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = '0.9';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = '1';
                }}
              >
                Yes, let's go!
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Plan Modal */}
      {isPlanModalOpen && (
        <Suspense fallback={<LoadingFallback userRole={auth?.role} />}>
          <PlanModal
            isOpen={isPlanModalOpen}
            onClose={() => {
              setIsPlanModalOpen(false);
              setPreSelectedPlan(null);
            }}
            onAction={addToast}
            currentPlan={userPlan.plan as any}
            onPlanUpgrade={handlePlanUpgrade}
            preSelectedPlan={preSelectedPlan}
          />
        </Suspense>
      )}
      </div>
    );
  }

  // Default: Show home page for authenticated users
  if (auth) {
    return (
      <>
        <Suspense fallback={<LoadingFallback userRole={auth?.role} />}>
          <Home 
            isAuthenticated={true}
            onGetStarted={() => {
              console.log('🔙 Authenticated user going to dashboard');
              setShowHome(false);
              setCurrentPage('home');
              setActiveTab('dashboard');
              window.history.pushState({}, '', '/dashboard');
            }}
            onViewPricing={() => {
              setIsPlanModalOpen(true);
            }}
            onUpgradePlan={(planId) => {
              // Authenticated user clicked upgrade - set pre-selected plan and open modal
              console.log('📊 Opening plan modal with pre-selected plan:', planId);
              setPreSelectedPlan(planId);
              setIsPlanModalOpen(true);
            }}
            onNavigate={(page) => {
            // Home page sections - these are anchors on the home page, not separate pages
            const homeSections = ['features', 'pricing', 'platforms', 'how-it-works', 'testimonials', 'cta', 'integrations', 'api-docs', 'changelog', 'roadmap', 'status', 'get-started'];
            
            // Handle navigation to home page
            if (page === 'home') {
              // If we're not already showing home, navigate to it
              if (!showHome) {
                setCurrentPage('home');
                setShowHome(true);
                window.history.pushState({}, '', '/');
              }
              return;
            }
            
            // For home sections, stay on home page
            if (homeSections.includes(page)) {
              // Stay on home page, let the section scroll happen
              console.log(`[App] Staying on home for section: ${page}`);
              return;
            }
            
            // For actual pages, navigate normally
            setCurrentPage(page);
            setShowHome(true); // Keep showing home even when navigating to other pages
            window.history.pushState({}, '', `/${page}`);
          }}
        />
        
        {/* Plan Modal - Available on default authenticated home page */}
        {isPlanModalOpen && (
          <PlanModal
            isOpen={isPlanModalOpen}
            onClose={() => {
              setIsPlanModalOpen(false);
              setPreSelectedPlan(null);
            }}
            onAction={addToast}
            currentPlan={userPlan.plan as any}
            onPlanUpgrade={handlePlanUpgrade}
            preSelectedPlan={preSelectedPlan}
          />
        )}
      </Suspense>
      </>
    );
  }

  return null;
};

export default App;
