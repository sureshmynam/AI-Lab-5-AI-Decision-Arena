import React, { useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  FileDown,
  Play,
  Siren,
  TrafficCone,
} from 'lucide-react';
import { RuleTraceCard } from '../components/Common/RuleTraceCard';
import { validateTrafficInputs } from '../engine/domainEvaluators';
import { runTrafficAnalysisWithFallback } from '../services/apiService';
import { DecisionRecord, ProductionRule, TrafficInputs } from '../types/expertSystem';

interface TrafficSignalPageProps {
  rules: ProductionRule[];
  onDecisionCreated: (record: DecisionRecord) => void;
  onInspectTrace: (record: DecisionRecord) => void;
  onOpenReport: (record: DecisionRecord) => void;
}

const TRAFFIC_PRESETS: { label: string; data: TrafficInputs }[] = [
  {
    label: 'North-South Rush',
    data: {
      northDensity: 84,
      southDensity: 76,
      eastDensity: 32,
      westDensity: 28,
      emergencyPresent: false,
      emergencyDirection: 'North',
    },
  },
  {
    label: 'East-West Heavy',
    data: {
      northDensity: 24,
      southDensity: 30,
      eastDensity: 88,
      westDensity: 74,
      emergencyPresent: false,
      emergencyDirection: 'East',
    },
  },
  {
    label: 'Ambulance from West',
    data: {
      northDensity: 65,
      southDensity: 60,
      eastDensity: 22,
      westDensity: 45,
      emergencyPresent: true,
      emergencyDirection: 'West',
    },
  },
];

