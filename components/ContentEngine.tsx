
// Fixed React namespace error by adding React import
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  PenTool, 
  Send, 
  Copy, 
  RotateCcw, 
  Loader2, 
  Sparkles, 
  Zap, 
  Calendar, 
  Clock, 
  X as CloseIcon, 
  Check, 
  Globe,
  Twitter,
  Instagram,
  Facebook,
  Terminal,
  ToggleLeft,
  ToggleRight,
  ChevronRight,
  Edit3,
  ImagePlus,
  Link as LinkIcon,
  Lock,
  MessageCircle,
  Music,
  Linkedin
} from 'lucide-react';
import { generatePost, platformAPI, generateImage, createPost } from '../services/gemini.client';
import { canAccessPlatform, canUseFeature, CREDIT_COSTS, getPlanLimits, getFilteredPlatforms } from '../services/planService';
import { BrandDNA, ContentItem } from '../types';
import CreditsWarning from './CreditsWarning';

interface ContentEngineProps {
  dna: BrandDNA | null;
  initialTopic?: string;
  selectedMediaUrl?: string; // Image selected from Media Library
  onAction: (msg: string, type?: 'success' | 'info') => void;
  onSchedulePost: (post: ContentItem) => void;
  onPostPublished?: (postId?: string) => void; // Callback after successful publish
  onNavigate?: (tab: string) => void; // Navigate to different tabs
  autoPostEnabled: boolean;
  onToggleAutoPost: (val: boolean) => void;
  userPlan?: { plan: string; credits: number; maxCredits: number };
  onUpgrade: () => void;
  onCreditsUpdate: (newCredits: number) => void;
  userId?: string;
}

