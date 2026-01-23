import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getBackendUrl } from '../api.config';
import { ArrowLeft } from 'lucide-react';

interface AuthData {
  token: string;
  role: string;
  userId: string;
  username: string;
  plan: string;
  credits: number;
  maxCredits: number;
  avatarStyle?: string;
}

interface AdminLoginProps {
  onLogin: (authData: AuthData) => void;
  onBackToHome?: () => void;
  onSignupClick?: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin, onBackToHome, onSignupClick }) => {
  const { t } = useTranslation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const backendUrl = getBackendUrl();
      const res = await fetch(`${backendUrl}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      
      // Store complete auth data in localStorage
      const authData: AuthData = {
        token: data.token,
        role: data.role,
        userId: data.userId,
        username: data.username,
        plan: data.plan,
        credits: data.credits,
        maxCredits: data.maxCredits,
        avatarStyle: data.avatarStyle || '6366f1'
      };
      localStorage.setItem('posteds_auth', JSON.stringify(authData));
      
      // Store preference
      if (rememberMe) {
        localStorage.setItem('posteds_remember', 'true');
      } else {
        localStorage.removeItem('posteds_remember');
      }
      
      onLogin(authData);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToHome = () => {
    console.log('🏠 Back to Home clicked');
    if (onBackToHome) {
      onBackToHome();
    }
  };

  const handleSignupClick = () => {
    console.log('✍️ Signup link clicked');
    if (onSignupClick) {
      onSignupClick();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm border border-slate-200">
        {/* Back to Home Button */}
        {onBackToHome && (
          <button
            type="button"
            onClick={handleBackToHome}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors mb-4"
          >
            <ArrowLeft size={18} />
            <span className="text-sm font-medium">Back to Home</span>
          </button>
        )}
        
        <h2 className="text-2xl font-bold mb-6 text-slate-900 text-center">{t('headings.adminLogin')}</h2>
        <div className="mb-6 flex items-center">
          <input 
            type="checkbox" 
            id="rememberMe" 
            checked={rememberMe} 
            onChange={e => setRememberMe(e.target.checked)}
            className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
          <label htmlFor="rememberMe" className="ml-2 text-sm text-slate-600 cursor-pointer">
            Keep me logged in (7 days)
          </label>
        </div>
        <div className="mb-4">
          <label className="block text-sm font-bold mb-2 text-slate-700">Username</label>
          <input type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" required />
        </div>
        <div className="mb-6">
          <label className="block text-sm font-bold mb-2 text-slate-700">Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" required />
        </div>
        {error && <div className="mb-4 text-rose-600 text-sm font-bold text-center">{error}</div>}
        <button type="submit" className="w-full py-3 bg-indigo-600 text-white rounded-lg font-bold text-lg hover:bg-indigo-700 transition-all" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
        
        {/* Signup Link */}
        {onSignupClick && (
          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={handleSignupClick}
                className="text-indigo-600 hover:text-indigo-700 font-semibold transition-colors"
              >
                Sign up here
              </button>
            </p>
          </div>
        )}
      </form>
    </div>
  );
};

export default AdminLogin;
