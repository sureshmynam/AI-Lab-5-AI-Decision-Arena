import {
  evaluateLoanApplication,
  evaluateMachineMaintenance,
  evaluateTrafficIntersection,
} from '../engine/domainEvaluators';
import {
  DecisionRecord,
  LoanInputs,
  MaintenanceInputs,
  ProductionRule,
  TrafficInputs,
} from '../types/expertSystem';

const FLASK_BASE_URL = import.meta.env.VITE_FLASK_API_URL || '';

export async function runLoanAnalysisWithFallback(
  inputs: LoanInputs,
  rules: ProductionRule[]
): Promise<DecisionRecord> {
  if (FLASK_BASE_URL) {
    try {
      const res = await fetch(`${FLASK_BASE_URL}/api/evaluate/loan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs, rules }),
      });
      if (res.ok) {
        return (await res.json()) as DecisionRecord;
      }
    } catch {
      // Fallback cleanly to deterministic local TypeScript engine
    }
  }
  return evaluateLoanApplication(inputs, rules);
}

export async function runTrafficAnalysisWithFallback(
  inputs: TrafficInputs,
  rules: ProductionRule[]
): Promise<DecisionRecord> {
  if (FLASK_BASE_URL) {
    try {
      const res = await fetch(`${FLASK_BASE_URL}/api/evaluate/traffic`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs, rules }),
      });
      if (res.ok) {
        return (await res.json()) as DecisionRecord;
      }
    } catch {
      // Fallback cleanly to deterministic local TypeScript engine
    }
  }
  return evaluateTrafficIntersection(inputs, rules);
}

export async function runMaintenanceAnalysisWithFallback(
  inputs: MaintenanceInputs,
  rules: ProductionRule[]
): Promise<DecisionRecord> {
  if (FLASK_BASE_URL) {
    try {
      const res = await fetch(`${FLASK_BASE_URL}/api/evaluate/maintenance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs, rules }),
      });
      if (res.ok) {
        return (await res.json()) as DecisionRecord;
      }
    } catch {
      // Fallback cleanly to deterministic local TypeScript engine
    }
  }
  return evaluateMachineMaintenance(inputs, rules);
}
