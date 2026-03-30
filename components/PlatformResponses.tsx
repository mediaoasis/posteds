import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  MessageSquareText, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  RefreshCw, 
  Filter,
  Eye,
  EyeOff,
  Heart,
  MessageCircle,
  Share2,
  BarChart3
} from 'lucide-react';

interface PlatformResponse {
  id: string;
  platform: string;
  content: string;
  imageUrl?: string;
  status: string;
  createdAt: string;
  publishedAt?: string;
  scheduledFor?: string;
  platformPostId?: string;
  platformResponse?: string;
  platformError?: string;
  publishAttempts: number;
  lastPublishAttempt?: string;
  views?: number;
  likes?: number;
  comments?: number;
  shares?: number;
  engagement?: number;
  user: {
    username: string;
  };
}

interface PlatformResponsesProps {
  onAction: (msg: string, type?: 'success' | 'info') => void;
  auth?: { userId: string };
}

const PlatformResponses: React.FC<PlatformResponsesProps> = ({ onAction, auth }) => {
  const { t } = useTranslation();
  const [responses, setResponses] = useState<PlatformResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [limit] = useState(50); // Load 50 posts at a time
  const [skip, setSkip] = useState(0);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [showResponseDetails, setShowResponseDetails] = useState<{ [key: string]: boolean }>({});
  const [userRole, setUserRole] = useState('user');
  const [engagementFilter, setEngagementFilter] = useState<string>('all'); // 'all', 'withEngagement', 'noEngagement'
  const [minLikes, setMinLikes] = useState<string>('');
  const [minComments, setMinComments] = useState<string>('');
  const [minShares, setMinShares] = useState<string>('');
  const [minViews, setMinViews] = useState<string>('');

  // Get user role from localStorage
  useEffect(() => {
    try {
      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      setUserRole(authData.role || 'user');
    } catch (error) {
      console.error('Error reading auth data:', error);
      setUserRole('user');
    }
  }, []);

  // Normalize platform names for consistent display and filtering
  const normalizePlatform = (platform: unknown): string => {
    if (typeof platform !== 'string') return '';
    const normalized = platform.toLowerCase().trim();
    if (normalized.includes('twitter') || normalized === 'x' || normalized.includes('x (')) {
      return 'X (Twitter)';
    }
    if (normalized === 'facebook') {
      return 'Facebook';
    }
    if (normalized === 'instagram') {
      return 'Instagram';
    }
    if (normalized === 'linkedin') {
      return 'LinkedIn';
    }
    if (normalized === 'tiktok' || normalized === 'tik tok') {
      return 'TikTok';
    }
    if (normalized === 'snapchat' || normalized === 'snap') {
      return 'Snapchat';
    }
    // Capitalize first letter for any other platforms
    return platform.charAt(0).toUpperCase() + platform.slice(1).toLowerCase();
  };

  const fetchResponses = async (loadMore = false) => {
    try {
      if (loadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setSkip(0);
      }
      
      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      const headers: HeadersInit = {};
      if (authData.token) {
        headers['Authorization'] = `Bearer ${authData.token}`;
      }
      
      const currentSkip = loadMore ? skip : 0;
      const response = await fetch(`/api/posts?limit=${limit}&skip=${currentSkip}`, { headers });
      if (!response.ok) throw new Error('Failed to fetch posts');
      
      const posts = await response.json();
      // Normalize platform names when fetching
      const normalizedPosts = posts.map((post: PlatformResponse) => ({
        ...post,
        platform: normalizePlatform(post.platform)
      }));
      
      if (loadMore) {
        setResponses(prev => [...prev, ...normalizedPosts]);
        setSkip(prev => prev + limit);
      } else {
        setResponses(normalizedPosts);
        setSkip(limit);
      }
      
      // If we got fewer posts than the limit, we've reached the end
      setHasMore(normalizedPosts.length === limit);
    } catch (error: any) {
      onAction(`Failed to fetch platform responses: ${error.message}`, 'info');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchResponses();
  }, [userRole]); // Refetch when user role changes

  const toggleResponseDetails = (postId: string) => {
    setShowResponseDetails(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'published':
        return <CheckCircle2 className="text-green-500" size={20} />;
      case 'failed':
        return <XCircle className="text-red-500" size={20} />;
      case 'scheduled':
      case 'publishing':
        return <Clock className="text-yellow-500" size={20} />;
      default:
        return <Clock className="text-gray-500" size={20} />;
    }
  };

  const getStatusBadge = (status: string, platform?: string, platformPostId?: string) => {
    const baseClasses = "px-3 py-1 text-xs font-semibold rounded-full";
    // Snapchat Creative Kit shows as "shared" not "published"
    if (platform === 'Snapchat' && platformPostId?.startsWith('snap_share_')) {
      return `${baseClasses} bg-yellow-100 text-yellow-800`;
    }
    switch (status) {
      case 'published':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'failed':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'scheduled':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case 'publishing':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const parseResponse = (responseString: string) => {
    try {
      return JSON.parse(responseString);
    } catch {
      return responseString;
    }
  };

  const filteredResponses = responses.filter(response => {
    const statusMatch = selectedStatus === 'all' || response.status === selectedStatus;
    const platformMatch = selectedPlatform === 'all' || response.platform === selectedPlatform;
    
    // Engagement filter
    let engagementMatch = true;
    if (engagementFilter === 'withEngagement') {
      engagementMatch = (response.views && response.views > 0) || 
                       (response.likes && response.likes > 0) || 
                       (response.comments && response.comments > 0) || 
                       (response.shares && response.shares > 0);
    } else if (engagementFilter === 'noEngagement') {
      engagementMatch = (!response.views || response.views === 0) && 
                       (!response.likes || response.likes === 0) && 
                       (!response.comments || response.comments === 0) && 
                       (!response.shares || response.shares === 0);
    }
    
    // Minimum metrics filters
    const likesMatch = !minLikes || (response.likes || 0) >= parseInt(minLikes);
    const commentsMatch = !minComments || (response.comments || 0) >= parseInt(minComments);
    const sharesMatch = !minShares || (response.shares || 0) >= parseInt(minShares);
    const viewsMatch = !minViews || (response.views || 0) >= parseInt(minViews);
    
    return statusMatch && platformMatch && engagementMatch && likesMatch && commentsMatch && sharesMatch && viewsMatch;
  });

  // Filter platforms to exclude Twitter for non-admin users
  const allPlatforms = [...new Set(responses.map(r => r.platform))];
  const paidPlans = ['pro', 'business', 'enterprise'];
  const isPaidOrAdmin = userRole === 'admin' || paidPlans.includes(JSON.parse(localStorage.getItem('posteds_auth') || '{}').plan);
  const platforms = isPaidOrAdmin
    ? allPlatforms
    : allPlatforms.filter(platform => {
        if (typeof platform !== 'string') return false;
        const normalized = platform.toLowerCase();
        return !normalized.includes('twitter') && normalized !== 'x' && !normalized.includes('x (');
      });
  const statuses = [...new Set(responses.map(r => r.status))] as string[];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 p-8">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="animate-spin text-indigo-600" size={32} />
          <span className="ml-3 text-lg text-slate-600">Loading platform responses...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <MessageSquareText className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-800">{t('headings.platformResponses')}</h1>
              <p className="text-slate-600">Track success and failure responses from social media platforms</p>
            </div>
          </div>
          <button 
            onClick={fetchResponses}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium shadow-lg shadow-indigo-500/20"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <Filter className="text-slate-500" size={20} />
            <span className="font-semibold text-slate-700">Filters</span>
          </div>
          
          {/* Basic Filters */}
          <div className="flex gap-4 mb-4">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">{t('filters.allStatus')}</option>
              {statuses.map(status => (
                <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
              ))}
            </select>
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">{t('filters.allPlatforms')}</option>
              {platforms.map(platform => (
                <option key={platform} value={platform}>{platform}</option>
              ))}
            </select>
            <select
              value={engagementFilter}
              onChange={(e) => setEngagementFilter(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Posts</option>
              <option value="withEngagement">With Engagement</option>
              <option value="noEngagement">No Engagement</option>
            </select>
          </div>
          
          {/* Engagement Metrics Filters */}
          <div className="border-t border-slate-200 pt-4">
            <p className="text-sm text-slate-600 mb-3 font-medium">Minimum Engagement Metrics</p>
            <div className="grid grid-cols-4 gap-4">
              <div>
                <label className="flex items-center gap-2 text-xs text-slate-600 mb-1">
                  <Heart size={14} className="text-red-500" />
                  Min Likes
                </label>
                <input
                  type="number"
                  value={minLikes}
                  onChange={(e) => setMinLikes(e.target.value)}
                  placeholder="Any"
                  min="0"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-xs text-slate-600 mb-1">
                  <MessageCircle size={14} className="text-blue-500" />
                  Min Comments
                </label>
                <input
                  type="number"
                  value={minComments}
                  onChange={(e) => setMinComments(e.target.value)}
                  placeholder="Any"
                  min="0"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-xs text-slate-600 mb-1">
                  <Share2 size={14} className="text-green-500" />
                  Min Shares
                </label>
                <input
                  type="number"
                  value={minShares}
                  onChange={(e) => setMinShares(e.target.value)}
                  placeholder="Any"
                  min="0"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-xs text-slate-600 mb-1">
                  <BarChart3 size={14} className="text-indigo-600" />
                  Min Views
                </label>
                <input
                  type="number"
                  value={minViews}
                  onChange={(e) => setMinViews(e.target.value)}
                  placeholder="Any"
                  min="0"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-green-500" size={24} />
              <div>
                <p className="text-sm text-slate-600">Published</p>
                <p className="text-2xl font-bold text-slate-800">{filteredResponses.filter(r => r.status === 'published').length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3">
              <XCircle className="text-red-500" size={24} />
              <div>
                <p className="text-sm text-slate-600">Failed</p>
                <p className="text-2xl font-bold text-slate-800">{filteredResponses.filter(r => r.status === 'failed').length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3">
              <Clock className="text-yellow-500" size={24} />
              <div>
                <p className="text-sm text-slate-600">Scheduled</p>
                <p className="text-2xl font-bold text-slate-800">{filteredResponses.filter(r => r.status === 'scheduled').length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3">
              <MessageSquareText className="text-indigo-500" size={24} />
              <div>
                <p className="text-sm text-slate-600">Total</p>
                <p className="text-2xl font-bold text-slate-800">{filteredResponses.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Responses List */}
        <div className="space-y-4">
          {filteredResponses.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 text-center">
              <MessageSquareText className="mx-auto text-slate-400 mb-4" size={48} />
              <p className="text-slate-600 text-lg">No platform responses found</p>
              <p className="text-slate-500">Create some scheduled posts to see platform responses here</p>
            </div>
          ) : (
            filteredResponses.map((response) => (
              <div key={response.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    {getStatusIcon(response.status)}
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-semibold text-slate-800">{response.platform}</span>
                        <span className={getStatusBadge(response.status, response.platform, response.platformPostId)}>
                          {response.platform === 'Snapchat' && response.platformPostId?.startsWith('snap_share_') ? 'share link' : response.status}
                        </span>
                        {response.platformPostId && (
                          <span className="px-2 py-1 text-xs bg-blue-50 text-blue-700 rounded-md">
                            ID: {response.platformPostId}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-600">by {response.user.username} • {formatDate(response.createdAt)}</p>
                      {response.platform === 'Snapchat' && response.platformPostId?.startsWith('snap_share_') && (
                        <p className="text-xs text-yellow-600 mt-1 font-medium">Share Link Generated (Creative Kit — users share manually via Snapchat)</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right text-sm text-slate-500">
                    {response.publishAttempts > 0 && (
                      <p>Attempts: {response.publishAttempts}</p>
                    )}
                    {response.lastPublishAttempt && (
                      <p>Last: {formatDate(response.lastPublishAttempt)}</p>
                    )}
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-slate-700 bg-slate-50 p-3 rounded-lg">
                    {response.content.length > 200 
                      ? `${response.content.substring(0, 200)}...` 
                      : response.content
                    }
                  </p>
                </div>

                {/* Image Preview - server excludes base64, only sends valid URLs */}
                {response.imageUrl && (
                  <div className="mb-4">
                    <img 
                      src={response.imageUrl} 
                      alt="Post image" 
                      className="w-32 h-32 object-cover rounded-lg border border-slate-200 shadow-sm"
                      loading="lazy"
                      onError={(e) => {
                        // Hide image if it fails to load
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}

                {/* Engagement Stats - hide for Snapchat Creative Kit shares */}
                {!(response.platform === 'Snapchat' && response.platformPostId?.startsWith('snap_share_')) && ((response.views !== undefined) || (response.likes !== undefined) || (response.comments !== undefined) || (response.shares !== undefined) || (response.engagement !== undefined)) && (
                  <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4 mb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        {response.views !== undefined && (
                          <div className="flex items-center gap-2">
                            <BarChart3 className="text-indigo-600" size={18} />
                            <div>
                              <p className="text-xs text-slate-600">Views</p>
                              <p className="font-semibold text-slate-800">{(response.views || 0).toLocaleString()}</p>
                            </div>
                          </div>
                        )}
                        {response.likes !== undefined && (
                          <div className="flex items-center gap-2">
                            <Heart className="text-red-500" size={18} />
                            <div>
                              <p className="text-xs text-slate-600">Likes</p>
                              <p className="font-semibold text-slate-800">{(response.likes || 0).toLocaleString()}</p>
                            </div>
                          </div>
                        )}
                        {response.comments !== undefined && (
                          <div className="flex items-center gap-2">
                            <MessageCircle className="text-blue-500" size={18} />
                            <div>
                              <p className="text-xs text-slate-600">Comments</p>
                              <p className="font-semibold text-slate-800">{(response.comments || 0).toLocaleString()}</p>
                            </div>
                          </div>
                        )}
                        {response.shares !== undefined && (
                          <div className="flex items-center gap-2">
                            <Share2 className="text-green-500" size={18} />
                            <div>
                              <p className="text-xs text-slate-600">Shares</p>
                              <p className="font-semibold text-slate-800">{(response.shares || 0).toLocaleString()}</p>
                            </div>
                          </div>
                        )}
                      </div>
                      {response.engagement !== undefined && (
                        <div className="text-right">
                          <p className="text-xs text-slate-600">Engagement Rate</p>
                          <p className="font-bold text-indigo-600">{(response.engagement || 0).toFixed(2)}%</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {response.scheduledFor && (
                  <p className="text-sm text-slate-600 mb-2">
                    Scheduled: {formatDate(response.scheduledFor)}
                  </p>
                )}

                {response.publishedAt && (
                  <p className="text-sm text-green-600 mb-2">
                    Published: {formatDate(response.publishedAt)}
                  </p>
                )}

                {/* Snapchat Share Link */}
                {response.platform === 'Snapchat' && response.platformPostId?.startsWith('snap_share_') && response.platformResponse && (() => {
                  try {
                    // Handle double-stringified JSON
                    let pr = JSON.parse(response.platformResponse);
                    if (typeof pr.platformResponse === 'string') {
                      pr = JSON.parse(pr.platformResponse);
                    }
                    const shareUrl = pr.shareUrl || pr.url;
                    if (shareUrl) {
                      return (
                        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg mb-4">
                          <p className="text-sm font-semibold text-yellow-800 mb-2">Share on Snapchat</p>
                          <p className="text-xs text-yellow-700 mb-3">Snapchat doesn't support auto-posting. Copy the content and paste it in Snapchat.</p>
                          <div className="flex gap-2 flex-wrap">
                            <button
                              onClick={() => { navigator.clipboard.writeText(response.content || ''); }}
                              className="px-4 py-2 text-xs bg-yellow-400 hover:bg-yellow-500 text-yellow-900 rounded-lg font-semibold transition-colors"
                            >
                              Copy Content to Clipboard
                            </button>
                            <a
                              href="https://web.snapchat.com/"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-2 text-xs bg-yellow-200 hover:bg-yellow-300 text-yellow-800 rounded-lg font-semibold transition-colors"
                            >
                              Open Snapchat Web
                            </a>
                          </div>
                        </div>
                      );
                    }
                  } catch (e) {}
                  return null;
                })()}

                {response.platformError && (
                  <div className="bg-red-50 border border-red-200 p-3 rounded-lg mb-4">
                    <p className="text-red-800 font-medium">Error:</p>
                    <p className="text-red-700 text-sm">{response.platformError}</p>
                  </div>
                )}

                {response.platformResponse && (
                  <div className="border-t border-slate-200 pt-4">
                    <button
                      onClick={() => toggleResponseDetails(response.id)}
                      className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                    >
                      {showResponseDetails[response.id] ? <EyeOff size={16} /> : <Eye size={16} />}
                      {showResponseDetails[response.id] ? 'Hide' : 'Show'} Platform Response
                    </button>
                    
                    {showResponseDetails[response.id] && (
                      <div className="mt-3 bg-slate-900 text-green-400 p-4 rounded-lg text-sm font-mono overflow-x-auto">
                        <pre>{JSON.stringify(parseResponse(response.platformResponse), null, 2)}</pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
        
        {/* Load More Button */}
        {filteredResponses.length > 0 && hasMore && !loading && (
          <div className="flex justify-center mt-6">
            <button
              onClick={() => fetchResponses(true)}
              disabled={loadingMore}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingMore ? (
                <>
                  <RefreshCw className="animate-spin" size={18} />
                  Loading more...
                </>
              ) : (
                <>
                  Load More Posts
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlatformResponses;