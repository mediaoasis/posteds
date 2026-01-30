import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Upload, Image as ImageIcon, Video, FileImage, 
  Search, Filter, X, Tag, Trash2, Download, 
  ExternalLink, Clock, Eye, Grid3x3, List, Plus
} from 'lucide-react';

interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  thumbnailUrl?: string;
  type: 'image' | 'video' | 'logo' | 'other';
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  duration?: number;
  tags?: string;
  source: 'upload';
  sourceId?: string;
  sourceUrl?: string;
  usageCount: number;
  lastUsedAt?: string;
  createdAt: string;
}

interface MediaLibraryProps {
  onAction: (message: string, type?: 'success' | 'info') => void;
  onSelectMedia?: (url: string, mediaType: 'image' | 'video' | 'logo' | 'other') => void; // For integration with ContentEngine
  userPlan?: { plan: string; credits: number; maxCredits: number };
  onCreditsUpdate?: (newCredits: number) => void;
}

const MediaLibrary: React.FC<MediaLibraryProps> = ({ 
  onAction, 
  onSelectMedia, 
  userPlan = { plan: 'free', credits: 0, maxCredits: 1000 },
  onCreditsUpdate 
}) => {
  const { t } = useTranslation();
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [filteredAssets, setFilteredAssets] = useState<MediaAsset[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [limit] = useState(30);
  const [skip, setSkip] = useState(0);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fallback copy function that works without HTTPS
  const copyToClipboard = async (text: string): Promise<boolean> => {
    // Try modern Clipboard API first (works on HTTPS/localhost)
    if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {
        console.log('Clipboard API failed, using fallback');
      }
    }
    
    // Fallback method for HTTP
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      document.execCommand('copy');
      textArea.remove();
      return true;
    } catch (err) {
      console.error('Fallback copy failed:', err);
      textArea.remove();
      return false;
    }
  };

  // Handle using an asset
  const handleUseAsset = async (asset: MediaAsset) => {
    try {
      // Copy URL to clipboard with fallback
      const url = window.location.origin + asset.url;
      const copied = await copyToClipboard(url);
      
      if (!copied) {
        onAction('Could not copy URL. Please copy manually: ' + url, 'info');
        return;
      }
      
      // Update usage count
      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      const token = authData.token;
      await fetch(`/api/media/${asset.id}/use`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      fetchAssets();
      
      // If parent component wants to handle it (will show toast and switch tabs)
      if (onSelectMedia) {
        onSelectMedia(asset.url, asset.type);
      } else {
        // Fallback: show toast only if no parent handler
        const mediaTypeLabel = asset.type === 'video' ? 'Video' : 'Image';
        onAction(`${mediaTypeLabel} URL copied to clipboard!`, 'success');
      }
    } catch (error) {
      console.error('Error using asset:', error);
      onAction('Failed to copy URL', 'info');
    }
  };

  // Fetch user's media assets
  useEffect(() => {
    fetchAssets();
  }, []);

  // Filter assets when search/filter changes
  useEffect(() => {
    let filtered = assets;

    if (searchQuery) {
      filtered = filtered.filter(asset => 
        asset.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.tags?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(asset => asset.type === typeFilter);
    }

    if (sourceFilter !== 'all') {
      filtered = filtered.filter(asset => asset.source === sourceFilter);
    }

    setFilteredAssets(filtered);
  }, [searchQuery, typeFilter, sourceFilter, assets]);

  const fetchAssets = async (loadMore = false) => {
    try {
      if (loadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setSkip(0);
      }
      
      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      const token = authData.token;
      const currentSkip = loadMore ? skip : 0;
      const response = await fetch(`/api/media?limit=${limit}&skip=${currentSkip}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Failed to fetch media');
      
      const data = await response.json();
      const newAssets = data.assets || [];
      
      if (loadMore) {
        setAssets(prev => [...prev, ...newAssets]);
        setSkip(prev => prev + limit);
      } else {
        setAssets(newAssets);
        setSkip(limit);
      }
      
      setHasMore(newAssets.length === limit);
    } catch (error) {
      console.error('Error fetching media:', error);
      onAction('Failed to load media library', 'info');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    // Calculate total credits needed
    let totalCreditCost = 0;
    const fileTypes = Array.from(files).map(file => {
      const isVideo = file.type.startsWith('video/');
      const cost = isVideo ? 15 : 10; // Same as server-side logic
      totalCreditCost += cost;
      return { file, isVideo, cost };
    });

    // Check if user has enough credits
    if (userPlan && userPlan.credits < totalCreditCost) {
      onAction(`Insufficient credits. Need ${totalCreditCost} credits, have ${userPlan.credits}`, 'info');
      return;
    }

    setUploading(true);
    const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
    const token = authData.token;

    try {
      let uploadedFiles = 0;
      let totalCreditsDeducted = 0;

      for (const { file, isVideo, cost } of fileTypes) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', isVideo ? 'video' : 'image');

        const response = await fetch('/api/media/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });

        if (!response.ok) {
          const errorData = await response.json();
          if (errorData.error?.includes('Insufficient credits')) {
            throw new Error(`Not enough credits for ${file.name}. Need ${cost} credits.`);
          }
          throw new Error(`Failed to upload ${file.name}: ${errorData.error || response.statusText}`);
        }

        const result = await response.json();
        uploadedFiles++;
        totalCreditsDeducted += result.creditCost || cost;
        
        // Update credits after each successful upload
        if (result.credits !== undefined && onCreditsUpdate) {
          onCreditsUpdate(result.credits);
        }
      }

      onAction(`${uploadedFiles} file(s) uploaded successfully! ${totalCreditsDeducted} credits used.`, 'success');
      fetchAssets();
      setShowUploadModal(false);
    } catch (error: any) {
      console.error('Upload error:', error);
      onAction(`Upload failed: ${error.message}`, 'info');
    } finally {
      setUploading(false);
    }
  };

  const deleteAsset = async (id: string) => {
    if (!confirm('Are you sure you want to delete this asset?')) return;

    try {
      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      const token = authData.token;
      const response = await fetch(`/api/media/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Delete failed');

      onAction('Asset deleted successfully', 'success');
      fetchAssets();
    } catch (error) {
      console.error('Delete error:', error);
      onAction('Failed to delete asset', 'info');
    }
  };

  const updateTags = async (id: string, tags: string) => {
    try {
      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      const token = authData.token;
      const response = await fetch(`/api/media/${id}/tags`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ tags })
      });

      if (!response.ok) throw new Error('Failed to update tags');

      fetchAssets();
    } catch (error) {
      console.error('Tag update error:', error);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{t('mediaLibrary.title')}</h1>
          <p className="text-slate-600 mt-1">Manage your images, videos, and logos</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
          >
            <Upload size={18} />
            {t('mediaLibrary.uploadNewMedia')}
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search by filename or tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Types</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
            <option value="logo">Logos</option>
          </select>

          {/* Source Filter - Removed for simplicity */}
          <div className="px-4 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-600 flex items-center justify-center">
            <span className="text-sm">Uploaded Files Only</span>
          </div>
        </div>

        {/* View Mode Toggle */}
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-slate-600">
            {filteredAssets.length} {filteredAssets.length === 1 ? 'asset' : 'assets'} found
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition ${
                viewMode === 'grid' ? 'bg-indigo-100 text-indigo-600' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Grid3x3 size={18} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition ${
                viewMode === 'list' ? 'bg-indigo-100 text-indigo-600' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Assets Grid/List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <p className="text-slate-600 mt-4">Loading media...</p>
        </div>
      ) : filteredAssets.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border-2 border-dashed border-slate-300">
          <ImageIcon size={48} className="mx-auto text-slate-400 mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 mb-2">{t('headings.noAssetsFound')}</h3>
          <p className="text-slate-600 mb-6">Upload files or import from stock photo providers</p>
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition inline-flex items-center gap-2"
          >
            <Upload size={18} />
            Upload Your First File
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              className="bg-white rounded-xl overflow-hidden shadow-sm border border-slate-200 hover:shadow-md transition group"
            >
              {/* Thumbnail */}
              <div className="aspect-square bg-slate-100 relative overflow-hidden">
                {asset.type === 'video' ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Video size={48} className="text-slate-400" />
                  </div>
                ) : (
                  <img
                    src={asset.thumbnailUrl || asset.url}
                    alt={asset.filename}
                    className="w-full h-full object-cover"
                  />
                )}
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                  <button
                    onClick={() => handleUseAsset(asset)}
                    className="p-2 bg-white rounded-lg hover:bg-slate-100 transition"
                    title="Copy URL to clipboard"
                  >
                    <Plus size={18} />
                  </button>
                  <a
                    href={asset.url}
                    download
                    className="p-2 bg-white rounded-lg hover:bg-slate-100 transition"
                    title="Download"
                  >
                    <Download size={18} />
                  </a>
                  <button
                    onClick={() => deleteAsset(asset.id)}
                    className="p-2 bg-white text-rose-600 rounded-lg hover:bg-rose-50 transition"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              {/* Info */}
              <div className="p-3">
                <p className="font-medium text-sm text-slate-900 truncate" title={asset.filename}>
                  {asset.filename}
                </p>
                <div className="flex items-center gap-2 mt-2 text-xs text-slate-600">
                  <span>{formatFileSize(asset.size)}</span>
                  {asset.width && asset.height && (
                    <span>• {asset.width}×{asset.height}</span>
                  )}
                </div>
                {asset.usageCount > 0 && (
                  <div className="flex items-center gap-1 mt-2 text-xs text-slate-500">
                    <Eye size={12} />
                    <span>Used {asset.usageCount}x</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              className="flex items-center gap-4 p-4 border-b border-slate-100 hover:bg-slate-50 transition"
            >
              {/* Thumbnail */}
              <div className="w-16 h-16 bg-slate-100 rounded-lg flex-shrink-0 overflow-hidden">
                {asset.type === 'video' ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <Video size={24} className="text-slate-400" />
                  </div>
                ) : (
                  <img
                    src={asset.thumbnailUrl || asset.url}
                    alt={asset.filename}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900 truncate">{asset.filename}</p>
                <div className="flex items-center gap-3 mt-1 text-sm text-slate-600">
                  <span>{asset.type}</span>
                  <span>•</span>
                  <span>{formatFileSize(asset.size)}</span>
                  {asset.width && asset.height && (
                    <>
                      <span>•</span>
                      <span>{asset.width}×{asset.height}</span>
                    </>
                  )}
                  <span>•</span>
                  <span>{formatDate(asset.createdAt)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                {asset.usageCount > 0 && (
                  <div className="flex items-center gap-1 text-sm text-slate-500 px-3 py-1 bg-slate-100 rounded-lg">
                    <Eye size={14} />
                    <span>{asset.usageCount}</span>
                  </div>
                )}
                <button
                  onClick={() => handleUseAsset(asset)}
                  className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                  title="Copy URL to clipboard"
                >
                  <Plus size={18} />
                </button>
                <a
                  href={asset.url}
                  download
                  className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
                  title="Download"
                >
                  <Download size={18} />
                </a>
                <button
                  onClick={() => deleteAsset(asset.id)}
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Load More Button */}
      {filteredAssets.length > 0 && hasMore && !loading && (
        <div className="flex justify-center mt-6">
          <button
            onClick={() => fetchAssets(true)}
            disabled={loadingMore}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loadingMore ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                Loading more...
              </>
            ) : (
              <>
                Load More Media
              </>
            )}
          </button>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">{t('headings.uploadFiles')}</h2>
              <button
                onClick={() => setShowUploadModal(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition"
              >
                <X size={20} />
              </button>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center hover:border-indigo-400 transition cursor-pointer"
            >
              <Upload size={48} className="mx-auto text-slate-400 mb-4" />
              <p className="text-slate-900 font-medium mb-2">Click to upload or drag and drop</p>
              <p className="text-sm text-slate-600">PNG, JPG, MP4, MOV up to 100MB</p>
            </div>

            {/* Credit Cost Information */}
            <div className="mt-4 p-3 bg-slate-50 rounded-lg">
              <h3 className="text-sm font-bold text-slate-700 mb-2">Upload Costs</h3>
              <div className="space-y-1 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Images (PNG, JPG):</span>
                  <span className="font-medium">10 credits each</span>
                </div>
                <div className="flex justify-between">
                  <span>Videos (MP4, MOV):</span>
                  <span className="font-medium">15 credits each</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                  <span className="font-medium">Your Credits:</span>
                  <span className={`font-bold ${userPlan.credits < 10 ? 'text-red-600' : 'text-emerald-600'}`}>
                    {userPlan.credits.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={(e) => handleFileUpload(e.target.files)}
              className="hidden"
            />

            {uploading && (
              <div className="mt-4 text-center">
                <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                <p className="text-slate-600 mt-2">Uploading...</p>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default MediaLibrary;
