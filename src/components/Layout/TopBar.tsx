import React from 'react';
import { ChevronRight, Cpu, FileDown, Menu } from 'lucide-react';
import { PageId } from '../../types/expertSystem';

interface TopBarProps {
  activePage: PageId;
  onOpenMobileMenu: () => void;
  onInspectLatestInference: () => void;
  onExportLatestReport: () => void;
  hasLatestDecision: boolean;
}

const PAGE_META: Record<PageId, { section: string; title: string }> = {
  dashboard: { section: 'Overview', title: 'Executive Arena Dashboard' },
  loan: { section: 'Expert Systems', title: 'Loan Eligibility Advisor' },
  traffic: { section: 'Expert Systems', title: 'Traffic Signal Decision System' },
  maintenance: { section: 'Expert Systems', title: 'Machine Maintenance System' },
  rules: { section: 'Knowledge Base', title: 'Production Rule Base' },
  inference: { section: 'Reasoning Core', title: 'Forward-Chaining Inference Engine' },
  history: { section: 'Audit Trail', title: 'Decision History' },
  reports: { section: 'Audit & Exports', title: 'Explainable Decision Reports' },
};

export const TopBar: React.FC<TopBarProps> = ({
  activePage,
  onOpenMobileMenu,
  onInspectLatestInference,
  onExportLatestReport,
  hasLatestDecision,
}) => {
  const meta = PAGE_META[activePage];

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#1E293B] bg-[#0B1120]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: Mobile Trigger + Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="rounded-lg border border-[#1E293B] bg-[#0F172A] p-2 text-[#94A3B8] hover:text-white lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-[#64748B] sm:inline whitespace-nowrap">{meta.section}</span>
          <ChevronRight className="hidden h-4 w-4 text-[#434655] sm:inline shrink-0" />
          <h1 className="truncate font-display text-base font-semibold text-white sm:text-lg">
            {meta.title}
          </h1>
        </div>
      </div>

      {/* Right: Functional Workspace Actions */}
      <div className="flex items-center gap-3 shrink-0">
        {hasLatestDecision && activePage !== 'inference' && (
          <button
            onClick={onInspectLatestInference}
            className="hidden items-center gap-2 rounded-xl border border-[#334155] bg-[#1E293B] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-[#8B5CF6] hover:bg-[#242a3a] sm:inline-flex whitespace-nowrap shrink-0"
          >
            <Cpu className="h-3.5 w-3.5 text-[#4cd7f6]" />
            <span>Inspect Trace</span>
          </button>
        )}

        {hasLatestDecision && (
          <button
            onClick={onExportLatestReport}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-[0_0_16px_rgba(37,99,235,0.3)] transition-all hover:bg-[#3B82F6] hover:shadow-[0_0_22px_rgba(37,99,235,0.45)] whitespace-nowrap shrink-0"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>Open Report</span>
          </button>
        )}
      </div>
    </header>
  );
};
