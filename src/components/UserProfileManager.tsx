'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/contexts/UserContext';

interface ResidencyRule {
  id?: string;
  countryCode: string;
  ruleType: 'MAX' | 'MIN';
  windowType: 'TAX_YEAR' | 'ROLLING_12M' | 'CAL_YEAR';
  windowAnchor: string;
  thresholdDays: number;
  notes: string;
}

interface UserProfileManagerProps {
  onClose: () => void;
  editingUser?: {
    id: string;
    name: string;
    email: string | null;
  } | null;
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

export default function UserProfileManager({ onClose, editingUser }: UserProfileManagerProps) {
  const { currentUser, refreshUsers } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1); // 1: Basic info, 2: Residency rules
  
  // Form data
  const [formData, setFormData] = useState({
    name: editingUser?.name || '',
    email: editingUser?.email || '',
  });
  
  const [residencyRules, setResidencyRules] = useState<ResidencyRule[]>([]);
  const [loadingRules, setLoadingRules] = useState(false);

  // Load existing residency rules if editing
  useEffect(() => {
    if (editingUser) {
      loadExistingRules();
    }
  }, [editingUser]);

  const loadExistingRules = async () => {
    if (!editingUser) return;
    
    setLoadingRules(true);
    try {
      const response = await fetch(`/api/residency/rules?userId=${editingUser.id}&active=true`);
      if (response.ok) {
        const data = await response.json();
        const rules = data.data.map((rule: any) => ({
          id: rule.id,
          countryCode: rule.countryCode,
          ruleType: rule.ruleType,
          windowType: rule.windowType,
          windowAnchor: rule.windowAnchor || '',
          thresholdDays: rule.thresholdDays,
          notes: rule.notes || '',
        }));
        setResidencyRules(rules);
      }
    } catch (error) {
      console.error('Error loading residency rules:', error);
    } finally {
      setLoadingRules(false);
    }
  };

  const addResidencyRule = () => {
    setResidencyRules([...residencyRules, {
      countryCode: '',
      ruleType: 'MAX',
      windowType: 'TAX_YEAR',
      windowAnchor: '04-06',
      thresholdDays: 90,
      notes: '',
    }]);
  };

  const updateResidencyRule = (index: number, field: keyof ResidencyRule, value: any) => {
    const updated = [...residencyRules];
    updated[index] = { ...updated[index], [field]: value };
    setResidencyRules(updated);
  };

