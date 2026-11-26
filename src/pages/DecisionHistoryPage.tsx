import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Cpu,
  Download,
  FileText,
  History,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { DecisionRecord, ExpertSystemDomain } from '../types/expertSystem';
import { exportAllHistoryToJson } from '../utils/exportUtils';

interface DecisionHistoryPageProps {
  history: DecisionRecord[];
  onDeleteRecord: (id: string) => void;
  onResetSamples: () => void;
  onInspectTrace: (record: DecisionRecord) => void;
  onOpenReport: (record: DecisionRecord) => void;
}

export const DecisionHistoryPage: React.FC<DecisionHistoryPageProps> = ({
  history,
  onDeleteRecord,
  onResetSamples,
  onInspectTrace,
  onOpenReport,
}) => {
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState<'all' | ExpertSystemDomain>('all');
  const [expandedId, setExpandedId] = useState<string | null>(history[0]?.id ?? null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return history.filter((rec) => {
      if (domainFilter !== 'all' && rec.domain !== domainFilter) return false;
      if (!q) return true;
      return (
        rec.id.toLowerCase().includes(q) ||
        rec.title.toLowerCase().includes(q) ||
        rec.conclusion.label.toLowerCase().includes(q) ||
        rec.conclusion.summary.toLowerCase().includes(q)
      );
    });
  }, [history, search, domainFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E293B] bg-[#0F172A] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB]/20 text-[#b4c5ff]">
            <History className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Decision History</h2>
            <p className="text-xs text-[#94A3B8]">
              {history.length} archived evaluations stored in persistent local JSON storage.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onResetSamples}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#334155] bg-[#1E293B] px-3.5 py-2 text-xs font-medium text-[#dde2f8] hover:border-[#8B5CF6]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restore Sample Runs</span>
          </button>
          <button
            onClick={() => exportAllHistoryToJson(history)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Archive JSON</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#1E293B] bg-[#0F172A] p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by decision ID, domain, or conclusion..."
            className="w-full rounded-lg border border-[#334155] bg-[#0B1120] py-2 pl-9 pr-3 text-sm text-white placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#080E1D] p-1">
          {(['all', 'loan', 'traffic', 'maintenance'] as const).map((dom) => (
            <button
              key={dom}
              onClick={() => setDomainFilter(dom)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                domainFilter === dom
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              {dom}
            </button>
          ))}
        </div>
      </div>

      {/* Decision List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#334155] bg-[#0F172A] p-10 text-center text-sm text-[#94A3B8]">
          No decision records match your filter criteria.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((rec) => {
            const isExpanded = expandedId === rec.id;
            const severityText =
              rec.conclusion.severity === 'success'
                ? 'text-emerald-400'
                : rec.conclusion.severity === 'warning'
                  ? 'text-amber-400'
                  : 'text-red-400';

            return (
              <div
                key={rec.id}
                className="overflow-hidden rounded-xl border border-[#1E293B] bg-[#0F172A]"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 p-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs">
                      <span className="font-mono text-[#94A3B8]">{rec.id}</span>
                      <span className="text-[#434655]">·</span>
                      <span className="capitalize text-[#4cd7f6]">{rec.domain}</span>
                      <span className="text-[#434655]">·</span>
                      <span className="text-[#64748B]">
                        {new Date(rec.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-sm font-semibold text-white">
                      {rec.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-right">
                      <div className={`text-xs font-bold ${severityText}`}>
                        {rec.conclusion.label}
                      </div>
                      <div className="font-mono text-xs text-[#94A3B8] tabular-nums">
                        Confidence {rec.conclusion.confidence}% · {rec.firedRules.length} rules
                      </div>
                    </div>

                    <button
                      onClick={() => onInspectTrace(rec)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-xs text-white hover:border-[#8B5CF6]"
                    >
                      <Cpu className="h-3.5 w-3.5 text-[#d0bcff]" />
                      <span>Trace</span>
                    </button>

                    <button
                      onClick={() => onOpenReport(rec)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#3B82F6]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Report</span>
                    </button>

                    <button
                      onClick={() => onDeleteRecord(rec.id)}
                      className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-400 hover:bg-red-500/20"
                      title="Delete decision"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                      className="rounded-lg border border-[#334155] bg-[#1E293B] p-1.5 text-[#94A3B8] hover:text-white"
                      aria-label="Toggle details"
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="grid grid-cols-1 gap-4 border-t border-[#1E293B] bg-[#080E1D] p-4 md:grid-cols-3">
                    <div>
                      <div className="mb-2 text-xs font-semibold text-[#94A3B8]">Input Values</div>
                      <div className="space-y-1 text-xs">
                        {Object.entries(rec.inputs).map(([k, v]) => (
                          <div key={k} className="flex justify-between font-mono">
                            <span className="text-[#64748B]">{k}</span>
                            <span className="text-[#dde2f8]">{String(v)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="mb-2 text-xs font-semibold text-[#94A3B8]">
                        Triggered Rules ({rec.firedRules.length})
                      </div>
                      <ul className="space-y-1.5 text-xs">
                        {rec.firedRules.map((fr) => (
                          <li key={fr.ruleId} className="text-[#C3C6D7]">
                            <span className="font-mono font-semibold text-[#d0bcff]">
                              {fr.ruleId}
                            </span>{' '}
                            — {fr.ruleName} (CF {fr.combinedCertainty.toFixed(2)})
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="mb-2 text-xs font-semibold text-[#94A3B8]">
                        Final Conclusion
                      </div>
                      <p className="text-xs leading-relaxed text-[#dde2f8]">
                        {rec.conclusion.summary}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
