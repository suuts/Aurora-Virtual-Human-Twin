export type HarnessGateStatus = "Pass" | "Warn" | "Fail" | "Not evaluated";

export type VimanaDecision =
  | "Advance"
  | "Redesign"
  | "Return to Atlas"
  | "No decision — incomplete evidence";

export type VimanaGateStatusMap = Record<string, HarnessGateStatus>;

export interface VimanaArchitectureLayer {
  failureMode: string;
  intendedRole: string;
  name: string;
  requiredEvidence: string;
  validationQuestion: string;
}

export interface VimanaGate {
  displayName: string;
  failureCriteriaPlaceholder: string;
  name: string;
  passCriteriaPlaceholder: string;
  requiredEvidence: string[];
  status: HarnessGateStatus;
  tests: string;
}

export interface VimanaDecisionTraceItem {
  gateName: string;
  status: HarnessGateStatus;
  whyItMatters: string;
}

export interface VimanaDecisionResult {
  decision: VimanaDecision;
  dependencyWarnings: string[];
  explanation: string;
  trace: VimanaDecisionTraceItem[];
}

export interface VimanaHarness {
  assayExamples: string[];
  controlsRequired: string[];
  decisionDefault: "Not evaluated / no decision";
  decisionOptions: Array<"Advance" | "Redesign" | "Return to Atlas">;
  failureCriteria: string[];
  framingNotes: string[];
  gates: VimanaGate[];
  layers: VimanaArchitectureLayer[];
  nonClaim: string;
  title: string;
}

