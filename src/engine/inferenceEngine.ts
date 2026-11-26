import {
  ConflictCandidate,
  ExpertSystemDomain,
  FactValue,
  FiredRuleRecord,
  InferenceStep,
  ProductionRule,
  RuleCondition,
  WorkingMemoryFact,
} from '../types/expertSystem';

const MAX_INFERENCE_CYCLES = 40;

function evaluateCondition(
  condition: RuleCondition,
  memory: Map<string, WorkingMemoryFact>
): { matched: boolean; factCertainty: number } {
  const factEntry = memory.get(condition.fact);
  if (!factEntry) {
    // Allow != checks against missing facts when checking non-equality to a specific terminal status
    if (condition.operator === '!=') {
      return { matched: true, factCertainty: 1.0 };
    }
    return { matched: false, factCertainty: 0 };
  }

  const actual = factEntry.value;
  const target = condition.value;
  let matched = false;

  switch (condition.operator) {
    case '==':
      matched = actual === target;
      break;
    case '!=':
      matched = actual !== target;
      break;
    case '>':
      matched = typeof actual === 'number' && typeof target === 'number' && actual > target;
      break;
    case '>=':
      matched = typeof actual === 'number' && typeof target === 'number' && actual >= target;
      break;
    case '<':
      matched = typeof actual === 'number' && typeof target === 'number' && actual < target;
      break;
    case '<=':
      matched = typeof actual === 'number' && typeof target === 'number' && actual <= target;
      break;
    case 'in':
      matched = Array.isArray(target) && target.includes(actual);
      break;
    default:
      matched = false;
  }

  return { matched, factCertainty: matched ? factEntry.certainty : 0 };
}

function snapshotMemory(memory: Map<string, WorkingMemoryFact>): Record<string, FactValue> {
  const snapshot: Record<string, FactValue> = {};
  memory.forEach((val, key) => {
    snapshot[key] = val.value;
  });
  return snapshot;
}

export interface ForwardChainOutput {
  initialFacts: WorkingMemoryFact[];
  finalFacts: WorkingMemoryFact[];
  matchedRuleIds: string[];
  firedRules: FiredRuleRecord[];
  inferenceSteps: InferenceStep[];
  workingMemoryMap: Map<string, WorkingMemoryFact>;
  executionTimeMs: number;
}

