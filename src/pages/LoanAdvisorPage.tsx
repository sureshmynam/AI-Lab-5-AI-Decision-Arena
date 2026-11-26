import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  FileDown,
  Info,
  Landmark,
  Play,
  Scale,
  XCircle,
} from 'lucide-react';
import { CircularGauge } from '../components/Common/CircularGauge';
import { RuleTraceCard } from '../components/Common/RuleTraceCard';
import { validateLoanInputs } from '../engine/domainEvaluators';
import { runLoanAnalysisWithFallback } from '../services/apiService';
import { DecisionRecord, LoanInputs, ProductionRule } from '../types/expertSystem';

interface LoanAdvisorPageProps {
  rules: ProductionRule[];
  onDecisionCreated: (record: DecisionRecord) => void;
  onInspectTrace: (record: DecisionRecord) => void;
  onOpenReport: (record: DecisionRecord) => void;
}

const LOAN_PRESETS: { label: string; data: LoanInputs }[] = [
  {
    label: 'Prime Applicant',
    data: {
      monthlyIncome: 8500,
      creditScore: 775,
      employmentType: 'Salaried',
      employmentDurationMonths: 48,
      loanAmount: 160000,
      existingMonthlyEmi: 350,
    },
  },
  {
    label: 'Conditional Review',
    data: {
      monthlyIncome: 4600,
      creditScore: 645,
      employmentType: 'Self-Employed',
      employmentDurationMonths: 10,
      loanAmount: 95000,
      existingMonthlyEmi: 520,
    },
  },
  {
    label: 'High Risk Rejection',
    data: {
      monthlyIncome: 3100,
      creditScore: 540,
      employmentType: 'Contract',
      employmentDurationMonths: 6,
      loanAmount: 140000,
      existingMonthlyEmi: 980,
    },
  },
];

