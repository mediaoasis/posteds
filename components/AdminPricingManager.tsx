import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, Edit2, X, DollarSign, Check, Sparkles, Zap, Crown, Building2 } from 'lucide-react';

interface Plan {
  uid?: string;  // Unique identifier for each plan instance
  id: string;    // Plan type/slug (free, pro, business, enterprise)
  name: string;
  description: string;
  priceMonthly: string;
  priceYearly: string;
  periodMonthly: string;
  periodYearly: string;
  features: string[];
  cta: string;
  color: string;
  highlighted: boolean;
  icon: string;
}

interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

const AdminPricingManager: React.FC = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en');
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const languages: Language[] = [
    { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
    { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
    { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' }
  ];

  const planTemplates = [
    { id: 'free', name: 'Free', icon: 'Sparkles', color: 'slate' },
    { id: 'pro', name: 'Pro', icon: 'Zap', color: 'indigo' },
    { id: 'business', name: 'Business', icon: 'Crown', color: 'purple' },
    { id: 'enterprise', name: 'Enterprise', icon: 'Building2', color: 'emerald' }
  ];

  const iconMap: { [key: string]: any } = {
    Sparkles,
    Zap,
    Crown,
    Building2
  };

  const getColorClasses = (color: string) => {
    const colorMap: { [key: string]: { bg: string, text: string } } = {
      slate: { bg: 'bg-slate-100', text: 'text-slate-600' },
      indigo: { bg: 'bg-indigo-100', text: 'text-indigo-600' },
      purple: { bg: 'bg-purple-100', text: 'text-purple-600' },
      emerald: { bg: 'bg-emerald-100', text: 'text-emerald-600' },
      blue: { bg: 'bg-blue-100', text: 'text-blue-600' },
      amber: { bg: 'bg-amber-100', text: 'text-amber-600' }
    };
    return colorMap[color] || colorMap.indigo;
  };

  useEffect(() => {
    fetchPlans();
  }, [selectedLanguage]);

  const fetchPlans = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('posteds_auth');
      const auth = token ? JSON.parse(token) : null;

      const response = await fetch(`/api/admin/pricing-plans?language=${selectedLanguage}`, {
        headers: {
          'Authorization': `Bearer ${auth?.token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        // Add uid to plans if they don't have one (for backward compatibility)
        const plansWithUid = data.map((plan: Plan) => ({
          ...plan,
          uid: plan.uid || `${plan.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        }));
        setPlans(plansWithUid);
      } else {
        // If no plans exist, set empty array
        setPlans([]);
      }
    } catch (error) {
      console.error('Error fetching plans:', error);
      setPlans([]);
    } finally {
      setLoading(false);
    }
  };

  const savePlan = async (plan: Plan) => {
    setSaving(true);
    try {
      const token = localStorage.getItem('posteds_auth');
      const auth = token ? JSON.parse(token) : null;

      // If editing existing plan, update it in the array
      // If adding new plan, append it to the array with a new uid
      let updatedPlans: Plan[];
      if (isAddingNew) {
        const newPlan = {
          ...plan,
          uid: `${plan.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        };
        updatedPlans = [...plans, newPlan];
      } else {
        updatedPlans = plans.map(p => p.uid === plan.uid ? plan : p);
      }

      const response = await fetch('/api/admin/pricing-plans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth?.token}`
        },
        body: JSON.stringify({
          plans: updatedPlans,
          language: selectedLanguage
        })
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Plan saved successfully!' });
        await fetchPlans();
        setEditingPlan(null);
        setIsAddingNew(false);
        setTimeout(() => setMessage(null), 3000);
      } else {
        const errorData = await response.json();
        console.error('Save failed:', errorData);
        setMessage({ type: 'error', text: errorData.error || 'Failed to save plan' });
      }
    } catch (error) {
      console.error('Error saving plan:', error);
      setMessage({ type: 'error', text: 'Error saving plan' });
    } finally {
      setSaving(false);
    }
  };

  const deletePlan = async (uid: string) => {
    if (!confirm('Are you sure you want to delete this plan?')) return;

    try {
      const token = localStorage.getItem('posteds_auth');
      const auth = token ? JSON.parse(token) : null;

      // Filter out the plan with the matching uid
      const updatedPlans = plans.filter(p => p.uid !== uid);

      // Save the updated plans array
      const response = await fetch('/api/admin/pricing-plans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth?.token}`
        },
        body: JSON.stringify({
          plans: updatedPlans,
          language: selectedLanguage
        })
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Plan deleted successfully!' });
        await fetchPlans();
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ type: 'error', text: 'Failed to delete plan' });
      }
    } catch (error) {
      console.error('Error deleting plan:', error);
      setMessage({ type: 'error', text: 'Error deleting plan' });
    }
  };

  const startAddingPlan = () => {
    const newPlan: Plan = {
      uid: undefined,  // Will be generated on save
      id: '',
      name: '',
      description: '',
      priceMonthly: 'SR 100',
      priceYearly: 'SR 90',
      periodMonthly: '/month',
      periodYearly: '/month (billed yearly)',
      features: [''],
      cta: 'Get Started',
      color: 'indigo',
      highlighted: false,
      icon: 'Sparkles'
    };
    setEditingPlan(newPlan);
    setIsAddingNew(true);
  };

  const addFeature = () => {
    if (editingPlan) {
      setEditingPlan({
        ...editingPlan,
        features: [...editingPlan.features, '']
      });
    }
  };

  const updateFeature = (index: number, value: string) => {
    if (editingPlan) {
      const newFeatures = [...editingPlan.features];
      newFeatures[index] = value;
      setEditingPlan({
        ...editingPlan,
        features: newFeatures
      });
    }
  };

  const removeFeature = (index: number) => {
    if (editingPlan) {
      const newFeatures = editingPlan.features.filter((_, i) => i !== index);
      setEditingPlan({
        ...editingPlan,
        features: newFeatures
      });
    }
  };

  const getIconComponent = (iconName: string) => {
    const IconComponent = iconMap[iconName] || Sparkles;
    return <IconComponent className="w-6 h-6" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Pricing Plans Manager</h1>
          <p className="text-slate-600 mt-1">Manage pricing plans for different languages</p>
        </div>
        <button
          onClick={startAddingPlan}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus size={20} />
          Add New Plan
        </button>
      </div>

      {/* Message */}
      {message && (
        <div className={`mb-4 p-4 rounded-lg ${
          message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}>
          {message.text}
        </div>
      )}

      {/* Language Selector */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-slate-700 mb-2">Select Language</label>
        <div className="flex gap-2">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => setSelectedLanguage(lang.code)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all ${
                selectedLanguage === lang.code
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <span className="text-xl">{lang.flag}</span>
              <span className="font-medium">{lang.nativeName}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`relative p-6 rounded-xl border-2 ${
              plan.highlighted
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-slate-200 bg-white'
            }`}
          >
            {plan.highlighted && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-yellow-400 text-slate-900 rounded-full text-xs font-bold">
                Popular
              </div>
            )}
            
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${getColorClasses(plan.color).bg} ${getColorClasses(plan.color).text}`}>
                  {getIconComponent(plan.icon)}
                </div>
                <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingPlan(plan)}
                  className="p-2 text-slate-600 hover:text-indigo-600 transition-colors"
                >
                  <Edit2 size={18} />
                </button>
                <button
                  onClick={() => deletePlan(plan.uid!)}
                  className="p-2 text-slate-600 hover:text-red-600 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>

            <p className="text-sm text-slate-600 mb-4">{plan.description}</p>

            <div className="mb-4">
              <div className="text-3xl font-bold text-slate-900">{plan.priceMonthly}</div>
              <div className="text-sm text-slate-600">{plan.periodMonthly}</div>
              <div className="text-sm text-slate-500 mt-1">Yearly: {plan.priceYearly}</div>
            </div>

            <div className="space-y-2">
              {plan.features.slice(0, 3).map((feature, index) => (
                <div key={index} className="flex items-start gap-2 text-sm text-slate-700">
                  <Check size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                  <span>{feature}</span>
                </div>
              ))}
              {plan.features.length > 3 && (
                <div className="text-sm text-slate-500">+ {plan.features.length - 3} more features</div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Edit/Add Modal */}
      {editingPlan && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">
                {isAddingNew ? 'Add New Plan' : 'Edit Plan'}
              </h2>
              <button
                onClick={() => {
                  setEditingPlan(null);
                  setIsAddingNew(false);
                }}
                className="p-2 text-slate-600 hover:text-slate-900"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Plan ID (for new plans) */}
              {isAddingNew && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Plan ID</label>
                  <select
                    value={editingPlan.id}
                    onChange={(e) => {
                      const template = planTemplates.find(t => t.id === e.target.value);
                      setEditingPlan({
                        ...editingPlan,
                        id: e.target.value,
                        name: template?.name || '',
                        icon: template?.icon || 'Sparkles',
                        color: template?.color || 'slate'
                      });
                    }}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Select Plan Type</option>
                    {planTemplates.map((template) => (
                      <option key={template.id} value={template.id}>{template.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Plan Name */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Plan Name</label>
                <input
                  type="text"
                  value={editingPlan.name}
                  onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                <textarea
                  value={editingPlan.description}
                  onChange={(e) => setEditingPlan({ ...editingPlan, description: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Pricing */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Monthly Price
                    <span className="text-xs font-normal text-slate-500 ml-2">(e.g., "SR 100", "FREE", "$29")</span>
                  </label>
                  <input
                    type="text"
                    value={editingPlan.priceMonthly}
                    onChange={(e) => setEditingPlan({ ...editingPlan, priceMonthly: e.target.value })}
                    placeholder="SR 100"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Yearly Price
                    <span className="text-xs font-normal text-slate-500 ml-2">(e.g., "SR 90", "FREE", "$25")</span>
                  </label>
                  <input
                    type="text"
                    value={editingPlan.priceYearly}
                    onChange={(e) => setEditingPlan({ ...editingPlan, priceYearly: e.target.value })}
                    placeholder="SR 90"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Period Labels */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Monthly Period Label
                    <span className="text-xs font-normal text-slate-500 ml-2">(e.g., "/month", "forever")</span>
                  </label>
                  <input
                    type="text"
                    value={editingPlan.periodMonthly}
                    onChange={(e) => setEditingPlan({ ...editingPlan, periodMonthly: e.target.value })}
                    placeholder="/month"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Yearly Period Label
                    <span className="text-xs font-normal text-slate-500 ml-2">(e.g., "/month (billed yearly)")</span>
                  </label>
                  <input
                    type="text"
                    value={editingPlan.periodYearly}
                    onChange={(e) => setEditingPlan({ ...editingPlan, periodYearly: e.target.value })}
                    placeholder="/month (billed yearly)"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* CTA Button */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">CTA Button Text</label>
                <input
                  type="text"
                  value={editingPlan.cta}
                  onChange={(e) => setEditingPlan({ ...editingPlan, cta: e.target.value })}
                  placeholder="Get Started"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Icon and Color */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Icon</label>
                  <select
                    value={editingPlan.icon}
                    onChange={(e) => setEditingPlan({ ...editingPlan, icon: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Sparkles">✨ Sparkles</option>
                    <option value="Zap">⚡ Zap</option>
                    <option value="Crown">👑 Crown</option>
                    <option value="Building2">🏢 Building</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Color Theme</label>
                  <select
                    value={editingPlan.color}
                    onChange={(e) => setEditingPlan({ ...editingPlan, color: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="slate">Slate (Gray)</option>
                    <option value="indigo">Indigo (Blue)</option>
                    <option value="purple">Purple</option>
                    <option value="emerald">Emerald (Green)</option>
                    <option value="blue">Blue</option>
                    <option value="amber">Amber (Yellow)</option>
                  </select>
                </div>
              </div>

              {/* Highlighted */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="highlighted"
                  checked={editingPlan.highlighted}
                  onChange={(e) => setEditingPlan({ ...editingPlan, highlighted: e.target.checked })}
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                />
                <label htmlFor="highlighted" className="text-sm font-medium text-slate-700">
                  Mark as "Most Popular"
                </label>
              </div>

              {/* Features */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-slate-700">Features</label>
                  <button
                    onClick={addFeature}
                    className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700"
                  >
                    <Plus size={16} />
                    Add Feature
                  </button>
                </div>
                <div className="space-y-2">
                  {editingPlan.features.map((feature, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={feature}
                        onChange={(e) => updateFeature(index, e.target.value)}
                        placeholder="Feature description"
                        className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />
                      <button
                        onClick={() => removeFeature(index)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Save Button */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => savePlan(editingPlan)}
                  disabled={saving || !editingPlan.id || !editingPlan.name}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save size={20} />
                  {saving ? 'Saving...' : 'Save Plan'}
                </button>
                <button
                  onClick={() => {
                    setEditingPlan(null);
                    setIsAddingNew(false);
                  }}
                  className="px-6 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {plans.length === 0 && !editingPlan && (
        <div className="text-center py-12">
          <DollarSign className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 mb-2">No Plans Found</h3>
          <p className="text-slate-600 mb-4">Create your first pricing plan for {languages.find(l => l.code === selectedLanguage)?.nativeName}</p>
        </div>
      )}
    </div>
  );
};

export default AdminPricingManager;
