import {
  DecisionConclusion,
  DecisionRecord,
  FactValue,
  LoanInputs,
  MaintenanceInputs,
  ProductionRule,
  TrafficInputs,
} from '../types/expertSystem';
import { executeForwardChaining } from './inferenceEngine';

function computeDeterministicConfidence(
  firedCertainties: number[],
  fallbackCF = 0.75
): number {
  if (firedCertainties.length === 0) return Math.round(fallbackCF * 100);
  // MYCIN-like aggregate certainty across corroborating fired rules
  let combined = firedCertainties[0];
  for (let i = 1; i < firedCertainties.length; i++) {
    combined = combined + firedCertainties[i] * (1 - combined);
  }
  // Normalize cleanly between 55% and 99% based on deterministic rule CFs
  const avg =
    firedCertainties.reduce((acc, v) => acc + v, 0) / firedCertainties.length;
  const blended = 0.65 * avg + 0.35 * combined;
  return Math.min(99, Math.max(50, Math.round(blended * 100)));
}

// =========================================================================
// 1. LOAN ELIGIBILITY ADVISOR EVALUATOR
// =========================================================================
export function validateLoanInputs(inputs: LoanInputs): string | null {
  if (inputs.monthlyIncome <= 0 || Number.isNaN(inputs.monthlyIncome)) {
    return 'Monthly income must be greater than $0.';
  }
  if (inputs.creditScore < 300 || inputs.creditScore > 850 || Number.isNaN(inputs.creditScore)) {
    return 'Credit score must be between 300 and 850.';
  }
  if (inputs.employmentDurationMonths < 0 || Number.isNaN(inputs.employmentDurationMonths)) {
    return 'Employment duration cannot be negative.';
  }
  if (inputs.loanAmount <= 0 || Number.isNaN(inputs.loanAmount)) {
    return 'Requested loan amount must be greater than $0.';
  }
  if (inputs.existingMonthlyEmi < 0 || Number.isNaN(inputs.existingMonthlyEmi)) {
    return 'Existing monthly EMI cannot be negative.';
  }
  return null;
}

