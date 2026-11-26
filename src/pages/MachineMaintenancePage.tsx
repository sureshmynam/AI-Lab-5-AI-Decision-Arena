import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  FileDown,
  Play,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { CircularGauge } from '../components/Common/CircularGauge';
import { RuleTraceCard } from '../components/Common/RuleTraceCard';
import { validateMaintenanceInputs } from '../engine/domainEvaluators';
import { runMaintenanceAnalysisWithFallback } from '../services/apiService';
import { DecisionRecord, MaintenanceInputs, ProductionRule } from '../types/expertSystem';

interface MachineMaintenancePageProps {
  rules: ProductionRule[];
  onDecisionCreated: (record: DecisionRecord) => void;
  onInspectTrace: (record: DecisionRecord) => void;
  onOpenReport: (record: DecisionRecord) => void;
}

const MAINTENANCE_PRESETS: { label: string; data: MaintenanceInputs }[] = [
  {
    label: 'Nominal Operation',
    data: {
      temperature: 64,
      vibration: 2.2,
      productionLoad: 68,
      operatingHours: 2100,
      machineStatus: 'Running',
    },
  },
  {
    label: 'Bearing Wear Warning',
    data: {
      temperature: 83,
      vibration: 5.6,
      productionLoad: 81,
      operatingHours: 4650,
      machineStatus: 'Peak Load',
    },
  },
  {
    label: 'Critical Overheat',
    data: {
      temperature: 102,
      vibration: 8.4,
      productionLoad: 96,
      operatingHours: 5840,
      machineStatus: 'Degraded',
    },
  },
];

export const MachineMaintenancePage: React.FC<MachineMaintenancePageProps> = ({
  rules,
  onDecisionCreated,
  onInspectTrace,
  onOpenReport,
}) => {
  const [inputs, setInputs] = useState<MaintenanceInputs>(MAINTENANCE_PRESETS[0].data);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DecisionRecord | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateMaintenanceInputs(inputs);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setIsRunning(true);
    try {
      const record = await runMaintenanceAnalysisWithFallback(inputs, rules);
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
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6]/20 text-[#d0bcff]">
            <Wrench className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Machine Maintenance Expert System
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Predictive fault diagnostics evaluating thermal stress, ISO 10816 vibration bands, and torque load.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#64748B]">Preset:</span>
          {MAINTENANCE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setInputs(preset.data);
                setError(null);
              }}
              className="rounded-lg border border-[#334155] bg-[#1E293B] px-3 py-1.5 text-xs font-medium text-[#dde2f8] transition-colors hover:border-[#8B5CF6] hover:text-white"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Telemetry Gauges */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <CircularGauge
          label="Machine Temperature"
          value={inputs.temperature}
          max={140}
          unit="°C"
          warningThreshold={78}
          criticalThreshold={95}
          subtitle="Warning >= 78°C · Critical >= 95°C"
        />
        <CircularGauge
          label="Vibration Level"
          value={inputs.vibration}
          max={15}
          unit="mm/s"
          warningThreshold={4.5}
          criticalThreshold={7.5}
          subtitle="Warning >= 4.5 · Critical >= 7.5 mm/s"
        />
        <CircularGauge
          label="Production Load"
          value={inputs.productionLoad}
          max={120}
          unit="%"
          warningThreshold={85}
          criticalThreshold={95}
          subtitle="Rated torque ceiling: 90%"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Telemetry Form */}
        <form
          onSubmit={handleAnalyze}
          className="space-y-4 rounded-xl border border-[#1E293B] bg-[#0F172A] p-5 xl:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-[#1E293B] pb-3">
            <h3 className="font-display text-base font-semibold text-white">
              Sensor Input Controls
            </h3>
            <span className="font-mono text-xs text-[#64748B]">PLC / SCADA Input</span>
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
                Temperature (°C)
              </label>
              <input
                type="number"
                step={0.5}
                value={inputs.temperature}
                onChange={(e) => setInputs({ ...inputs, temperature: Number(e.target.value) })}
                className="w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 font-mono text-sm text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Vibration (mm/s)
              </label>
              <input
                type="number"
                step={0.1}
                min={0}
                value={inputs.vibration}
                onChange={(e) => setInputs({ ...inputs, vibration: Number(e.target.value) })}
                className="w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 font-mono text-sm text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Production Load (%)
              </label>
              <input
                type="number"
                min={0}
                max={120}
                value={inputs.productionLoad}
                onChange={(e) =>
                  setInputs({ ...inputs, productionLoad: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 font-mono text-sm text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Operating Hours
              </label>
              <input
                type="number"
                min={0}
                step={50}
                value={inputs.operatingHours}
                onChange={(e) =>
                  setInputs({ ...inputs, operatingHours: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 font-mono text-sm text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Machine Controller Status
            </label>
            <select
              value={inputs.machineStatus}
              onChange={(e) =>
                setInputs({
                  ...inputs,
                  machineStatus: e.target.value as MaintenanceInputs['machineStatus'],
                })
              }
              className="w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
            >
              <option value="Running">Running</option>
              <option value="Idle">Idle</option>
              <option value="Peak Load">Peak Load</option>
              <option value="Degraded">Degraded</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isRunning}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition-all hover:bg-[#3B82F6] disabled:opacity-60"
          >
            <Play className="h-4 w-4" />
            <span>{isRunning ? 'Diagnosing Faults...' : 'Analyze Machine Health'}</span>
          </button>
        </form>

        {/* Right Diagnosis Panel */}
        <div className="space-y-5 xl:col-span-7">
          {!result ? (
            <div className="flex h-full min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-[#334155] bg-[#0F172A]/60 p-8 text-center">
              <Wrench className="h-10 w-10 text-[#d0bcff]/60" />
              <h3 className="mt-4 font-display text-base font-semibold text-white">
                Diagnostic Engine Standing By
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-[#94A3B8]">
                Adjust telemetry inputs or load a fault preset and click Analyze Machine Health to detect faults and generate corrective actions.
              </p>
            </div>
          ) : (
            <>
              <div
                className={`rounded-xl border p-5 ${
                  result.conclusion.status === 'Normal'
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : result.conclusion.status === 'Warning'
                      ? 'border-amber-500/40 bg-amber-500/10'
                      : 'border-red-500/40 bg-red-500/10'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    {result.conclusion.status === 'Normal' ? (
                      <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
                    ) : result.conclusion.status === 'Warning' ? (
                      <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-400" />
                    ) : (
                      <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-red-400" />
                    )}
                    <div>
                      <div className="text-xs font-medium text-[#94A3B8]">
                        Health Index {result.conclusion.score}/100 · Confidence{' '}
                        {result.conclusion.confidence}% · Fault:{' '}
                        {String(result.conclusion.metadata?.detectedFault)}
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

              <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-4">
                <h4 className="mb-2.5 font-display text-sm font-semibold text-white">
                  Corrective Maintenance Actions
                </h4>
                <ul className="space-y-2 text-xs leading-relaxed text-[#C3C6D7]">
                  {result.conclusion.recommendations.map((rec, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="font-mono text-[#4cd7f6]">{i + 1}.</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-display text-sm font-semibold text-white">
                  Executed Production Rules ({result.firedRules.length})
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
