import { DEFAULT_PRODUCTION_RULES } from '../engine/defaultRules';
import {
  evaluateLoanApplication,
  evaluateMachineMaintenance,
  evaluateTrafficIntersection,
} from '../engine/domainEvaluators';
import { DecisionRecord, ProductionRule } from '../types/expertSystem';

const RULES_STORAGE_KEY = 'ai_decision_arena_rules_v1';
const HISTORY_STORAGE_KEY = 'ai_decision_arena_history_v2';
const LEGACY_HISTORY_STORAGE_KEY = 'ai_decision_arena_history_v1';

export function loadRules(): ProductionRule[] {
  try {
    const raw = localStorage.getItem(RULES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(DEFAULT_PRODUCTION_RULES));
      return DEFAULT_PRODUCTION_RULES;
    }
    const parsed = JSON.parse(raw) as ProductionRule[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_PRODUCTION_RULES;
    }
    return parsed;
  } catch {
    return DEFAULT_PRODUCTION_RULES;
  }
}

export function saveRules(rules: ProductionRule[]): void {
  try {
    localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(rules));
  } catch {
    // Storage quota exceeded or restricted environment
  }
}

export function resetRulesToDefault(): ProductionRule[] {
  saveRules(DEFAULT_PRODUCTION_RULES);
  return DEFAULT_PRODUCTION_RULES;
}

function buildSeedDecisionHistory(rules: ProductionRule[]): DecisionRecord[] {
  const now = Date.now();
  const hour = 3600 * 1000;
  const day = 24 * hour;

  // Current 7-day window (6 successful diagnoses)
  const sample1 = evaluateLoanApplication(
    {
      monthlyIncome: 8200,
      creditScore: 765,
      employmentType: 'Salaried',
      employmentDurationMonths: 42,
      loanAmount: 180000,
      existingMonthlyEmi: 420,
    },
    rules
  );
  sample1.id = 'DEC-SAMPLE-LN1';
  sample1.timestamp = new Date(now - 4 * day).toISOString();

  const sample2 = evaluateTrafficIntersection(
    {
      northDensity: 28,
      southDensity: 34,
      eastDensity: 84,
      westDensity: 72,
      emergencyPresent: false,
      emergencyDirection: 'North',
    },
    rules
  );
  sample2.id = 'DEC-SAMPLE-TR1';
  sample2.timestamp = new Date(now - 3 * day).toISOString();

  const sample3 = evaluateMachineMaintenance(
    {
      temperature: 84,
      vibration: 5.4,
      productionLoad: 82,
      operatingHours: 4320,
      machineStatus: 'Running',
    },
    rules
  );
  sample3.id = 'DEC-SAMPLE-MM1';
  sample3.timestamp = new Date(now - 2 * day).toISOString();

  const sample4 = evaluateLoanApplication(
    {
      monthlyIncome: 4400,
      creditScore: 635,
      employmentType: 'Contract',
      employmentDurationMonths: 9,
      loanAmount: 115000,
      existingMonthlyEmi: 750,
    },
    rules
  );
  sample4.id = 'DEC-SAMPLE-LN2';
  sample4.timestamp = new Date(now - 1 * day).toISOString();

  const sample5 = evaluateTrafficIntersection(
    {
      northDensity: 54,
      southDensity: 49,
      eastDensity: 38,
      westDensity: 41,
      emergencyPresent: true,
      emergencyDirection: 'West',
    },
    rules
  );
  sample5.id = 'DEC-SAMPLE-TR2';
  sample5.timestamp = new Date(now - 8 * hour).toISOString();

  const sample6 = evaluateMachineMaintenance(
    {
      temperature: 66,
      vibration: 2.1,
      productionLoad: 64,
      operatingHours: 1850,
      machineStatus: 'Running',
    },
    rules
  );
  sample6.id = 'DEC-SAMPLE-MM2';
  sample6.timestamp = new Date(now - 2 * hour).toISOString();

  // Previous 7-day window (8 to 13 days ago — 4 baseline diagnoses for week-over-week analytics)
  const prev1 = evaluateLoanApplication(
    {
      monthlyIncome: 6900,
      creditScore: 730,
      employmentType: 'Government',
      employmentDurationMonths: 36,
      loanAmount: 140000,
      existingMonthlyEmi: 310,
    },
    rules
  );
  prev1.id = 'DEC-SAMPLE-PREV1';
  prev1.timestamp = new Date(now - 8 * day).toISOString();

  const prev2 = evaluateTrafficIntersection(
    {
      northDensity: 78,
      southDensity: 70,
      eastDensity: 35,
      westDensity: 40,
      emergencyPresent: false,
      emergencyDirection: 'North',
    },
    rules
  );
  prev2.id = 'DEC-SAMPLE-PREV2';
  prev2.timestamp = new Date(now - 10 * day).toISOString();

  const prev3 = evaluateMachineMaintenance(
    {
      temperature: 98,
      vibration: 7.9,
      productionLoad: 94,
      operatingHours: 5400,
      machineStatus: 'Degraded',
    },
    rules
  );
  prev3.id = 'DEC-SAMPLE-PREV3';
  prev3.timestamp = new Date(now - 11 * day).toISOString();

  const prev4 = evaluateLoanApplication(
    {
      monthlyIncome: 3800,
      creditScore: 560,
      employmentType: 'Contract',
      employmentDurationMonths: 7,
      loanAmount: 120000,
      existingMonthlyEmi: 900,
    },
    rules
  );
  prev4.id = 'DEC-SAMPLE-PREV4';
  prev4.timestamp = new Date(now - 13 * day).toISOString();

  return [sample6, sample5, sample4, sample3, sample2, sample1, prev1, prev2, prev3, prev4];
}

export function loadDecisionHistory(rules: ProductionRule[]): DecisionRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) {
      const seeded = buildSeedDecisionHistory(rules);
      // Preserve any custom user-run decisions from v1 if present
      const legacyRaw = localStorage.getItem(LEGACY_HISTORY_STORAGE_KEY);
      if (legacyRaw) {
        try {
          const legacyParsed = JSON.parse(legacyRaw) as DecisionRecord[];
          if (Array.isArray(legacyParsed)) {
            const customRuns = legacyParsed.filter((r) => !r.id.startsWith('DEC-SAMPLE-'));
            const merged = [...customRuns, ...seeded];
            localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(merged));
            return merged;
          }
        } catch {
          // Ignore malformed legacy data
        }
      }
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as DecisionRecord[];
    if (!Array.isArray(parsed)) {
      const seeded = buildSeedDecisionHistory(rules);
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed;
  } catch {
    return buildSeedDecisionHistory(rules);
  }
}

export function saveDecisionHistory(history: DecisionRecord[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Ignore quota errors
  }
}

export function resetDecisionHistory(rules: ProductionRule[]): DecisionRecord[] {
  const seeded = buildSeedDecisionHistory(rules);
  saveDecisionHistory(seeded);
  return seeded;
}
