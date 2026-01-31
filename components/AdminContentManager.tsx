import React, { useState, useEffect } from 'react';
import { Edit2, Save, X, Plus, Trash2, RefreshCw, Code, FileText, AlertCircle, Upload, Image as ImageIcon } from 'lucide-react';

interface PageContent {
  id: string;
  pageId: string;
  section: string;
  contentKey: string;
  contentValue: string;
  contentType: string;
  language: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ContentGroup {
  section: string;
  items: PageContent[];
}

const PAGES = [
  { id: 'header', name: 'Header Settings', isSystem: true },
  { id: 'footer', name: 'Footer Settings', isSystem: true },
  { id: 'home', name: 'Home Page' },
  { id: 'faq', name: 'FAQ' },
  { id: 'contact', name: 'Contact Us' },
  { id: 'policies', name: 'Policies (All)' },
  { id: 'terms', name: 'Terms of Service' },
  { id: 'privacy', name: 'Privacy Policy' },
  { id: 'cookies', name: 'Cookie Policy' },
  { id: 'gdpr', name: 'GDPR Compliance' },
  { id: 'acceptable-use', name: 'Acceptable Use' },
  { id: 'security', name: 'Security' },
  { id: 'languages', name: 'Language Support' },
  { id: 'about', name: 'About Us' },
  { id: 'blog', name: 'Blog' },
  { id: 'careers', name: 'Careers' },
  { id: 'press', name: 'Press Kit' },
  { id: 'help', name: 'Help Center' },
  { id: 'docs', name: 'Documentation' },
  { id: 'tutorials', name: 'Tutorials' },
  { id: 'partners', name: 'Partners' },
  { id: 'affiliates', name: 'Affiliates' },
  { id: 'community', name: 'Community' },
  { id: 'case-studies', name: 'Case Studies' }
];

const CONTENT_TYPES = ['text', 'html', 'json', 'markdown'];

const AdminContentManager: React.FC = () => {
  const [selectedPage, setSelectedPage] = useState('header');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [content, setContent] = useState<PageContent[]>([]);
  const [groupedContent, setGroupedContent] = useState<ContentGroup[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editType, setEditType] = useState('text');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showNewPageForm, setShowNewPageForm] = useState(false);
  const [pages, setPages] = useState(PAGES);
  const [newPage, setNewPage] = useState({
    id: '',
    name: ''
  });
  const [newContent, setNewContent] = useState({
    section: '',
    contentKey: '',
    contentValue: '',
    contentType: 'text',
    language: 'en'
  });
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    fetchContent();
  }, [selectedPage, selectedLanguage]);

  useEffect(() => {
    // Group content by section
    const groups: { [key: string]: PageContent[] } = {};
    content.forEach(item => {
      if (!groups[item.section]) {
        groups[item.section] = [];
      }
      groups[item.section].push(item);
    });

    const grouped = Object.entries(groups).map(([section, items]) => ({
      section,
      items
    }));

    setGroupedContent(grouped);
  }, [content]);

  const fetchContent = async () => {
    setLoading(true);
    setError('');
    try {
      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      const response = await fetch(`/api/admin/pages/${selectedPage}?language=${selectedLanguage}`, {
        headers: {
          'Authorization': `Bearer ${authData.token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch content');
      }

      const data = await response.json();
      setContent(data);
    } catch (err: any) {
      setError(err.message);
      console.error('Error fetching content:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: PageContent) => {
    setEditingId(item.id);
    setEditValue(item.contentValue);
    setEditType(item.contentType);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditValue('');
    setEditType('text');
  };

  const handleSave = async (id: string) => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      const response = await fetch(`/api/admin/pages/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${authData.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contentValue: editValue,
          contentType: editType
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update content');
      }

      const updated = await response.json();
      setContent(content.map(item => item.id === id ? updated : item));
      setSuccess('Content updated successfully! Refreshing cache...');
      setEditingId(null);
      
      // Clear service worker cache to force reload
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
          type: 'CLEAR_CACHE'
        });
      }
      
      setTimeout(() => {
        setSuccess('');
        // Force reload header content by clearing browser cache for header API
        fetch(`/api/pages/header?language=en&t=${Date.now()}`)
          .then(() => console.log('Header cache cleared'))
          .catch(() => {});
      }, 2000);
    } catch (err: any) {
      setError(err.message);
      console.error('Error updating content:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this content?')) {
      return;
    }

    setError('');
    setSuccess('');
    try {
      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      const response = await fetch(`/api/admin/pages/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${authData.token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete content');
      }

      setContent(content.filter(item => item.id !== id));
      setSuccess('Content deleted successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
      console.error('Error deleting content:', err);
    }
  };

  const handleAddContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      const response = await fetch('/api/admin/pages', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authData.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          pageId: selectedPage,
          ...newContent
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create content');
      }

      const created = await response.json();
      setContent([...content, created]);
      setSuccess('Content added successfully');
      setShowAddForm(false);
      setNewContent({
        section: '',
        contentKey: '',
        contentValue: '',
        contentType: 'text',
        language: selectedLanguage
      });
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
      console.error('Error adding content:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleCreatePage = async () => {
    if (!newPage.id.trim() || !newPage.name.trim()) {
      setError('Page ID and name are required');
      return;
    }

    // Validate page ID format (lowercase, no spaces, alphanumeric with dashes)
    const pageIdRegex = /^[a-z0-9-]+$/;
    if (!pageIdRegex.test(newPage.id)) {
      setError('Page ID must be lowercase alphanumeric with dashes only (e.g., "about-us")');
      return;
    }

    // Check if page ID already exists
    if (pages.some(p => p.id === newPage.id)) {
      setError('A page with this ID already exists');
      return;
    }

    // Add new page to the list
    const updatedPages = [...pages, { id: newPage.id, name: newPage.name }];
    setPages(updatedPages);
    setSelectedPage(newPage.id);
    setSuccess(`Page "${newPage.name}" created successfully`);
    setShowNewPageForm(false);
    setNewPage({ id: '', name: '' });
    setTimeout(() => setSuccess(''), 3000);
  };

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case 'html':
        return <Code className="w-4 h-4" />;
      case 'json':
        return <FileText className="w-4 h-4" />;
      case 'markdown':
        return <Edit2 className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setError('');

    try {
      const formData = new FormData();
      formData.append('image', file);

      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          setUploadProgress(percentComplete);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          setEditValue(response.url);
          setSuccess('Image uploaded successfully');
          setTimeout(() => setSuccess(''), 3000);
        } else {
          setError('Failed to upload image');
        }
        setUploading(false);
      });

      xhr.addEventListener('error', () => {
        setError('Failed to upload image');
        setUploading(false);
      });

      xhr.open('POST', '/api/upload');
      xhr.setRequestHeader('Authorization', `Bearer ${authData.token}`);
      xhr.send(formData);
    } catch (err: any) {
      setError(err.message);
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Content Manager
              </h1>
              <p className="text-gray-600 mt-2">Manage static page content dynamically</p>
            </div>
            <button
              onClick={fetchContent}
              disabled={loading}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {/* Page Selector */}
          <div className="flex gap-3 flex-wrap items-center">
            {pages.map(page => (
              <button
                key={page.id}
                onClick={() => setSelectedPage(page.id)}
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  selectedPage === page.id
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {page.name}
              </button>
            ))}
            <button
              onClick={() => setShowNewPageForm(!showNewPageForm)}
              className="px-6 py-3 rounded-xl font-medium bg-green-100 text-green-700 hover:bg-green-200 transition-all flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              New Page
            </button>
          </div>

          {/* Create New Page Form */}
          {showNewPageForm && (
            <div className="mt-6 p-6 bg-gray-50 rounded-xl border border-gray-200">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Create New Page</h3>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Page ID (URL-friendly)
                  </label>
                  <input
                    type="text"
                    value={newPage.id}
                    onChange={(e) => setNewPage({ ...newPage, id: e.target.value.toLowerCase() })}
                    placeholder="e.g., about-us"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">Use lowercase letters, numbers, and dashes only</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Page Display Name
                  </label>
                  <input
                    type="text"
                    value={newPage.name}
                    onChange={(e) => setNewPage({ ...newPage, name: e.target.value })}
                    placeholder="e.g., About Us"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleCreatePage}
                  className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-2 rounded-lg hover:shadow-lg transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Create Page
                </button>
                <button
                  onClick={() => {
                    setShowNewPageForm(false);
                    setNewPage({ id: '', name: '' });
                  }}
                  className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-green-600" />
            <p className="text-green-800">{success}</p>
          </div>
        )}

        {/* Add Content Button */}
        <div className="mb-6 flex items-center gap-4">
          {/* Language Selector */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">Language:</label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent bg-white"
            >
              <option value="en">🇺🇸 English</option>
              <option value="ar">🇸🇦 Arabic (العربية)</option>
            </select>
          </div>
          
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-teal-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all"
          >
            <Plus className="w-5 h-5" />
            Add New Content
          </button>
        </div>

        {/* Add Content Form */}
        {showAddForm && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Add New Content</h2>
            <form onSubmit={handleAddContent} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Section
                  </label>
                  <input
                    type="text"
                    value={newContent.section}
                    onChange={(e) => setNewContent({ ...newContent, section: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    required
                    placeholder="e.g., hero, features, pricing"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Content Key
                  </label>
                  <input
                    type="text"
                    value={newContent.contentKey}
                    onChange={(e) => setNewContent({ ...newContent, contentKey: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    required
                    placeholder="e.g., title, description, cta_text"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Content Type
                  </label>
                  <select
                    value={newContent.contentType}
                    onChange={(e) => setNewContent({ ...newContent, contentType: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  >
                    {CONTENT_TYPES.map(type => (
                      <option key={type} value={type}>{type.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Language
                  </label>
                  <input
                    type="text"
                    value={newContent.language}
                    onChange={(e) => setNewContent({ ...newContent, language: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    required
                    placeholder="en"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Content Value
                </label>
                <textarea
                  value={newContent.contentValue}
                  onChange={(e) => setNewContent({ ...newContent, contentValue: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  rows={4}
                  required
                  placeholder="Enter content value"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-teal-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
                >
                  <Save className="w-5 h-5" />
                  {saving ? 'Saving...' : 'Save Content'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex items-center gap-2 bg-gray-200 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-300 transition-all"
                >
                  <X className="w-5 h-5" />
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Content List */}
        {loading ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <RefreshCw className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-4" />
            <p className="text-gray-600">Loading content...</p>
          </div>
        ) : content.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Content Found</h3>
            <p className="text-gray-600">
              Add content for the {PAGES.find(p => p.id === selectedPage)?.name} page
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {groupedContent.map(group => (
              <div key={group.section} className="bg-white rounded-2xl shadow-xl p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 capitalize">
                  {group.section.replaceAll('_', ' ')}
                </h2>
                <div className="space-y-4">
                  {group.items.map(item => (
                    <div
                      key={item.id}
                      className="border border-gray-200 rounded-xl p-6 hover:border-purple-300 transition-all"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            {getContentTypeIcon(item.contentType)}
                            <h3 className="text-lg font-semibold text-gray-900">
                              {item.contentKey.replaceAll('_', ' ')}
                            </h3>
                            <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                              {item.contentType.toUpperCase()}
                            </span>
                            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                              {item.language.toUpperCase()}
                            </span>
                          </div>
                          {editingId === item.id ? (
                            <div className="space-y-3">
                              <select
                                value={editType}
                                onChange={(e) => setEditType(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                              >
                                {CONTENT_TYPES.map(type => (
                                  <option key={type} value={type}>{type.toUpperCase()}</option>
                                ))}
                              </select>
                              
                              {/* Show image upload for logo_url */}
                              {item.contentKey === 'logo_url' && (
                                <div className="space-y-3">
                                  <div className="flex items-center gap-3">
                                    <label className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all cursor-pointer">
                                      <Upload className="w-4 h-4" />
                                      Upload Logo
                                      <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        className="hidden"
                                        disabled={uploading}
                                      />
                                    </label>
                                    {uploading && (
                                      <span className="text-sm text-gray-600">
                                        {Math.round(uploadProgress)}%
                                      </span>
                                    )}
                                  </div>
                                  {editValue && (editValue.startsWith('http') || editValue.startsWith('/')) && (
                                    <div className="relative w-32 h-32 border-2 border-gray-200 rounded-lg overflow-hidden bg-white p-2">
                                      <img
                                        src={editValue}
                                        alt="Logo preview"
                                        className="w-full h-full object-contain"
                                        onError={(e) => {
                                          console.error('Failed to load image:', editValue);
                                          (e.target as HTMLImageElement).src = '/logo.png';
                                        }}
                                      />
                                    </div>
                                  )}
                                  <div className="text-xs text-gray-500">
                                    Or enter URL manually below:
                                  </div>
                                </div>
                              )}
                              
                              <textarea
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent font-mono text-sm"
                                rows={item.contentKey === 'logo_url' ? 2 : 6}
                                placeholder={item.contentKey === 'logo_url' ? 'Logo URL or upload an image above' : ''}
                              />
                            </div>
                          ) : (
                            <div className="bg-gray-50 rounded-lg p-4 mt-2">
                              {item.contentKey === 'logo_url' && (item.contentValue.startsWith('http') || item.contentValue.startsWith('/')) ? (
                                <div className="flex items-center gap-4">
                                  <div className="w-24 h-24 border-2 border-gray-200 rounded-lg overflow-hidden bg-white p-2">
                                    <img
                                      src={item.contentValue}
                                      alt="Logo"
                                      className="w-full h-full object-contain"
                                      onError={(e) => {
                                        console.error('Failed to load logo:', item.contentValue);
                                        (e.target as HTMLImageElement).src = '/logo.png';
                                      }}
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono break-all">
                                      {item.contentValue}
                                    </pre>
                                  </div>
                                </div>
                              ) : (
                                <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono">
                                  {item.contentValue.substring(0, 200)}
                                  {item.contentValue.length > 200 && '...'}
                                </pre>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2 ml-4">
                          {editingId === item.id ? (
                            <>
                              <button
                                onClick={() => handleSave(item.id)}
                                disabled={saving}
                                className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all disabled:opacity-50"
                                title="Save"
                              >
                                <Save className="w-5 h-5" />
                              </button>
                              <button
                                onClick={handleCancelEdit}
                                className="p-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all"
                                title="Cancel"
                              >
                                <X className="w-5 h-5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => handleEdit(item)}
                                className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all"
                                title="Edit"
                              >
                                <Edit2 className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleDelete(item.id)}
                                className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all"
                                title="Delete"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-gray-500 mt-3">
                        <span>ID: {item.id.substring(0, 8)}...</span>
                        <span>Updated: {new Date(item.updatedAt).toLocaleString()}</span>
                        <span className={`px-2 py-1 rounded ${item.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {item.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminContentManager;
