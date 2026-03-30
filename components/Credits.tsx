import React, { useState, useEffect } from 'react';
import { Coins, TrendingUp, RefreshCw, Image, FileText, Calendar, Sparkles, Filter, X, Send, Upload, Video } from 'lucide-react';
import { canUseFeature } from '../services/planService';
import { useTranslation } from 'react-i18next';
import { createApiUrl } from '../api.config';

interface CreditTransaction {
  id: string;
  amount: number;
  action: string;
  description: string | null;
  balanceBefore: number;
  balanceAfter: number;
  createdAt: string;
}

interface CreditsProps {
  onAction: (msg: string, type?: 'success' | 'info') => void;
}

const Credits: React.FC<CreditsProps> = ({ onAction }) => {
  const { t } = useTranslation();
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<CreditTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentCredits, setCurrentCredits] = useState(0);
  const [maxCredits, setMaxCredits] = useState(0);
  const [plan, setPlan] = useState('free');
  
  // Filter states
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all'); // 'all', 'spent', 'earned'

  useEffect(() => {
    fetchCreditsData();
  }, []);

  const fetchCreditsData = async () => {
    try {
      const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
      const userId = authData.userId;

      if (!userId) {
        onAction(t('credits.pleaseLoginToView'), 'info');
        return;
      }

      // Fetch current credits
      const creditsRes = await fetch(createApiUrl(`/api/user/${userId}/credits`), {
        headers: { 'Authorization': `Bearer ${authData.token}` }
      });

      if (creditsRes.ok) {
        const creditsData = await creditsRes.json();
        setCurrentCredits(creditsData.credits);
        setMaxCredits(creditsData.maxCredits);
        setPlan(creditsData.plan);
      }

      // Fetch transaction history
      const historyRes = await fetch(createApiUrl(`/api/user/${userId}/credit-history`), {
        headers: { 'Authorization': `Bearer ${authData.token}` }
      });

      if (historyRes.ok) {
        const historyData = await historyRes.json();
        setTransactions(historyData.transactions || []);
        setFilteredTransactions(historyData.transactions || []);
      }
    } catch (error) {
      console.error('Error fetching credits:', error);
      onAction(t('credits.failedToLoad'), 'info');
    } finally {
      setLoading(false);
    }
  };

  // Apply filters whenever filter states or transactions change
  useEffect(() => {
    applyFilters();
  }, [actionFilter, dateFilter, typeFilter, transactions]);

  const applyFilters = () => {
    let filtered = [...transactions];

    // Filter by action type
    if (actionFilter !== 'all') {
      filtered = filtered.filter(txn => txn.action === actionFilter);
    }

    // Filter by date range
    if (dateFilter !== 'all') {
      const now = new Date();
      let filterDate = new Date();
      
      switch (dateFilter) {
        case '7days':
          filterDate.setDate(now.getDate() - 7);
          break;
        case '30days':
          filterDate.setDate(now.getDate() - 30);
          break;
        case '90days':
          filterDate.setDate(now.getDate() - 90);
          break;
        default:
          filterDate = new Date(0); // Show all
      }
      
      filtered = filtered.filter(txn => new Date(txn.createdAt) >= filterDate);
    }

    // Filter by transaction type
    if (typeFilter === 'spent') {
      filtered = filtered.filter(txn => txn.amount < 0);
    } else if (typeFilter === 'earned') {
      filtered = filtered.filter(txn => txn.amount > 0);
    }

    setFilteredTransactions(filtered);
  };

  const clearFilters = () => {
    setActionFilter('all');
    setDateFilter('all');
    setTypeFilter('all');
  };

  const getUniqueActions = () => {
    const actions = [...new Set(transactions.map(txn => txn.action))];
    return actions;
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'brand_dna':
        return <Sparkles size={16} className="text-purple-500" />;
      case 'content_generation':
        return <FileText size={16} className="text-blue-500" />;
      case 'image_generation':
        return <Image size={16} className="text-green-500" />;
      case 'post_published':
        return <TrendingUp size={16} className="text-indigo-500" />;
      case 'monthly_reset':
        return <RefreshCw size={16} className="text-orange-500" />;
      default:
        return <Coins size={16} className="text-slate-500" />;
    }
  };

  const getActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      brand_dna: t('credits.actions.brandDna'),
      content_generation: t('credits.actions.contentGeneration'),
      image_generation: t('credits.actions.imageGeneration'),
      post_published: t('credits.actions.postPublished'),
      monthly_reset: t('credits.actions.monthlyReset'),
      plan_upgrade: t('credits.actions.planUpgrade'),
      credit_purchase: t('credits.actions.creditPurchase')
    };
    return labels[action] || action;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const creditsPercentage = maxCredits > 0 ? (currentCredits / maxCredits) * 100 : 0;
  const getProgressColor = () => {
    if (creditsPercentage > 50) return 'bg-green-500';
    if (creditsPercentage > 25) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center">
            <Coins size={28} />
          </div>
          {t('credits.title')}
        </h2>
      </div>

      {/* Credits Balance Card */}
      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-8 text-white shadow-lg">
        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="text-indigo-100 text-sm font-medium mb-2">{t('credits.availableCredits')}</p>
            <h3 className="text-5xl font-bold">{currentCredits.toLocaleString()}</h3>
            <p className="text-indigo-200 mt-2">{t('credits.ofCredits', { max: maxCredits.toLocaleString() })}</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2">
            <p className="text-xs text-indigo-100">{t('credits.currentPlan')}</p>
            <p className="text-lg font-bold uppercase">{plan}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white/20 rounded-full h-3 overflow-hidden">
          <div 
            className={`h-full ${getProgressColor()} transition-all duration-500`}
            style={{ width: `${creditsPercentage}%` }}
          />
        </div>

        <div className="mt-4 flex justify-between text-sm text-indigo-100">
          <span>{t('credits.percentageRemaining', { percentage: creditsPercentage.toFixed(1) })}</span>
          <span>{t('credits.resetsMonthly')}</span>
        </div>
      </div>

      {/* Credit Costs Reference */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Sparkles size={20} className="text-indigo-600" />
          {t('credits.creditCosts')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Only show Brand DNA cost if user's plan includes it */}
          {canUseFeature(plan, 'brandDNA') && (
            <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
              <Sparkles size={20} className="text-purple-500" />
              <div>
                <p className="font-bold text-slate-900">{t('credits.costs.brandDna')}</p>
                <p className="text-sm text-slate-600">{t('credits.costs.credits', { count: 30 })}</p>
              </div>
            </div>
          )}
          <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
            <FileText size={20} className="text-blue-500" />
            <div>
              <p className="font-bold text-slate-900">{t('credits.costs.contentGeneration')}</p>
              <p className="text-sm text-slate-600">{t('credits.costs.credits', { count: 30 })}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
            <Image size={20} className="text-green-500" />
            <div>
              <p className="font-bold text-slate-900">{t('credits.costs.imageGeneration')}</p>
              <p className="text-sm text-slate-600">{t('credits.costs.credits', { count: 30 })}</p>
            </div>
          </div>
          {canUseFeature(plan, 'contentStrategy') && (
            <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg">
              <Calendar size={20} className="text-amber-500" />
              <div>
                <p className="font-bold text-slate-900">Content Strategy</p>
                <p className="text-sm text-slate-600">{t('credits.costs.credits', { count: 50 })}</p>
              </div>
            </div>
          )}
          <div className="flex items-center gap-3 p-3 bg-indigo-50 rounded-lg">
            <Send size={20} className="text-indigo-500" />
            <div>
              <p className="font-bold text-slate-900">Publish Post</p>
              <p className="text-sm text-slate-600">{t('credits.costs.credits', { count: 5 })}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
            <Upload size={20} className="text-orange-500" />
            <div>
              <p className="font-bold text-slate-900">Image Upload</p>
              <p className="text-sm text-slate-600">{t('credits.costs.credits', { count: 10 })}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-rose-50 rounded-lg">
            <Video size={20} className="text-rose-500" />
            <div>
              <p className="font-bold text-slate-900">Video Upload (TikTok)</p>
              <p className="text-sm text-slate-600">{t('credits.costs.credits', { count: 15 })}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Calendar size={20} className="text-indigo-600" />
              {t('credits.transactionHistory')}
            </h3>
            <div className="text-sm text-slate-500">
              {t('credits.transactionCount', { filtered: filteredTransactions.length, total: transactions.length })}
            </div>
          </div>
          
          {/* Filters */}
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              {/* Action Filter */}
              <div className="flex items-center gap-2">
                <Filter size={16} className="text-slate-400" />
                <select 
                  value={actionFilter} 
                  onChange={(e) => setActionFilter(e.target.value)}
                  className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="all">{t('credits.filters.allActions')}</option>
                  {getUniqueActions().map((action: string) => (
                    <option key={action} value={action}>{getActionLabel(action)}</option>
                  ))}
                </select>
              </div>

              {/* Date Filter */}
              <select 
                value={dateFilter} 
                onChange={(e) => setDateFilter(e.target.value)}
                className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="all">{t('credits.filters.allTime')}</option>
                <option value="7days">{t('credits.filters.last7Days')}</option>
                <option value="30days">{t('credits.filters.last30Days')}</option>
                <option value="90days">{t('credits.filters.last90Days')}</option>
              </select>

              {/* Type Filter */}
              <select 
                value={typeFilter} 
                onChange={(e) => setTypeFilter(e.target.value)}
                className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="all">{t('credits.filters.allTypes')}</option>
                <option value="spent">{t('credits.filters.creditsSpent')}</option>
                <option value="earned">{t('credits.filters.creditsEarned')}</option>
              </select>

              {/* Clear Filters */}
              {(actionFilter !== 'all' || dateFilter !== 'all' || typeFilter !== 'all') && (
                <button 
                  onClick={clearFilters}
                  className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <X size={14} />
                  {t('credits.filters.clearFilters')}
                </button>
              )}
            </div>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Coins className="text-slate-400" size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {transactions.length === 0 ? t('credits.noTransactionsYet') : t('credits.noTransactionsMatch')}
            </h3>
            <p className="text-slate-500">
              {transactions.length === 0 
                ? t('credits.historyWillAppear') 
                : t('credits.tryAdjustingFilters')
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{t('credits.table.date')}</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{t('credits.table.action')}</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">{t('credits.table.description')}</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-slate-600 uppercase">{t('credits.table.amount')}</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-slate-600 uppercase">{t('credits.table.balance')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredTransactions.map((txn) => (
                  <tr key={txn.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-slate-900">
                      {formatDate(txn.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {getActionIcon(txn.action)}
                        <span className="text-sm font-medium text-slate-900">
                          {getActionLabel(txn.action)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {txn.description || '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`font-bold ${txn.amount < 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {txn.amount > 0 ? '+' : ''}{txn.amount}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-sm">
                        <p className="font-bold text-slate-900">{txn.balanceAfter}</p>
                        <p className="text-xs text-slate-500">{t('credits.table.from', { balance: txn.balanceBefore })}</p>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Credits;
