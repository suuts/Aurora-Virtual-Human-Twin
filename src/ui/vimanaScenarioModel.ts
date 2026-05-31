export type ConcernLevel = "Low" | "Moderate" | "High" | "Unknown";
export type ConfidenceLevel = "Strong" | "Partial" | "Weak" | "Unknown";
export type ComparatorAdvantage = "Clear" | "Unclear" | "None" | "Unknown";
export type ScenarioSummary =
  | "Low concern"
  | "Moderate concern"
  | "High concern"
  | "Incomplete / unknown";

export interface VimanaScenarioInputs {
  bpmoDegradationConfidence: ConfidenceLevel;
  comparatorAdvantage: ComparatorAdvantage;
  elhFusionIdentityConfidence: ConfidenceLevel;
  gateLeakageRisk: ConcernLevel;
  immuneInterfaceConcern: ConcernLevel;
  overallMassBalanceClosureConfidence: ConfidenceLevel;
  oxalateGlyoxylateBurdenConcern: ConcernLevel;
  petgGateProductConcern: ConcernLevel;
  siliconMassRecoveryConfidence: ConfidenceLevel;
  triggerFidelity: ConfidenceLevel;
}

export type VimanaScenarioInputId = keyof VimanaScenarioInputs;
export type VimanaScenarioInputValue =
  VimanaScenarioInputs[VimanaScenarioInputId];

export interface VimanaScenarioInputDefinition {
  id: VimanaScenarioInputId;
  label: string;
  options: VimanaScenarioInputValue[];
  whyItMatters: string;
}

export interface VimanaScenarioTraceItem {
  inputLabel: string;
  selectedValue: VimanaScenarioInputValue;
  whyItMatters: string;
}

export interface VimanaScenarioResult {
  caution: string;
  suggestedValidationFocus: string[];
  summary: ScenarioSummary;
  trace: VimanaScenarioTraceItem[];
}

const CONCERN_OPTIONS: ConcernLevel[] = ["Unknown", "Low", "Moderate", "High"];
const CONFIDENCE_OPTIONS: ConfidenceLevel[] = [
  "Unknown",
  "Strong",
  "Partial",
  "Weak",
];
const COMPARATOR_OPTIONS: ComparatorAdvantage[] = [
  "Unknown",
  "Clear",
  "Unclear",
  "None",
];

export const vimanaScenarioInputDefinitions: VimanaScenarioInputDefinition[] = [
  {
    id: "gateLeakageRisk",
    label: "Gate leakage risk",
    options: CONCERN_OPTIONS,
    whyItMatters:
      "Premature leakage would challenge gate stability before any trigger-readiness claim.",
  },
  {
    id: "triggerFidelity",
    label: "Trigger fidelity",
    options: CONFIDENCE_OPTIONS,
    whyItMatters:
      "Trigger fidelity separates planned gate opening from nonspecific release.",
  },
  {
    id: "bpmoDegradationConfidence",
    label: "BPMO degradation confidence",
    options: CONFIDENCE_OPTIONS,
    whyItMatters:
      "Core degradation must be distinguishable from persistent silicon-containing residue.",
  },
  {
    id: "siliconMassRecoveryConfidence",
    label: "Silicon mass recovery confidence",
    options: CONFIDENCE_OPTIONS,
    whyItMatters:
      "Silicon recovery is needed to separate clearance from redistribution or missing material.",
  },
  {
    id: "petgGateProductConcern",
    label: "PEtG gate-product concern",
    options: CONCERN_OPTIONS,
    whyItMatters:
      "Gate products require separate identity and burden checks before interpreting architecture risk.",
  },
  {
    id: "oxalateGlyoxylateBurdenConcern",
    label: "Oxalate / glyoxylate burden concern",
    options: CONCERN_OPTIONS,
    whyItMatters:
      "Terminal-product burden concerns point to glyoxylate and oxalate-focused assays.",
  },
  {
    id: "elhFusionIdentityConfidence",
    label: "ELH fusion identity confidence",
    options: CONFIDENCE_OPTIONS,
    whyItMatters:
      "Fusion identity must be distinguished from aggregation or simple lipid coating artifacts.",
  },
  {
    id: "immuneInterfaceConcern",
    label: "Immune-interface concern",
    options: CONCERN_OPTIONS,
    whyItMatters:
      "Immune-interface concerns guide complement, cytokine, hemolysis, and uptake screens.",
  },
  {
    id: "comparatorAdvantage",
    label: "Comparator advantage",
    options: COMPARATOR_OPTIONS,
    whyItMatters:
      "A complex architecture should remain useful against simpler material comparators.",
  },
  {
    id: "overallMassBalanceClosureConfidence",
    label: "Overall mass-balance closure confidence",
    options: CONFIDENCE_OPTIONS,
    whyItMatters:
      "Mass-balance closure is needed before disappearance from blood can be interpreted.",
  },
];

