import React from 'react';
import { FiredRuleRecord } from '../../types/expertSystem';

interface RuleTraceCardProps {
  rule: FiredRuleRecord;
  index: number;
}

export const RuleTraceCard: React.FC<RuleTraceCardProps> = ({ rule, index }) => {
  const cf = rule.combinedCertainty;
  const cfBadgeClass =
    cf >= 0.85
      ? 'border-[#06B6D4]/60 bg-[#06B6D4]/15 text-[#67E8F9]'
      : cf >= 0.65
        ? 'border-[#3B82F6]/60 bg-[#2563EB]/15 text-[#93C5FD]'
        : 'border-amber-500/60 bg-amber-500/15 text-amber-300';

  return (
    <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-4 transition-colors hover:border-[#2563EB]/50">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs text-[#64748B] tabular-nums">
            {String(index + 1).padStart(2, '0')}.
          </span>
          <span className="rounded-md border border-[#8B5CF6]/60 bg-[#8B5CF6]/15 px-2 py-0.5 font-mono text-xs font-semibold text-[#DDD6FE]">
            {rule.ruleId}
          </span>
          <h4 className="font-display text-sm font-semibold text-white">{rule.ruleName}</h4>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-[#94A3B8] tabular-nums">
            Priority {rule.priority} · Spec {rule.specificity}
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums ${cfBadgeClass}`}
          >
            CF {cf.toFixed(2)}
          </span>
        </div>
      </div>

      <p className="mt-2.5 text-sm leading-relaxed text-[#C3C6D7]">{rule.explanation}</p>

      {rule.derivedFacts.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#1E293B] pt-2.5 text-xs">
          <span className="font-medium text-[#64748B]">Asserted:</span>
          {rule.derivedFacts.map((fact, idx) => (
            <code
              key={idx}
              className="rounded bg-[#080E1D] px-2 py-0.5 font-mono text-xs text-[#4cd7f6]"
            >
              {fact}
            </code>
          ))}
        </div>
      )}
    </div>
  );
};
