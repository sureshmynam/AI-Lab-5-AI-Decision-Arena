export type ExpertSystemDomain = 'loan' | 'traffic' | 'maintenance';

export type PageId =
  | 'dashboard'
  | 'loan'
  | 'traffic'
  | 'maintenance'
  | 'rules'
  | 'inference'
  | 'history'
  | 'reports';

export type ConditionOperator = '==' | '!=' | '>' | '>=' | '<' | '<=' | 'in';

export type FactValue = string | number | boolean;

export interface RuleCondition {
  fact: string;
  operator: ConditionOperator;
  value: FactValue | FactValue[];
}

export interface RuleAction {
  fact: string;
  value: FactValue;
  description: string;
}

export interface ProductionRule {
  id: string;
  name: string;
  domain: ExpertSystemDomain;
  category: string;
  description: string;
  conditions: RuleCondition[];
  actions: RuleAction[];
  priority: number; // Higher executes earlier during conflict resolution (1-100)
  certaintyFactor: number; // 0.0 - 1.0
  enabled: boolean;
}

export interface WorkingMemoryFact {
  key: string;
  value: FactValue;
  source: 'input' | 'derived';
  certainty: number;
  derivedByRuleId?: string;
}

export interface ConflictCandidate {
  ruleId: string;
  ruleName: string;
  priority: number;
  specificity: number;
  certaintyFactor: number;
  selected: boolean;
  reason: string;
}

export type InferenceStage =
  | 'Working Memory'
  | 'Rule Matching'
  | 'Conflict Resolution'
  | 'Rule Firing'
  | 'Knowledge Update'
  | 'Final Conclusion';

export interface InferenceStep {
  stepNumber: number;
  cycle: number;
  stage: InferenceStage;
  title: string;
  summary: string;
  matchedRuleIds: string[];
  selectedRuleId?: string;
  conflictSet?: ConflictCandidate[];
  newlyDerivedFacts: {
    key: string;
    value: FactValue;
    certainty: number;
  }[];
  workingMemorySnapshot: Record<string, FactValue>;
}

export interface FiredRuleRecord {
  ruleId: string;
  ruleName: string;
  priority: number;
  specificity: number;
  certaintyFactor: number;
  combinedCertainty: number;
  explanation: string;
  derivedFacts: string[];
  cycle: number;
}

export interface DecisionConclusion {
  status: string;
  label: string;
  severity: 'success' | 'warning' | 'danger';
  summary: string;
  score?: number;
  confidence: number; // Deterministic percentage 0-100 computed from fired rules CFs
  primaryAction?: string;
  recommendations: string[];
  fairnessNotes?: string[];
  metadata?: Record<string, FactValue>;
}

export interface DecisionRecord {
  id: string;
  timestamp: string;
  domain: ExpertSystemDomain;
  title: string;
  inputs: Record<string, FactValue>;
  initialFacts: WorkingMemoryFact[];
  finalFacts: WorkingMemoryFact[];
  matchedRules: string[];
  firedRules: FiredRuleRecord[];
  inferenceSteps: InferenceStep[];
  conclusion: DecisionConclusion;
  executionTimeMs: number;
}

export interface LoanInputs {
  monthlyIncome: number;
  creditScore: number;
  employmentType: 'Salaried' | 'Self-Employed' | 'Government' | 'Contract' | 'Unemployed';
  employmentDurationMonths: number;
  loanAmount: number;
  existingMonthlyEmi: number;
}

export interface TrafficInputs {
  northDensity: number;
  southDensity: number;
  eastDensity: number;
  westDensity: number;
  emergencyPresent: boolean;
  emergencyDirection: 'North' | 'South' | 'East' | 'West';
}

export interface MaintenanceInputs {
  temperature: number;
  vibration: number;
  productionLoad: number;
  operatingHours: number;
  machineStatus: 'Running' | 'Idle' | 'Peak Load' | 'Degraded';
}
