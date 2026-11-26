import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { DecisionRecord, InferenceStage } from '../types/expertSystem';

interface InferenceEnginePageProps {
  history: DecisionRecord[];
  selectedDecision: DecisionRecord | null;
  onSelectDecision: (record: DecisionRecord) => void;
}

const SIX_STAGES: InferenceStage[] = [
  'Working Memory',
  'Rule Matching',
  'Conflict Resolution',
  'Rule Firing',
  'Knowledge Update',
  'Final Conclusion',
];

export const InferenceEnginePage: React.FC<InferenceEnginePageProps> = ({
  history,
  selectedDecision,
  onSelectDecision,
}) => {
  const activeRecord = selectedDecision ?? history[0] ?? null;
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [activeRecord?.id]);

  useEffect(() => {
    if (!isPlaying || !activeRecord) return;
    if (stepIndex >= activeRecord.inferenceSteps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, activeRecord.inferenceSteps.length - 1));
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, activeRecord]);

  if (!activeRecord) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-[#334155] bg-[#0F172A] p-8 text-center">
        <Cpu className="h-10 w-10 text-[#4cd7f6]/60" />
        <h3 className="mt-4 font-display text-lg font-semibold text-white">
          No Inference Trace Available
        </h3>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Run an evaluation in Loan Advisor, Traffic Signal, or Machine Maintenance first.
        </p>
      </div>
    );
  }

  const currentStep =
    activeRecord.inferenceSteps[
      Math.min(stepIndex, activeRecord.inferenceSteps.length - 1)
    ];

  return (
    <div className="space-y-6">
      {/* Header & Decision Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB]/20 text-[#4cd7f6]">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Forward-Chaining Inference Engine
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Inspect step-by-step pattern matching, conflict resolution, refraction, and working memory updates.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-[#64748B]">Inspect Run:</label>
          <select
            value={activeRecord.id}
            onChange={(e) => {
              const found = history.find((h) => h.id === e.target.value);
              if (found) onSelectDecision(found);
            }}
            className="max-w-xs rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
          >
            {history.map((h) => (
              <option key={h.id} value={h.id}>
                {h.id} — {h.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 6 Execution Stages Pipeline */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {SIX_STAGES.map((stage, idx) => {
          const isCurrent = currentStep?.stage === stage;
          const isReached = activeRecord.inferenceSteps
            .slice(0, stepIndex + 1)
            .some((s) => s.stage === stage);

          return (
            <div
              key={stage}
              className={`rounded-xl border p-3.5 transition-all ${
                isCurrent
                  ? 'border-[#06B6D4] bg-[#06B6D4]/15 shadow-[0_0_18px_rgba(6,182,212,0.2)]'
                  : isReached
                    ? 'border-[#2563EB]/40 bg-[#2563EB]/10'
                    : 'border-[#1E293B] bg-[#0F172A] opacity-60'
              }`}
            >
              <div className="font-mono text-[11px] font-semibold text-[#94A3B8]">
                Stage {idx + 1}
              </div>
              <div
                className={`mt-1 font-display text-xs font-bold ${
                  isCurrent ? 'text-[#67E8F9]' : 'text-white'
                }`}
              >
                {stage}
              </div>
            </div>
          );
        })}
      </div>

      {/* Step Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E293B] bg-[#0F172A] p-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setIsPlaying(false);
              setStepIndex(0);
            }}
            className="rounded-lg border border-[#334155] bg-[#1E293B] p-2 text-[#dde2f8] hover:text-white"
            title="Restart"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((p) => Math.max(0, p - 1));
            }}
            disabled={stepIndex === 0}
            className="rounded-lg border border-[#334155] bg-[#1E293B] p-2 text-[#dde2f8] hover:text-white disabled:opacity-40"
            title="Previous step"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6]"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play Trace'}</span>
          </button>
          <button
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((p) => Math.min(activeRecord.inferenceSteps.length - 1, p + 1));
            }}
            disabled={stepIndex >= activeRecord.inferenceSteps.length - 1}
            className="rounded-lg border border-[#334155] bg-[#1E293B] p-2 text-[#dde2f8] hover:text-white disabled:opacity-40"
            title="Next step"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="font-mono text-xs text-[#94A3B8] tabular-nums">
          Step {stepIndex + 1} of {activeRecord.inferenceSteps.length} · Matched{' '}
          <span className="text-[#b4c5ff]">{activeRecord.matchedRules.length}</span> · Fired{' '}
          <span className="text-[#4cd7f6]">{activeRecord.firedRules.length}</span>
        </div>
      </div>

      {/* Main 3-Column Execution Arena */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Step-by-Step Timeline */}
        <div className="space-y-2 rounded-xl border border-[#1E293B] bg-[#0F172A] p-4 xl:col-span-4">
          <h3 className="mb-3 font-display text-sm font-semibold text-white">
            Execution Timeline
          </h3>
          <div className="max-h-[460px] space-y-2 overflow-y-auto pr-1">
            {activeRecord.inferenceSteps.map((step, idx) => {
              const isSelected = idx === stepIndex;
              return (
                <button
                  key={step.stepNumber}
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex(idx);
                  }}
                  className={`w-full rounded-xl border p-3 text-left transition-all ${
                    isSelected
                      ? 'border-[#06B6D4] bg-[#06B6D4]/10'
                      : 'border-[#1E293B] bg-[#080E1D] hover:border-[#334155]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-semibold text-[#4cd7f6]">{step.stage}</span>
                    <span className="font-mono text-[#64748B]">Step {step.stepNumber}</span>
                  </div>
                  <div className="mt-1 text-xs font-medium text-white">{step.title}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Step Detail & Conflict Set */}
        <div className="space-y-5 xl:col-span-8">
          <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-md border border-[#8B5CF6]/60 bg-[#8B5CF6]/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#DDD6FE]">
                {currentStep.stage}
              </span>
              <span className="font-mono text-xs text-[#64748B]">
                Cycle {currentStep.cycle} · Step {currentStep.stepNumber}
              </span>
            </div>

            <h3 className="mt-3 font-display text-base font-bold text-white">
              {currentStep.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#C3C6D7]">
              {currentStep.summary}
            </p>

            {currentStep.matchedRuleIds.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#64748B]">Matched Rules:</span>
                {currentStep.matchedRuleIds.map((rid) => (
                  <span
                    key={rid}
                    className={`rounded-md border px-2 py-0.5 font-mono text-xs ${
                      rid === currentStep.selectedRuleId
                        ? 'border-[#06B6D4] bg-[#06B6D4]/20 font-bold text-[#67E8F9]'
                        : 'border-[#334155] bg-[#1E293B] text-[#94A3B8]'
                    }`}
                  >
                    {rid}
                  </span>
                ))}
              </div>
            )}

            {currentStep.conflictSet && currentStep.conflictSet.length > 0 && (
              <div className="mt-4 space-y-2 rounded-xl border border-[#1E293B] bg-[#080E1D] p-3.5">
                <div className="text-xs font-semibold text-[#d0bcff]">
                  Conflict Resolution Ranking (Priority → Specificity → Certainty)
                </div>
                <div className="space-y-1.5">
                  {currentStep.conflictSet.map((cand) => (
                    <div
                      key={cand.ruleId}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                        cand.selected
                          ? 'border-[#06B6D4]/60 bg-[#06B6D4]/10 text-white'
                          : 'border-[#1E293B] bg-[#0F172A] text-[#94A3B8]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold">{cand.ruleId}</span>
                        <span>{cand.ruleName}</span>
                      </div>
                      <span className="font-mono text-[11px]">{cand.reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentStep.newlyDerivedFacts.length > 0 && (
              <div className="mt-4 space-y-2 rounded-xl border border-[#1E293B] bg-[#080E1D] p-3.5">
                <div className="text-xs font-semibold text-[#4cd7f6]">
                  Newly Asserted Working Memory Facts
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentStep.newlyDerivedFacts.map((fact, idx) => (
                    <span
                      key={idx}
                      className="rounded-lg border border-[#06B6D4]/40 bg-[#06B6D4]/10 px-2.5 py-1 font-mono text-xs text-[#67E8F9]"
                    >
                      {fact.key} = {String(fact.value)} (CF {fact.certainty.toFixed(2)})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Live Working Memory Snapshot Table */}
          <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-display text-sm font-semibold text-white">
                Working Memory Snapshot at Step {currentStep.stepNumber}
              </h4>
              <span className="font-mono text-xs text-[#64748B]">
                {Object.keys(currentStep.workingMemorySnapshot).length} active facts
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(currentStep.workingMemorySnapshot).map(([key, val]) => (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-lg border border-[#1E293B] bg-[#080E1D] px-3 py-2 text-xs"
                >
                  <span className="truncate font-mono text-[#94A3B8]">{key}</span>
                  <span className="ml-2 font-mono font-semibold text-[#dde2f8]">
                    {String(val)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