export const LoanAdvisorPage: React.FC<LoanAdvisorPageProps> = ({
  rules,
  onDecisionCreated,
  onInspectTrace,
  onOpenReport,
}) => {
  const [inputs, setInputs] = useState<LoanInputs>(LOAN_PRESETS[0].data);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DecisionRecord | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const liveMetrics = useMemo(() => {
    const monthlyRate = 0.085 / 12;
    const term = 60;
    const estEmi =
      inputs.loanAmount > 0
        ? (inputs.loanAmount * monthlyRate * Math.pow(1 + monthlyRate, term)) /
          (Math.pow(1 + monthlyRate, term) - 1)
        : 0;
    const dti =
      inputs.monthlyIncome > 0
        ? ((inputs.existingMonthlyEmi + estEmi) / inputs.monthlyIncome) * 100
        : 0;
    const lti = inputs.monthlyIncome > 0 ? inputs.loanAmount / (inputs.monthlyIncome * 12) : 0;
    return {
      estEmi: Math.round(estEmi),
      dti: Number(dti.toFixed(1)),
      lti: Number(lti.toFixed(2)),
    };
  }, [inputs]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateLoanInputs(inputs);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setIsRunning(true);
    try {
      const record = await runLoanAnalysisWithFallback(inputs, rules);
      setResult(record);
      onDecisionCreated(record);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Presets */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB]/20 text-[#4cd7f6]">
            <Landmark className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Loan Eligibility Expert Advisor
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Evaluates applicant creditworthiness, DTI ratio, and tenure through deterministic IF-THEN underwriting rules.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#64748B]">Load Preset:</span>
          {LOAN_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setInputs(preset.data);
                setError(null);
              }}
              className="rounded-lg border border-[#334155] bg-[#1E293B] px-3 py-1.5 text-xs font-medium text-[#dde2f8] transition-colors hover:border-[#06B6D4] hover:text-white"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Form Panel */}
        <form
          onSubmit={handleAnalyze}
          className="space-y-5 rounded-xl border border-[#1E293B] bg-[#0F172A] p-5 xl:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-[#1E293B] pb-3">
            <h3 className="font-display text-base font-semibold text-white">
              Applicant Financial Parameters
            </h3>
            <span className="font-mono text-xs text-[#64748B]">Working Memory Inputs</span>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Monthly Income (USD)
              </label>
              <input
                type="number"
                min={0}
                step={100}
                value={inputs.monthlyIncome}
                onChange={(e) =>
                  setInputs({ ...inputs, monthlyIncome: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 font-mono text-sm text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Credit Score (300–850)
              </label>
              <input
                type="number"
                min={300}
                max={850}
                value={inputs.creditScore}
                onChange={(e) => setInputs({ ...inputs, creditScore: Number(e.target.value) })}
                className="w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 font-mono text-sm text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Employment Type
              </label>
              <select
                value={inputs.employmentType}
                onChange={(e) =>
                  setInputs({
                    ...inputs,
                    employmentType: e.target.value as LoanInputs['employmentType'],
                  })
                }
                className="w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="Salaried">Salaried</option>
                <option value="Government">Government</option>
                <option value="Self-Employed">Self-Employed</option>
                <option value="Contract">Contract</option>
                <option value="Unemployed">Unemployed</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Employment Duration (Months)
              </label>
              <input
                type="number"
                min={0}
                value={inputs.employmentDurationMonths}
                onChange={(e) =>
                  setInputs({ ...inputs, employmentDurationMonths: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 font-mono text-sm text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Requested Loan Amount (USD)
              </label>
              <input
                type="number"
                min={1000}
                step={1000}
                value={inputs.loanAmount}
                onChange={(e) => setInputs({ ...inputs, loanAmount: Number(e.target.value) })}
                className="w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 font-mono text-sm text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Existing Monthly EMI (USD)
              </label>
              <input
                type="number"
                min={0}
                step={50}
                value={inputs.existingMonthlyEmi}
                onChange={(e) =>
                  setInputs({ ...inputs, existingMonthlyEmi: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 font-mono text-sm text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>

          {/* Live Computed Working Memory Preview */}
          <div className="rounded-xl border border-[#1E293B] bg-[#080E1D] p-4">
            <div className="mb-2 text-xs font-medium text-[#94A3B8]">
              Pre-Computed Derived Facts (60-Mo @ 8.5% APR Reference)
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-[11px] text-[#64748B]">Est. New EMI</div>
                <div className="font-mono text-sm font-semibold tabular-nums text-white">
                  ${liveMetrics.estEmi.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B]">Projected DTI</div>
                <div
                  className={`font-mono text-sm font-semibold tabular-nums ${
                    liveMetrics.dti > 48
                      ? 'text-red-400'
                      : liveMetrics.dti > 35
                        ? 'text-amber-400'
                        : 'text-[#4cd7f6]'
                  }`}
                >
                  {liveMetrics.dti}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B]">Loan / Annual Inc</div>
                <div className="font-mono text-sm font-semibold tabular-nums text-[#b4c5ff]">
                  {liveMetrics.lti}x
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isRunning}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition-all hover:bg-[#3B82F6] hover:shadow-[0_0_25px_rgba(37,99,235,0.5)] disabled:opacity-60"
          >
            <Play className="h-4 w-4" />
            <span>{isRunning ? 'Executing Rules...' : 'Analyze Loan Eligibility'}</span>
          </button>
        </form>

        {/* Right Result Panel */}
        <div className="space-y-5 xl:col-span-7">
          {!result ? (
            <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-[#334155] bg-[#0F172A]/60 p-8 text-center">
              <Landmark className="h-10 w-10 text-[#4cd7f6]/60" />
              <h3 className="mt-4 font-display text-base font-semibold text-white">
                Ready for Forward-Chaining Underwriting
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-[#94A3B8]">
                Adjust the applicant parameters or choose a preset, then click Analyze Loan Eligibility to generate Working Memory facts and execute the rule base.
              </p>
            </div>
          ) : (
            <>
              {/* Decision Verdict Banner */}
              <div
                className={`rounded-xl border p-5 ${
                  result.conclusion.status === 'Approved'
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : result.conclusion.status === 'Conditional'
                      ? 'border-amber-500/40 bg-amber-500/10'
                      : 'border-red-500/40 bg-red-500/10'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    {result.conclusion.status === 'Approved' ? (
                      <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
                    ) : result.conclusion.status === 'Conditional' ? (
                      <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-400" />
                    ) : (
                      <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-red-400" />
                    )}
                    <div>
                      <div className="text-xs font-medium text-[#94A3B8]">
                        {result.id} · {result.firedRules.length} rules fired ·{' '}
                        {result.executionTimeMs} ms
                      </div>
                      <h3 className="mt-0.5 font-display text-xl font-bold text-white">
                        {result.conclusion.label}
                      </h3>
                      <p className="mt-1 text-sm text-[#dde2f8]">{result.conclusion.summary}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onInspectTrace(result)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-white hover:border-[#8B5CF6]"
                    >
                      <Cpu className="h-3.5 w-3.5 text-[#d0bcff]" />
                      <span>Trace</span>
                    </button>
                    <button
                      onClick={() => onOpenReport(result)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#3B82F6]"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      <span>Report</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Score & Confidence Gauges + Working Memory Facts */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <CircularGauge
                  label="Eligibility Score"
                  value={result.conclusion.score ?? 0}
                  max={100}
                  unit="/ 100"
                  warningThreshold={65}
                  criticalThreshold={45}
                  invertThresholds
                  subtitle="Educational composite score"
                />
                <CircularGauge
                  label="Confidence Estimate"
                  value={result.conclusion.confidence}
                  max={100}
                  unit="%"
                  warningThreshold={70}
                  criticalThreshold={55}
                  invertThresholds
                  subtitle="MYCIN certainty aggregate"
                />
                <div className="flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#0F172A] p-4">
                  <div className="text-xs font-medium text-[#94A3B8]">Working Memory Facts</div>
                  <div className="my-2 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Credit Tier</span>
                      <span className="font-mono font-semibold text-white">
                        {String(result.conclusion.metadata?.creditTier)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">DTI Status</span>
                      <span className="font-mono font-semibold text-white">
                        {String(result.conclusion.metadata?.dtiStatus)} (
                        {String(result.conclusion.metadata?.projectedDti)}%)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Employment</span>
                      <span className="font-mono font-semibold text-white">
                        {String(result.conclusion.metadata?.empStability)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Est. EMI</span>
                      <span className="font-mono font-semibold text-[#4cd7f6]">
                        ${String(result.conclusion.metadata?.estimatedNewEmi)}/mo
                      </span>
                    </div>
                  </div>
                  <div className="text-[11px] text-[#64748B]">
                    {result.finalFacts.length} facts asserted in memory
                  </div>
                </div>
              </div>

              {/* Triggered Rules Explanation */}
              <div className="space-y-3">
                <h4 className="font-display text-sm font-semibold text-white">
                  Triggered Production Rules ({result.firedRules.length})
                </h4>
                <div className="space-y-3">
                  {result.firedRules.map((rule, idx) => (
                    <RuleTraceCard key={rule.ruleId} rule={rule} index={idx} />
                  ))}
                </div>
              </div>

              {/* Recommendations & Fairness Notes */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-4">
                  <div className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-white">
                    <Info className="h-4 w-4 text-[#4cd7f6]" />
                    <span>Recommendations</span>
                  </div>
                  <ul className="space-y-2 text-xs leading-relaxed text-[#C3C6D7]">
                    {result.conclusion.recommendations.map((rec, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="font-mono text-[#4cd7f6]">{i + 1}.</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-4">
                  <div className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-white">
                    <Scale className="h-4 w-4 text-[#d0bcff]" />
                    <span>Fairness & Explainability Notes</span>
                  </div>
                  <ul className="space-y-2 text-xs leading-relaxed text-[#C3C6D7]">
                    {result.conclusion.fairnessNotes?.map((note, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="font-mono text-[#d0bcff]">•</span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
