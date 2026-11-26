import { useEffect, useState } from 'react';
import { Sidebar } from './components/Layout/Sidebar';
import { TopBar } from './components/Layout/TopBar';
import { DashboardPage } from './pages/DashboardPage';
import { DecisionHistoryPage } from './pages/DecisionHistoryPage';
import { InferenceEnginePage } from './pages/InferenceEnginePage';
import { LoanAdvisorPage } from './pages/LoanAdvisorPage';
import { MachineMaintenancePage } from './pages/MachineMaintenancePage';
import { ReportsPage } from './pages/ReportsPage';
import { RuleBasePage } from './pages/RuleBasePage';
import { TrafficSignalPage } from './pages/TrafficSignalPage';
import {
  loadDecisionHistory,
  loadRules,
  resetDecisionHistory,
  resetRulesToDefault,
  saveDecisionHistory,
  saveRules,
} from './services/storageService';
import { DecisionRecord, PageId, ProductionRule } from './types/expertSystem';

export default function App() {
  const [rules, setRules] = useState<ProductionRule[]>(() => loadRules());
  const [history, setHistory] = useState<DecisionRecord[]>(() =>
    loadDecisionHistory(loadRules())
  );
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [selectedDecision, setSelectedDecision] = useState<DecisionRecord | null>(
    () => history[0] ?? null
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    saveRules(rules);
  }, [rules]);

  useEffect(() => {
    saveDecisionHistory(history);
  }, [history]);

  const handleDecisionCreated = (record: DecisionRecord) => {
    setHistory((prev) => [record, ...prev]);
    setSelectedDecision(record);
  };

  const handleUpdateRules = (updated: ProductionRule[]) => {
    setRules(updated);
  };

  const handleResetRules = () => {
    const defaults = resetRulesToDefault();
    setRules(defaults);
  };

  const handleDeleteRecord = (id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (selectedDecision?.id === id) {
        setSelectedDecision(next[0] ?? null);
      }
      return next;
    });
  };

  const handleResetSamples = () => {
    const restored = resetDecisionHistory(rules);
    setHistory(restored);
    setSelectedDecision(restored[0] ?? null);
  };

  const handleInspectTrace = (record: DecisionRecord) => {
    setSelectedDecision(record);
    setActivePage('inference');
  };

  const handleOpenReport = (record: DecisionRecord) => {
    setSelectedDecision(record);
    setActivePage('reports');
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#dde2f8]">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        activeRulesCount={rules.filter((r) => r.enabled).length}
        totalDecisionsCount={history.length}
      />

      <div className="flex min-h-screen flex-col lg:pl-[264px]">
        <TopBar
          activePage={activePage}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onInspectLatestInference={() => {
            if (!selectedDecision && history[0]) setSelectedDecision(history[0]);
            setActivePage('inference');
          }}
          onExportLatestReport={() => {
            if (!selectedDecision && history[0]) setSelectedDecision(history[0]);
            setActivePage('reports');
          }}
          hasLatestDecision={history.length > 0}
        />

        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 sm:p-6 lg:p-8">
          {activePage === 'dashboard' && (
            <DashboardPage
              history={history}
              rules={rules}
              onNavigate={setActivePage}
              onSelectDecisionForTrace={handleInspectTrace}
              onSelectDecisionForReport={handleOpenReport}
            />
          )}

          {activePage === 'loan' && (
            <LoanAdvisorPage
              rules={rules}
              onDecisionCreated={handleDecisionCreated}
              onInspectTrace={handleInspectTrace}
              onOpenReport={handleOpenReport}
            />
          )}

          {activePage === 'traffic' && (
            <TrafficSignalPage
              rules={rules}
              onDecisionCreated={handleDecisionCreated}
              onInspectTrace={handleInspectTrace}
              onOpenReport={handleOpenReport}
            />
          )}

          {activePage === 'maintenance' && (
            <MachineMaintenancePage
              rules={rules}
              onDecisionCreated={handleDecisionCreated}
              onInspectTrace={handleInspectTrace}
              onOpenReport={handleOpenReport}
            />
          )}

          {activePage === 'rules' && (
            <RuleBasePage
              rules={rules}
              onUpdateRules={handleUpdateRules}
              onResetRules={handleResetRules}
            />
          )}

          {activePage === 'inference' && (
            <InferenceEnginePage
              history={history}
              selectedDecision={selectedDecision}
              onSelectDecision={setSelectedDecision}
            />
          )}

          {activePage === 'history' && (
            <DecisionHistoryPage
              history={history}
              onDeleteRecord={handleDeleteRecord}
              onResetSamples={handleResetSamples}
              onInspectTrace={handleInspectTrace}
              onOpenReport={handleOpenReport}
            />
          )}

          {activePage === 'reports' && (
            <ReportsPage
              history={history}
              selectedDecision={selectedDecision}
              onSelectDecision={setSelectedDecision}
            />
          )}
        </main>
      </div>
    </div>
  );
}