export function getDefaultVimanaScenarioInputs(): VimanaScenarioInputs {
  return {
    bpmoDegradationConfidence: "Unknown",
    comparatorAdvantage: "Unknown",
    elhFusionIdentityConfidence: "Unknown",
    gateLeakageRisk: "Unknown",
    immuneInterfaceConcern: "Unknown",
    overallMassBalanceClosureConfidence: "Unknown",
    oxalateGlyoxylateBurdenConcern: "Unknown",
    petgGateProductConcern: "Unknown",
    siliconMassRecoveryConfidence: "Unknown",
    triggerFidelity: "Unknown",
  };
}

export function resetVimanaScenarioInputs(): VimanaScenarioInputs {
  return getDefaultVimanaScenarioInputs();
}

export function updateVimanaScenarioInput(
  inputs: VimanaScenarioInputs,
  id: VimanaScenarioInputId,
  value: VimanaScenarioInputValue,
): VimanaScenarioInputs {
  return {
    ...inputs,
    [id]: value,
  };
}

export function evaluateVimanaScenario(
  inputs: VimanaScenarioInputs,
): VimanaScenarioResult {
  const summary = getScenarioSummary(inputs);
  const suggestedValidationFocus = getSuggestedValidationFocus(inputs);

  return {
    caution:
      "Scenario outputs are synthetic planning summaries only. They are not experimental evidence.",
    suggestedValidationFocus:
      suggestedValidationFocus.length > 0
        ? suggestedValidationFocus
        : ["Resolve unknown scenario assumptions before interpreting validation readiness."],
    summary,
    trace: vimanaScenarioInputDefinitions.map((definition) => ({
      inputLabel: definition.label,
      selectedValue: inputs[definition.id],
      whyItMatters: definition.whyItMatters,
    })),
  };
}

function getScenarioSummary(inputs: VimanaScenarioInputs): ScenarioSummary {
  if (hasHighConcernSignal(inputs)) {
    return "High concern";
  }

  if (Object.values(inputs).some((value) => value === "Unknown")) {
    return "Incomplete / unknown";
  }

  if (hasModerateConcernSignal(inputs)) {
    return "Moderate concern";
  }

  return "Low concern";
}

function getSuggestedValidationFocus(inputs: VimanaScenarioInputs): string[] {
  const focus: string[] = [];

  if (inputs.gateLeakageRisk === "High") {
    focus.push("Gate stability / trigger-release assays");
  }

  if (inputs.bpmoDegradationConfidence === "Weak") {
    focus.push("Core degradation and silicon tracking");
  }

  if (inputs.oxalateGlyoxylateBurdenConcern === "High") {
    focus.push("Glyoxylate / oxalate burden testing");
  }

  if (inputs.elhFusionIdentityConfidence === "Weak") {
    focus.push("FRET lipid-mixing, content-mixing, cryo-TEM");
  }

  if (inputs.immuneInterfaceConcern === "High") {
    focus.push("Complement, cytokine, hemolysis, macrophage uptake");
  }

  if (inputs.overallMassBalanceClosureConfidence === "Weak") {
    focus.push("Fluxus ledger and recovery mapping");
  }

  if (inputs.comparatorAdvantage === "None") {
    focus.push("Compare against PLGA/liposome/simple BPMO controls");
  }

  return focus;
}

function hasHighConcernSignal(inputs: VimanaScenarioInputs): boolean {
  return (
    inputs.gateLeakageRisk === "High" ||
    inputs.petgGateProductConcern === "High" ||
    inputs.oxalateGlyoxylateBurdenConcern === "High" ||
    inputs.immuneInterfaceConcern === "High" ||
    inputs.triggerFidelity === "Weak" ||
    inputs.bpmoDegradationConfidence === "Weak" ||
    inputs.siliconMassRecoveryConfidence === "Weak" ||
    inputs.elhFusionIdentityConfidence === "Weak" ||
    inputs.overallMassBalanceClosureConfidence === "Weak" ||
    inputs.comparatorAdvantage === "None"
  );
}

function hasModerateConcernSignal(inputs: VimanaScenarioInputs): boolean {
  return (
    inputs.gateLeakageRisk === "Moderate" ||
    inputs.petgGateProductConcern === "Moderate" ||
    inputs.oxalateGlyoxylateBurdenConcern === "Moderate" ||
    inputs.immuneInterfaceConcern === "Moderate" ||
    inputs.triggerFidelity === "Partial" ||
    inputs.bpmoDegradationConfidence === "Partial" ||
    inputs.siliconMassRecoveryConfidence === "Partial" ||
    inputs.elhFusionIdentityConfidence === "Partial" ||
    inputs.overallMassBalanceClosureConfidence === "Partial" ||
    inputs.comparatorAdvantage === "Unclear"
  );
}
