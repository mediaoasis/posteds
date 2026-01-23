
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Fingerprint, Loader2, CheckCircle2, RotateCcw, Sparkles, GraduationCap, Play, MessageSquare } from 'lucide-react';
import { analyzeBrandDNA } from '../services/gemini.client';
import { getApiPrefix } from '../api.config';
import { canUseFeature, CREDIT_COSTS } from '../services/planService';
import { BrandDNA as BrandDNAType, SAMPLE_DNA, TUTORING_TIK_DNA } from '../types';
import FeatureGate from './FeatureGate';
import CreditsWarning from './CreditsWarning';
import { cacheService, CACHE_KEYS, CACHE_EXPIRATION } from '../services/cacheService';

const API_PREFIX = getApiPrefix();

interface BrandDNAProps {
  dna: BrandDNAType | null;
  setDna: (dna: BrandDNAType) => void;
  userPlan?: { plan: string; credits: number; maxCredits: number };
  onUpgrade: () => void;
  onCreditsUpdate: (newCredits: number) => void;
  userId?: string;
}

const BrandDNA: React.FC<BrandDNAProps> = ({ dna, setDna, userPlan = { plan: 'free', credits: 0, maxCredits: 1000 }, onUpgrade, onCreditsUpdate, userId }) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState('');

  const getAuthHeaders = () => {
    const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
    return {
      'Content-Type': 'application/json',
      ...(authData.token ? { 'Authorization': `Bearer ${authData.token}` } : {})
    };
  };
  
  const isLocked = !canUseFeature(userPlan.plan, 'brandDNA');
  const hasEnoughCredits = userPlan.credits >= CREDIT_COSTS.brandDNAAnalysis;

  // Load saved DNA on mount
  useEffect(() => {
    if (userId && !dna) {
      loadSavedDNA();
    }
  }, [userId]);

  const loadSavedDNA = async () => {
    try {
      // Check cache first
      const cachedDNA = cacheService.get<BrandDNAType>(`${CACHE_KEYS.BRAND_DNA}_${userId}`);
      if (cachedDNA) {
        console.log('✅ Using cached Brand DNA (age:', cacheService.getAge(`${CACHE_KEYS.BRAND_DNA}_${userId}`), 'seconds)');
        setDna(cachedDNA);
        return;
      }

      // Fetch from API if not cached
      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      const headers: HeadersInit = {};
      if (authData.token) {
        headers['Authorization'] = `Bearer ${authData.token}`;
      }
      const response = await fetch(`${API_PREFIX}/brand-dna/${userId}`, { headers });
      if (response.ok) {
        const savedDNA = await response.json();
        setDna(savedDNA);
        // Cache the result
        cacheService.set(`${CACHE_KEYS.BRAND_DNA}_${userId}`, savedDNA, CACHE_EXPIRATION.BRAND_DNA);
      }
    } catch (error) {
      console.log('No saved Brand DNA found');
    }
  };

  const handleAnalyze = async () => {
    if (!input || isLocked) return;
    
    if (!hasEnoughCredits) {
      onUpgrade();
      return;
    }
    
    setLoading(true);
    try {
      // First, check if user has existing active Brand DNA
      if (userId) {
        console.log('📦 Checking for existing Brand DNA in database...');
        const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
        const headers: HeadersInit = {};
        if (authData.token) {
          headers['Authorization'] = `Bearer ${authData.token}`;
        }
        const existingResponse = await fetch(`${API_PREFIX}/brand-dna/${userId}`, { headers });
        if (existingResponse.ok) {
          const existingData = await existingResponse.json();
          if (existingData.dna) {
            console.log('✅ Found existing Brand DNA, using cached data');
            setDna(existingData.dna);
            setLoading(false);
            return;
          }
        }
      }

      console.log('🚀 No existing data found, generating new Brand DNA with userId:', userId);
      const dnaResult = await analyzeBrandDNA(input, userId) as any;
      
      // Handle response based on whether it includes credit info
      if (dnaResult.credits !== undefined) {
        // Response with credit information (has user context)
        onCreditsUpdate(dnaResult.credits);
        // Remove credits info from the DNA object before setting
        const { credits, creditCost, ...dna } = dnaResult;
        setDna(dna);
        // Cache the DNA
        cacheService.set(`${CACHE_KEYS.BRAND_DNA}_${userId}`, dna, CACHE_EXPIRATION.BRAND_DNA);
      } else {
        // Response without credit info (no user context)
        setDna(dnaResult);
        cacheService.set(`${CACHE_KEYS.BRAND_DNA}_${userId}`, dnaResult, CACHE_EXPIRATION.BRAND_DNA);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleForceRegenerate = async () => {
    if (!input || isLocked) return;
    
    if (!hasEnoughCredits) {
      onUpgrade();
      return;
    }
    
    setLoading(true);
    try {
      console.log('🔄 Force regenerating Brand DNA...');
      const dnaResult = await analyzeBrandDNA(input, userId) as any;
      setDna(dnaResult);
      
      // Update credits if returned from API
      if (dnaResult.credits !== undefined) {
        onCreditsUpdate(dnaResult.credits);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Add debug logging for userId state
  useEffect(() => {
    console.log('🔍 BrandDNA userId state:', {
      userId,
      hasUserId: !!userId,
      dnaExists: !!dna,
      componentMounted: true
    });
  }, [userId, dna]);

  // Auto-load existing Brand DNA for logged-in users
  useEffect(() => {
    const loadExistingData = async () => {
      // Wait a bit for userId to be properly set and only load if no data exists
      if (!userId || dna) {
        console.log('🔍 BrandDNA auto-load skipped - userId:', !!userId, 'dna exists:', !!dna);
        return;
      }
      
      try {
        console.log('📦 Auto-loading existing Brand DNA for user:', userId);
        const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
        const headers: HeadersInit = {};
        if (authData.token) {
          headers['Authorization'] = `Bearer ${authData.token}`;
        }
        const existingResponse = await fetch(`${API_PREFIX}/brand-dna/${userId}`, { headers });
        if (existingResponse.ok) {
          const existingData = await existingResponse.json();
          if (existingData.dna) {
            console.log('✅ Auto-loaded existing Brand DNA');
            setDna(existingData.dna);
          } else {
            console.log('📭 No Brand DNA data found in response');
          }
        } else {
          console.log('📭 No existing Brand DNA found (404)');
        }
      } catch (error) {
        console.log('⚠️ Error loading existing Brand DNA:', error);
      }
    };
    
    // Add small delay to ensure userId is properly set
    if (userId) {
      setTimeout(loadExistingData, 100);
    }
  }, [userId, dna]); // Monitor both userId and dna

  const loadSample = async (type: 'tech' | 'tutoring') => {
    if (isLocked) return;
    
    if (!hasEnoughCredits) {
      onUpgrade();
      return;
    }
    
    setLoading(true);
    try {
      // Sample posts for each type
      const samplePosts = type === 'tutoring' 
        ? `Teaching math is my passion! 🎓 Today I helped a student finally understand quadratic equations by using real-world examples. The "aha!" moment never gets old.

Quick tip for parents: Practice makes perfect, but FUN practice makes it stick! Try turning homework into a game.

Just launched my new course on algebra fundamentals! 50+ videos, interactive quizzes, and personalized feedback. Your child's math confidence starts here! 💪📚

Why do students struggle with fractions? Because they're taught procedures, not concepts. Here's how I teach it differently...

Celebrating my 1000th tutoring session today! 🎉 From struggling students to honor roll achievers - nothing beats seeing their growth!`
        : `Just shipped a major feature update! 🚀 Our users have been asking for dark mode for months. Finally delivered it with some extra polish. The dev team crushed it.

Hot take: Most startups fail because they build solutions looking for problems. Start with the pain point, not the tech stack.

Behind the scenes: How we scaled from 10 to 10,000 users in 6 months. Thread 🧵 1/12

Coffee, code, deploy, repeat. That's the life. ☕💻

Hiring is hard. Culture fit matters more than you think. We just spent 3 months finding the right CTO. Worth every minute of searching.`;

      console.log(`🎭 Loading ${type} sample - calling API to generate and save Brand DNA...`);
      const dnaResult = await analyzeBrandDNA(samplePosts, userId) as any;
      
      // Handle response with credit info
      if (dnaResult.credits !== undefined) {
        onCreditsUpdate(dnaResult.credits);
        const { credits, creditCost, ...dna } = dnaResult;
        setDna(dna);
        cacheService.set(`${CACHE_KEYS.BRAND_DNA}_${userId}`, dna, CACHE_EXPIRATION.BRAND_DNA);
      } else {
        setDna(dnaResult);
        cacheService.set(`${CACHE_KEYS.BRAND_DNA}_${userId}`, dnaResult, CACHE_EXPIRATION.BRAND_DNA);
      }
      
      console.log(`✅ ${type} sample Brand DNA generated and saved to database`);
    } catch (error) {
      console.error('Failed to generate sample Brand DNA:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FeatureGate
      isLocked={isLocked}
      requiredPlan="pro"
      featureName="Brand DNA Analysis"
      onUpgrade={onUpgrade}
    >
      <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center">
            <Fingerprint size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{t('brandDNA.title')}</h1>
            <p className="text-slate-500">{t('brandDNA.description')}</p>
          </div>
        </div>

        <CreditsWarning
          currentCredits={userPlan.credits}
          requiredCredits={CREDIT_COSTS.brandDNAAnalysis}
          action="analyze your brand DNA"
          onUpgrade={onUpgrade}
        />

        {!dna ? (
        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm text-center">
          <div className="max-w-xl mx-auto space-y-8">
            <div className="space-y-3">
              <h2 className="text-2xl font-bold text-slate-900">{t('headings.selectOrAnalyzeVoice')}</h2>
              <p className="text-slate-500">Paste your top-performing posts or try a demo brand to see how Posteds works.</p>
            </div>
            
            <div className="flex flex-col gap-4">
              <textarea
                className="w-full h-48 p-5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none text-slate-700 text-sm font-medium leading-relaxed"
                placeholder={t('forms.pastPostsPlaceholder')}
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={handleAnalyze}
                  disabled={loading || !input}
                  className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold flex items-center justify-center gap-3 disabled:opacity-50 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
                >
                  {loading && !dna ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                  Analyze Custom Voice
                </button>
                
                <div className="flex flex-col gap-2">
                   <button
                    onClick={() => loadSample('tutoring')}
                    disabled={loading}
                    className="w-full py-4 bg-white text-indigo-600 border-2 border-indigo-100 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-indigo-50 transition-all active:scale-[0.98]"
                  >
                    <GraduationCap size={18} />
                    Try TutoringTik Voice
                  </button>
                  <button
                    onClick={() => loadSample('tech')}
                    disabled={loading}
                    className="w-full py-2 bg-slate-50 text-slate-400 border border-slate-200 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-100 transition-all"
                  >
                    <Play size={12} fill="currentColor" />
                    Try Tech Founder Sample
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <CheckCircle2 className="text-emerald-500" />
                Brand Identity
              </h2>
              <button
                onClick={handleForceRegenerate}
                disabled={loading || !input}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg font-medium text-sm transition-all disabled:opacity-50"
                title="Generate fresh analysis"
              >
                <RotateCcw size={14} />
                Refresh
              </button>
            </div>
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Voice & Tone</label>
                <p className="text-lg text-slate-800 font-semibold leading-snug">{dna.voice}</p>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Writing Style</label>
                <p className="text-slate-600 leading-relaxed font-medium">{dna.writingStyle}</p>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 block">Personality Traits</label>
                <div className="flex flex-wrap gap-2">
                  {(dna.personality || []).map((trait, i) => (
                    <span key={i} className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-bold border border-indigo-100 uppercase tracking-tight">
                      {trait}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <MessageSquare className="text-indigo-500" />
              Content Strategy DNA
            </h2>
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Primary Audience</label>
                <p className="text-lg text-slate-800 font-semibold leading-snug">{dna.audienceType}</p>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 block">Core Pillars</label>
                <ul className="space-y-3">
                  {(dna.contentPillars || []).map((pillar, i) => (
                    <li key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 text-slate-700 font-semibold hover:border-indigo-200 transition-colors">
                      <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.4)]" />
                      {pillar}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="pt-4">
              <button 
                onClick={async () => {
                  if (!window.confirm('Are you sure you want to reset your Brand DNA? This will delete all your brand intelligence data.')) return;
                  
                  try {
                    // Delete from database if userId exists
                    if (userId) {
                      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
                      const headers: HeadersInit = { 'Content-Type': 'application/json' };
                      if (authData.token) {
                        headers['Authorization'] = `Bearer ${authData.token}`;
                      }
                      await fetch(`${API_PREFIX}/brand-dna/${userId}`, { 
                        method: 'DELETE',
                        headers 
                      });
                    }
                    // Clear local state
                    setDna(null as any);
                    console.log('✅ Brand DNA reset successfully');
                  } catch (error) {
                    console.error('Failed to reset Brand DNA:', error);
                  }
                }}
                className="text-slate-400 text-xs font-bold hover:text-rose-500 transition-colors flex items-center gap-2"
              >
                Reset Brand Intelligence
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </FeatureGate>
  );
};

export default BrandDNA;
