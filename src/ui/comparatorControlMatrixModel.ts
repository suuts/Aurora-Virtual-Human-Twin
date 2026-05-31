export type ComparatorPlanningStatus =
  | "Not evaluated"
  | "Required"
  | "In progress placeholder"
  | "Evidence needed"
  | "Boundary concern";

export type ComparatorControlId =
  | "classical-sba15-mcm41-baseline"
  | "bpmo-core-alone"
  | "bpmo-payload-no-gate"
  | "bpmo-inactive-gate"
  | "bpmo-petg-no-elh"
  | "elh-hull-alone"
  | "pure-liposome-coated"
  | "plga-lipid-polymer"
  | "free-payload"
  | "empty-complete-vehicle";

export type ClaimCategory =
  | "ordered loading"
  | "trigger-specific release"
  | "gate prevents premature leakage"
  | "BPMO degradation improves persistence profile versus classical silica"
  | "ELH hull improves interface behaviour versus simpler lipid systems"
  | "carrier improves payload handling versus free payload"
  | "complete vehicle does not create unacceptable carrier-only risk"
  | "material mass-balance can be closed";

export interface ComparatorControlRow {
  claimChallenged: string;
  currentEvidenceStatus: "Not evaluated";
  defaultPlanningStatus: ComparatorPlanningStatus;
  failureMeaning: string;
  id: ComparatorControlId;
  isolates: string;
  name: string;
  readouts: string[];
  validationUse: string;
}

export interface ClaimControlMapEntry {
  claim: ClaimCategory;
  requiredControlIds: ComparatorControlId[];
}

export interface ComparatorControlMatrix {
  claimCategories: ClaimCategory[];
  claimControlMap: ClaimControlMapEntry[];
  comparatorFailureLogic: string[];
  complexityWarning: string;
  controls: ComparatorControlRow[];
  minimumComparatorSet: string[];
  planningStatuses: ComparatorPlanningStatus[];
  title: "Comparator Control Matrix";
}

export type ComparatorStatusMap = Record<ComparatorControlId, ComparatorPlanningStatus>;

