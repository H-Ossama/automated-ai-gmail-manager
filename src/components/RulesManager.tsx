import { useState, useRef } from 'react';
import {
  Shield, Plus, Trash2, ToggleLeft, ToggleRight, AlertCircle,
  Sparkles, User, Download, Upload
} from 'lucide-react';
import type { DeletionRule } from '../types';

interface RulesManagerProps {
  rules: DeletionRule[];
  onAddRule: (rule: DeletionRule) => void;
  onRemoveRule: (id: string) => void;
  onToggleRule: (id: string) => void;
}

export default function RulesManager({ rules, onAddRule, onRemoveRule, onToggleRule }: RulesManagerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [newRule, setNewRule] = useState({
    type: 'sender' as DeletionRule['type'],
    pattern: '',
    action: 'DELETE' as DeletionRule['action'],
    reason: '',
  });

  const handleAddRule = () => {
    if (!newRule.pattern.trim()) return;
    onAddRule({
      id: crypto.randomUUID(),
      type: newRule.type,
      pattern: newRule.pattern.trim(),
      action: newRule.action,
      reason: newRule.reason.trim() || `User-created ${newRule.type} rule`,
      enabled: true,
      createdAt: new Date().toISOString(),
      source: 'user',
    });
    setNewRule({ type: 'sender', pattern: '', action: 'DELETE', reason: '' });
    setShowAddForm(false);
  };

  const handleExport = () => {
    const data = JSON.stringify(rules, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mailsweep-rules-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const raw = JSON.parse(event.target?.result as string);
        const arr = Array.isArray(raw) ? raw : raw.rules;
        if (!Array.isArray(arr)) throw new Error('Invalid format');

        let imported = 0;
        arr.forEach((r: Record<string, unknown>) => {
          if (r.type && r.pattern && r.action && (r.action === 'DELETE' || r.action === 'KEEP')) {
            onAddRule({
              id: crypto.randomUUID(),
              type: r.type as DeletionRule['type'],
              pattern: String(r.pattern),
              action: r.action as DeletionRule['action'],
              reason: String(r.reason || 'Imported rule'),
              enabled: r.enabled !== false,
              createdAt: new Date().toISOString(),
              source: 'user',
            });
            imported++;
          }
        });

        if (imported === 0) throw new Error('No valid rules found in file');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Invalid rules file';
        setImportError(msg);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const deleteRules = rules.filter(r => r.action === 'DELETE');
  const keepRules = rules.filter(r => r.action === 'KEEP');
  const activeCount = rules.filter(r => r.enabled).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Rules</h2>
            <p className="text-slate-500 mt-1">
              Manage deletion and protection rules ({activeCount} of {rules.length} active)
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {rules.length > 0 && (
              <>
                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 transition-all focus-ring"
                >
                  <Download size={16} />
                  Export
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 transition-all focus-ring"
                >
                  <Upload size={16} />
                  Import
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                />
              </>
            )}
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/25 focus-ring"
            >
              <Plus size={18} />
              Add Rule
            </button>
          </div>
        </div>

        {importError && (
          <div className="mt-3 bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700 flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            Import failed: {importError}
          </div>
        )}
      </div>

      {/* Add rule form */}
      {showAddForm && (
        <div className="bg-white rounded-2xl border border-indigo-200 p-6 shadow-sm animate-slide-up">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Create New Rule</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Rule Type</label>
              <select
                value={newRule.type}
                onChange={(e) => setNewRule({ ...newRule, type: e.target.value as DeletionRule['type'] })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="sender">Sender Email</option>
                <option value="domain">Domain</option>
                <option value="subject_keyword">Subject Keyword</option>
                <option value="label">Gmail Label</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Action</label>
              <div className="flex gap-3">
                <button
                  onClick={() => setNewRule({ ...newRule, action: 'DELETE' })}
                  className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    newRule.action === 'DELETE'
                      ? 'bg-red-100 text-red-700 ring-2 ring-red-300'
                      : 'bg-slate-50 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Delete
                </button>
                <button
                  onClick={() => setNewRule({ ...newRule, action: 'KEEP' })}
                  className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    newRule.action === 'KEEP'
                      ? 'bg-emerald-100 text-emerald-700 ring-2 ring-emerald-300'
                      : 'bg-slate-50 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Protect
                </button>
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Pattern ({newRule.type === 'sender' ? 'email address' : newRule.type === 'domain' ? 'domain name' : newRule.type === 'label' ? 'label ID' : 'keyword'})
              </label>
              <input
                type="text"
                value={newRule.pattern}
                onChange={(e) => setNewRule({ ...newRule, pattern: e.target.value })}
                placeholder={
                  newRule.type === 'sender' ? 'e.g., newsletter@spam.com' :
                  newRule.type === 'domain' ? 'e.g., marketing.com' :
                  newRule.type === 'label' ? 'e.g., PROMOTIONS' :
                  'e.g., unsubscribe'
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">Reason (optional)</label>
              <input
                type="text"
                value={newRule.reason}
                onChange={(e) => setNewRule({ ...newRule, reason: e.target.value })}
                placeholder="Why this rule exists"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex items-center gap-3 mt-5">
            <button
              onClick={handleAddRule}
              disabled={!newRule.pattern.trim()}
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all focus-ring"
            >
              <Plus size={16} />
              Create Rule
            </button>
            <button
              onClick={() => { setShowAddForm(false); setNewRule({ type: 'sender', pattern: '', action: 'DELETE', reason: '' }); }}
              className="px-5 py-2.5 text-slate-600 rounded-xl font-medium hover:bg-slate-100 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-red-50 rounded-2xl p-5 border border-red-100">
          <div className="flex items-center gap-2 mb-2">
            <Trash2 size={18} className="text-red-500" />
            <span className="font-semibold text-red-800">Delete Rules</span>
          </div>
          <p className="text-3xl font-bold text-red-700">{deleteRules.length}</p>
          <p className="text-sm text-red-600 mt-1">{deleteRules.filter(r => r.enabled).length} active</p>
        </div>
        <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-100">
          <div className="flex items-center gap-2 mb-2">
            <Shield size={18} className="text-emerald-500" />
            <span className="font-semibold text-emerald-800">Protection Rules</span>
          </div>
          <p className="text-3xl font-bold text-emerald-700">{keepRules.length}</p>
          <p className="text-sm text-emerald-600 mt-1">{keepRules.filter(r => r.enabled).length} active</p>
        </div>
      </div>

      {/* Delete rules list */}
      {deleteRules.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Trash2 size={18} className="text-red-500" />
            Deletion Rules
          </h3>
          <div className="space-y-2">
            {deleteRules.map((rule) => (
              <RuleRow key={rule.id} rule={rule} onToggle={() => onToggleRule(rule.id)} onRemove={() => onRemoveRule(rule.id)} />
            ))}
          </div>
        </div>
      )}

      {/* Keep rules list */}
      {keepRules.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Shield size={18} className="text-emerald-500" />
            Protection Rules
          </h3>
          <div className="space-y-2">
            {keepRules.map((rule) => (
              <RuleRow key={rule.id} rule={rule} onToggle={() => onToggleRule(rule.id)} onRemove={() => onRemoveRule(rule.id)} />
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {rules.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center animate-fade-in">
          <AlertCircle size={48} className="text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-700 mb-2">No Rules Yet</h3>
          <p className="text-slate-400 mb-4 max-w-sm mx-auto">
            Create rules manually to get started, or let AI generate them during your first email scan.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-all focus-ring"
            >
              <Plus size={16} />
              Create Your First Rule
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-all focus-ring"
            >
              <Upload size={16} />
              Import Rules
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function RuleRow({ rule, onToggle, onRemove }: { rule: DeletionRule; onToggle: () => void; onRemove: () => void }) {
  const typeLabels: Record<string, string> = {
    sender: 'Sender',
    domain: 'Domain',
    subject_keyword: 'Subject',
    label: 'Label',
  };

  return (
    <div className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
      rule.enabled ? 'bg-white border-slate-200' : 'bg-slate-50/50 border-slate-100 opacity-60'
    }`}>
      <button onClick={onToggle} className="shrink-0 focus-ring rounded" aria-label={rule.enabled ? 'Disable rule' : 'Enable rule'}>
        {rule.enabled ? (
          <ToggleRight size={24} className="text-indigo-600" />
        ) : (
          <ToggleLeft size={24} className="text-slate-400" />
        )}
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
            {typeLabels[rule.type]}
          </span>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
            rule.action === 'DELETE' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
          }`}>
            {rule.action}
          </span>
          {rule.source === 'ai' ? (
            <Sparkles size={14} className="text-purple-400" />
          ) : (
            <User size={14} className="text-slate-400" />
          )}
        </div>
        <p className="text-sm font-medium text-slate-900 truncate">{rule.pattern}</p>
        {rule.reason && <p className="text-xs text-slate-400 truncate mt-0.5">{rule.reason}</p>}
      </div>
      <button
        onClick={onRemove}
        className="shrink-0 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all focus-ring"
        aria-label="Delete rule"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