  const removeResidencyRule = (index: number) => {
    setResidencyRules(residencyRules.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('Form submitted - step:', step, 'editingUser:', editingUser);
    
    if (!formData.name.trim()) {
      alert('Please enter a name');
      return;
    }

    setIsSubmitting(true);
    try {
      let userId = editingUser?.id;

      // Create or update user
      if (editingUser) {
        // Update existing user
        const response = await fetch('/api/users', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingUser.id,
            name: formData.name.trim(),
            email: formData.email.trim() || null,
          }),
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update user');
        }
      } else {
        // Create new user
        const response = await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim() || undefined,
          }),
        });
        
        if (response.ok) {
          const data = await response.json();
          userId = data.user.id;
        } else {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to create user');
        }
      }

      // Save residency rules
      if (userId && residencyRules.length > 0) {
        for (const rule of residencyRules) {
          if (rule.countryCode && rule.thresholdDays > 0) {
            const rulePayload = {
              userId,
              countryCode: rule.countryCode,
              ruleType: rule.ruleType,
              windowType: rule.windowType,
              windowAnchor: rule.windowAnchor || null,
              thresholdDays: rule.thresholdDays,
              notes: rule.notes || null,
            };

            if (rule.id) {
              // Update existing rule
              const response = await fetch('/api/residency/rules', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: rule.id, ...rulePayload }),
              });
              
              if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to update residency rule');
              }
            } else {
              // Create new rule
              const response = await fetch('/api/residency/rules', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(rulePayload),
              });
              
              if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to create residency rule');
              }
            }
          }
        }
      }

      await refreshUsers();
      onClose();
    } catch (error) {
      console.error('Error saving user profile:', error);
      alert(`Failed to save user profile: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6">
      <div className="bg-[color:var(--card)] rounded-lg p-8 w-full max-w-5xl mx-auto max-h-[90vh] overflow-y-auto shadow-2xl mr-4">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-bold text-[color:var(--fg)]">
            {editingUser ? 'Edit User Profile' : 'Add New User'}
          </h3>
          <button
            onClick={onClose}
            className="text-2xl text-[color:var(--muted-foreground)] hover:text-[color:var(--fg)] transition-colors p-2 hover:bg-[color:var(--muted)] rounded-lg"
          >
            ✕
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-6 mb-8">
          <div className={`flex items-center gap-3 ${step >= 1 ? 'text-[color:var(--brand)]' : 'text-[color:var(--muted-foreground)]'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              step >= 1 ? 'bg-[color:var(--brand)] text-white' : 'bg-[color:var(--muted)] text-[color:var(--muted-foreground)]'
            }`}>
              1
            </div>
            <span className="text-base font-medium">Basic Info</span>
          </div>
          <div className="flex-1 h-px bg-[color:var(--muted)]"></div>
          <div className={`flex items-center gap-3 ${step >= 2 ? 'text-[color:var(--brand)]' : 'text-[color:var(--muted-foreground)]'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              step >= 2 ? 'bg-[color:var(--brand)] text-white' : 'bg-[color:var(--muted)] text-[color:var(--muted-foreground)]'
            }`}>
              2
            </div>
            <span className="text-base font-medium">Residency Rules</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="space-y-6 pr-4">
              <div>
                <label htmlFor="userName" className="block text-base font-semibold text-[color:var(--fg)] mb-3">
                  Name *
                </label>
                <input
                  type="text"
                  id="userName"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 text-base border border-[color:var(--muted)] rounded-lg bg-[color:var(--bg)] text-[color:var(--fg)] focus:outline-none focus:ring-2 focus:ring-[color:var(--brand)] focus:border-transparent"
                  placeholder="Enter user name"
                  required
                />
              </div>
              
              <div>
                <label htmlFor="userEmail" className="block text-base font-semibold text-[color:var(--fg)] mb-3">
                  Email (optional)
                </label>
                <input
                  type="email"
                  id="userEmail"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 text-base border border-[color:var(--muted)] rounded-lg bg-[color:var(--bg)] text-[color:var(--fg)] focus:outline-none focus:ring-2 focus:ring-[color:var(--brand)] focus:border-transparent"
                  placeholder="Enter email address"
                />
              </div>
            </div>
          )}

          {/* Step 2: Residency Rules */}
          {step === 2 && (
            <div className="space-y-6 pr-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xl font-bold text-[color:var(--fg)] mb-2">Residency Rules</h4>
                  <p className="text-sm text-[color:var(--fg)] opacity-70">
                    Set up tax residency rules for different countries. You can add multiple rules for different countries.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addResidencyRule}
                  className="px-4 py-2 text-base font-medium bg-[color:var(--brand)] text-white rounded-lg hover:bg-[color:var(--brand-600)] transition-colors shadow-sm"
                >
                  + Add Rule
                </button>
              </div>

              {loadingRules ? (
                <div className="text-base text-[color:var(--fg)] opacity-60 text-center py-8">
                  Loading existing rules...
                </div>
              ) : residencyRules.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-[color:var(--muted)] rounded-lg bg-[color:var(--bg)]">
                  <div className="text-lg font-medium text-[color:var(--fg)] mb-2">No residency rules configured</div>
                  <div className="text-sm text-[color:var(--fg)] opacity-70 mb-4">
                    Click "Add Rule" to set up your first residency rule for tax compliance tracking.
                  </div>
                  <button
                    type="button"
                    onClick={addResidencyRule}
                    className="px-4 py-2 text-sm font-medium bg-[color:var(--brand)] text-white rounded-lg hover:bg-[color:var(--brand-600)] transition-colors"
                  >
                    Add Your First Rule
                  </button>
                </div>
              ) : (
                <div className="space-y-6 pr-2">
                  {residencyRules.map((rule, index) => (
                    <div key={index} className="p-6 bg-[color:var(--bg)] rounded-lg border border-[color:var(--muted)] shadow-sm mr-2">
                      <div className="flex items-center justify-between mb-6">
                        <h5 className="text-lg font-semibold text-[color:var(--fg)]">Rule {index + 1}</h5>
                        <button
                          type="button"
                          onClick={() => removeResidencyRule(index)}
                          className="px-3 py-1 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                        >
                          Remove Rule
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pr-4">
                        <div>
                          <label className="block text-sm font-semibold text-[color:var(--fg)] mb-2">Country</label>
                          <select
                            value={rule.countryCode}
                            onChange={(e) => updateResidencyRule(index, 'countryCode', e.target.value)}
                            className="w-full px-3 py-2 text-base border border-[color:var(--muted)] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[color:var(--brand)]"
                          >
                            <option value="">Select country</option>
                            {countryOptions.map((country) => (
                              <option key={country.code} value={country.code}>
                                {country.name} ({country.code})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-[color:var(--fg)] mb-2">Rule Type</label>
                          <select
                            value={rule.ruleType}
                            onChange={(e) => updateResidencyRule(index, 'ruleType', e.target.value)}
                            className="w-full px-3 py-2 text-base border border-[color:var(--muted)] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[color:var(--brand)]"
                          >
                            <option value="MAX">Maximum days (stay under limit)</option>
                            <option value="MIN">Minimum days (meet requirement)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-[color:var(--fg)] mb-2">Time Window</label>
                          <select
                            value={rule.windowType}
                            onChange={(e) => updateResidencyRule(index, 'windowType', e.target.value)}
                            className="w-full px-3 py-2 text-base border border-[color:var(--muted)] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[color:var(--brand)]"
                          >
                            <option value="TAX_YEAR">Tax Year</option>
                            <option value="ROLLING_12M">Rolling 12 Months</option>
                            <option value="CAL_YEAR">Calendar Year</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-[color:var(--fg)] mb-2">Window Anchor (MM-DD)</label>
                          <input
                            type="text"
                            value={rule.windowAnchor}
                            onChange={(e) => updateResidencyRule(index, 'windowAnchor', e.target.value)}
                            placeholder="04-06"
                            disabled={rule.windowType !== 'TAX_YEAR'}
                            className="w-full px-3 py-2 text-base border border-[color:var(--muted)] rounded-lg bg-white disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[color:var(--brand)]"
                          />
                          <p className="text-xs text-[color:var(--fg)] opacity-60 mt-1">
                            Only used for Tax Year window type
                          </p>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-[color:var(--fg)] mb-2">Threshold Days</label>
                          <input
                            type="number"
                            value={rule.thresholdDays}
                            onChange={(e) => updateResidencyRule(index, 'thresholdDays', parseInt(e.target.value) || 0)}
                            min="1"
                            max="365"
                            className="w-full px-3 py-2 text-base border border-[color:var(--muted)] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[color:var(--brand)]"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-sm font-semibold text-[color:var(--fg)] mb-2">Notes (optional)</label>
                          <input
                            type="text"
                            value={rule.notes}
                            onChange={(e) => updateResidencyRule(index, 'notes', e.target.value)}
                            placeholder="Additional notes about this rule..."
                            className="w-full px-3 py-2 text-base border border-[color:var(--muted)] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[color:var(--brand)]"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex gap-4 pt-8 border-t border-[color:var(--muted)] pr-4">
            {step === 1 ? (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-6 py-3 text-base font-medium border border-[color:var(--muted)] rounded-lg text-[color:var(--fg)] hover:bg-[color:var(--muted)] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Next button clicked - should only change step');
                    if (formData.name.trim()) {
                      setStep(2);
                    }
                  }}
                  disabled={!formData.name.trim()}
                  className="flex-1 px-6 py-3 text-base font-medium bg-[color:var(--brand)] text-white rounded-lg hover:bg-[color:var(--brand-600)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  Next: Residency Rules →
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setStep(1);
                  }}
                  className="flex-1 px-6 py-3 text-base font-medium border border-[color:var(--muted)] rounded-lg text-[color:var(--fg)] hover:bg-[color:var(--muted)] transition-colors"
                >
                  ← Back to Basic Info
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !formData.name.trim()}
                  className="flex-1 px-6 py-3 text-base font-medium bg-[color:var(--brand)] text-white rounded-lg hover:bg-[color:var(--brand-600)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  {isSubmitting ? 'Saving...' : (editingUser ? '✅ Update Profile' : '✅ Create User')}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