export const comparatorControlMatrix: ComparatorControlMatrix = {
  title: "Comparator Control Matrix",
  planningStatuses: [
    "Not evaluated",
    "Required",
    "In progress placeholder",
    "Evidence needed",
    "Boundary concern",
  ],
  claimCategories: [
    "ordered loading",
    "trigger-specific release",
    "gate prevents premature leakage",
    "BPMO degradation improves persistence profile versus classical silica",
    "ELH hull improves interface behaviour versus simpler lipid systems",
    "carrier improves payload handling versus free payload",
    "complete vehicle does not create unacceptable carrier-only risk",
    "material mass-balance can be closed",
  ],
  controls: [
    {
      id: "classical-sba15-mcm41-baseline",
      name: "Classical SBA-15 / MCM-41 persistence baseline",
      isolates: "Classical silica persistence and ordered-porosity baseline behavior.",
      claimChallenged:
        "BPMO degradation improves persistence profile versus classical silica.",
      validationUse:
        "Used as the persistence baseline for comparing degradable organosilica behavior.",
      failureMeaning:
        "If BPMO does not improve degradation versus SBA-15 / MCM-41, the core needs redesign or return to atlas.",
      readouts: [
        "silicon tracking",
        "organ-retention mapping",
        "urine/feces recovery",
        "residual material accounting",
      ],
      currentEvidenceStatus: "Not evaluated",
      defaultPlanningStatus: "Required",
    },
    {
      id: "bpmo-core-alone",
      name: "BPMO core alone",
      isolates: "Core assembly, degradation, and silicon-containing material fate.",
      claimChallenged: "BPMO core value independent of payload, gate, or hull layers.",
      validationUse:
        "Separates core degradation and recovery from gate, hull, and payload effects.",
      failureMeaning:
        "If the core alone cannot be tracked or degraded, layered designs inherit unresolved core risk.",
      readouts: [
        "degradation-product identity",
        "ICP-MS / ICP-OES silicon tracking",
        "nitrogen sorption",
        "mass-balance recovery",
      ],
      currentEvidenceStatus: "Not evaluated",
      defaultPlanningStatus: "Required",
    },
    {
      id: "bpmo-payload-no-gate",
      name: "BPMO plus payload without gate",
      isolates: "Payload handling by the core without programmed gate chemistry.",
      claimChallenged: "trigger-specific release",
      validationUse:
        "Tests whether gate chemistry adds value beyond simple core-plus-payload loading.",
      failureMeaning:
        "If BPMO plus payload without gate performs similarly to BPMO–PEtG, the gate adds little value.",
      readouts: [
        "payload assay",
        "leakage assay",
        "release comparison",
        "payload mass recovery",
      ],
      currentEvidenceStatus: "Not evaluated",
      defaultPlanningStatus: "Required",
    },
    {
      id: "bpmo-inactive-gate",
      name: "BPMO plus inactive or non-cleavable gate",
      isolates: "Trigger dependence separate from nonspecific gate leakage or disruption.",
      claimChallenged: "trigger-specific release",
      validationUse:
        "Tests whether release requires the planned trigger-responsive gate chemistry.",
      failureMeaning:
        "If inactive/non-cleavable gate behaves like PEtG gate, trigger logic is not demonstrated.",
      readouts: [
        "trigger-release assay",
        "leakage assay",
        "LC-MS/MS gate-product tracking",
        "payload recovery",
      ],
      currentEvidenceStatus: "Not evaluated",
      defaultPlanningStatus: "Required",
    },
    {
      id: "bpmo-petg-no-elh",
      name: "BPMO–PEtG without ELH hull",
      isolates: "Core-plus-gate behavior without biomimetic hull complexity.",
      claimChallenged:
        "ELH hull improves interface behaviour versus simpler lipid systems",
      validationUse:
        "Tests whether the ELH hull contributes measurable interface value beyond BPMO–PEtG.",
      failureMeaning:
        "If BPMO–PEtG without ELH performs as well as complete BPMO–PEtG–ELH, the hull may not justify complexity.",
      readouts: [
        "protein-corona assessment",
        "macrophage uptake",
        "complement/cytokine/hemolysis assays",
        "material recovery mapping",
      ],
      currentEvidenceStatus: "Not evaluated",
      defaultPlanningStatus: "Required",
    },
    {
      id: "elh-hull-alone",
      name: "ELH hull alone",
      isolates: "Hull-only interface behavior and carrier-only risk.",
      claimChallenged:
        "complete vehicle does not create unacceptable carrier-only risk",
      validationUse:
        "Separates biomimetic hull behavior from core, gate, and payload effects.",
      failureMeaning:
        "If hull alone creates unresolved interface risk, the complete vehicle inherits carrier-only risk.",
      readouts: [
        "FRET lipid-mixing assay",
        "content-mixing assay",
        "cryo-TEM",
        "immune-interface panel",
      ],
      currentEvidenceStatus: "Not evaluated",
      defaultPlanningStatus: "Required",
    },
    {
      id: "pure-liposome-coated",
      name: "Pure liposome-coated comparator",
      isolates: "Simpler lipid coating or vesicle-interface behavior.",
      claimChallenged:
        "ELH hull improves interface behaviour versus simpler lipid systems.",
      validationUse:
        "Tests whether ELH complexity adds value beyond simpler lipid-interface controls.",
      failureMeaning:
        "If a liposome comparator performs as well with lower uncertainty, Vimana complexity may not earn its place.",
      readouts: [
        "lipid characterization",
        "protein-corona assessment",
        "cellular handling screen",
        "payload handling comparison",
      ],
      currentEvidenceStatus: "Not evaluated",
      defaultPlanningStatus: "Required",
    },
    {
      id: "plga-lipid-polymer",
      name: "PLGA / lipid-polymer fallback comparator",
      isolates: "Simpler degradable polymer/lipid delivery architecture.",
      claimChallenged:
        "carrier improves payload handling versus free payload",
      validationUse:
        "Provides a fallback complexity comparator for payload handling and material fate.",
      failureMeaning:
        "If PLGA / lipid-polymer comparator performs as well with lower uncertainty, Vimana complexity may not earn its place.",
      readouts: [
        "payload assay",
        "polymer degradation tracking",
        "lipid characterization",
        "urine/feces/organ mapping",
      ],
      currentEvidenceStatus: "Not evaluated",
      defaultPlanningStatus: "Required",
    },
    {
      id: "free-payload",
      name: "Free payload",
      isolates: "Payload behavior without carrier architecture.",
      claimChallenged:
        "carrier improves payload handling versus free payload",
      validationUse:
        "Tests whether any carrier architecture improves payload handling under the study context.",
      failureMeaning:
        "If free payload performs as well or better under the test context, the delivery architecture lacks advantage.",
      readouts: [
        "payload assay",
        "exposure comparison",
        "recovery mapping",
        "stability assessment",
      ],
      currentEvidenceStatus: "Not evaluated",
      defaultPlanningStatus: "Required",
    },
    {
      id: "empty-complete-vehicle",
      name: "Empty complete vehicle",
      isolates: "Carrier-only behavior for the complete layered vehicle.",
      claimChallenged:
        "complete vehicle does not create unacceptable carrier-only risk",
      validationUse:
        "Separates carrier-only material behavior from payload-associated effects.",
      failureMeaning:
        "If empty complete vehicle causes unacceptable risk, it is a carrier-only failure.",
      readouts: [
        "complement activation",
        "cytokine panel",
        "hemolysis",
        "macrophage uptake",
        "mass-balance recovery",
      ],
      currentEvidenceStatus: "Not evaluated",
      defaultPlanningStatus: "Required",
    },
  ],
  claimControlMap: [
    {
      claim: "ordered loading",
      requiredControlIds: ["bpmo-core-alone", "bpmo-payload-no-gate"],
    },
    {
      claim: "trigger-specific release",
      requiredControlIds: [
        "bpmo-payload-no-gate",
        "bpmo-inactive-gate",
      ],
    },
    {
      claim: "gate prevents premature leakage",
      requiredControlIds: [
        "bpmo-payload-no-gate",
        "bpmo-inactive-gate",
        "empty-complete-vehicle",
      ],
    },
    {
      claim: "BPMO degradation improves persistence profile versus classical silica",
      requiredControlIds: [
        "classical-sba15-mcm41-baseline",
        "bpmo-core-alone",
      ],
    },
    {
      claim: "ELH hull improves interface behaviour versus simpler lipid systems",
      requiredControlIds: [
        "bpmo-petg-no-elh",
        "elh-hull-alone",
        "pure-liposome-coated",
      ],
    },
    {
      claim: "carrier improves payload handling versus free payload",
      requiredControlIds: [
        "free-payload",
        "plga-lipid-polymer",
        "bpmo-payload-no-gate",
      ],
    },
    {
      claim: "complete vehicle does not create unacceptable carrier-only risk",
      requiredControlIds: [
        "empty-complete-vehicle",
        "elh-hull-alone",
      ],
    },
    {
      claim: "material mass-balance can be closed",
      requiredControlIds: [
        "classical-sba15-mcm41-baseline",
        "bpmo-core-alone",
        "bpmo-petg-no-elh",
        "empty-complete-vehicle",
      ],
    },
  ],
  comparatorFailureLogic: [
    "If BPMO core does not improve degradation versus SBA-15 / MCM-41, redesign or return to atlas.",
    "If BPMO plus payload without gate performs similarly to BPMO–PEtG, gate adds little value.",
    "If inactive/non-cleavable gate behaves like PEtG gate, trigger logic is not demonstrated.",
    "If BPMO–PEtG without ELH performs as well as complete BPMO–PEtG–ELH, hull may not justify complexity.",
    "If liposome or PLGA comparator performs as well with lower uncertainty, Vimana complexity may not earn its place.",
    "If empty complete vehicle causes unacceptable risk, carrier-only failure.",
    "If free payload performs as well or better under the test context, delivery architecture lacks advantage.",
  ],
  complexityWarning:
    "Each additional layer must demonstrate measurable value beyond simpler comparators. Complexity alone is not evidence of translation.",
  minimumComparatorSet: [
    "baseline persistence comparator",
    "core-only comparator",
    "no-gate comparator",
    "inactive-gate comparator",
    "no-hull comparator",
    "liposome / PLGA comparator",
    "free payload",
    "empty vehicle",
  ],
};

