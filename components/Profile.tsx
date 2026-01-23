import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { User, Lock, Save, X, AlertCircle, Camera, Check, Shield } from 'lucide-react';
import { getApiPrefix } from '../api.config';
import { cacheService, CACHE_KEYS, CACHE_EXPIRATION } from '../services/cacheService';
import { getThemeColors, getRoleDisplayName, getRoleIconBg } from '../services/themeService';

const API_PREFIX = getApiPrefix();

interface ProfileProps {
  auth: { userId: string; username: string; role: string; token: string } | null;
  userPlan: { plan: string; credits: number; maxCredits: number };
  onAction: (msg: string) => void;
  onUpdate: (newAuth: any) => void;
}

const Profile: React.FC<ProfileProps> = ({ auth, userPlan, onAction, onUpdate }) => {
  const { t } = useTranslation();
  
  // Get role-based theme colors
  const themeColors = getThemeColors(auth?.role);
  const roleDisplayName = getRoleDisplayName(auth?.role);
  const roleIconBg = getRoleIconBg(auth?.role);
  
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState(auth?.username || '');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('default');
  const [userStats, setUserStats] = useState({
    totalPosts: 0,
    publishedPosts: 0,
    totalCreditsUsed: 0,
    accountCreated: new Date()
  });

  const getAuthHeaders = () => {
    const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
    return {
      'Content-Type': 'application/json',
      ...(authData.token ? { 'Authorization': `Bearer ${authData.token}` } : {})
    };
  };

  // Avatar options
  const avatarStyles = [
    { id: 'default', name: 'Default', bg: '6366f1', color: 'fff' },
    { id: 'gradient1', name: 'Purple', bg: '8b5cf6', color: 'fff' },
    { id: 'gradient2', name: 'Blue', bg: '3b82f6', color: 'fff' },
    { id: 'gradient3', name: 'Green', bg: '10b981', color: 'fff' },
    { id: 'gradient4', name: 'Orange', bg: 'f97316', color: 'fff' },
    { id: 'gradient5', name: 'Pink', bg: 'ec4899', color: 'fff' }
  ];

  useEffect(() => {
    loadUserData();
  }, [auth?.userId]);

  const loadUserData = async () => {
    if (!auth?.userId) return;

    try {
      // Check cache first
      const cacheKey = `${CACHE_KEYS.USER_PROFILE}_${auth.userId}`;
      const cachedData = cacheService.get<any>(cacheKey);
      if (cachedData) {
        console.log('✅ Using cached user profile (age:', cacheService.getAge(cacheKey), 'seconds)');
        setUserStats(cachedData);
        if (cachedData.email) setEmail(cachedData.email);
        if (cachedData.avatarStyle) {
          const matchingAvatar = avatarStyles.find(a => a.bg === cachedData.avatarStyle);
          setSelectedAvatar(matchingAvatar ? matchingAvatar.id : 'default');
        }
        return;
      }

      // Load user stats from API
      const response = await fetch(`${API_PREFIX}/user/stats/${auth.userId}`, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setUserStats(data);
        if (data.email) setEmail(data.email);
        if (data.avatarStyle) {
          // Convert hex color back to avatar ID
          const matchingAvatar = avatarStyles.find(a => a.bg === data.avatarStyle);
          setSelectedAvatar(matchingAvatar ? matchingAvatar.id : 'default');
        }
        // Cache the result
        cacheService.set(cacheKey, data, CACHE_EXPIRATION.USER_PROFILE);
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
  };

  const handleSaveProfile = async () => {
    if (!auth?.userId) return;

    // Validation
    if (username.trim().length < 3) {
      onAction('Username must be at least 3 characters');
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      onAction('Passwords do not match');
      return;
    }

    if (newPassword && newPassword.length < 6) {
      onAction('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      // Get the actual color hex from the selected avatar style
      const avatarConfig = avatarStyles.find(a => a.id === selectedAvatar) || avatarStyles[0];
      
      const updateData: any = {
        username: username.trim(),
        avatarStyle: avatarConfig.bg // Save the hex color, not the ID
      };

      if (email) updateData.email = email;
      if (newPassword) {
        updateData.currentPassword = currentPassword;
        updateData.newPassword = newPassword;
      }

      const response = await fetch(`${API_PREFIX}/user/profile/${auth.userId}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth.token}`
        },
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update profile');
      }

      const updatedUser = await response.json();
      
      // Invalidate cache since profile was updated
      cacheService.delete(`${CACHE_KEYS.USER_PROFILE}_${auth.userId}`);
      
      // Update auth with new username and avatarStyle
      onUpdate({
        ...auth,
        username: updatedUser.username,
        avatarStyle: avatarConfig.bg // Update with the hex color
      });

      onAction('Profile updated successfully!');
      setIsEditing(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      onAction(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const getAvatarUrl = (style: string) => {
    const avatarConfig = avatarStyles.find(a => a.id === style) || avatarStyles[0];
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(username || 'User')}&background=${avatarConfig.bg}&color=${avatarConfig.color}&size=200&bold=true`;
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('profile.title')}</h1>
          <p className="text-slate-600">{t('profile.description')}</p>
        </div>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className={`px-6 py-3 text-white rounded-xl font-bold transition-colors ${
              auth?.role === 'admin'
                ? 'bg-purple-600 hover:bg-purple-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {t('common.edit')} {t('navigation.profile')}
          </button>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={() => {
                setIsEditing(false);
                setUsername(auth?.username || '');
                setNewPassword('');
                setConfirmPassword('');
                setCurrentPassword('');
              }}
              className="px-6 py-3 bg-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-300 transition-colors flex items-center gap-2"
            >
              <X size={18} /> {t('common.cancel')}
            </button>
            <button
              onClick={handleSaveProfile}
              disabled={loading}
              className={`px-6 py-3 text-white rounded-xl font-bold transition-colors flex items-center gap-2 disabled:opacity-50 ${
                auth?.role === 'admin'
                  ? 'bg-purple-600 hover:bg-purple-700'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              <Save size={18} /> {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Avatar Section */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center">
            <div className="relative inline-block mb-4">
              <img
                src={getAvatarUrl(selectedAvatar)}
                alt="Profile"
                className="w-32 h-32 rounded-2xl border-4 border-slate-200 object-cover"
              />
              {isEditing && (
                <div 
                  className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full flex items-center justify-center text-white"
                  style={{ background: roleIconBg }}
                >
                  <Camera size={20} />
                </div>
              )}
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-1">{username}</h3>
            <p className="text-sm text-slate-500 capitalize mb-4">{userPlan.plan} Plan</p>
            
            {isEditing && (
              <div className="space-y-3 mt-6">
                <p className="text-xs font-bold text-slate-600 uppercase tracking-wider text-left">Choose Avatar Color</p>
                <div className="grid grid-cols-3 gap-2">
                  {avatarStyles.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setSelectedAvatar(style.id)}
                      className={`relative w-full aspect-square rounded-xl border-2 transition-all ${
                        selectedAvatar === style.id 
                          ? 'border-indigo-600 ring-2 ring-indigo-200' 
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                      style={{ backgroundColor: `#${style.bg}` }}
                    >
                      {selectedAvatar === style.id && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Check size={20} className="text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Account Stats */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 mt-6">
            <h3 className="font-bold text-slate-900 mb-4">{t('headings.accountStats')}</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">{t('profile.totalPosts')}</span>
                <span className="font-bold text-slate-900">{userStats.totalPosts}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">{t('profile.published')}</span>
                <span className="font-bold text-slate-900">{userStats.publishedPosts}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">{t('profile.creditsUsed')}</span>
                <span className="font-bold text-slate-900">{userStats.totalCreditsUsed}</span>
              </div>
              <div className="pt-3 border-t border-slate-200">
                <p className="text-xs text-slate-500">
                  {t('profile.memberSince')} {new Date(userStats.accountCreated).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <User size={20} className={auth?.role === 'admin' ? 'text-purple-600' : 'text-indigo-600'} />
              {t('profile.basicInformation')}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">{t('profile.username')}</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={!isEditing}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-slate-50 disabled:text-slate-500"
                  placeholder={t('forms.enterUsername')}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">{t('profile.emailOptional')}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!isEditing}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-slate-50 disabled:text-slate-500"
                  placeholder={t('forms.emailPlaceholder')}
                />
              </div>
            </div>
          </div>

          {/* Change Password */}
          {isEditing && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Lock size={20} className={auth?.role === 'admin' ? 'text-purple-600' : 'text-indigo-600'} />
                {t('profile.changePassword')}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">{t('profile.currentPassword')}</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder={t('forms.enterPassword')}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">{t('profile.newPassword')}</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder={t('forms.enterNewPassword')}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">{t('profile.confirmNewPassword')}</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder={t('forms.confirmNewPassword')}
                  />
                </div>
                {newPassword && confirmPassword && newPassword !== confirmPassword && (
                  <div className="flex items-center gap-2 text-rose-600 text-sm">
                    <AlertCircle size={16} />
                    <span>{t('profile.passwordsDoNotMatch')}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Account Information */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Shield size={20} className={auth?.role === 'admin' ? 'text-purple-600' : 'text-indigo-600'} />
              {t('profile.accountInformation')}
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-slate-100">
                <div>
                  <p className="font-bold text-slate-900">{t('profile.userId')}</p>
                  <p className="text-sm text-slate-500">{t('profile.userIdDescription')}</p>
                </div>
                <code className="px-3 py-1 bg-slate-100 rounded-lg text-xs font-mono text-slate-700">
                  {auth?.userId?.substring(0, 12)}...
                </code>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-100">
                <div>
                  <p className="font-bold text-slate-900">{t('profile.accountType')}</p>
                  <p className="text-sm text-slate-500">{t('profile.accountTypeDescription')}</p>
                </div>
                <span className={`px-3 py-1 rounded-lg text-sm font-bold capitalize ${
                  auth?.role === 'admin'
                    ? 'bg-purple-100 text-purple-700'
                    : 'bg-indigo-100 text-indigo-700'
                }`}>
                  {auth?.role === 'admin' ? '👑 Administrator' : '👤 User'}
                </span>
              </div>
              <div className="flex justify-between items-center py-3">
                <div>
                  <p className="font-bold text-slate-900">{t('profile.currentPlan')}</p>
                  <p className="text-sm text-slate-500">{t('profile.creditsLabel')}: {userPlan.credits} / {userPlan.maxCredits}</p>
                </div>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-bold capitalize">
                  {userPlan.plan}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
