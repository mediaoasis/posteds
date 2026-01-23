import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getBackendUrl } from '../api.config';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';

interface SignupProps {
  onSignupSuccess: (authData: {
    token: string;
    role: string;
    userId: string;
    username: string;
    plan: string;
    credits: number;
    maxCredits: number;
    avatarStyle?: string;
  }) => void;
  onBackToLogin: () => void;
}

const Signup: React.FC<SignupProps> = ({ onSignupSuccess, onBackToLogin }) => {
  const { t, i18n } = useTranslation();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [freePlan, setFreePlan] = useState<any>(null);
  
  // Fetch free plan data from CMS
  useEffect(() => {
    const fetchFreePlan = async () => {
      try {
        const currentLanguage = i18n.language || 'en';
        const response = await fetch(`/api/pages/home?language=${currentLanguage}`);
        if (response.ok) {
          const data = await response.json();
          const pricingData = data.find((item: any) => 
            item.pageId === 'home' && 
            item.section === 'pricing' && 
            item.contentKey === 'plans'
          );
          
          if (pricingData?.contentValue) {
            const parsedPlans = JSON.parse(pricingData.contentValue);
            const free = parsedPlans.find((p: any) => p.id === 'free');
            setFreePlan(free);
          }
        }
      } catch (error) {
        console.error('Error fetching free plan:', error);
      }
    };
    
    fetchFreePlan();
  }, [i18n.language]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError(''); // Clear error when user types
  };

  const validateForm = () => {
    // Username validation
    if (formData.username.length < 3) {
      setError('Username must be at least 3 characters long');
      return false;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      setError('Username can only contain letters, numbers, and underscores');
      return false;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }

    // Password validation
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }

    // Password match validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const backendUrl = getBackendUrl();
      const res = await fetch(`${backendUrl}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          role: 'user',
          plan: 'free',
          credits: 300,
          maxCredits: 300
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Signup failed');
      }

      setSuccess(true);

      // Auto-login after successful signup
      setTimeout(async () => {
        try {
          const loginRes = await fetch(`${backendUrl}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username: formData.username,
              password: formData.password
            })
          });

          const loginData = await loginRes.json();

          if (!loginRes.ok) {
            throw new Error(loginData.error || 'Auto-login failed');
          }

          // Store auth data
          const authData = {
            token: loginData.token,
            role: loginData.role,
            userId: loginData.userId,
            username: loginData.username,
            plan: loginData.plan,
            credits: loginData.credits,
            maxCredits: loginData.maxCredits,
            avatarStyle: loginData.avatarStyle || '6366f1'
          };

          localStorage.setItem('posteds_auth', JSON.stringify(authData));
          localStorage.setItem('posteds_remember', 'true');

          onSignupSuccess(authData);
        } catch (err: any) {
          setError('Account created! Please login manually.');
          setTimeout(() => onBackToLogin(), 2000);
        }
      }, 1500);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-200">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={onBackToLogin}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors mb-4"
          >
            <ArrowLeft size={18} />
            <span className="text-sm font-medium">Back to Login</span>
          </button>
          <h2 className="text-2xl font-bold text-slate-900 text-center">
            Create Your Account
          </h2>
          <p className="text-sm text-slate-600 text-center mt-2">
            Join Posteds and start automating your social media
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start gap-3">
            <CheckCircle className="text-emerald-600 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-sm font-bold text-emerald-900">Account Created Successfully!</p>
              <p className="text-xs text-emerald-700 mt-1">Logging you in...</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-3">
            <XCircle className="text-rose-600 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-sm font-bold text-rose-900">Error</p>
              <p className="text-xs text-rose-700 mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username Field */}
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700">
              Username
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              placeholder="johndoe"
              required
              disabled={loading || success}
            />
            <p className="text-xs text-slate-500 mt-1">
              Letters, numbers, and underscores only
            </p>
          </div>

          {/* Email Field */}
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              placeholder="john@example.com"
              required
              disabled={loading || success}
            />
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              placeholder="••••••••"
              required
              disabled={loading || success}
            />
            <p className="text-xs text-slate-500 mt-1">
              At least 6 characters
            </p>
          </div>

          {/* Confirm Password Field */}
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700">
              Confirm Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              placeholder="••••••••"
              required
              disabled={loading || success}
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 text-white rounded-lg font-bold text-lg hover:bg-indigo-700 transition-all disabled:bg-slate-400 disabled:cursor-not-allowed"
            disabled={loading || success}
          >
            {loading ? 'Creating Account...' : success ? 'Success!' : 'Create Account'}
          </button>
        </form>

        {/* Login Link */}
        <div className="mt-6 text-center">
          <p className="text-sm text-slate-600">
            Already have an account?{' '}
            <button
              onClick={onBackToLogin}
              className="text-indigo-600 font-bold hover:text-indigo-700 transition-colors"
              disabled={loading}
            >
              Login here
            </button>
          </p>
        </div>

        {/* Plan Info */}
        {freePlan && (
          <div className="mt-6 p-4 bg-indigo-50 rounded-lg border border-indigo-100">
            <p className="text-xs text-indigo-900 font-bold mb-2">
              🎉 {freePlan.name || 'Free Plan'} Includes:
            </p>
            <ul className="text-xs text-indigo-800 space-y-1">
              {freePlan.features && freePlan.features.map((feature: string, index: number) => (
                <li key={index}>• {feature}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default Signup;
