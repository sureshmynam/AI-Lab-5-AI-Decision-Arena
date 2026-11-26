import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ConditionOperator,
  ExpertSystemDomain,
  FactValue,
  ProductionRule,
  RuleAction,
  RuleCondition,
} from '../types/expertSystem';

interface RuleBasePageProps {
  rules: ProductionRule[];
  onUpdateRules: (updated: ProductionRule[]) => void;
  onResetRules: () => void;
}

const DOMAIN_LABELS: Record<ExpertSystemDomain, string> = {
  loan: 'Loan Eligibility',
  traffic: 'Traffic Signal',
  maintenance: 'Machine Maintenance',
};

function parseFactValue(raw: string): FactValue {
  const trimmed = raw.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed !== '' && !Number.isNaN(Number(trimmed))) return Number(trimmed);
  return trimmed;
}

export const RuleBasePage: React.FC<RuleBasePageProps> = ({
  rules,
  onUpdateRules,
  onResetRules,
}) => {
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState<'all' | ExpertSystemDomain>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const [editingRule, setEditingRule] = useState<ProductionRule | null>(null);
  const [isNewRule, setIsNewRule] = useState(false);

  const filteredRules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rules.filter((rule) => {
      if (domainFilter !== 'all' && rule.domain !== domainFilter) return false;
      if (statusFilter === 'active' && !rule.enabled) return false;
      if (statusFilter === 'inactive' && rule.enabled) return false;
      if (!q) return true;
      const condText = rule.conditions.map((c) => `${c.fact} ${c.value}`).join(' ');
      const actText = rule.actions.map((a) => `${a.fact} ${a.value}`).join(' ');
      return (
        rule.id.toLowerCase().includes(q) ||
        rule.name.toLowerCase().includes(q) ||
        rule.description.toLowerCase().includes(q) ||
        condText.toLowerCase().includes(q) ||
        actText.toLowerCase().includes(q)
      );
    });
  }, [rules, search, domainFilter, statusFilter]);

  const toggleRuleEnabled = (id: string) => {
    onUpdateRules(rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const deleteRule = (id: string) => {
    onUpdateRules(rules.filter((r) => r.id !== id));
  };

  const openNewRuleModal = () => {
    setIsNewRule(true);
    setEditingRule({
      id: `CUSTOM-${String(rules.length + 1).padStart(3, '0')}`,
      name: '',
      domain: 'loan',
      category: 'Custom Policy',
      description: '',
      conditions: [{ fact: 'credit_score', operator: '>=', value: 700 }],
      actions: [{ fact: 'custom_flag', value: true, description: 'Custom rule triggered' }],
      priority: 80,
      certaintyFactor: 0.9,
      enabled: true,
    });
  };

  const handleSaveRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRule) return;
    if (!editingRule.id.trim() || !editingRule.name.trim()) return;

    if (isNewRule) {
      onUpdateRules([editingRule, ...rules]);
    } else {
      onUpdateRules(rules.map((r) => (r.id === editingRule.id ? editingRule : r)));
    }
    setEditingRule(null);
    setIsNewRule(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB]/20 text-[#4cd7f6]">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Production Rule Base
            </h2>
            <p className="text-xs text-[#94A3B8]">
              {rules.filter((r) => r.enabled).length} of {rules.length} IF-THEN rules active. Edits immediately affect live inference.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onResetRules}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#334155] bg-[#1E293B] px-3.5 py-2 text-xs font-medium text-[#dde2f8] hover:border-[#8B5CF6] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            onClick={openNewRuleModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-[0_0_16px_rgba(37,99,235,0.3)] hover:bg-[#3B82F6]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Production Rule</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#1E293B] bg-[#0F172A] p-4 md:flex-row md:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search rule ID, name, fact, or description..."
            className="w-full rounded-lg border border-[#334155] bg-[#0B1120] py-2 pl-9 pr-3 text-sm text-white placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-[#080E1D] p-1">
            {(['all', 'loan', 'traffic', 'maintenance'] as const).map((dom) => (
              <button
                key={dom}
                onClick={() => setDomainFilter(dom)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  domainFilter === dom
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                {dom === 'all' ? 'All Systems' : DOMAIN_LABELS[dom]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-[#080E1D] p-1">
            {(['all', 'active', 'inactive'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                  statusFilter === st
                    ? 'bg-[#1E293B] text-[#4cd7f6]'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Rules List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredRules.map((rule) => (
          <div
            key={rule.id}
            className={`rounded-xl border p-5 transition-colors ${
              rule.enabled
                ? 'border-[#1E293B] bg-[#0F172A] hover:border-[#334155]'
                : 'border-[#1E293B]/60 bg-[#0F172A]/50 opacity-65'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-md border border-[#8B5CF6]/60 bg-[#8B5CF6]/15 px-2 py-0.5 font-mono text-xs font-semibold text-[#DDD6FE]">
                    {rule.id}
                  </span>
                  <h3 className="font-display text-base font-semibold text-white">{rule.name}</h3>
                  <span className="text-xs text-[#64748B]">
                    {DOMAIN_LABELS[rule.domain]} · {rule.category}
                  </span>
                </div>
                <p className="text-xs text-[#94A3B8]">{rule.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs text-[#94A3B8] tabular-nums">
                  Priority {rule.priority} · Spec {rule.conditions.length}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums ${
                    rule.certaintyFactor >= 0.85
                      ? 'border-[#06B6D4]/60 bg-[#06B6D4]/15 text-[#67E8F9]'
                      : 'border-[#3B82F6]/60 bg-[#2563EB]/15 text-[#93C5FD]'
                  }`}
                >
                  CF {rule.certaintyFactor.toFixed(2)}
                </span>

                <button
                  onClick={() => toggleRuleEnabled(rule.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    rule.enabled
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                      : 'border-[#334155] bg-[#1E293B] text-[#94A3B8] hover:text-white'
                  }`}
                >
                  {rule.enabled ? 'Active' : 'Inactive'}
                </button>

                <button
                  onClick={() => {
                    setIsNewRule(false);
                    setEditingRule(JSON.parse(JSON.stringify(rule)) as ProductionRule);
                  }}
                  className="rounded-lg border border-[#334155] bg-[#1E293B] p-1.5 text-[#94A3B8] hover:border-[#3B82F6] hover:text-white"
                  title="Edit rule"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>

                {rule.id.startsWith('CUSTOM-') && (
                  <button
                    onClick={() => deleteRule(rule.id)}
                    className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-400 hover:bg-red-500/20"
                    title="Delete custom rule"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* IF - THEN Logical Structure */}
            <div className="mt-4 rounded-xl border border-[#1E293B] bg-[#080E1D] p-3.5 font-mono text-xs leading-relaxed">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-[#3B82F6]">IF</span>
                {rule.conditions.map((cond, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && <span className="font-bold text-[#8B5CF6]">AND</span>}
                    <span className="rounded bg-[#151b2b] px-2 py-0.5 text-[#dde2f8]">
                      {cond.fact}{' '}
                      <span className="text-[#4cd7f6]">{cond.operator}</span>{' '}
                      {Array.isArray(cond.value) ? `[${cond.value.join(', ')}]` : String(cond.value)}
                    </span>
                  </React.Fragment>
                ))}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-emerald-400">THEN</span>
                {rule.actions.map((act, idx) => (
                  <span key={idx} className="rounded bg-[#151b2b] px-2 py-0.5 text-[#67E8F9]">
                    {act.fact} = {String(act.value)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Rule Modal */}
      {editingRule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveRule}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#334155] bg-[#0F172A] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#1E293B] pb-4">
              <h3 className="font-display text-lg font-bold text-white">
                {isNewRule ? 'Add New Production Rule' : `Edit Rule ${editingRule.id}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingRule(null)}
                className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1E293B] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[#94A3B8]">Rule ID</label>
                  <input
                    type="text"
                    required
                    disabled={!isNewRule}
                    value={editingRule.id}
                    onChange={(e) => setEditingRule({ ...editingRule, id: e.target.value })}
                    className="w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2 font-mono text-sm text-white disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#94A3B8]">Expert System Domain</label>
                  <select
                    value={editingRule.domain}
                    onChange={(e) =>
                      setEditingRule({
                        ...editingRule,
                        domain: e.target.value as ExpertSystemDomain,
                      })
                    }
                    className="w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2 text-sm text-white"
                  >
                    <option value="loan">Loan Eligibility</option>
                    <option value="traffic">Traffic Signal</option>
                    <option value="maintenance">Machine Maintenance</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">Rule Name</label>
                <input
                  type="text"
                  required
                  value={editingRule.name}
                  onChange={(e) => setEditingRule({ ...editingRule, name: e.target.value })}
                  placeholder="e.g., High Credit Instant Approval"
                  className="w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">Explanation Description</label>
                <input
                  type="text"
                  required
                  value={editingRule.description}
                  onChange={(e) =>
                    setEditingRule({ ...editingRule, description: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs text-[#94A3B8]">
                    Priority (1–100): {editingRule.priority}
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={100}
                    value={editingRule.priority}
                    onChange={(e) =>
                      setEditingRule({ ...editingRule, priority: Number(e.target.value) })
                    }
                    className="w-full accent-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#94A3B8]">
                    Certainty Factor: {editingRule.certaintyFactor.toFixed(2)}
                  </label>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.01}
                    value={editingRule.certaintyFactor}
                    onChange={(e) =>
                      setEditingRule({
                        ...editingRule,
                        certaintyFactor: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#06B6D4]"
                  />
                </div>
              </div>

              {/* Conditions Editor */}
              <div className="space-y-2 rounded-xl border border-[#1E293B] bg-[#080E1D] p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#3B82F6]">IF Conditions</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingRule({
                        ...editingRule,
                        conditions: [
                          ...editingRule.conditions,
                          { fact: 'credit_score', operator: '>=', value: 700 },
                        ],
                      })
                    }
                    className="text-xs text-[#4cd7f6] hover:underline"
                  >
                    + Add Condition
                  </button>
                </div>

                {editingRule.conditions.map((cond: RuleCondition, idx: number) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={cond.fact}
                      onChange={(e) => {
                        const next = [...editingRule.conditions];
                        next[idx] = { ...cond, fact: e.target.value };
                        setEditingRule({ ...editingRule, conditions: next });
                      }}
                      placeholder="fact_name"
                      className="col-span-5 rounded border border-[#334155] bg-[#0F172A] px-2 py-1.5 font-mono text-xs text-white"
                    />
                    <select
                      value={cond.operator}
                      onChange={(e) => {
                        const next = [...editingRule.conditions];
                        next[idx] = { ...cond, operator: e.target.value as ConditionOperator };
                        setEditingRule({ ...editingRule, conditions: next });
                      }}
                      className="col-span-2 rounded border border-[#334155] bg-[#0F172A] px-1 py-1.5 font-mono text-xs text-[#4cd7f6]"
                    >
                      <option value="==">==</option>
                      <option value="!=">!=</option>
                      <option value=">">&gt;</option>
                      <option value=">=">&gt;=</option>
                      <option value="<">&lt;</option>
                      <option value="<=">&lt;=</option>
                    </select>
                    <input
                      type="text"
                      value={Array.isArray(cond.value) ? cond.value.join(',') : String(cond.value)}
                      onChange={(e) => {
                        const next = [...editingRule.conditions];
                        next[idx] = { ...cond, value: parseFactValue(e.target.value) };
                        setEditingRule({ ...editingRule, conditions: next });
                      }}
                      placeholder="value"
                      className="col-span-4 rounded border border-[#334155] bg-[#0F172A] px-2 py-1.5 font-mono text-xs text-white"
                    />
                    <button
                      type="button"
                      disabled={editingRule.conditions.length <= 1}
                      onClick={() =>
                        setEditingRule({
                          ...editingRule,
                          conditions: editingRule.conditions.filter((_, i) => i !== idx),
                        })
                      }
                      className="col-span-1 flex items-center justify-center text-red-400 disabled:opacity-30"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Actions Editor */}
              <div className="space-y-2 rounded-xl border border-[#1E293B] bg-[#080E1D] p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-400">THEN Actions</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingRule({
                        ...editingRule,
                        actions: [
                          ...editingRule.actions,
                          { fact: 'derived_fact', value: 'true', description: 'Asserted fact' },
                        ],
                      })
                    }
                    className="text-xs text-[#4cd7f6] hover:underline"
                  >
                    + Add Action
                  </button>
                </div>

                {editingRule.actions.map((act: RuleAction, idx: number) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={act.fact}
                      onChange={(e) => {
                        const next = [...editingRule.actions];
                        next[idx] = { ...act, fact: e.target.value };
                        setEditingRule({ ...editingRule, actions: next });
                      }}
                      placeholder="derived_fact"
                      className="col-span-5 rounded border border-[#334155] bg-[#0F172A] px-2 py-1.5 font-mono text-xs text-white"
                    />
                    <input
                      type="text"
                      value={String(act.value)}
                      onChange={(e) => {
                        const next = [...editingRule.actions];
                        next[idx] = { ...act, value: parseFactValue(e.target.value) };
                        setEditingRule({ ...editingRule, actions: next });
                      }}
                      placeholder="value"
                      className="col-span-6 rounded border border-[#334155] bg-[#0F172A] px-2 py-1.5 font-mono text-xs text-[#67E8F9]"
                    />
                    <button
                      type="button"
                      disabled={editingRule.actions.length <= 1}
                      onClick={() =>
                        setEditingRule({
                          ...editingRule,
                          actions: editingRule.actions.filter((_, i) => i !== idx),
                        })
                      }
                      className="col-span-1 flex items-center justify-center text-red-400 disabled:opacity-30"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-[#1E293B] pt-4">
              <button
                type="button"
                onClick={() => setEditingRule(null)}
                className="rounded-xl border border-[#334155] bg-[#1E293B] px-4 py-2 text-xs font-medium text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6]"
              >
                Save Rule
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
