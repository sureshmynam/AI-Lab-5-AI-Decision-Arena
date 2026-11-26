import React from 'react';
import {
  CheckCircle2,
  Download,
  FileJson,
  FileText,
} from 'lucide-react';
import { RuleTraceCard } from '../components/Common/RuleTraceCard';
import { DecisionRecord } from '../types/expertSystem';
import { exportDecisionToJson, exportDecisionToPdf } from '../utils/exportUtils';

interface ReportsPageProps {
  history: DecisionRecord[];
  selectedDecision: DecisionRecord | null;
  onSelectDecision: (record: DecisionRecord) => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  history,
  selectedDecision,
  onSelectDecision,
}) => {
  const activeRecord = selectedDecision ?? history[0] ?? null;

  if (!activeRecord) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-[#334155] bg-[#0F172A] p-8 text-center">
        <FileText className="h-10 w-10 text-[#4cd7f6]/60" />
        <h3 className="mt-4 font-display text-lg font-semibold text-white">No Reports Available</h3>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Run an analysis in any expert system module to generate an explainable audit report.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Download Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB]/20 text-[#4cd7f6]">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Diagnostic Audit Report
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Complete explainable trace including input facts, matched/fired rules, inference steps, and recommendations.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={activeRecord.id}
            onChange={(e) => {
              const found = history.find((h) => h.id === e.target.value);
              if (found) onSelectDecision(found);
            }}
            className="max-w-xs rounded-xl border border-[#334155] bg-[#0B1120] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
          >
            {history.map((h) => (
              <option key={h.id} value={h.id}>
                {h.id} — {h.title}
              </option>
            ))}
          </select>

          <button
            onClick={() => exportDecisionToJson(activeRecord)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#334155] bg-[#1E293B] px-4 py-2 text-xs font-semibold text-white hover:border-[#06B6D4]"
          >
            <FileJson className="h-4 w-4 text-[#4cd7f6]" />
            <span>JSON Export</span>
          </button>

          <button
            onClick={() => exportDecisionToPdf(activeRecord)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-[0_0_18px_rgba(37,99,235,0.35)] hover:bg-[#3B82F6]"
          >
            <Download className="h-4 w-4" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Report Document Body */}
      <div className="space-y-6 rounded-2xl border border-[#1E293B] bg-[#0F172A] p-6">
        {/* Document Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1E293B] pb-5">
          <div>
            <div className="font-mono text-xs text-[#4cd7f6]">
              Report {activeRecord.id} · Domain: {activeRecord.domain.toUpperCase()}
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold text-white">
              {activeRecord.conclusion.label}
            </h3>
            <p className="mt-1.5 max-w-3xl text-sm text-[#C3C6D7]">
              {activeRecord.conclusion.summary}
            </p>
          </div>

          <div className="rounded-xl border border-[#1E293B] bg-[#080E1D] px-5 py-3 text-right">
            <div className="text-xs text-[#64748B]">Confidence Estimate</div>
            <div className="font-mono text-2xl font-bold tabular-nums text-[#4cd7f6]">
              {activeRecord.conclusion.confidence}%
            </div>
            {activeRecord.conclusion.score !== undefined && (
              <div className="font-mono text-xs text-[#94A3B8]">
                Domain Score: {activeRecord.conclusion.score}/100
              </div>
            )}
          </div>
        </div>

        {/* Section 1: Input Facts & Matched Rules Summary */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-[#1E293B] bg-[#080E1D] p-4">
            <h4 className="mb-3 font-display text-sm font-semibold text-white">
              1. Input Facts (Initial Working Memory)
            </h4>
            <div className="space-y-2 text-xs">
              {activeRecord.initialFacts.map((fact) => (
                <div
                  key={fact.key}
                  className="flex items-center justify-between border-b border-[#1E293B]/60 pb-1.5 font-mono"
                >
                  <span className="text-[#94A3B8]">{fact.key}</span>
                  <span className="font-semibold text-white">{String(fact.value)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#1E293B] bg-[#080E1D] p-4">
            <h4 className="mb-3 font-display text-sm font-semibold text-white">
              2. Rule Matching & Execution Summary
            </h4>
            <div className="space-y-3 text-xs">
              <div>
                <span className="text-[#64748B]">Matched Rules ({activeRecord.matchedRules.length}):</span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {activeRecord.matchedRules.map((rid) => (
                    <span
                      key={rid}
                      className="rounded border border-[#334155] bg-[#0F172A] px-2 py-0.5 font-mono text-[#b4c5ff]"
                    >
                      {rid}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[#64748B]">Fired Rules ({activeRecord.firedRules.length}):</span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {activeRecord.firedRules.map((fr) => (
                    <span
                      key={fr.ruleId}
                      className="rounded border border-[#06B6D4]/50 bg-[#06B6D4]/15 px-2 py-0.5 font-mono text-[#67E8F9]"
                    >
                      {fr.ruleId}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#1E293B] pt-2 text-[#94A3B8]">
                Generated at {new Date(activeRecord.timestamp).toLocaleString()} · Execution time{' '}
                <span className="font-mono text-white">{activeRecord.executionTimeMs} ms</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Fired Rules Detail */}
        <div className="space-y-3">
          <h4 className="font-display text-sm font-semibold text-white">
            3. Fired Production Rules & Certainty Propagation
          </h4>
          <div className="space-y-3">
            {activeRecord.firedRules.map((rule, idx) => (
              <RuleTraceCard key={rule.ruleId} rule={rule} index={idx} />
            ))}
          </div>
        </div>

        {/* Section 4: Inference Execution Steps */}
        <div className="space-y-3">
          <h4 className="font-display text-sm font-semibold text-white">
            4. Forward-Chaining Inference Execution Steps ({activeRecord.inferenceSteps.length})
          </h4>
          <div className="space-y-2 rounded-xl border border-[#1E293B] bg-[#080E1D] p-4">
            {activeRecord.inferenceSteps.map((step) => (
              <div
                key={step.stepNumber}
                className="flex flex-col gap-1 border-b border-[#1E293B]/60 pb-2.5 last:border-0 last:pb-0"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-[#4cd7f6]">
                    Step {step.stepNumber}
                  </span>
                  <span className="rounded bg-[#1E293B] px-2 py-0.5 font-mono text-[11px] text-[#d0bcff]">
                    {step.stage}
                  </span>
                  <span className="font-medium text-white">{step.title}</span>
                </div>
                <p className="text-xs text-[#94A3B8]">{step.summary}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 5: Recommendations */}
        <div className="rounded-xl border border-[#1E293B] bg-[#080E1D] p-4">
          <h4 className="mb-2.5 font-display text-sm font-semibold text-white">
            5. Actionable Recommendations
          </h4>
          <ul className="space-y-2 text-xs leading-relaxed text-[#dde2f8]">
            {activeRecord.conclusion.recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