export const TrafficSignalPage: React.FC<TrafficSignalPageProps> = ({
  rules,
  onDecisionCreated,
  onInspectTrace,
  onOpenReport,
}) => {
  const [inputs, setInputs] = useState<TrafficInputs>(TRAFFIC_PRESETS[0].data);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DecisionRecord | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateTrafficInputs(inputs);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setIsRunning(true);
    try {
      const record = await runTrafficAnalysisWithFallback(inputs, rules);
      setResult(record);
      onDecisionCreated(record);
    } finally {
      setIsRunning(false);
    }
  };

  // Determine live signal states for the animated intersection
  const greenDir = result ? String(result.conclusion.metadata?.greenDirection ?? '') : '';
  const isNorthGreen = greenDir === 'North' || greenDir === 'North-South';
  const isSouthGreen = greenDir === 'South' || greenDir === 'North-South';
  const isEastGreen = greenDir === 'East' || greenDir === 'East-West';
  const isWestGreen = greenDir === 'West' || greenDir === 'East-West';

  const SignalHead: React.FC<{ isGreen: boolean; label: string; density: number; emergency?: boolean }> = ({
    isGreen,
    label,
    density,
    emergency,
  }) => (
    <div className="flex flex-col items-center gap-1 rounded-xl border border-[#334155] bg-[#080E1D]/95 px-2.5 py-2 shadow-lg">
      <div className="flex items-center gap-1.5">
        <span
          className={`h-3 w-3 rounded-full transition-all ${
            !isGreen && result
              ? 'bg-red-500 shadow-[0_0_10px_#EF4444]'
              : !result
                ? 'bg-slate-700'
                : 'bg-red-950/60'
          }`}
        />
        <span
          className={`h-3 w-3 rounded-full transition-all ${
            isGreen && result
              ? 'bg-emerald-400 shadow-[0_0_12px_#10B981]'
              : 'bg-emerald-950/50'
          }`}
        />
      </div>
      <div className="font-mono text-[10px] font-semibold text-white">
        {label} · {density}v/m
      </div>
      {emergency && (
        <span className="font-mono text-[10px] font-bold text-amber-400">EMERGENCY</span>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header & Presets */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB]/20 text-[#b4c5ff]">
            <TrafficCone className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Traffic Signal Decision System
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Four-way adaptive signal controller with Priority-100 emergency vehicle preemption rules.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#64748B]">Scenario:</span>
          {TRAFFIC_PRESETS.map((preset) => (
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
        {/* Left Inputs */}
        <form
          onSubmit={handleAnalyze}
          className="space-y-5 rounded-xl border border-[#1E293B] bg-[#0F172A] p-5 xl:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-[#1E293B] pb-3">
            <h3 className="font-display text-base font-semibold text-white">
              Intersection Sensor Telemetry
            </h3>
            <span className="font-mono text-xs text-[#64748B]">vehicles / min</span>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            {(
              [
                ['northDensity', 'North Approach Density'],
                ['southDensity', 'South Approach Density'],
                ['eastDensity', 'East Approach Density'],
                ['westDensity', 'West Approach Density'],
              ] as const
            ).map(([field, label]) => (
              <div key={field} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-medium text-[#C3C6D7]">{label}</label>
                  <span className="font-mono font-semibold tabular-nums text-[#4cd7f6]">
                    {inputs[field]} veh/min
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={inputs[field]}
                  onChange={(e) => setInputs({ ...inputs, [field]: Number(e.target.value) })}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#1E293B] accent-[#06B6D4]"
                />
              </div>
            ))}
          </div>

          {/* Emergency Vehicle Controls */}
          <div className="space-y-3 rounded-xl border border-[#1E293B] bg-[#080E1D] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Siren
                  className={`h-4 w-4 ${
                    inputs.emergencyPresent ? 'text-amber-400' : 'text-[#64748B]'
                  }`}
                />
                <span className="text-sm font-medium text-white">Emergency Vehicle Present</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={inputs.emergencyPresent}
                onClick={() =>
                  setInputs({ ...inputs, emergencyPresent: !inputs.emergencyPresent })
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  inputs.emergencyPresent ? 'bg-amber-500' : 'bg-[#334155]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    inputs.emergencyPresent ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {inputs.emergencyPresent && (
              <div>
                <label className="mb-1.5 block text-xs text-[#94A3B8]">
                  Emergency Vehicle Approach Direction
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['North', 'South', 'East', 'West'] as const).map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => setInputs({ ...inputs, emergencyDirection: dir })}
                      className={`rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                        inputs.emergencyDirection === dir
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-[#334155] bg-[#0F172A] text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      {dir}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isRunning}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition-all hover:bg-[#3B82F6] disabled:opacity-60"
          >
            <Play className="h-4 w-4" />
            <span>{isRunning ? 'Evaluating Intersection...' : 'Run Traffic Analysis'}</span>
          </button>
        </form>

        {/* Right Interactive Intersection + Decision Output */}
        <div className="space-y-5 xl:col-span-7">
          {/* Animated 4-Way Intersection */}
          <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-white">
                  Live 4-Way Intersection Simulation
                </h3>
                <p className="text-xs text-[#64748B]">
                  {result
                    ? `Active Signal: ${greenDir} GREEN (${result.conclusion.metadata?.greenDuration}s)`
                    : 'Run Traffic Analysis to activate deterministic signal phases'}
                </p>
              </div>
              {result && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onInspectTrace(result)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#334155] bg-[#1E293B] px-3 py-1.5 text-xs font-medium text-white hover:border-[#8B5CF6]"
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
              )}
            </div>

            {/* 4-Way Road Grid */}
            <div className="relative mx-auto h-[340px] w-full max-w-[540px] overflow-hidden rounded-2xl border border-[#1E293B] bg-[#080E1D]">
              {/* Vertical Road (North-South) */}
              <div
                className={`absolute inset-y-0 left-1/2 w-28 -translate-x-1/2 border-x border-[#334155] transition-colors duration-300 ${
                  result && (isNorthGreen || isSouthGreen)
                    ? 'bg-emerald-950/25'
                    : 'bg-[#151b2b]'
                }`}
              >
                <div className="mx-auto h-full w-0.5 border-l border-dashed border-[#475569]" />
                {result && (isNorthGreen || isSouthGreen) && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-around py-4">
                    <span className="animate-flow-v h-4 w-2 rounded-sm bg-[#10B981] shadow-[0_0_8px_#10B981]" />
                    <span className="animate-flow-v h-4 w-2 rounded-sm bg-[#4cd7f6] shadow-[0_0_8px_#4cd7f6]" />
                  </div>
                )}
              </div>

              {/* Horizontal Road (East-West) */}
              <div
                className={`absolute inset-x-0 top-1/2 h-28 -translate-y-1/2 border-y border-[#334155] transition-colors duration-300 ${
                  result && (isEastGreen || isWestGreen)
                    ? 'bg-emerald-950/25'
                    : 'bg-[#151b2b]'
                }`}
              >
                <div className="my-auto h-0.5 w-full translate-y-14 border-t border-dashed border-[#475569]" />
                {result && (isEastGreen || isWestGreen) && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-around px-6">
                    <span className="animate-flow-h h-2 w-4 rounded-sm bg-[#10B981] shadow-[0_0_8px_#10B981]" />
                    <span className="animate-flow-h h-2 w-4 rounded-sm bg-[#4cd7f6] shadow-[0_0_8px_#4cd7f6]" />
                  </div>
                )}
              </div>

              {/* Center Junction Box */}
              <div className="absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-lg border border-[#334155] bg-[#0F172A]/95 text-center shadow-xl">
                <span className="text-[10px] font-medium text-[#64748B]">GREEN PHASE</span>
                <span className="mt-0.5 font-display text-xs font-bold text-white">
                  {result ? greenDir : 'Standby'}
                </span>
                {result && (
                  <span className="mt-0.5 font-mono text-[11px] font-semibold text-[#4cd7f6]">
                    {String(result.conclusion.metadata?.greenDuration)}s
                  </span>
                )}
              </div>

              {/* Signal Heads */}
              <div className="absolute left-1/2 top-3 -translate-x-1/2">
                <SignalHead
                  label="N"
                  isGreen={isNorthGreen}
                  density={inputs.northDensity}
                  emergency={inputs.emergencyPresent && inputs.emergencyDirection === 'North'}
                />
              </div>

              <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
                <SignalHead
                  label="S"
                  isGreen={isSouthGreen}
                  density={inputs.southDensity}
                  emergency={inputs.emergencyPresent && inputs.emergencyDirection === 'South'}
                />
              </div>

              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <SignalHead
                  label="E"
                  isGreen={isEastGreen}
                  density={inputs.eastDensity}
                  emergency={inputs.emergencyPresent && inputs.emergencyDirection === 'East'}
                />
              </div>

              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <SignalHead
                  label="W"
                  isGreen={isWestGreen}
                  density={inputs.westDensity}
                  emergency={inputs.emergencyPresent && inputs.emergencyDirection === 'West'}
                />
              </div>
            </div>
          </div>

          {result && (
            <>
              <div
                className={`rounded-xl border p-4 ${
                  inputs.emergencyPresent
                    ? 'border-amber-500/40 bg-amber-500/10'
                    : 'border-emerald-500/40 bg-emerald-500/10'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display text-base font-bold text-white">
                    {result.conclusion.label} · {String(result.conclusion.metadata?.controlMode)}
                  </h4>
                  <span className="font-mono text-xs font-bold text-[#4cd7f6]">
                    Confidence {result.conclusion.confidence}%
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#dde2f8]">{result.conclusion.summary}</p>
              </div>

              <div className="space-y-3">
                <h4 className="font-display text-sm font-semibold text-white">
                  Executed Forward-Chaining Rules ({result.firedRules.length})
                </h4>
                {result.firedRules.map((rule, idx) => (
                  <RuleTraceCard key={rule.ruleId} rule={rule} index={idx} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
