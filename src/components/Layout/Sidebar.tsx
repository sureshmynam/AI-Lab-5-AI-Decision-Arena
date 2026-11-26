import React from 'react';
import {
  Activity,
  BookOpen,
  Cpu,
  FileText,
  History,
  Landmark,
  LayoutDashboard,
  TrafficCone,
  Wrench,
  X,
} from 'lucide-react';
import { PageId } from '../../types/expertSystem';

interface SidebarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  activeRulesCount: number;
  totalDecisionsCount: number;
}

interface NavGroup {
  title: string;
  items: {
    id: PageId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'Expert Systems',
    items: [
      { id: 'loan', label: 'Loan Eligibility', icon: Landmark },
      { id: 'traffic', label: 'Traffic Signal', icon: TrafficCone },
      { id: 'maintenance', label: 'Machine Maintenance', icon: Wrench },
    ],
  },
  {
    title: 'Knowledge & Engine',
    items: [
      { id: 'rules', label: 'Rule Base', icon: BookOpen },
      { id: 'inference', label: 'Inference Engine', icon: Cpu },
    ],
  },
  {
    title: 'Audit & Exports',
    items: [
      { id: 'history', label: 'Decision History', icon: History },
      { id: 'reports', label: 'Reports', icon: FileText },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  activeRulesCount,
  totalDecisionsCount,
}) => {
  const handleSelect = (page: PageId) => {
    onNavigate(page);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-[#1E293B] bg-[#080E1D] transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-[#1E293B] px-5 py-4">
          <button
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-lg"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#06B6D4] text-white shadow-[0_0_16px_rgba(37,99,235,0.45)]">
              <Activity className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm font-bold tracking-tight text-white whitespace-nowrap">
                AI Decision Arena
              </div>
              <div className="truncate text-[11px] text-[#94A3B8]">
                Rule-Based Expert System
              </div>
            </div>
          </button>

          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1E293B] hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Primary">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <div className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-[#64748B]">
                {group.title}
              </div>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => handleSelect(item.id)}
                        className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all whitespace-nowrap ${
                          isActive
                            ? 'bg-[#2563EB]/15 text-white border border-[#2563EB]/50 shadow-[0_0_16px_rgba(37,99,235,0.18)]'
                            : 'border border-transparent text-[#94A3B8] hover:bg-[#151b2b] hover:text-[#dde2f8]'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={`h-4 w-4 shrink-0 transition-colors ${
                              isActive
                                ? 'text-[#4cd7f6]'
                                : 'text-[#64748B] group-hover:text-[#94A3B8]'
                            }`}
                          />
                          <span>{item.label}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer Knowledge Summary */}
        <div className="border-t border-[#1E293B] p-4">
          <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-3.5">
            <div className="text-xs font-semibold text-white">Engine Knowledge State</div>
            <div className="mt-2 flex items-center justify-between text-xs text-[#94A3B8]">
              <span>Active Rules</span>
              <span className="font-mono font-semibold tabular-nums text-[#4cd7f6]">
                {activeRulesCount}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-[#94A3B8]">
              <span>Logged Decisions</span>
              <span className="font-mono font-semibold tabular-nums text-[#b4c5ff]">
                {totalDecisionsCount}
              </span>
            </div>
            <p className="mt-2.5 border-t border-[#1E293B] pt-2 text-[11px] text-[#64748B]">
              Think Smart. Decide Better. Explain Everything.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
