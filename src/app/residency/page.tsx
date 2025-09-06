'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/contexts/UserContext';
import Card from '@/components/Card';

interface ResidencyRule {
  id: string;
  userId: string;
  countryCode: string;
  ruleType: 'MAX' | 'MIN';
  windowType: 'TAX_YEAR' | 'ROLLING_12M' | 'CAL_YEAR';
  windowAnchor: string | null;
  thresholdDays: number;
  active: boolean;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ResidencyRuleFormData {
  countryCode: string;
  ruleType: 'MAX' | 'MIN';
  windowType: 'TAX_YEAR' | 'ROLLING_12M' | 'CAL_YEAR';
  windowAnchor: string;
  thresholdDays: number;
  notes: string;
}

// Country options
const countryOptions = [
  { code: 'GB', name: 'United Kingdom' },
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'IT', name: 'Italy' },
  { code: 'ES', name: 'Spain' },
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Germany' },
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'AU', name: 'Australia' },
  { code: 'SG', name: 'Singapore' },
];

export default function ResidencyRulesPage() {
  const { currentUser } = useUser();
  const [rules, setRules] = useState<ResidencyRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingRule, setEditingRule] = useState<ResidencyRule | null>(null);
  const [applySchengen, setApplySchengen] = useState(false);
  const [formData, setFormData] = useState<ResidencyRuleFormData>({
    countryCode: '',
    ruleType: 'MAX',
    windowType: 'TAX_YEAR',
    windowAnchor: '04-06',
    thresholdDays: 90,
    notes: '',
  });

  // Fetch residency rules and settings
  useEffect(() => {
    if (!currentUser) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch rules
        const rulesResponse = await fetch(`/api/residency/rules?userId=${currentUser.id}&active=true`);
        if (rulesResponse.ok) {
          const rulesData = await rulesResponse.json();
          setRules(rulesData.data || []);
        }
        
        // Fetch settings
        const settingsResponse = await fetch(`/api/residency/settings?userId=${currentUser.id}`);
        if (settingsResponse.ok) {
          const settingsData = await settingsResponse.json();
          setApplySchengen(settingsData.data?.applySchengen || false);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser]);

  const handleSchengenToggle = async (checked: boolean) => {
    if (!currentUser) return;
    
    try {
      const response = await fetch(`/api/residency/settings?userId=${currentUser.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ applySchengen: checked }),
      });
      
      if (response.ok) {
        setApplySchengen(checked);
      } else {
        console.error('Failed to update Schengen settings');
      }
    } catch (error) {
      console.error('Error updating Schengen settings:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      const url = editingRule 
        ? `/api/residency/rules` 
        : `/api/residency/rules`;
      
      const method = editingRule ? 'PUT' : 'POST';
      
      const payload = {
        ...(editingRule && { id: editingRule.id }),
        userId: currentUser.id,
        countryCode: formData.countryCode,
        ruleType: formData.ruleType,
        windowType: formData.windowType,
        windowAnchor: formData.windowAnchor || null,
        thresholdDays: formData.thresholdDays,
        notes: formData.notes || null,
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        // Refresh rules list
        const rulesResponse = await fetch(`/api/residency/rules?userId=${currentUser.id}&active=true`);
        if (rulesResponse.ok) {
          const data = await rulesResponse.json();
          setRules(data.data || []);
        }
        
        // Reset form
        setShowForm(false);
        setEditingRule(null);
        setFormData({
          countryCode: '',
          ruleType: 'MAX',
          windowType: 'TAX_YEAR',
          windowAnchor: '04-06',
          thresholdDays: 90,
          notes: '',
        });
      } else {
        const error = await response.json();
        alert(`Error: ${error.error?.message || 'Failed to save rule'}`);
      }
    } catch (error) {
      console.error('Error saving residency rule:', error);
      alert('Failed to save residency rule');
    }
  };

  const handleEdit = (rule: ResidencyRule) => {
    setEditingRule(rule);
    setFormData({
      countryCode: rule.countryCode,
      ruleType: rule.ruleType,
      windowType: rule.windowType,
      windowAnchor: rule.windowAnchor || '',
      thresholdDays: rule.thresholdDays,
      notes: rule.notes || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (ruleId: string) => {
    if (!currentUser || !confirm('Are you sure you want to delete this rule?')) return;

    try {
      const response = await fetch(`/api/residency/rules/${ruleId}?userId=${currentUser.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Refresh rules list
        const rulesResponse = await fetch(`/api/residency/rules?userId=${currentUser.id}&active=true`);
        if (rulesResponse.ok) {
          const data = await rulesResponse.json();
          setRules(data.data || []);
        }
      } else {
        const error = await response.json();
        alert(`Error: ${error.error?.message || 'Failed to delete rule'}`);
      }
    } catch (error) {
      console.error('Error deleting residency rule:', error);
      alert('Failed to delete residency rule');
    }
  };

  const getCountryName = (code: string) => {
    return countryOptions.find(c => c.code === code)?.name || code;
  };

  const getWindowTypeLabel = (type: string) => {
    switch (type) {
      case 'TAX_YEAR': return 'Tax Year';
      case 'ROLLING_12M': return 'Rolling 12 Months';
      case 'CAL_YEAR': return 'Calendar Year';
      default: return type;
    }
  };

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 pr-24 py-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-[color:var(--fg)] opacity-60">Loading user...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] grid grid-cols-1 lg:grid-cols-2 gap-x-16 px-6 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 lg:col-span-2">
        <div>
          <h1 className="text-3xl font-bold text-[color:var(--fg)] leading-[1.4]">
            Residency Rules
          </h1>
          <p className="text-sm text-[color:var(--fg)] opacity-70 mt-1">
            Manage your tax residency rules and thresholds
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
        >
          Add Rule
        </button>
      </div>

      {/* Schengen Toggle */}
      <div className="mb-6 lg:col-span-2">
        <label className="flex items-center gap-3 p-4 bg-[color:var(--muted)] rounded-lg">
          <input
            type="checkbox"
            checked={applySchengen}
            onChange={(e) => handleSchengenToggle(e.target.checked)}
            className="w-4 h-4 text-blue-600 bg-[color:var(--bg)] border-[color:var(--border)] rounded focus:ring-blue-500 focus:ring-2"
          />
          <span className="text-sm font-medium text-[color:var(--fg)]">
            Apply Schengen combined rule (max 90 days in any rolling 180)
          </span>
        </label>
      </div>

      {/* Left Column - Rules List */}
      <div className="mb-6">
        <Card title="Active Rules">
          {loading ? (
            <div className="text-sm text-[color:var(--fg)] opacity-60 text-center py-8">
              Loading rules...
            </div>
          ) : rules.length === 0 ? (
            <div className="text-sm text-[color:var(--fg)] opacity-60 text-center py-8">
              No residency rules configured. Add your first rule to get started.
            </div>
          ) : (
            <div className="space-y-4">
              {rules.map((rule) => (
                <div key={rule.id} className="p-4 bg-[color:var(--bg)] rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <h3 className="font-semibold text-[color:var(--fg)]">
                          {getCountryName(rule.countryCode)} ({rule.countryCode})
                        </h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          rule.ruleType === 'MAX' 
                            ? 'bg-blue-100 text-blue-700' 
                            : 'bg-green-100 text-green-700'
                        }`}>
                          {rule.ruleType === 'MAX' ? 'Maximum' : 'Minimum'} {rule.thresholdDays} days
                        </span>
                      </div>
                      <div className="text-sm text-[color:var(--fg)] opacity-60">
                        <div>Window: {getWindowTypeLabel(rule.windowType)}</div>
                        {rule.windowAnchor && <div>Anchor: {rule.windowAnchor}</div>}
                        {rule.notes && <div>Notes: {rule.notes}</div>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(rule)}
                        className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(rule.id)}
                        className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Read-only Schengen card */}
              {applySchengen && (
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <h3 className="font-semibold text-[color:var(--fg)]">
                          Schengen Area (SCH)
                        </h3>
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                          Maximum 90 days
                        </span>
                      </div>
                      <div className="text-sm text-[color:var(--fg)] opacity-60">
                        <div>Window: Rolling 180 Days</div>
                        <div className="text-xs text-blue-600 mt-1">
                          Note: Combined across all Schengen countries. Managed by toggle.
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-blue-600 font-medium">
                      Read-only
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* Right Column - Residency Rules Form */}
      <aside className="w-full max-w-[560px]">
        <div className="overflow-y-auto pr-8 lg:pr-12">
          {/* Add/Edit Form */}
      {showForm && (
        <Card title={editingRule ? 'Edit Rule' : 'Add New Rule'}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[color:var(--fg)] mb-2">
                  Country
                </label>
                <select
                  value={formData.countryCode}
                  onChange={(e) => setFormData({ ...formData, countryCode: e.target.value })}
                  className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select a country</option>
                  {countryOptions.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.name} ({country.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[color:var(--fg)] mb-2">
                  Rule Type
                </label>
                <select
                  value={formData.ruleType}
                  onChange={(e) => setFormData({ ...formData, ruleType: e.target.value as 'MAX' | 'MIN' })}
                  className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="MAX">Maximum days (stay under limit)</option>
                  <option value="MIN">Minimum days (meet requirement)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[color:var(--fg)] mb-2">
                  Time Window
                </label>
                <select
                  value={formData.windowType}
                  onChange={(e) => setFormData({ ...formData, windowType: e.target.value as any })}
                  className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="TAX_YEAR">Tax Year</option>
                  <option value="ROLLING_12M">Rolling 12 Months</option>
                  <option value="CAL_YEAR">Calendar Year</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[color:var(--fg)] mb-2">
                  Window Anchor (MM-DD)
                </label>
                <input
                  type="text"
                  value={formData.windowAnchor}
                  onChange={(e) => setFormData({ ...formData, windowAnchor: e.target.value })}
                  placeholder="04-06"
                  className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={formData.windowType !== 'TAX_YEAR'}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Only used for Tax Year window type
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-[color:var(--fg)] mb-2">
                  Threshold Days
                </label>
                <input
                  type="number"
                  value={formData.thresholdDays}
                  onChange={(e) => setFormData({ ...formData, thresholdDays: parseInt(e.target.value) })}
                  min="1"
                  max="365"
                  className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-[color:var(--fg)] mb-2">
                  Notes (optional)
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Additional notes about this rule..."
                  className="w-full p-3 border border-gray-300 rounded-lg"
                  rows={3}
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-4">
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {editingRule ? 'Update Rule' : 'Add Rule'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingRule(null);
                  setFormData({
                    countryCode: '',
                    ruleType: 'MAX',
                    windowType: 'TAX_YEAR',
                    windowAnchor: '04-06',
                    thresholdDays: 90,
                    notes: '',
                  });
                }}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </Card>
      )}
        </div>
      </aside>
    </div>
  );
}