export function evaluateLoanApplication(
  inputs: LoanInputs,
  rules: ProductionRule[]
): DecisionRecord {
  // Estimate new loan EMI at standard educational 8.5% APR over 60 months
  const monthlyRate = 0.085 / 12;
  const termMonths = 60;
  const estimatedNewEmi =
    (inputs.loanAmount * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
    (Math.pow(1 + monthlyRate, termMonths) - 1);

  const projectedDti = Number(
    (((inputs.existingMonthlyEmi + estimatedNewEmi) / inputs.monthlyIncome) * 100).toFixed(2)
  );
  const loanToAnnualIncome = Number(
    (inputs.loanAmount / (inputs.monthlyIncome * 12)).toFixed(2)
  );

  const initialInputs: { key: string; value: FactValue }[] = [
    { key: 'monthly_income', value: inputs.monthlyIncome },
    { key: 'credit_score', value: inputs.creditScore },
    { key: 'employment_type', value: inputs.employmentType },
    { key: 'employment_duration_months', value: inputs.employmentDurationMonths },
    { key: 'loan_amount', value: inputs.loanAmount },
    { key: 'existing_monthly_emi', value: inputs.existingMonthlyEmi },
    { key: 'estimated_new_emi', value: Math.round(estimatedNewEmi) },
    { key: 'projected_dti', value: projectedDti },
    { key: 'loan_to_annual_income', value: loanToAnnualIncome },
  ];

  const trace = executeForwardChaining('loan', initialInputs, rules);
  const wm = trace.workingMemoryMap;

  const decisionRaw = String(wm.get('loan_decision')?.value ?? 'Conditional');
  const creditTier = String(wm.get('credit_tier')?.value ?? 'Unclassified');
  const dtiStatus = String(wm.get('dti_status')?.value ?? 'Unclassified');
  const empStability = String(wm.get('employment_stability')?.value ?? 'Unclassified');

  // Educational Eligibility Score (deterministic formula anchored to credit, DTI, and tenure)
  const creditComponent = ((inputs.creditScore - 300) / 550) * 45;
  const dtiComponent = Math.max(0, 35 - projectedDti * 0.65);
  const tenureComponent =
    inputs.employmentType === 'Unemployed'
      ? 0
      : Math.min(20, (inputs.employmentDurationMonths / 36) * 20);
  const eligibilityScore = Math.min(
    100,
    Math.max(10, Math.round(creditComponent + dtiComponent + tenureComponent))
  );

  const confidence = computeDeterministicConfidence(
    trace.firedRules.map((f) => f.combinedCertainty)
  );

  const severity: DecisionConclusion['severity'] =
    decisionRaw === 'Approved'
      ? 'success'
      : decisionRaw === 'Conditional'
        ? 'warning'
        : 'danger';

  const recommendations: string[] = [];
  if (projectedDti > 35) {
    recommendations.push(
      `Reduce projected DTI from ${projectedDti}% toward <=35% by lowering requested principal or paying down $${inputs.existingMonthlyEmi.toLocaleString()}/mo existing EMI.`
    );
  }
  if (inputs.creditScore < 720) {
    recommendations.push(
      `Improving credit score from ${inputs.creditScore} into the Prime tier (>=740) lowers interest risk and strengthens approval certainty.`
    );
  }
  if (inputs.employmentDurationMonths < 12 && inputs.employmentType !== 'Unemployed') {
    recommendations.push(
      'Provide 12+ months of continuous income documentation or an established co-signer to offset probationary tenure.'
    );
  }
  if (loanToAnnualIncome > 4.5) {
    recommendations.push(
      `Loan-to-annual-income ratio (${loanToAnnualIncome}x) exceeds 4.5x benchmark; consider increasing down payment or extending tenure.`
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      'Applicant satisfies all automated prime underwriting rules. Proceed to standard income document verification.'
    );
  }

  const fairnessNotes: string[] = [
    'All rules evaluate strictly quantitative financial indicators (credit score, DTI ratio, income stability, and loan-to-income ratio).',
    'Protected demographic attributes (age, gender, ethnicity, marital status, postal code) are excluded from Working Memory.',
    `Traceable decision: ${trace.firedRules.length} deterministic production rules fired with zero stochastic variance.`,
  ];

  const summary =
    decisionRaw === 'Approved'
      ? `Applicant qualifies for Approved status with ${creditTier} credit (${inputs.creditScore}), ${dtiStatus} DTI (${projectedDti}%), and ${empStability} employment.`
      : decisionRaw === 'Conditional'
        ? `Applicant receives Conditional eligibility (${creditTier} credit, ${projectedDti}% projected DTI, ${empStability} employment). Manual underwriter review recommended.`
        : `Application Rejected due to underwriting threshold breach (${creditTier} credit, ${projectedDti}% projected DTI, ${empStability} employment).`;

  const conclusion: DecisionConclusion = {
    status: decisionRaw,
    label: `Loan ${decisionRaw}`,
    severity,
    summary,
    score: eligibilityScore,
    confidence,
    recommendations,
    fairnessNotes,
    metadata: {
      projectedDti,
      estimatedNewEmi: Math.round(estimatedNewEmi),
      loanToAnnualIncome,
      creditTier,
      dtiStatus,
      empStability,
    },
  };

  trace.inferenceSteps.push({
    stepNumber: trace.inferenceSteps.length + 1,
    cycle: trace.firedRules.length + 1,
    stage: 'Final Conclusion',
    title: `Final Decision: ${decisionRaw} (Score ${eligibilityScore}/100 · Confidence ${confidence}%)`,
    summary,
    matchedRuleIds: trace.matchedRuleIds,
    newlyDerivedFacts: [{ key: 'final_conclusion', value: decisionRaw, certainty: confidence / 100 }],
    workingMemorySnapshot: Object.fromEntries(
      trace.finalFacts.map((f) => [f.key, f.value])
    ),
  });

  return {
    id: `DEC-${Date.now().toString(36).toUpperCase()}`,
    timestamp: new Date().toISOString(),
    domain: 'loan',
    title: `Loan Assessment · $${inputs.loanAmount.toLocaleString()} (${decisionRaw})`,
    inputs: { ...inputs },
    initialFacts: trace.initialFacts,
    finalFacts: trace.finalFacts,
    matchedRules: trace.matchedRuleIds,
    firedRules: trace.firedRules,
    inferenceSteps: trace.inferenceSteps,
    conclusion,
    executionTimeMs: trace.executionTimeMs,
  };
}

// =========================================================================
// 2. TRAFFIC SIGNAL DECISION SYSTEM EVALUATOR
// =========================================================================
export function validateTrafficInputs(inputs: TrafficInputs): string | null {
  const dirs = [
    inputs.northDensity,
    inputs.southDensity,
    inputs.eastDensity,
    inputs.westDensity,
  ];
  if (dirs.some((d) => d < 0 || d > 100 || Number.isNaN(d))) {
    return 'All approach traffic densities must be between 0 and 100 vehicles/min.';
  }
  return null;
}

export function evaluateTrafficIntersection(
  inputs: TrafficInputs,
  rules: ProductionRule[]
): DecisionRecord {
  const nsTotal = inputs.northDensity + inputs.southDensity;
  const ewTotal = inputs.eastDensity + inputs.westDensity;
  const nsEwDelta = nsTotal - ewTotal;
  const maxLane = Math.max(
    inputs.northDensity,
    inputs.southDensity,
    inputs.eastDensity,
    inputs.westDensity
  );

  const initialInputs: { key: string; value: FactValue }[] = [
    { key: 'north_density', value: inputs.northDensity },
    { key: 'south_density', value: inputs.southDensity },
    { key: 'east_density', value: inputs.eastDensity },
    { key: 'west_density', value: inputs.westDensity },
    { key: 'ns_total_density', value: nsTotal },
    { key: 'ew_total_density', value: ewTotal },
    { key: 'ns_ew_delta', value: nsEwDelta },
    { key: 'max_lane_density', value: maxLane },
    { key: 'emergency_present', value: inputs.emergencyPresent },
    { key: 'emergency_direction', value: inputs.emergencyDirection },
  ];

  const trace = executeForwardChaining('traffic', initialInputs, rules);
  const wm = trace.workingMemoryMap;

  const greenDirection = String(wm.get('green_direction')?.value ?? 'North-South');
  const controlMode = String(wm.get('control_mode')?.value ?? 'Adaptive Arterial Flow');
  const greenDuration = Number(wm.get('green_duration_sec')?.value ?? 30);
  const signalAxis = String(wm.get('signal_axis')?.value ?? greenDirection);
  const confidence = computeDeterministicConfidence(
    trace.firedRules.map((f) => f.combinedCertainty)
  );

  const isEmergency = inputs.emergencyPresent;
  const severity: DecisionConclusion['severity'] = isEmergency
    ? 'warning'
    : maxLane >= 80
      ? 'warning'
      : 'success';

  const recommendations: string[] = [];
  if (isEmergency) {
    recommendations.push(
      `Hold all conflicting axes on RED and keep ${inputs.emergencyDirection} approach GREEN for ${greenDuration}s until emergency vehicle clears sensor loop.`
    );
    recommendations.push(
      'Resume adaptive arterial balancing automatically once emergency transponder clears.'
    );
  } else {
    recommendations.push(
      `Assign GREEN phase to ${greenDirection} for ${greenDuration}s (NS Load: ${nsTotal} veh/m vs EW Load: ${ewTotal} veh/m).`
    );
    if (maxLane >= 80) {
      recommendations.push(
        'Severe queue density (>=80 veh/m) detected; trigger upstream variable message sign diversion if saturation persists >2 cycles.'
      );
    }
  }

  const summary = isEmergency
    ? `Emergency preemption triggered! ${inputs.emergencyDirection}bound lane granted immediate ${greenDuration}s GREEN corridor while conflicting directions hold RED.`
    : `${controlMode} assigned GREEN signal to ${greenDirection} for ${greenDuration}s (NS total ${nsTotal} vs EW total ${ewTotal} veh/min).`;

  const conclusion: DecisionConclusion = {
    status: greenDirection,
    label: `Green: ${greenDirection}`,
    severity,
    summary,
    confidence,
    primaryAction: `${greenDirection} (${greenDuration}s)`,
    recommendations,
    metadata: {
      greenDirection,
      controlMode,
      greenDuration,
      signalAxis,
      nsTotal,
      ewTotal,
      emergencyPresent: inputs.emergencyPresent,
      emergencyDirection: inputs.emergencyDirection,
    },
  };

  trace.inferenceSteps.push({
    stepNumber: trace.inferenceSteps.length + 1,
    cycle: trace.firedRules.length + 1,
    stage: 'Final Conclusion',
    title: `Signal Output: GREEN ${greenDirection} (${greenDuration}s · ${controlMode})`,
    summary,
    matchedRuleIds: trace.matchedRuleIds,
    newlyDerivedFacts: [
      { key: 'green_direction', value: greenDirection, certainty: confidence / 100 },
      { key: 'green_duration_sec', value: greenDuration, certainty: confidence / 100 },
    ],
    workingMemorySnapshot: Object.fromEntries(
      trace.finalFacts.map((f) => [f.key, f.value])
    ),
  });

  return {
    id: `DEC-${Date.now().toString(36).toUpperCase()}`,
    timestamp: new Date().toISOString(),
    domain: 'traffic',
    title: isEmergency
      ? `Traffic Preemption · Emergency ${inputs.emergencyDirection}`
      : `Traffic Control · Green ${greenDirection}`,
    inputs: { ...inputs },
    initialFacts: trace.initialFacts,
    finalFacts: trace.finalFacts,
    matchedRules: trace.matchedRuleIds,
    firedRules: trace.firedRules,
    inferenceSteps: trace.inferenceSteps,
    conclusion,
    executionTimeMs: trace.executionTimeMs,
  };
}

// =========================================================================
// 3. MACHINE MAINTENANCE SYSTEM EVALUATOR
// =========================================================================
export function validateMaintenanceInputs(inputs: MaintenanceInputs): string | null {
  if (inputs.temperature < -20 || inputs.temperature > 200 || Number.isNaN(inputs.temperature)) {
    return 'Machine temperature must be between -20°C and 200°C.';
  }
  if (inputs.vibration < 0 || inputs.vibration > 30 || Number.isNaN(inputs.vibration)) {
    return 'Vibration level must be between 0 and 30 mm/s.';
  }
  if (inputs.productionLoad < 0 || inputs.productionLoad > 120 || Number.isNaN(inputs.productionLoad)) {
    return 'Production load must be between 0% and 120%.';
  }
  if (inputs.operatingHours < 0 || Number.isNaN(inputs.operatingHours)) {
    return 'Operating hours cannot be negative.';
  }
  return null;
}

export function evaluateMachineMaintenance(
  inputs: MaintenanceInputs,
  rules: ProductionRule[]
): DecisionRecord {
  const initialInputs: { key: string; value: FactValue }[] = [
    { key: 'temperature', value: inputs.temperature },
    { key: 'vibration', value: inputs.vibration },
    { key: 'production_load', value: inputs.productionLoad },
    { key: 'operating_hours', value: inputs.operatingHours },
    { key: 'machine_status', value: inputs.machineStatus },
  ];

  const trace = executeForwardChaining('maintenance', initialInputs, rules);
  const wm = trace.workingMemoryMap;

  const status = String(wm.get('maintenance_status')?.value ?? 'Normal');
  const detectedFault = String(wm.get('detected_fault')?.value ?? 'None');
  const thermalState = String(wm.get('thermal_state')?.value ?? 'Nominal');
  const vibrationState = String(wm.get('vibration_state')?.value ?? 'Nominal');
  const loadState = String(wm.get('load_state')?.value ?? 'Nominal');
  const wearInterval = String(wm.get('wear_interval')?.value ?? 'Within Interval');

  const confidence = computeDeterministicConfidence(
    trace.firedRules.map((f) => f.combinedCertainty)
  );

  const severity: DecisionConclusion['severity'] =
    status === 'Critical' ? 'danger' : status === 'Warning' ? 'warning' : 'success';

  const recommendations: string[] = [];
  if (inputs.temperature >= 95) {
    recommendations.push(
      `CRITICAL: Initiate controlled thermal cooldown immediately (${inputs.temperature}°C). Inspect coolant pump, heat exchanger fins, and thermal relay.`
    );
  } else if (inputs.temperature >= 78) {
    recommendations.push(
      `Inspect coolant flow rate and clear intake airflow filters; temperature (${inputs.temperature}°C) is above 78°C nominal band.`
    );
  }

  if (inputs.vibration >= 7.5) {
    recommendations.push(
      `CRITICAL: Lock out drive shaft and perform laser alignment + rolling-element bearing replacement (${inputs.vibration} mm/s exceeds 7.5 mm/s ISO limit).`
    );
  } else if (inputs.vibration >= 4.5) {
    recommendations.push(
      `Schedule spectral FFT vibration check and fastener torque audit during next shift (${inputs.vibration} mm/s early wear band).`
    );
  }

  if (inputs.productionLoad >= 90) {
    recommendations.push(
      `Throttle throughput load below 85% rated capacity (currently ${inputs.productionLoad}%) to reduce winding and gearbox stress.`
    );
  }

  if (inputs.operatingHours >= 5000) {
    recommendations.push(
      `Perform 5,000-hour preventive overhaul: flush synthetic lubricant, replace seals, and recalibrate sensors (${inputs.operatingHours.toLocaleString()} hrs logged).`
    );
  }

  if (recommendations.length === 0) {
    recommendations.push(
      'Machine telemetry is within nominal operating bounds. Continue standard telemetry polling.'
    );
  }

  // Deterministic Health Index (0-100)
  const tempPenalty = Math.max(0, (inputs.temperature - 55) * 0.85);
  const vibPenalty = Math.max(0, inputs.vibration * 5.2);
  const loadPenalty = Math.max(0, (inputs.productionLoad - 70) * 0.55);
  const hoursPenalty = inputs.operatingHours >= 5000 ? 12 : (inputs.operatingHours / 5000) * 6;
  const healthScore = Math.max(
    5,
    Math.min(100, Math.round(100 - tempPenalty - vibPenalty - loadPenalty - hoursPenalty))
  );

  const summary =
    status === 'Critical'
      ? `CRITICAL alert: ${detectedFault} identified (${inputs.temperature}°C, ${inputs.vibration} mm/s, ${inputs.productionLoad}% load). Immediate intervention required.`
      : status === 'Warning'
        ? `WARNING state: Early degradation indicators active (Thermal: ${thermalState}, Vibration: ${vibrationState}, Load: ${loadState}). Schedule preventive service.`
        : `NORMAL operating envelope verified (${inputs.temperature}°C, ${inputs.vibration} mm/s, ${inputs.productionLoad}% load). No faults detected.`;

  const conclusion: DecisionConclusion = {
    status,
    label: `Status: ${status}`,
    severity,
    summary,
    score: healthScore,
    confidence,
    primaryAction: detectedFault !== 'None' ? detectedFault : 'Nominal Operation',
    recommendations,
    metadata: {
      detectedFault,
      thermalState,
      vibrationState,
      loadState,
      wearInterval,
    },
  };

  trace.inferenceSteps.push({
    stepNumber: trace.inferenceSteps.length + 1,
    cycle: trace.firedRules.length + 1,
    stage: 'Final Conclusion',
    title: `Diagnostic Verdict: ${status} (Health ${healthScore}/100 · Confidence ${confidence}%)`,
    summary,
    matchedRuleIds: trace.matchedRuleIds,
    newlyDerivedFacts: [{ key: 'maintenance_status', value: status, certainty: confidence / 100 }],
    workingMemorySnapshot: Object.fromEntries(
      trace.finalFacts.map((f) => [f.key, f.value])
    ),
  });

  return {
    id: `DEC-${Date.now().toString(36).toUpperCase()}`,
    timestamp: new Date().toISOString(),
    domain: 'maintenance',
    title: `Machine Telemetry · ${status} (${inputs.temperature}°C / ${inputs.vibration} mm/s)`,
    inputs: { ...inputs },
    initialFacts: trace.initialFacts,
    finalFacts: trace.finalFacts,
    matchedRules: trace.matchedRuleIds,
    firedRules: trace.firedRules,
    inferenceSteps: trace.inferenceSteps,
    conclusion,
    executionTimeMs: trace.executionTimeMs,
  };
}
