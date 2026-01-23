import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  LayoutDashboard, 
  Fingerprint, 
  Compass, 
  PenTool, 
  BarChart3, 
  Coins,
  Settings,
  Sparkles,
  Calendar,
  Link2,
  Key,
  Info,
  LogOut,
  Receipt,
  CreditCard,
  MessageSquareText,
  User,
  Mail,
  Users,
  FileImage,
  Edit3,
  Home,
  MessageSquare,
  DollarSign,
  Search
} from 'lucide-react';
import { ActiveTab } from '../types';
import PlanModal from './PlanModal';
import LanguageSelector from './LanguageSelector';
import { getThemeColors, getRoleIconBg, getRoleDisplayName } from '../services/themeService';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onAction: (msg: string, type?: 'success' | 'info') => void;
  handleLogout: () => void;
  userPlan?: { plan: string; credits: number; maxCredits: number };
  onPlanUpgrade?: (newPlan: string, credits: number, maxCredits: number) => void;
  onBackToHome?: () => void;
  userRole?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onAction, handleLogout, userPlan, onPlanUpgrade, onBackToHome, userRole = 'user' }) => {
  const { t } = useTranslation();
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  
  // Get role-based theme colors
  const themeColors = getThemeColors(userRole);
  const roleIconBg = getRoleIconBg(userRole);
  const roleDisplayName = getRoleDisplayName(userRole);
  
  const currentPlan = userPlan?.plan || 'free';
  const credits = userPlan?.credits || 0;
  const maxCredits = userPlan?.maxCredits || 1000;
  const creditsPercentage = maxCredits > 0 ? (credits / maxCredits) * 100 : 0;
  
  // Define all navigation items with plan requirements
  // Organized by user workflow: Core → Content → Analytics → Config → Admin
  const allNavItems = [
    // Core Features (Most Used)
    { id: 'dashboard', translationKey: 'navigation.dashboard', icon: LayoutDashboard, minPlan: 'free' },
    { id: 'engine', translationKey: 'navigation.engine', icon: PenTool, minPlan: 'free' },
    { id: 'calendar', translationKey: 'navigation.calendar', icon: Calendar, minPlan: 'pro' },
    { id: 'media', translationKey: 'navigation.media', icon: FileImage, minPlan: 'free' },
    
    // Strategy & Planning
    { id: 'dna', translationKey: 'navigation.dna', icon: Fingerprint, minPlan: 'pro' },
    { id: 'strategist', translationKey: 'navigation.strategist', icon: Compass, minPlan: 'pro' },
    
    // Analytics & Monitoring
    { id: 'performance', translationKey: 'navigation.performance', icon: BarChart3, minPlan: 'free' },
    { id: 'platform-responses', translationKey: 'navigation.platformResponses', icon: MessageSquareText, minPlan: 'free' },
    
    // Integrations & Configuration
    { id: 'connections', translationKey: 'navigation.connections', icon: Link2, minPlan: 'free' },
    { id: 'credentials', translationKey: 'navigation.credentials', icon: Key, minPlan: 'pro' },
    
    // Monetization & Billing
    { id: 'monetization', translationKey: 'navigation.monetization', icon: Coins, minPlan: 'pro' },
    { id: 'credits', translationKey: 'navigation.credits', icon: CreditCard, minPlan: 'free' },
    { id: 'payment-history', translationKey: 'navigation.paymentHistory', icon: Receipt, minPlan: 'free' },
    
    // Account & Admin
    { id: 'profile', translationKey: 'navigation.profile', icon: User, minPlan: 'free' },
    { id: 'email-logs', translationKey: 'navigation.emailLogs', icon: Mail, minPlan: 'pro' },
    { id: 'manage-users', translationKey: 'navigation.manageUsers', icon: Users, minPlan: 'pro' },
    { id: 'content-manager', translationKey: 'navigation.contentManager', icon: Edit3, minPlan: 'free', adminOnly: true },
    { id: 'seo-manager', translationKey: 'navigation.seoManager', icon: Search, minPlan: 'free', adminOnly: true },
    { id: 'analytics-manager', translationKey: 'navigation.analyticsManager', icon: BarChart3, minPlan: 'free', adminOnly: true },
    { id: 'contacts-manager', translationKey: 'navigation.contactsManager', icon: MessageSquare, minPlan: 'free', adminOnly: true },    { id: 'pricing-manager', translationKey: 'navigation.pricingManager', icon: DollarSign, minPlan: 'free', adminOnly: true },    { id: 'adminposts', translationKey: 'navigation.adminPosts', icon: Settings, minPlan: 'free' },
    { id: 'documentation', translationKey: 'navigation.documentation', icon: Info, minPlan: 'free' },
  ];

  // Plan hierarchy for filtering
  const planHierarchy: Record<string, number> = {
    'free': 0,
    'pro': 1,
    'business': 2,
    'enterprise': 3
  };

  // Filter nav items based on user's plan and role
  const navItems = allNavItems.filter(item => {
    const hasPlanAccess = planHierarchy[currentPlan] >= planHierarchy[item.minPlan];
    const hasRoleAccess = !item.adminOnly || userRole === 'admin';
    return hasPlanAccess && hasRoleAccess;
  });

  return (
    <div className="w-64 h-screen bg-slate-900 text-slate-300 flex flex-col fixed left-0 top-0 border-r border-slate-800 z-40">
      {/* Header with role-based styling */}
      <div className="p-6 flex items-center gap-3 border-b border-slate-800/50">
        <div 
          className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg"
          style={{
            background: roleIconBg,
            boxShadow: `0 10px 25px ${themeColors.primaryHex}20`
          }}
        >
          <Sparkles className="text-white w-6 h-6" />
        </div>
        <div className="flex flex-col">
          <span className="text-xl font-bold text-white tracking-tight">{t('app.name')}</span>
          <span className={`text-xs font-medium ${userRole === 'admin' ? 'text-purple-400' : 'text-indigo-400'}`}>
            {userRole === 'admin' ? '👑 Admin Panel' : '👤 User Dashboard'}
          </span>
        </div>
      </div>
      
      {/* Back to Home Button */}
      {onBackToHome && (
        <div className="px-4 pb-4">
          <button
            onClick={() => {
              console.log('🏠 View Public Site clicked from Sidebar');
              onBackToHome();
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium border ${
              userRole === 'admin' 
                ? 'text-purple-400 bg-purple-500/10 border-purple-500/20 hover:bg-purple-500/20 hover:text-purple-300'
                : 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20 hover:bg-indigo-500/20 hover:text-indigo-300'
            }`}
          >
            <Home size={20} />
            <span>{t('navigation.backToHome') || 'View Public Site'}</span>
          </button>
        </div>
      )}

      <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as ActiveTab)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive 
                  ? userRole === 'admin'
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/25'
                    : 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{t(item.translationKey)}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 mt-auto border-t border-slate-800">
        {/* Language Selector in Sidebar */}
        <div className="mb-4">
          <LanguageSelector showInSidebar={true} />
        </div>

        <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700">
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">
            {t(`plans.${currentPlan}`)} {t('plans.currentPlan')}
          </p>
          <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden mb-3">
            <div 
              className={`h-full rounded-full transition-all ${
                userRole === 'admin'
                  ? creditsPercentage > 50 
                    ? 'bg-purple-500 shadow-[0_0_8px_rgba(147,51,234,0.5)]' 
                    : creditsPercentage > 20 
                      ? 'bg-purple-400'
                      : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]'
                  : creditsPercentage > 50 
                    ? 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]' 
                    : creditsPercentage > 20 
                      ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]'
                      : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]'
              }`}
              style={{ width: `${Math.min(creditsPercentage, 100)}%` }}
            />
          </div>
          <p className="text-sm text-slate-300 mb-3 font-medium">
            {credits.toLocaleString()} / {maxCredits.toLocaleString()} {t('credits.creditsText')}
          </p>
          <button 
            onClick={() => setIsPlanModalOpen(true)}
            className={`w-full py-2 text-sm font-bold rounded-lg transition-all border ${
              userRole === 'admin'
                ? 'bg-purple-500/10 text-purple-400 border-purple-500/20 hover:bg-purple-500/20'
                : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/20'
            }`}
          >
            {t('plans.upgrade')}
          </button>
        </div>
        
        <button 
          onClick={() => setActiveTab('profile')}
          className="w-full mt-4 flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all font-medium"
        >
          <Settings size={20} />
          {t('navigation.profile')}
        </button>

        <button 
          onClick={handleLogout}
          className="w-full mt-2 flex items-center gap-3 px-4 py-3 rounded-xl text-rose-400 hover:bg-slate-800 hover:text-rose-300 transition-all font-medium"
        >
          <LogOut size={20} />
          {t('common.logout')}
        </button>
      </div>

      {/* Plan Modal */}
      <PlanModal 
        isOpen={isPlanModalOpen} 
        onClose={() => setIsPlanModalOpen(false)}
        onAction={onAction}
        currentPlan={userPlan?.plan as 'free' | 'pro' | 'business' | 'enterprise' || 'free'}
        onPlanUpgrade={onPlanUpgrade}
      />
    </div>
  );
};

export default Sidebar;