export function executeForwardChaining(
  domain: ExpertSystemDomain,
  initialInputs: { key: string; value: FactValue }[],
  allRules: ProductionRule[]
): ForwardChainOutput {
  const startTime = performance.now();

  // 1. Working Memory Initialization
  const workingMemory = new Map<string, WorkingMemoryFact>();
  const initialFacts: WorkingMemoryFact[] = initialInputs.map((item) => {
    const fact: WorkingMemoryFact = {
      key: item.key,
      value: item.value,
      source: 'input',
      certainty: 1.0,
    };
    workingMemory.set(item.key, fact);
    return fact;
  });

  const domainRules = allRules.filter((r) => r.domain === domain && r.enabled);
  const firedRegistry = new Set<string>();
  const allMatchedIds = new Set<string>();
  const firedRules: FiredRuleRecord[] = [];
  const inferenceSteps: InferenceStep[] = [];

  let stepCounter = 1;

  inferenceSteps.push({
    stepNumber: stepCounter++,
    cycle: 0,
    stage: 'Working Memory',
    title: 'Initialize Working Memory Facts',
    summary: `Loaded ${initialFacts.length} validated facts into Working Memory for the ${domain.toUpperCase()} domain.`,
    matchedRuleIds: [],
    newlyDerivedFacts: initialFacts.map((f) => ({
      key: f.key,
      value: f.value,
      certainty: f.certainty,
    })),
    workingMemorySnapshot: snapshotMemory(workingMemory),
  });

  // Forward-chaining loop with refraction & cycle limit to guarantee termination
  for (let cycle = 1; cycle <= MAX_INFERENCE_CYCLES; cycle++) {
    // 2. Rule Matching (Agenda Generation)
    const agenda: {
      rule: ProductionRule;
      specificity: number;
      minConditionCertainty: number;
    }[] = [];

    for (const rule of domainRules) {
      // Refraction: prevent redundant firing of already-fired rules
      if (firedRegistry.has(rule.id)) continue;

      let allMatch = true;
      let minCF = 1.0;

      for (const cond of rule.conditions) {
        const res = evaluateCondition(cond, workingMemory);
        if (!res.matched) {
          allMatch = false;
          break;
        }
        if (res.factCertainty < minCF) {
          minCF = res.factCertainty;
        }
      }

      if (allMatch) {
        allMatchedIds.add(rule.id);
        agenda.push({
          rule,
          specificity: rule.conditions.length,
          minConditionCertainty: minCF,
        });
      }
    }

    if (agenda.length === 0) {
      // Fixpoint reached: no new eligible rules match current Working Memory
      break;
    }

    inferenceSteps.push({
      stepNumber: stepCounter++,
      cycle,
      stage: 'Rule Matching',
      title: `Cycle ${cycle}: Pattern Match Against Working Memory`,
      summary: `Evaluated ${domainRules.length - firedRegistry.size} eligible rules; ${agenda.length} rule${agenda.length > 1 ? 's' : ''} satisfied all IF antecedents.`,
      matchedRuleIds: agenda.map((a) => a.rule.id),
      newlyDerivedFacts: [],
      workingMemorySnapshot: snapshotMemory(workingMemory),
    });

    // 3. Conflict Resolution (Priority DESC -> Specificity DESC -> Certainty Factor DESC -> ID ASC)
    agenda.sort((a, b) => {
      if (b.rule.priority !== a.rule.priority) return b.rule.priority - a.rule.priority;
      if (b.specificity !== a.specificity) return b.specificity - a.specificity;
      if (b.rule.certaintyFactor !== a.rule.certaintyFactor)
        return b.rule.certaintyFactor - a.rule.certaintyFactor;
      return a.rule.id.localeCompare(b.rule.id);
    });

    const winner = agenda[0];
    const conflictSet: ConflictCandidate[] = agenda.map((item, idx) => ({
      ruleId: item.rule.id,
      ruleName: item.rule.name,
      priority: item.rule.priority,
      specificity: item.specificity,
      certaintyFactor: item.rule.certaintyFactor,
      selected: idx === 0,
      reason:
        idx === 0
          ? `Highest rank (Priority ${item.rule.priority}, Specificity ${item.specificity}, CF ${item.rule.certaintyFactor.toFixed(2)})`
          : `Deferred in cycle ${cycle} (${item.rule.priority < winner.rule.priority ? 'lower priority' : item.specificity < winner.specificity ? 'lower specificity' : 'tie-breaker'})`,
    }));

    inferenceSteps.push({
      stepNumber: stepCounter++,
      cycle,
      stage: 'Conflict Resolution',
      title: `Cycle ${cycle}: Conflict Resolution Selected ${winner.rule.id}`,
      summary:
        agenda.length > 1
          ? `Resolved ${agenda.length} competing rules using Priority + Specificity ordering. Selected ${winner.rule.id} (${winner.rule.name}).`
          : `Single rule ${winner.rule.id} in agenda; automatically selected for execution.`,
      matchedRuleIds: agenda.map((a) => a.rule.id),
      selectedRuleId: winner.rule.id,
      conflictSet,
      newlyDerivedFacts: [],
      workingMemorySnapshot: snapshotMemory(workingMemory),
    });

    // 4. Rule Firing & Certainty Propagation (MYCIN model)
    firedRegistry.add(winner.rule.id);
    const combinedCertainty = Number(
      (winner.minConditionCertainty * winner.rule.certaintyFactor).toFixed(4)
    );

    const conditionSummary = winner.rule.conditions
      .map((c) => `${c.fact} ${c.operator} ${Array.isArray(c.value) ? `[${c.value.join(', ')}]` : c.value}`)
      .join(' AND ');

    inferenceSteps.push({
      stepNumber: stepCounter++,
      cycle,
      stage: 'Rule Firing',
      title: `Cycle ${cycle}: Fire ${winner.rule.id} — ${winner.rule.name}`,
      summary: `IF (${conditionSummary}) THEN assert ${winner.rule.actions.map((a) => `${a.fact}=${a.value}`).join(', ')} with combined CF ${combinedCertainty.toFixed(2)}.`,
      matchedRuleIds: [winner.rule.id],
      selectedRuleId: winner.rule.id,
      newlyDerivedFacts: [],
      workingMemorySnapshot: snapshotMemory(workingMemory),
    });

    // 5. Knowledge Update
    const newlyDerived: { key: string; value: FactValue; certainty: number }[] = [];

    for (const action of winner.rule.actions) {
      const existing = workingMemory.get(action.fact);
      let effectiveCertainty = combinedCertainty;

      // MYCIN parallel combination when an existing derived fact with same value is reinforced
      if (existing && existing.source === 'derived' && existing.value === action.value) {
        effectiveCertainty = Number(
          (existing.certainty + combinedCertainty * (1 - existing.certainty)).toFixed(4)
        );
      }

      // Update working memory
      workingMemory.set(action.fact, {
        key: action.fact,
        value: action.value,
        source: 'derived',
        certainty: effectiveCertainty,
        derivedByRuleId: winner.rule.id,
      });

      newlyDerived.push({
        key: action.fact,
        value: action.value,
        certainty: effectiveCertainty,
      });
    }

    // Helper derived indicator for Maintenance Warning Synthesis (reactive derived trigger)
    if (domain === 'maintenance') {
      const hasWarningTrigger =
        workingMemory.get('thermal_state')?.value === 'Elevated' ||
        workingMemory.get('vibration_state')?.value === 'Moderate Wear' ||
        workingMemory.get('load_state')?.value === 'Overloaded' ||
        workingMemory.get('wear_interval')?.value === 'Service Overdue' ||
        workingMemory.get('warning_trigger')?.value === true;

      if (hasWarningTrigger && workingMemory.get('any_warning_indicator')?.value !== true) {
        workingMemory.set('any_warning_indicator', {
          key: 'any_warning_indicator',
          value: true,
          source: 'derived',
          certainty: combinedCertainty,
          derivedByRuleId: winner.rule.id,
        });
      }
    }

    firedRules.push({
      ruleId: winner.rule.id,
      ruleName: winner.rule.name,
      priority: winner.rule.priority,
      specificity: winner.specificity,
      certaintyFactor: winner.rule.certaintyFactor,
      combinedCertainty,
      explanation: `${winner.rule.description} Triggered because ${conditionSummary}.`,
      derivedFacts: winner.rule.actions.map((a) => `${a.fact} = ${a.value}`),
      cycle,
    });

    inferenceSteps.push({
      stepNumber: stepCounter++,
      cycle,
      stage: 'Knowledge Update',
      title: `Cycle ${cycle}: Assert Derived Facts to Working Memory`,
      summary: `Updated Working Memory with ${newlyDerived.length} fact${newlyDerived.length > 1 ? 's' : ''}: ${newlyDerived.map((f) => `${f.key}=${f.value}`).join(', ')}.`,
      matchedRuleIds: [winner.rule.id],
      selectedRuleId: winner.rule.id,
      newlyDerivedFacts: newlyDerived,
      workingMemorySnapshot: snapshotMemory(workingMemory),
    });
  }

  const finalFacts = Array.from(workingMemory.values());
  const executionTimeMs = Math.max(1, Math.round((performance.now() - startTime) * 100) / 100);

  return {
    initialFacts,
    finalFacts,
    matchedRuleIds: Array.from(allMatchedIds),
    firedRules,
    inferenceSteps,
    workingMemoryMap: workingMemory,
    executionTimeMs,
  };
}