export const vimanaHarness: VimanaHarness = {
  title: "Vimana Validation Checkpoints",
  nonClaim:
    "This is a theoretical validation-planning harness. It does not show experimental results.",
  framingNotes: [
    "BPMO-PEtG-ELH is theoretical only.",
    "It is not synthesized, not characterized, not experimentally validated, and not clinical.",
    "This harness is for validation planning and public education only.",
    "It does not imply success or readiness for handoff.",
  ],
  layers: [
    {
      name: "BPMO core",
      intendedRole: "Degradable ordered porous core for loading and terminal-product mapping.",
      validationQuestion:
        "Can the porous core be assembled reproducibly and degraded into identifiable products?",
      failureMode:
        "Incomplete degradation, poorly identified products, or unrecovered silicon-containing residue.",
      requiredEvidence:
        "Assembly identity, loading evidence, degradation-product identity, and material recovery accounting.",
    },
    {
      name: "PEtG / self-immolative lysis gate",
      intendedRole: "Programmed gate intended to retain payload until a defined trigger challenge.",
      validationQuestion:
        "Can the gate remain stable before trigger and open predictably under the planned trigger?",
      failureMode:
        "Premature leakage, toxic gate fragments, or failure to open under the trigger condition.",
      requiredEvidence:
        "Leakage assay, trigger-release assay, gate-product tracking, and burden checks for terminal fragments.",
    },
    {
      name: "ELH biomimetic hull",
      intendedRole: "Biomimetic interface layer for assembly shielding and biological-interface testing.",
      validationQuestion:
        "Can the hull be distinguished from aggregation and remain trackable at the biological interface?",
      failureMode:
        "Unstable assembly, fusion artifacts, protein-corona ambiguity, or immune activation beyond controls.",
      requiredEvidence:
        "Vesicle identity, fusion/mixing controls, protein-corona assessment, and immune-interface screening.",
    },
  ],
  gates: [
    {
      name: "Gate 1: Physicochemical assembly identity",
      displayName: "Checkpoint 1 - Assembly identity and colloidal definition",
      tests:
        "Whether the complete architecture forms reproducibly, has colloidal definition, and can be distinguished from aggregates or mixtures.",
      requiredEvidence: [
        "DLS",
        "NTA",
        "zeta potential",
        "cryo-TEM / TEM",
        "nitrogen sorption",
        "FTIR / XPS",
        "TGA",
        "payload loading/recovery",
      ],
      passCriteriaPlaceholder:
        "Placeholder: predefined identity and reproducibility criteria are met.",
      failureCriteriaPlaceholder:
        "Placeholder: assembly identity is ambiguous or irreproducible.",
      status: "Not evaluated",
    },
    {
      name: "Gate 2: Gate stability and trigger fidelity",
      displayName:
        "Checkpoint 2 - Gate stability, leakage, and triggered-release fidelity",
      tests:
        "Whether the PEtG gate limits leakage before challenge and has interpretable triggered-release fidelity against controls.",
      requiredEvidence: [
        "baseline leakage assay",
        "trigger-release assay",
        "release kinetics",
        "LC-MS/MS gate-product tracking",
        "inactive/non-cleavable gate control",
        "no-gate comparator",
      ],
      passCriteriaPlaceholder:
        "Placeholder: leakage and trigger-response criteria are met against controls.",
      failureCriteriaPlaceholder:
        "Placeholder: premature leakage or trigger failure is observed.",
      status: "Not evaluated",
    },
    {
      name: "Gate 3: Core degradation and product identity",
      displayName: "Checkpoint 3 - Core degradation and terminal-product identity",
      tests:
        "Whether BPMO degradation products and residual silicon-containing material can be identified and recovered.",
      requiredEvidence: [
        "degradation-product identity",
        "soluble silicon species tracking",
        "ICP-MS / ICP-OES silicon tracking",
        "residual particulate material accounting",
        "oxalate/glyoxylate burden checks where relevant",
      ],
      passCriteriaPlaceholder:
        "Placeholder: terminal products and residual material are bounded by the study design.",
      failureCriteriaPlaceholder:
        "Placeholder: degradation is incomplete or terminal products are not identifiable.",
      status: "Not evaluated",
    },
    {
      name: "Gate 4: Biological interface and cellular handling",
      displayName: "Checkpoint 4 - Biological interface and cellular handling",
      tests:
        "Whether the hull and complete vehicle have distinguishable cellular handling and immune-interface behavior.",
      requiredEvidence: [
        "protein corona assessment",
        "complement activation",
        "cytokine panel",
        "hemolysis",
        "macrophage uptake screen",
        "FRET lipid-mixing assay",
        "content-mixing assay",
        "aggregation versus fusion controls",
      ],
      passCriteriaPlaceholder:
        "Placeholder: biological-interface results are interpretable relative to controls.",
      failureCriteriaPlaceholder:
        "Placeholder: immune activation, hemolysis, aggregation, or fusion artifacts exceed controls.",
      status: "Not evaluated",
    },
    {
      name: "Gate 5: Fluxus mass-balance recovery",
      displayName:
        "Checkpoint 5 - Material-fate recovery and mass-balance accounting",
      tests:
        "Whether material, payload, gate products, and residues can be tracked across recovery routes and retained fractions.",
      requiredEvidence: [
        "blood persistence",
        "urine recovery",
        "fecal/hepatobiliary recovery",
        "liver/spleen/macrophage-rich retention",
        "kidney/renal-boundary burden",
        "residual tissue burden",
        "unaccounted material",
        "mass-balance recovery",
      ],
      passCriteriaPlaceholder:
        "Placeholder: recovery and unaccounted-material boundaries meet the study plan.",
      failureCriteriaPlaceholder:
        "Placeholder: poor material mass-balance recovery or unbounded residue remains.",
      status: "Not evaluated",
    },
  ],
  assayExamples: [
    "DLS",
    "NTA",
    "zeta potential",
    "cryo-TEM / TEM",
    "nitrogen sorption",
    "FTIR / XPS",
    "TGA",
    "payload loading/recovery",
    "baseline leakage assay",
    "trigger-release assay",
    "release kinetics",
    "ICP-MS / ICP-OES silicon tracking",
    "LC-MS/MS gate-product tracking",
    "inactive/non-cleavable gate control",
    "no-gate comparator",
    "degradation-product identity",
    "soluble silicon species tracking",
    "residual particulate material accounting",
    "oxalate/glyoxylate burden checks where relevant",
    "protein corona assessment",
    "complement activation",
    "cytokine panel",
    "hemolysis",
    "macrophage uptake screen",
    "FRET lipid-mixing assay",
    "content-mixing assay",
    "aggregation versus fusion controls",
    "blood persistence",
    "urine recovery",
    "fecal/hepatobiliary recovery",
    "liver/spleen/macrophage-rich retention",
    "kidney/renal-boundary burden",
    "residual tissue burden",
    "unaccounted material",
    "mass-balance recovery",
  ],
  controlsRequired: [
    "Classical SBA-15 / MCM-41 persistence baseline",
    "BPMO core alone",
    "BPMO plus payload without gate",
    "BPMO plus inactive/non-cleavable gate",
    "BPMO–PEtG without ELH hull",
    "ELH hull alone",
    "pure liposome-coated comparator",
    "free payload",
    "empty complete vehicle",
  ],
  failureCriteria: [
    "irreproducible assembly",
    "premature gate leakage",
    "gate fails to open under trigger",
    "incomplete BPMO degradation",
    "unacceptable glyoxylate / oxalate burden",
    "immune activation exceeds controls",
    "ELH fusion cannot be distinguished from aggregation",
    "poor material mass-balance recovery",
    "benefit disappears versus simpler comparator",
  ],
  decisionDefault: "Not evaluated / no decision",
  decisionOptions: ["Advance", "Redesign", "Return to Atlas"],
};

