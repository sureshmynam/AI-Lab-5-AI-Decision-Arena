import React, { useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Landmark,
  Layers,
  Minus,
  ShieldCheck,
  TrafficCone,
  TrendingDown,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DecisionRecord, ExpertSystemDomain, PageId, ProductionRule } from '../types/expertSystem';

interface DashboardPageProps {
  history: DecisionRecord[];
  rules: ProductionRule[];
  onNavigate: (page: PageId) => void;
  onSelectDecisionForTrace: (record: DecisionRecord) => void;
  onSelectDecisionForReport: (record: DecisionRecord) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  history,
  rules,
  onNavigate,
  onSelectDecisionForTrace,
  onSelectDecisionForReport,
}) => {
  const stats = useMemo(() => {
    const totalDecisions = history.length;
    const rulesExecuted = history.reduce((sum, rec) => sum + rec.firedRules.length, 0);
    const successfulDiagnoses = history.filter(
      (rec) => rec.firedRules.length > 0 && rec.conclusion.confidence >= 60
    ).length;
    const avgConfidence =
      totalDecisions > 0
        ? Math.round(
            history.reduce((sum, rec) => sum + rec.conclusion.confidence, 0) / totalDecisions
          )
        : 0;

    const now = Date.now();
    const weekMs = 7 * 24 * 3600 * 1000;
    const currentWeekStart = now - weekMs;
    const prevWeekStart = now - 2 * weekMs;

    const isSuccessful = (rec: DecisionRecord) =>
      rec.firedRules.length > 0 && rec.conclusion.confidence >= 60;

    const currentWeekRecords = history.filter((rec) => {
      const ts = new Date(rec.timestamp).getTime();
      return ts >= currentWeekStart && ts <= now;
    });
    const prevWeekRecords = history.filter((rec) => {
      const ts = new Date(rec.timestamp).getTime();
      return ts >= prevWeekStart && ts < currentWeekStart;
    });

    const currentWeekSuccess = currentWeekRecords.filter(isSuccessful).length;
    const prevWeekSuccess = prevWeekRecords.filter(isSuccessful).length;

    let weeklyTrendPercent = 0;
    let hasPrevBaseline = true;
    if (prevWeekSuccess > 0) {
      weeklyTrendPercent = Number(
        (((currentWeekSuccess - prevWeekSuccess) / prevWeekSuccess) * 100).toFixed(1)
      );
    } else if (currentWeekSuccess > 0) {
      hasPrevBaseline = false;
      weeklyTrendPercent = 100;
    }

    const currentWeekRate =
      currentWeekRecords.length > 0
        ? Math.round((currentWeekSuccess / currentWeekRecords.length) * 100)
        : 0;
    const prevWeekRate =
      prevWeekRecords.length > 0
        ? Math.round((prevWeekSuccess / prevWeekRecords.length) * 100)
        : 0;

    const domainWeeklyBreakdown = (['loan', 'traffic', 'maintenance'] as ExpertSystemDomain[]).map(
      (domain) => {
        const cur = currentWeekRecords.filter(
          (rec) => rec.domain === domain && isSuccessful(rec)
        ).length;
        const prev = prevWeekRecords.filter(
          (rec) => rec.domain === domain && isSuccessful(rec)
        ).length;
        const delta = cur - prev;
        return {
          domain,
          label:
            domain === 'loan'
              ? 'Loan Eligibility'
              : domain === 'traffic'
                ? 'Traffic Control'
                : 'Machine Maintenance',
          current: cur,
          previous: prev,
          delta,
        };
      }
    );

    return {
      totalDecisions,
      rulesExecuted,
      successfulDiagnoses,
      avgConfidence,
      currentWeekSuccess,
      prevWeekSuccess,
      currentWeekTotal: currentWeekRecords.length,
      prevWeekTotal: prevWeekRecords.length,
      currentWeekRate,
      prevWeekRate,
      weeklyTrendPercent,
      hasPrevBaseline,
      domainWeeklyBreakdown,
    };
  }, [history]);

  const activityChartData = useMemo(() => {
    const chronological = [...history].slice(0, 10).reverse();
    return chronological.map((rec, idx) => ({
      name: `#${idx + 1} ${rec.domain.slice(0, 3).toUpperCase()}`,
      confidence: rec.conclusion.confidence,
      rulesFired: rec.firedRules.length,
      date: new Date(rec.timestamp).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
    }));
  }, [history]);

  const domainBreakdownData = useMemo(() => {
    const counts: Record<ExpertSystemDomain, { total: number; avgConf: number; confSum: number }> = {
      loan: { total: 0, avgConf: 0, confSum: 0 },
      traffic: { total: 0, avgConf: 0, confSum: 0 },
      maintenance: { total: 0, avgConf: 0, confSum: 0 },
    };
    history.forEach((h) => {
      counts[h.domain].total += 1;
      counts[h.domain].confSum += h.conclusion.confidence;
    });
    return [
      {
        domain: 'Loan Advisor',
        decisions: counts.loan.total,
        avgConfidence: counts.loan.total ? Math.round(counts.loan.confSum / counts.loan.total) : 0,
      },
      {
        domain: 'Traffic Control',
        decisions: counts.traffic.total,
        avgConfidence: counts.traffic.total
          ? Math.round(counts.traffic.confSum / counts.traffic.total)
          : 0,
      },
      {
        domain: 'Maintenance',
        decisions: counts.maintenance.total,
        avgConfidence: counts.maintenance.total
          ? Math.round(counts.maintenance.confSum / counts.maintenance.total)
          : 0,
      },
    ];
  }, [history]);

  const expertCards: {
    domain: ExpertSystemDomain;
    page: PageId;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    accentText: string;
    accentBorder: string;
  }[] = [
    {
      domain: 'loan',
      page: 'loan',
      title: 'Loan Eligibility Advisor',
      subtitle: 'Evaluates DTI, credit score tiers, and employment stability via financial rules.',
      icon: Landmark,
      accentText: 'text-[#4cd7f6]',
      accentBorder: 'hover:border-[#06B6D4]/60',
    },
    {
      domain: 'traffic',
      page: 'traffic',
      title: 'Traffic Signal Decision System',
      subtitle: '4-way intersection optimizer with emergency vehicle preemption priority.',
      icon: TrafficCone,
      accentText: 'text-[#b4c5ff]',
      accentBorder: 'hover:border-[#3B82F6]/60',
    },
    {
      domain: 'maintenance',
      page: 'maintenance',
      title: 'Machine Maintenance System',
      subtitle: 'Detects thermal runaway, ISO vibration faults, and overload risks.',
      icon: Wrench,
      accentText: 'text-[#d0bcff]',
      accentBorder: 'hover:border-[#8B5CF6]/60',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#1E293B] bg-gradient-to-r from-[#0F172A] via-[#151b2b] to-[#0F172A] p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#4cd7f6]">
            Deterministic Forward-Chaining Architecture
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            AI Decision Arena
          </h2>
          <p className="max-w-2xl text-sm text-[#94A3B8]">
            Think Smart. Decide Better. Explain Everything. Select an expert domain below or inspect
            every rule firing inside the forward-chaining engine.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={() => onNavigate('inference')}
            className="inline-flex items-center gap-2 rounded-xl border border-[#334155] bg-[#1E293B] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#8B5CF6] hover:bg-[#242a3a] whitespace-nowrap"
          >
            <Cpu className="h-4 w-4 text-[#d0bcff]" />
            <span>Open Inference Engine</span>
          </button>
          <button
            onClick={() => onNavigate('rules')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition-all hover:bg-[#3B82F6] whitespace-nowrap"
          >
            <span>Explore Rule Base</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* KPI Metrics Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#94A3B8]">Total Decisions</span>
            <Activity className="h-4 w-4 text-[#4cd7f6]" />
          </div>
          <div className="mt-3 font-mono text-3xl font-bold tabular-nums text-white">
            {stats.totalDecisions}
          </div>
          <p className="mt-1 text-xs text-[#64748B]">Persisted in local JSON archive</p>
        </div>

        <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#94A3B8]">Rules Executed</span>
            <Layers className="h-4 w-4 text-[#3B82F6]" />
          </div>
          <div className="mt-3 font-mono text-3xl font-bold tabular-nums text-white">
            {stats.rulesExecuted}
          </div>
          <p className="mt-1 text-xs text-[#64748B]">
            Across {rules.filter((r) => r.enabled).length} active production rules
          </p>
        </div>

        <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#94A3B8]">Successful Diagnoses</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-3 font-mono text-3xl font-bold tabular-nums text-white">
            {stats.successfulDiagnoses}
          </div>
          <p className="mt-1 text-xs text-[#64748B]">
            {stats.totalDecisions > 0
              ? `${Math.round((stats.successfulDiagnoses / stats.totalDecisions) * 100)}% verified resolution rate`
              : 'No runs yet'}
          </p>
        </div>

        <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#94A3B8]">Average Confidence</span>
            <ShieldCheck className="h-4 w-4 text-[#d0bcff]" />
          </div>
          <div className="mt-3 font-mono text-3xl font-bold tabular-nums text-[#4cd7f6]">
            {stats.avgConfidence}%
          </div>
          <p className="mt-1 text-xs text-[#64748B]">Computed via MYCIN Certainty Factors</p>
        </div>
      </section>

      {/* Weekly Successful Diagnoses Trend Panel */}
      <section className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          {/* Left: Primary Weekly Trend Figure */}
          <div className="space-y-2 lg:col-span-4 lg:border-r lg:border-[#1E293B] lg:pr-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#94A3B8]">
                Successful Diagnoses Weekly Trend
              </span>
              {stats.weeklyTrendPercent > 0 ? (
                <TrendingUp className="h-4 w-4 text-emerald-400" />
              ) : stats.weeklyTrendPercent < 0 ? (
                <TrendingDown className="h-4 w-4 text-red-400" />
              ) : (
                <Minus className="h-4 w-4 text-[#94A3B8]" />
              )}
            </div>

            <div className="flex items-baseline gap-3">
              <span
                className={`font-mono text-3xl font-bold tabular-nums ${
                  stats.weeklyTrendPercent > 0
                    ? 'text-emerald-400'
                    : stats.weeklyTrendPercent < 0
                      ? 'text-red-400'
                      : 'text-[#dde2f8]'
                }`}
              >
                {stats.weeklyTrendPercent > 0 ? '+' : ''}
                {stats.weeklyTrendPercent}%
              </span>
              <span className="text-xs font-medium text-[#C3C6D7]">
                {!stats.hasPrevBaseline
                  ? 'New activity vs. 0 prior week'
                  : stats.weeklyTrendPercent > 0
                    ? 'Increase vs. previous week'
                    : stats.weeklyTrendPercent < 0
                      ? 'Decrease vs. previous week'
                      : 'No change vs. previous week'}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-[#64748B]">
              Compares verified diagnoses (rules fired &ge; 1 and confidence &ge; 60%) from the past
              7 days against the preceding 7-day window.
            </p>
          </div>

          {/* Center: Current vs Previous Week Comparison */}
          <div className="space-y-3 lg:col-span-4 lg:border-r lg:border-[#1E293B] lg:pr-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-white">Current 7 Days</span>
              <span className="font-mono font-semibold tabular-nums text-[#4cd7f6]">
                {stats.currentWeekSuccess} / {stats.currentWeekTotal} runs ({stats.currentWeekRate}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#1E293B]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(
                      stats.currentWeekSuccess > 0 ? 12 : 0,
                      (stats.currentWeekSuccess /
                        Math.max(1, stats.currentWeekSuccess, stats.prevWeekSuccess)) *
                        100
                    )
                  )}%`,
                }}
              />
            </div>

            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="font-medium text-[#94A3B8]">Previous 7 Days</span>
              <span className="font-mono font-semibold tabular-nums text-[#94A3B8]">
                {stats.prevWeekSuccess} / {stats.prevWeekTotal} runs ({stats.prevWeekRate}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#1E293B]">
              <div
                className="h-full rounded-full bg-[#475569] transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(
                      stats.prevWeekSuccess > 0 ? 12 : 0,
                      (stats.prevWeekSuccess /
                        Math.max(1, stats.currentWeekSuccess, stats.prevWeekSuccess)) *
                        100
                    )
                  )}%`,
                }}
              />
            </div>
          </div>

          {/* Right: Per-Domain Weekly Contribution */}
          <div className="space-y-2.5 lg:col-span-4">
            <div className="text-xs font-medium text-[#94A3B8]">
              Domain Breakdown (This Week vs. Last Week)
            </div>
            <div className="space-y-2">
              {stats.domainWeeklyBreakdown.map((item) => (
                <div
                  key={item.domain}
                  className="flex items-center justify-between border-b border-[#1E293B] pb-1.5 text-xs last:border-0 last:pb-0"
                >
                  <span className="text-[#C3C6D7]">{item.label}</span>
                  <div className="flex items-center gap-3 font-mono tabular-nums">
                    <span className="text-[#94A3B8]">
                      {item.current} vs {item.previous}
                    </span>
                    <span
                      className={`min-w-[36px] text-right font-semibold ${
                        item.delta > 0
                          ? 'text-emerald-400'
                          : item.delta < 0
                            ? 'text-red-400'
                            : 'text-[#64748B]'
                      }`}
                    >
                      {item.delta > 0 ? `+${item.delta}` : item.delta}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Three Expert System Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-white">Expert System Modules</h3>
          <span className="text-xs text-[#64748B]">Select a domain to run live inference</span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {expertCards.map((card) => {
            const Icon = card.icon;
            const domainRuleCount = rules.filter(
              (r) => r.domain === card.domain && r.enabled
            ).length;
            const latestDomainRun = history.find((h) => h.domain === card.domain);

            return (
              <div
                key={card.domain}
                className={`flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#0F172A] p-5 transition-all ${card.accentBorder}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#1E293B] bg-[#151b2b]">
                      <Icon className={`h-5 w-5 ${card.accentText}`} />
                    </div>
                    <span className="font-mono text-xs text-[#94A3B8] tabular-nums">
                      {domainRuleCount} active rules
                    </span>
                  </div>

                  <h4 className="mt-4 font-display text-base font-semibold text-white">
                    {card.title}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">{card.subtitle}</p>
                </div>

                <div className="mt-5 border-t border-[#1E293B] pt-4">
                  <div className="mb-3 flex items-center justify-between text-xs text-[#64748B]">
                    <span>Latest Verdict</span>
                    <span className="font-mono font-medium text-[#dde2f8]">
                      {latestDomainRun ? latestDomainRun.conclusion.label : 'Pending run'}
                    </span>
                  </div>
                  <button
                    onClick={() => onNavigate(card.page)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#334155] bg-[#1E293B] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#2563EB] hover:bg-[#2563EB]"
                  >
                    <span>Open {card.title.split(' ')[0]} Arena</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Analytics Charts */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-5 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Decision Activity & Confidence Trend
              </h3>
              <p className="text-xs text-[#64748B]">
                Confidence estimate (%) across recent forward-chaining executions
              </p>
            </div>
            <span className="font-mono text-xs text-[#4cd7f6]">Last {activityChartData.length} runs</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="confGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#080E1D',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    color: '#dde2f8',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="confidence"
                  name="Confidence (%)"
                  stroke="#06B6D4"
                  strokeWidth={2.5}
                  fill="url(#confGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
          <div className="mb-4">
            <h3 className="font-display text-base font-semibold text-white">
              Decisions by Domain
            </h3>
            <p className="text-xs text-[#64748B]">Volume & mean certainty per expert module</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={domainBreakdownData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="domain" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis allowDecimals={false} stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#080E1D',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    color: '#dde2f8',
                  }}
                />
                <Bar dataKey="decisions" name="Decisions" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Recent Decision History */}
      <section className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Recent Decision History
            </h3>
            <p className="text-xs text-[#64748B]">
              Click any record to inspect its inference trace or generate a PDF report
            </p>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs font-medium text-[#4cd7f6] hover:underline"
          >
            View All History
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#1E293B] text-xs text-[#64748B]">
                <th className="pb-3 font-medium">Decision ID</th>
                <th className="pb-3 font-medium">Expert System</th>
                <th className="pb-3 font-medium">Outcome</th>
                <th className="pb-3 text-right font-medium">Rules Fired</th>
                <th className="pb-3 text-right font-medium">Confidence</th>
                <th className="pb-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]">
              {history.slice(0, 5).map((rec) => {
                const severityClass =
                  rec.conclusion.severity === 'success'
                    ? 'text-emerald-400'
                    : rec.conclusion.severity === 'warning'
                      ? 'text-amber-400'
                      : 'text-red-400';

                return (
                  <tr key={rec.id} className="transition-colors hover:bg-[#151b2b]">
                    <td className="py-3 font-mono text-xs text-[#94A3B8]">{rec.id}</td>
                    <td className="py-3">
                      <div className="font-medium text-white">{rec.title}</div>
                      <div className="text-xs text-[#64748B]">
                        {new Date(rec.timestamp).toLocaleString()}
                      </div>
                    </td>
                    <td className={`py-3 font-medium ${severityClass}`}>{rec.conclusion.label}</td>
                    <td className="py-3 text-right font-mono tabular-nums text-[#dde2f8]">
                      {rec.firedRules.length}
                    </td>
                    <td className="py-3 text-right font-mono font-semibold tabular-nums text-[#4cd7f6]">
                      {rec.conclusion.confidence}%
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => onSelectDecisionForTrace(rec)}
                          className="rounded-lg border border-[#334155] bg-[#1E293B] px-2.5 py-1 text-xs text-[#dde2f8] hover:border-[#8B5CF6] hover:text-white"
                        >
                          Trace
                        </button>
                        <button
                          onClick={() => onSelectDecisionForReport(rec)}
                          className="rounded-lg border border-[#2563EB]/50 bg-[#2563EB]/15 px-2.5 py-1 text-xs font-medium text-[#b4c5ff] hover:bg-[#2563EB] hover:text-white"
                        >
                          Report
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