const ContentEngine: React.FC<ContentEngineProps> = ({ 
  dna, 
  initialTopic = '', 
  onPostPublished, 
  selectedMediaUrl,
  onAction, 
  onSchedulePost,
  onNavigate,
  autoPostEnabled,
  onToggleAutoPost,
  userPlan = { plan: 'pro', credits: 0, maxCredits: 10000 },
  onUpgrade,
  onCreditsUpdate,
  userId = 'default_user'
}) => {
  const { t } = useTranslation();
  
  // Initialize platform state from localStorage to persist selection
  const getInitialPlatforms = (): string[] => {
    try {
      const saved = localStorage.getItem('contentEngineSelectedPlatforms');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (error) {
      console.warn('Failed to restore platform selection:', error);
    }
    return ['Instagram']; // Default fallback
  };
  
  const getInitialPlatform = (): string => {
    try {
      const saved = localStorage.getItem('contentEnginePlatform');
      if (saved) {
        return saved;
      }
    } catch (error) {
      console.warn('Failed to restore platform:', error);
    }
    return 'Instagram'; // Default fallback
  };
  
  // Multi-select platform state - initialized from localStorage
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(getInitialPlatforms());
  // For backward compatibility, keep single platform for now
  const [platform, setPlatform] = useState(getInitialPlatform());
  const [topic, setTopic] = useState(initialTopic);
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState<string>('');
  
  // Track last initialTopic to detect changes
  const lastInitialTopic = React.useRef(initialTopic);
  
  // Set image URL when media is selected from Media Library
  React.useEffect(() => {
    if (selectedMediaUrl) {
      setImageUrl(selectedMediaUrl);
      setManualImageUrl(selectedMediaUrl);
      setLocalUploadedFile(selectedMediaUrl); // Also set as uploaded file
      // Toast is shown by parent (App.tsx) when media is selected
    }
  }, [selectedMediaUrl]);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  
  // Get user role from localStorage
  const [userRole, setUserRole] = useState('user');
  
  React.useEffect(() => {
    try {
      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      setUserRole(authData.user?.role || 'user');
    } catch (error) {
      console.error('Error reading auth data:', error);
      setUserRole('user');
    }
  }, []);
  
  const planLimits = getPlanLimits(userPlan.plan);
  const [ytTitle, setYtTitle] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  
  // States for images
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [localUploadedFile, setLocalUploadedFile] = useState<string | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const [loading, setLoading] = useState(false);
  const [generatingVisuals, setGeneratingVisuals] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishStatus, setPublishStatus] = useState('');
  const [apiLogs, setApiLogs] = useState<string[]>([]);
  const [showScheduler, setShowScheduler] = useState(false);
  const [isManualMode, setIsManualMode] = useState(() => {
    // Restore mode from localStorage if user is coming back from media library
    const savedMode = localStorage.getItem('contentEngineMode');
    return savedMode === 'manual';
  });
  const [postToAllPlatforms, setPostToAllPlatforms] = useState(false);
  
  // Save platform selection to localStorage whenever it changes
  const savePlatformSelection = () => {
    try {
      localStorage.setItem('contentEnginePlatform', platform);
      localStorage.setItem('contentEngineSelectedPlatforms', JSON.stringify(selectedPlatforms));
    } catch (error) {
      console.warn('Failed to save platform selection:', error);
    }
  };
  
  const [postUrl, setPostUrl] = useState<string | null>(null);
  const [twitterRateLimit, setTwitterRateLimit] = useState<any>(null);
  
  const [scheduleDate, setScheduleDate] = useState(new Date().toISOString().split('T')[0]);
  const [scheduleTime, setScheduleTime] = useState('09:00');

  // Filter connected platforms based on user role
  const allPlatforms = ['X (Twitter)', 'Instagram', 'Facebook', 'Snapchat', 'TikTok', 'LinkedIn'];
  const paidPlans = new Set(['pro', 'business', 'enterprise']);
  const connectedPlatforms = allPlatforms.filter(platform => {
    if (platform !== 'X (Twitter)') return true;
    // Show X (Twitter) for admin or any paid plan
    return userRole === 'admin' || paidPlans.has(userPlan?.plan);
  });
  const visualPlatforms = connectedPlatforms;
  
  // Check feature permissions
  const canUseAutoPosting = canUseFeature(userPlan.plan, 'autoPosting');
  const canUseScheduling = canUseFeature(userPlan.plan, 'scheduling');

  // Save platform selection whenever it changes
  useEffect(() => {
    if (platform || selectedPlatforms.length > 0) {
      savePlatformSelection();
    }
  }, [platform, selectedPlatforms]);

  // Handle initialTopic changes (from navigation) - auto-generate content
  useEffect(() => {
    if (initialTopic && initialTopic !== lastInitialTopic.current && !isManualMode) {
      setTopic(initialTopic);
      resetPreview();
      lastInitialTopic.current = initialTopic;
      
      // Trigger generation after a short delay to let state update
      setTimeout(() => {
        // Find and click the generate button
        const generateButton = document.querySelector('[data-action="generate"]') as HTMLButtonElement;
        if (generateButton && !loading) {
          generateButton.click();
        }
      }, 300);
    }
  }, [initialTopic, isManualMode, loading]);

  const resetPreview = () => {
    setGeneratedContent('');
    setGeneratedImageUrl(null);
    setLocalUploadedFile(null);
    // Keep manualImageUrl - don't clear it
    setShowScheduler(false);
    setPostUrl(null);
  };

  const handleGenerate = async () => {
    if (!topic && !isManualMode) return;

    setLoading(true);
    resetPreview();

    const activeDna = dna || { voice: 'Professional', personality: [], contentPillars: [], audienceType: '', writingStyle: '' };

    try {
      // Use first selected platform for content generation
      const mainPlatform = selectedPlatforms[0] || platform;
      // Only deduct credits when using AI (not in manual mode)
      const textResult = await generatePost(mainPlatform, topic, activeDna, !isManualMode ? userId : undefined);
      
      // Update credits if returned from API
      if (typeof textResult === 'object' && textResult.credits !== undefined) {
        onCreditsUpdate(textResult.credits);
        setGeneratedContent(textResult.content || textResult);
      } else {
        setGeneratedContent(textResult);
      }
      setLoading(false); // Text is ready, UI is interactive

      // 2. Visual Synthesis (Priority 2 - Background) - Only if no manual URL provided and no image already generated
      if (visualPlatforms.includes(mainPlatform) && !manualImageUrl && !generatedImageUrl && !isManualMode) {
        setGeneratingVisuals(true);
        try {
          // Only deduct credits when using AI to generate image
          const imageResult = await generateImage(topic, activeDna, userId);
          
          // Update credits if returned from API
          if (typeof imageResult === 'object' && imageResult.credits !== undefined) {
            onCreditsUpdate(imageResult.credits);
            setGeneratedImageUrl(imageResult.imageUrl || imageResult);
          } else {
            setGeneratedImageUrl(imageResult);
          }
        } catch (imgErr) {
          console.error("Visual gen failed:", imgErr);
        } finally {
          setGeneratingVisuals(false);
        }
      }
      onAction('Narrative ready. Visuals finalizing...', 'success');
    } catch (error) {
      console.error(error);
      onAction('Synthesis failed.');
      setLoading(false);
    }
  };

  // Fixed React.ChangeEvent by ensuring React is imported
  const handleManualUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalUploadedFile(reader.result as string);
        setManualImageUrl(''); 
        setGeneratedImageUrl(null);
        onAction('Asset uploaded.', 'success');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate video file
    if (!file.type.startsWith('video/')) {
      onAction('Please select a video file (MP4, MOV, etc.)');
      return;
    }

    // TikTok requires minimum 1080x1920 and >1s duration
    if (file.size > 500 * 1024 * 1024) {
      onAction('Video must be under 500MB');
      return;
    }

    setVideoFile(file);
    setVideoPreviewUrl(URL.createObjectURL(file));
    onAction('Video selected. It will be uploaded when you publish.', 'success');
  };

  const uploadVideoToServer = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
    const token = authData.token;

    const response = await fetch(`/api/media/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });

    if (!response.ok) {
      throw new Error('Video upload failed');
    }

    const data = await response.json();
    return data.asset?.url || data.url || data.fileUrl || data.path;
  };

  const removeVideo = () => {
    if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
    setVideoFile(null);
    setVideoPreviewUrl(null);
  };

  const getTargetImage = () => {
    // For posting: prioritize manual URL for consistency
    return manualImageUrl || localUploadedFile || generatedImageUrl || null;
  };

  const getPreviewImage = () => {
    // If manual URL is provided, ONLY show that - don't fall back to generated/uploaded
    if (manualImageUrl) {
      return manualImageUrl;
    }
    // Otherwise show uploaded or generated
    return localUploadedFile || generatedImageUrl || null;
  };;

  const handlePostNow = async () => {
    if (postToAllPlatforms) {
      await handlePostToAllPlatforms();
      return;
    }

    // Use selected platforms for posting
    const platformsToPost = selectedPlatforms.length > 0 ? selectedPlatforms : [platform];
    let successCount = 0;
    let failureCount = 0;
    let lastSuccessfulResponse = null;

    setPublishing(true);
    setApiLogs([]);

    for (const plt of platformsToPost) {
      if (!connectedPlatforms.includes(plt)) {
        onAction(`Gateway for ${plt} is not authorized.`);
        failureCount++;
        continue;
      }

      try {
        const targetImage = getTargetImage();
        onAction(`Publishing to ${plt}...`);
        setApiLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Publishing to ${plt}...`]);

        // Upload video if selected and platform supports it
        let videoUrl: string | undefined;
        const videoPlatforms = ['TikTok', 'LinkedIn', 'Facebook', 'X (Twitter)', 'Instagram'];
        if (videoFile && videoPlatforms.includes(plt)) {
          setApiLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Uploading video for ${plt}...`]);
          try {
            videoUrl = await uploadVideoToServer(videoFile);
            setApiLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Video uploaded successfully`]);
          } catch (err) {
            setApiLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Video upload failed`]);
            if (plt === 'TikTok') {
              throw new Error('Video upload failed. TikTok requires a video.');
            }
            // For other platforms, continue without video
          }
        }

        // Always deduct credits for publishing, regardless of how content was created
        const response = await platformAPI.publish(
          plt,
          generatedContent,
          (status) => {
            setPublishStatus(status);
            setApiLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${status}`]);
          },
          { imageUrl: targetImage || undefined, userId, videoUrl }
        );
        
        // Update credits if returned from API
        if (response && response.credits !== undefined) {
          onCreditsUpdate(response.credits);
        }
        
        // Save post to database with platformPostId from response
        try {
          await createPost({
            userId: userId,
            platform: plt,
            content: generatedContent,
            imageUrl: targetImage || undefined,
            status: 'published',
            scheduledFor: undefined,
            platformPostId: response?.id || undefined,
            platformResponse: response?.platformResponse ? JSON.stringify(response.platformResponse) : undefined
          });
          console.log(`✅ Post saved to database with platformPostId: ${response?.id}`);
        } catch (dbError) {
          console.error('Failed to save post to database:', dbError);
          // Don't fail the publish if database save fails
        }
        
        successCount++;
        lastSuccessfulResponse = response;
        if (plt === 'Snapchat' && response?.shareUrl) {
          setApiLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ✓ ${plt} — Share Link Generated: ${response.shareUrl}`]);
        } else {
          setApiLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ✓ ${plt} published successfully`]);
        }
      } catch (error: any) {
        failureCount++;
        // Handle rate limit errors specially for Twitter
        if (error.status === 429 && plt === 'twitter' && error.rateLimitInfo) {
          const { timeMessage, resetTime, limit, remaining } = error.rateLimitInfo;
          setTwitterRateLimit(error.rateLimitInfo);
          setApiLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ✗ ${plt} failed: Rate limit`]);
        } else {
          const errorMsg = error?.message || "Unknown error";
          setApiLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ✗ ${plt} failed: ${errorMsg}`]);
        }
      }
    }

    setPublishing(false);

    // Show appropriate message and redirect based on results
    if (successCount > 0) {
      if (successCount === platformsToPost.length) {
        // All platforms succeeded
        onAction(`All ${successCount} platform(s) published successfully! Redirecting...`, 'success');
        if (lastSuccessfulResponse) {
          setPostUrl(lastSuccessfulResponse.url);
        }
        resetPreview();
        setTopic('');
        
        // Redirect to posts list after brief delay
        setTimeout(() => {
          if (onPostPublished) {
            onPostPublished(lastSuccessfulResponse?.id);
          }
        }, 1500);
      } else {
        // Some platforms succeeded, some failed
        onAction(`Published to ${successCount}/${platformsToPost.length} platforms. ${failureCount} failed - check platform responses.`, 'info');
        resetPreview();
        setTopic('');
      }
    } else {
      // All platforms failed
      onAction(`Failed to publish to all ${platformsToPost.length} platforms`);
    }
  };

  const handlePostToAllPlatforms = async () => {
    const targetImage = getTargetImage();
    const platformsToPost = platformsList.filter(p => connectedPlatforms.includes(p.name));

    if (platformsToPost.length === 0) {
      onAction(`No connected platforms available.`);
      return;
    }

    setPublishing(true);
    setApiLogs([]);
    let successCount = 0;
    let failureCount = 0;

    for (const plt of platformsToPost) {
      try {
        onAction(`Publishing to ${plt.name}...`);
        setPublishStatus(`Publishing to ${plt.name}...`);
        setApiLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Publishing to ${plt.name}...`]);

        const response = await platformAPI.publish(
          plt.name,
          generatedContent,
          (status) => {
            setPublishStatus(status);
            setApiLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${status}`]);
          },
          { imageUrl: targetImage || undefined, userId }
        );
        
        // Update credits if returned from API
        if (response && response.credits !== undefined) {
          onCreditsUpdate(response.credits);
        }

        // Save post to database with platformPostId from response
        try {
          await createPost({
            userId: userId,
            platform: plt.name,
            content: generatedContent,
            imageUrl: targetImage || undefined,
            status: 'published',
            scheduledFor: undefined,
            platformPostId: response?.id || undefined
          });
          console.log(`✅ Post saved to database with platformPostId: ${response?.id}`);
        } catch (dbError) {
          console.error('Failed to save post to database:', dbError);
        }

        successCount++;
        setApiLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ✓ ${plt.name} published successfully`]);
      } catch (error: any) {
        failureCount++;
        const errorMsg = error?.message || "Unknown error";
        setApiLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ✗ ${plt.name} failed: ${errorMsg}`]);
      }
    }

    setPublishing(false);
    if (successCount > 0) {
      // Only redirect if ALL platforms succeeded
      if (successCount === platformsToPost.length) {
        onAction(`All ${successCount} platform(s) published successfully! Redirecting...`, 'success');
        resetPreview();
        setTopic('');
        
        // Redirect to posts list after brief delay
        setTimeout(() => {
          if (onPostPublished) {
            onPostPublished();
          }
        }, 1500);
      } else {
        onAction(`Published to ${successCount}/${platformsToPost.length} platforms. ${failureCount} failed - check platform responses.`, 'info');
        resetPreview();
        setTopic('');
      }
    } else {
      onAction(`Failed to publish to all ${platformsToPost.length} platforms`);
    }
  };

  const confirmSchedule = () => {
    const scheduledAt = `${scheduleDate}T${scheduleTime}:00`;
    
    if (postToAllPlatforms) {
      // Schedule for all connected platforms
      const platformsToSchedule = platformsList.filter(p => connectedPlatforms.includes(p.name));
      platformsToSchedule.forEach(plt => {
        onSchedulePost({
          id: Math.random().toString(36).substr(2, 9),
          platform: plt.name,
          content: generatedContent,
          imageUrl: getTargetImage() || undefined,
          status: 'Scheduled',
          scheduledFor: scheduledAt,
          createdAt: new Date().toISOString()
        });
      });
      onAction(`Posts scheduled for ${platformsToSchedule.length} platforms at ${scheduleTime}`, 'success');
    } else {
      // Schedule for selected platforms
      const platformsToSchedule = selectedPlatforms.length > 0 ? selectedPlatforms : [platform];
      platformsToSchedule.forEach(plt => {
        onSchedulePost({
          id: Math.random().toString(36).substr(2, 9),
          platform: plt,
          content: generatedContent,
          imageUrl: getTargetImage() || undefined,
          status: 'Scheduled',
          scheduledFor: scheduledAt,
          createdAt: new Date().toISOString()
        });
      });
      onAction(`Post queued for ${platformsToSchedule.length} platform(s) at ${scheduleTime}`, 'success');
    }
    
    resetPreview();
    setTopic('');
  };

  const platformsList = [
    { name: 'Instagram', icon: Instagram, color: 'text-pink-600' },
    { name: 'Facebook', icon: Facebook, color: 'text-blue-700' },
    { name: 'X (Twitter)', icon: Twitter, color: 'text-sky-500' },
    { name: 'Snapchat', icon: MessageCircle, color: 'text-yellow-500' },
    { name: 'TikTok', icon: Music, color: 'text-black dark:text-white' },
    { name: 'LinkedIn', icon: Linkedin, color: 'text-blue-600' },
  ];
  
  // Get filtered platforms based on plan and user role
  const availablePlatformNames = getFilteredPlatforms(userPlan.plan, userRole);
  const availablePlatforms = platformsList.filter(p => availablePlatformNames.includes(p.name));
  const lockedPlatforms: any[] = [];

  const currentPreviewImage = getPreviewImage();
  const showOnlyManualUrl = manualImageUrl && !manualImageUrl.startsWith('blob:');

  return (
    <div className="p-8 max-w-6xl mx-auto animate-in fade-in duration-500">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center">
            <PenTool size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{t('contentEngine.title')}</h1>
            <p className="text-slate-500">{t('contentEngine.instantDrafts')}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
            <button 
                onClick={() => {
                  const newMode = !isManualMode;
                  setIsManualMode(newMode);
                  // Save to localStorage so mode persists when returning from media library
                  localStorage.setItem('contentEngineMode', newMode ? 'manual' : 'ai');
                  // Also save current platform selection
                  savePlatformSelection();
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs transition-all border ${isManualMode ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
            >
                <Edit3 size={14} />
                {isManualMode ? t('common.manual') + ' ' + t('contentEngine.composer') : t('contentEngine.aiAgent') + ' ' + t('contentEngine.draftMode')}
            </button>
            
            {canUseAutoPosting ? (
              <button onClick={() => onToggleAutoPost(!autoPostEnabled)} className={`p-4 rounded-2xl border flex items-center gap-6 transition-all ${autoPostEnabled ? 'bg-indigo-600 text-white border-indigo-500 shadow-xl' : 'bg-white text-slate-600 border-slate-200'}`}>
                  <div className="flex flex-col text-right">
                      <span className="text-xs font-black uppercase tracking-widest leading-none mb-1">{t('contentEngine.aiAgent')}</span>
                      <span className={`text-[10px] font-medium ${autoPostEnabled ? 'text-indigo-200' : 'text-slate-400'}`}>
                          {autoPostEnabled ? t('status.monitoring') : t('status.standby')}
                      </span>
                  </div>
                  {autoPostEnabled ? <ToggleRight size={40} className="text-white fill-current" /> : <ToggleLeft size={40} className="text-slate-300" />}
              </button>
            ) : (
              <div className="relative">
                <div className="p-4 rounded-2xl border bg-slate-50 border-slate-200 opacity-50 flex items-center gap-6 cursor-not-allowed">
                  <div className="flex flex-col text-right">
                    <span className="text-xs font-black uppercase tracking-widest leading-none mb-1 text-slate-400">{t('contentEngine.aiAgent')}</span>
                    <span className="text-[10px] font-medium text-slate-400">{t('plans.proPlanRequired')}</span>
                  </div>
                  <Lock size={24} className="text-slate-400" />
                </div>
                <button
                  onClick={onUpgrade}
                  className="absolute inset-0 flex items-center justify-center bg-black/50 text-white rounded-2xl font-bold text-sm opacity-0 hover:opacity-100 transition-all"
                >
                  {t('plans.upgradeToPro')}
                </button>
              </div>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-8">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-4">{t('contentEngine.selectTargetPlatforms')}</label>
              <CreditsWarning
                currentCredits={userPlan.credits}
                requiredCredits={CREDIT_COSTS.generatePost}
                action="generate content"
                onUpgrade={onUpgrade}
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {availablePlatforms.map((p) => {
                  const Icon = p.icon;
                  const isSelected = selectedPlatforms.includes(p.name);
                  return (
                    <button
                      key={p.name}
                      type="button"
                      disabled={loading || publishing || postToAllPlatforms}
                      onClick={() => {
                        if (postToAllPlatforms) return;
                        const newSelectedPlatforms = selectedPlatforms.includes(p.name)
                          ? selectedPlatforms.filter((name) => name !== p.name)
                          : [...selectedPlatforms, p.name];
                        
                        setSelectedPlatforms(newSelectedPlatforms);
                        setPlatform(p.name);
                        
                        // Save platform selection to localStorage
                        try {
                          localStorage.setItem('contentEnginePlatform', p.name);
                          localStorage.setItem('contentEngineSelectedPlatforms', JSON.stringify(newSelectedPlatforms));
                        } catch (error) {
                          console.warn('Failed to save platform selection:', error);
                        }
                      }}
                      className={`px-3 py-4 rounded-xl border font-bold text-xs transition-all flex items-center gap-2 relative ${
                        isSelected 
                          ? 'bg-slate-900 text-white border-slate-900 shadow-md' 
                          : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                      } ${postToAllPlatforms ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        readOnly
                        className="mr-2 accent-indigo-600"
                        tabIndex={-1}
                        style={{ pointerEvents: 'none' }}
                      />
                      <Icon size={16} className={isSelected ? 'text-white' : p.color} />
                      <span className="truncate">{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-6">
              <button
                onClick={() => setPostToAllPlatforms(!postToAllPlatforms)}
                className={`w-full px-4 py-3 rounded-xl border-2 font-bold text-sm transition-all flex items-center justify-between ${
                  postToAllPlatforms
                    ? 'bg-purple-600 text-white border-purple-600 shadow-lg'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-purple-400 hover:bg-purple-50'
                }`}
              >
                <span>📤 {t('contentEngine.postToAllPlatforms')}</span>
                <span className="text-xs opacity-75">{postToAllPlatforms ? t('common.on') : t('common.off')}</span>
              </button>
              {postToAllPlatforms && (
                <p className="text-xs text-slate-500 mt-3 text-center">
                  ✓ {t('contentEngine.contentWillBePosted', { count: platformsList.filter(p => connectedPlatforms.includes(p.name)).length })}
                </p>
              )}
            </div>

            {!postToAllPlatforms && visualPlatforms.includes(platform) && (
              <div className="animate-in slide-in-from-top-2 space-y-4">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Public Image URL (Meta API Recommended)</label>
                <div className="relative">
                  <LinkIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={manualImageUrl}
                    onChange={(e) => setManualImageUrl(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
                {onNavigate && (
                  <button 
                    onClick={() => {
                      savePlatformSelection();
                      onNavigate('media');
                    }}
                    className="text-indigo-600 hover:text-indigo-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <ImagePlus size={14} />
                    Browse Media Library
                  </button>
                )}
              </div>
            )}

            {postToAllPlatforms && visualPlatforms.some(p => platformsList.find(plt => plt.name === p && connectedPlatforms.includes(p))) && (
              <div className="animate-in slide-in-from-top-2 space-y-4">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Public Image URL (Meta API Recommended)</label>
                <div className="relative">
                  <LinkIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={manualImageUrl}
                    onChange={(e) => setManualImageUrl(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
                {onNavigate && (
                  <button 
                    onClick={() => {
                      savePlatformSelection();
                      onNavigate('media');
                    }}
                    className="text-indigo-600 hover:text-indigo-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <ImagePlus size={14} />
                    Browse Media Library
                  </button>
                )}
              </div>
            )}

            {!isManualMode && (
                <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-4">{t('contentEngine.postContext')}</label>
                    <textarea
                        className="w-full h-40 p-5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none text-slate-700 text-sm font-medium"
                        placeholder={t('contentEngine.whatShouldAIDraft', { platform })}
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                    />
                </div>
            )}

            <button
                data-action="generate"
                onClick={handleGenerate}
                disabled={loading || publishing || (!topic && !isManualMode)}
                className={`w-full py-5 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-xl active:scale-95 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50`}
            >
                {loading ? <Loader2 className="animate-spin" size={24} /> : <Sparkles size={20} />}
                {loading ? 'Synthesizing Narrative...' : 'Draft Post Package'}
            </button>
          </div>

          <div className="bg-slate-900 text-slate-400 p-8 rounded-[2rem] border border-slate-800">
            <h3 className="text-white font-bold mb-4 flex items-center gap-2 text-sm uppercase tracking-widest">
              <Terminal size={16} className="text-indigo-400" /> API Gateway Logs
            </h3>
            <div className="space-y-2 font-mono text-[11px]">
              <div className="flex justify-between items-center py-1 border-b border-white/5">
                <span>PROTOCOL</span>
                <span className="text-indigo-400 font-black uppercase">{platform === 'X (Twitter)' ? 'OAUTH_2.0_BEARER' : 'GRAPH_v20.0'}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-white/5">
                <span>RESOURCES</span>
                <span className="text-amber-400 uppercase">{manualImageUrl ? 'REMOTE_PUBLIC' : localUploadedFile ? 'LOCAL_BUFFER' : generatedImageUrl ? 'AI_GENERATED' : 'TEXT_ONLY'}</span>
              </div>
              {platform === 'X (Twitter)' && twitterRateLimit && (
                <div className="flex justify-between items-center py-1 border-b border-white/5">
                  <span>RATE LIMIT</span>
                  <span className="text-red-400 uppercase">{twitterRateLimit.remaining || 0}/{twitterRateLimit.limit || 17}</span>
                </div>
              )}
              {platform === 'X (Twitter)' && twitterRateLimit && twitterRateLimit.timeMessage && (
                <div className="flex justify-between items-center py-1 border-b border-white/5">
                  <span>RESET IN</span>
                  <span className="text-yellow-400 uppercase">{twitterRateLimit.timeMessage}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm min-h-[500px] flex flex-col relative overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-900">{t('headings.resourcePreview')}</h2>
              {(generatedContent || isManualMode) && !publishing && (
                <div className="flex gap-2">
                  <button onClick={() => { navigator.clipboard.writeText(generatedContent); onAction('Copied!', 'success'); }} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"><Copy size={18} /></button>
                </div>
              )}
            </div>

            <div className={`flex-1 rounded-2xl p-6 border transition-all ${generatedContent || postUrl || isManualMode || currentPreviewImage ? 'bg-slate-50 border-slate-100' : 'bg-slate-50/50 border-slate-100 border-dashed flex items-center justify-center'}`}>
              {postUrl ? (
                <div className="flex flex-col items-center justify-center h-full space-y-6 text-center animate-in zoom-in-95">
                    <div className="w-16 h-16 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-xl">
                        <Check size={32} />
                    </div>
                    <h3 className="text-xl font-bold">{t('headings.postPublishedSuccessfully')}</h3>
                    <button onClick={() => setPostUrl(null)} className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg active:scale-95">Next Draft <ChevronRight size={18} className="inline ml-1" /></button>
                </div>
              ) : (generatedContent || isManualMode || loading || currentPreviewImage) ? (
                <div className="space-y-4 h-full flex flex-col">
                  {visualPlatforms.includes(platform) && (
                    <div className="relative group">
                      {generatingVisuals ? (
                        <div className="w-full h-48 bg-slate-200 animate-pulse rounded-xl flex items-center justify-center flex-col gap-2">
                          <Loader2 className="animate-spin text-indigo-400" size={24} />
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Synthesizing Visual Identity...</span>
                        </div>
                      ) : currentPreviewImage ? (
                        <div className="relative">
                            <img 
                                src={currentPreviewImage} 
                                alt="Preview" 
                                className="w-full max-h-56 object-cover rounded-xl border border-slate-200 shadow-md animate-in fade-in" 
                                onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=800"; }}
                            />
                            <div className="absolute top-2 right-2 space-x-2 flex items-center">
                              {showOnlyManualUrl && <span className="inline-block bg-indigo-600 text-white text-[10px] font-bold px-2 py-1 rounded-full">PUBLIC URL</span>}
                              <button onClick={() => { setGeneratedImageUrl(null); setLocalUploadedFile(null); setManualImageUrl(''); }} className="inline-block bg-rose-500 text-white p-1 rounded-full shadow-lg"><CloseIcon size={12} /></button>
                            </div>
                        </div>
                      ) : (
                        <div className="w-full h-40 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center bg-white space-y-2">
                            <label className="flex flex-col items-center cursor-pointer hover:opacity-70 transition-opacity">
                              <ImagePlus size={24} className="text-slate-300 mb-2" />
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Upload Resource</p>
                              <input type="file" className="hidden" accept="image/*" onChange={handleManualUploadImage} />
                            </label>
                            {onNavigate && (
                              <button 
                                onClick={() => {
                                  savePlatformSelection();
                                  onNavigate('media');
                                }}
                                className="text-indigo-600 hover:text-indigo-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                              >
                                <ImagePlus size={14} />
                                Browse Media Library
                              </button>
                            )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Video Upload - for platforms that support video */}
                  {(() => {
                    const videoPlatforms = ['TikTok', 'LinkedIn', 'Facebook', 'X (Twitter)', 'Instagram'];
                    const hasVideoPlatform = selectedPlatforms.some(p => videoPlatforms.includes(p)) || videoPlatforms.includes(platform);
                    if (!hasVideoPlatform) return null;
                    const activeVideoPlatforms = selectedPlatforms.length > 0
                      ? selectedPlatforms.filter(p => videoPlatforms.includes(p))
                      : [platform].filter(p => videoPlatforms.includes(p));
                    const label = activeVideoPlatforms.join(', ');
                    return (
                    <div className="animate-in slide-in-from-top-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">
                        <Music size={12} className="inline mr-1" /> Video Upload {activeVideoPlatforms.length === 1 ? `for ${label}` : `(${label})`}
                      </label>
                      {videoPreviewUrl ? (
                        <div className="relative">
                          <video
                            src={videoPreviewUrl}
                            controls
                            className="w-full max-h-48 rounded-xl border border-slate-200 shadow-md bg-black"
                          />
                          <div className="absolute top-2 right-2 flex items-center gap-2">
                            <span className="bg-black/70 text-white text-[10px] font-bold px-2 py-1 rounded-full">
                              {videoFile ? `${(videoFile.size / (1024 * 1024)).toFixed(1)}MB` : ''}
                            </span>
                            <button
                              onClick={removeVideo}
                              className="bg-rose-500 text-white p-1 rounded-full shadow-lg"
                            >
                              <CloseIcon size={12} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-32 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center bg-white space-y-2">
                          <label className="flex flex-col items-center cursor-pointer hover:opacity-70 transition-opacity">
                            <Music size={24} className="text-slate-300 mb-2" />
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Upload Video</p>
                            <p className="text-[9px] text-slate-300">MP4, MOV • Max 500MB</p>
                            <input type="file" className="hidden" accept="video/mp4,video/quicktime,video/x-msvideo,video/*" onChange={handleVideoUpload} />
                          </label>
                        </div>
                      )}
                    </div>
                    );
                  })()}

                  {loading && !generatedContent ? (
                    <div className="w-full flex-1 bg-white p-4 rounded-xl border border-slate-200 flex flex-col gap-3 animate-pulse">
                        <div className="h-4 bg-slate-100 rounded-full w-3/4"></div>
                        <div className="h-4 bg-slate-100 rounded-full w-full"></div>
                        <div className="h-4 bg-slate-100 rounded-full w-5/6"></div>
                    </div>
                  ) : (
                    <textarea 
                        className={`w-full flex-1 min-h-[300px] bg-white p-5 rounded-xl border border-slate-200 text-base leading-relaxed resize-none focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm font-medium text-slate-700 ${loading ? 'opacity-50' : ''}`}
                        placeholder={t('forms.draftContentPlaceholder')}
                        value={generatedContent}
                        onChange={(e) => setGeneratedContent(e.target.value)}
                    />
                  )}
                </div>
              ) : (
                <div className="text-center opacity-30">
                  <Globe size={40} className="mx-auto mb-2 text-slate-400" />
                  <p className="font-bold text-slate-500 uppercase tracking-widest text-xs">Waiting for Input</p>
                </div>
              )}
            </div>

            {publishing && (
                <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm z-50 flex flex-col p-8 text-white animate-in fade-in">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-black uppercase tracking-tighter">{t('headings.productionGateway')}</h3>
                    <Loader2 className="animate-spin" size={20} />
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-2 font-mono text-[10px] text-indigo-300">
                    {apiLogs.map((log, i) => ( <div key={i} className="animate-in slide-in-from-left">[{i+1}] {log}</div> ))}
                  </div>
                  <div className="mt-4 text-center font-bold text-xs uppercase tracking-widest opacity-60 animate-pulse">{publishStatus}</div>
                </div>
            )}

            {(generatedContent || isManualMode) && !publishing && !postUrl && (
              <div className="mt-8 grid grid-cols-2 gap-4">
                <button onClick={handlePostNow} className="py-4 rounded-xl font-bold bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-lg flex items-center justify-center gap-2 active:scale-95"><Send size={18} /> {postToAllPlatforms ? 'Push All Platforms' : 'Push Live'}</button>
                {canUseScheduling ? (
                  <button onClick={() => setShowScheduler(!showScheduler)} className={`py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 border active:scale-95 ${showScheduler ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-slate-200'}`}><Calendar size={18} /> Schedule</button>
                ) : (
                  <button onClick={onUpgrade} className="py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 border active:scale-95 bg-slate-50 text-slate-500 border-slate-200 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200"><Lock size={18} /> Upgrade to Schedule</button>
                )}
              </div>
            )}

            {showScheduler && canUseScheduling && (
                <div className="mt-4 p-4 bg-indigo-50 rounded-xl space-y-4 animate-in slide-in-from-top-2 border border-indigo-100">
                    <div className="grid grid-cols-2 gap-4">
                        <input type="date" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} className="w-full p-2 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                        <input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} className="w-full p-2 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <button onClick={confirmSchedule} className="w-full py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm hover:bg-indigo-700">{postToAllPlatforms ? 'Schedule for All' : 'Add to Queue'}</button>
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentEngine;