export const VIMANA_DECISION_EXPLANATIONS: Record<VimanaDecision, string> = {
  "Return to Atlas": "One or more critical failures prevent handoff.",
  Redesign: "Warnings indicate unresolved architecture risk.",
  Advance: "All required gates are provisionally marked pass.",
  "No decision — incomplete evidence": "Evidence chain is incomplete.",
};

export function getVimanaHarness(): VimanaHarness {
  return vimanaHarness;
}

export function getDefaultVimanaGateStatuses(
  gates: VimanaGate[] = getVimanaHarness().gates,
): VimanaGateStatusMap {
  return Object.fromEntries(
    gates.map((gate) => [gate.name, "Not evaluated" satisfies HarnessGateStatus]),
  );
}

export function getUniformVimanaGateStatuses(
  status: HarnessGateStatus,
  gates: VimanaGate[] = getVimanaHarness().gates,
): VimanaGateStatusMap {
  return Object.fromEntries(gates.map((gate) => [gate.name, status]));
}

export function resetVimanaGateStatuses(
  gates: VimanaGate[] = getVimanaHarness().gates,
): VimanaGateStatusMap {
  return getDefaultVimanaGateStatuses(gates);
}

export function getVimanaGateStatus(
  statuses: VimanaGateStatusMap,
  gateName: string,
): HarnessGateStatus {
  return statuses[gateName] ?? "Not evaluated";
}

export function getVimanaCheckpointDisplayName(gateName: string): string {
  return (
    getVimanaHarness().gates.find((gate) => gate.name === gateName)
      ?.displayName ?? gateName
  );
}

export function evaluateVimanaDecision(
  statuses: VimanaGateStatusMap,
  gates: VimanaGate[] = getVimanaHarness().gates,
): VimanaDecisionResult {
  const orderedStatuses = gates.map((gate) => getVimanaGateStatus(statuses, gate.name));
  const decision = getDecisionFromGateStatuses(orderedStatuses);

  return {
    decision,
    explanation: VIMANA_DECISION_EXPLANATIONS[decision],
    dependencyWarnings: getVimanaDependencyWarnings(statuses),
    trace: gates.map((gate) => ({
      gateName: gate.displayName,
      status: getVimanaGateStatus(statuses, gate.name),
      whyItMatters: gate.tests,
    })),
  };
}

export function getVimanaDependencyWarnings(
  statuses: VimanaGateStatusMap,
): string[] {
  const gate1 = "Gate 1: Physicochemical assembly identity";
  const gate3 = "Gate 3: Core degradation and product identity";
  const gate4 = "Gate 4: Biological interface and cellular handling";
  const gate5 = "Gate 5: Fluxus mass-balance recovery";
  const warnings: string[] = [];

  if (
    isCompletionStatus(getVimanaGateStatus(statuses, gate5)) &&
    getVimanaGateStatus(statuses, gate3) !== "Pass"
  ) {
    warnings.push(
      "Checkpoint 5 cannot be treated as complete unless Checkpoint 3 has passed core degradation and terminal-product identity review.",
    );
  }

  if (
    isCompletionStatus(getVimanaGateStatus(statuses, gate4)) &&
    getVimanaGateStatus(statuses, gate1) !== "Pass"
  ) {
    warnings.push(
      "Checkpoint 4 cannot justify biological-interface claims unless Checkpoint 1 has passed assembly identity and colloidal definition review.",
    );
  }

  return warnings;
}

function getDecisionFromGateStatuses(
  statuses: HarnessGateStatus[],
): VimanaDecision {
  if (statuses.some((status) => status === "Fail")) {
    return "Return to Atlas";
  }

  if (statuses.some((status) => status === "Warn")) {
    return "Redesign";
  }

  if (statuses.length > 0 && statuses.every((status) => status === "Pass")) {
    return "Advance";
  }

  return "No decision — incomplete evidence";
}

function isCompletionStatus(status: HarnessGateStatus): boolean {
  return status === "Pass" || status === "Warn";
}

export function getVimanaHarnessSearchText(): string {
  const harness = getVimanaHarness();

  return [
    harness.title,
    harness.nonClaim,
    harness.decisionDefault,
    ...harness.framingNotes,
    ...harness.layers.flatMap((layer) => [
      layer.name,
      layer.intendedRole,
      layer.validationQuestion,
      layer.failureMode,
      layer.requiredEvidence,
    ]),
    ...harness.gates.flatMap((gate) => [
      gate.name,
      gate.displayName,
      gate.tests,
      gate.passCriteriaPlaceholder,
      gate.failureCriteriaPlaceholder,
      gate.status,
      ...gate.requiredEvidence,
    ]),
    ...harness.controlsRequired,
    ...harness.failureCriteria,
    ...harness.assayExamples,
  ].join(" ");
}