export function getComparatorControlMatrix(): ComparatorControlMatrix {
  return comparatorControlMatrix;
}

export function getDefaultComparatorStatusMap(
  controls: ComparatorControlRow[] = getComparatorControlMatrix().controls,
): ComparatorStatusMap {
  return Object.fromEntries(
    controls.map((control) => [control.id, control.defaultPlanningStatus]),
  ) as ComparatorStatusMap;
}

export function getComparatorControlName(id: ComparatorControlId): string {
  return (
    getComparatorControlMatrix().controls.find((control) => control.id === id)
      ?.name ?? id
  );
}

export function getComparatorMatrixSearchText(): string {
  const matrix = getComparatorControlMatrix();

  return [
    matrix.title,
    matrix.complexityWarning,
    ...matrix.claimCategories,
    ...matrix.comparatorFailureLogic,
    ...matrix.minimumComparatorSet,
    ...matrix.controls.flatMap((control) => [
      control.name,
      control.isolates,
      control.claimChallenged,
      control.validationUse,
      control.failureMeaning,
      control.currentEvidenceStatus,
      control.defaultPlanningStatus,
      ...control.readouts,
    ]),
    ...matrix.claimControlMap.flatMap((entry) => [
      entry.claim,
      ...entry.requiredControlIds.map((id) => getComparatorControlName(id)),
    ]),
  ].join(" ");
}
