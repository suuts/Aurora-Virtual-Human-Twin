export type EvidenceType =
  | "literature"
  | "in vitro assay"
  | "organ-on-chip"
  | "ex vivo"
  | "animal legacy data"
  | "human microdose"
  | "computational estimate"
  | "unknown"
  | "not supplied";

export type EvidenceStatus =
  | "not supplied"
  | "pending"
  | "weak"
  | "moderate"
  | "strong"
  | "conflicting";

export type EvidenceFilter =
  | "All"
  | "Assembly"
  | "Gate"
  | "Core degradation"
  | "Biological interface"
  | "Fluxus / mass balance"
  | "Comparator controls";

export type EvidenceFieldValue = string | "not supplied";

export interface EvidenceEntry {
  assayReadoutType: EvidenceFieldValue;
  evidenceId: EvidenceFieldValue;
  evidenceStatus: EvidenceStatus;
  evidenceType: EvidenceType;
  linkedComparatorControl: EvidenceFieldValue;
  linkedMaterialLedger: EvidenceFieldValue;
  linkedValidationGate: EvidenceFieldValue;
  limitations: EvidenceFieldValue;
  measuredEndpoint: EvidenceFieldValue;
  resultValue: EvidenceFieldValue;
  sourceCitationPlaceholder: EvidenceFieldValue;
  title: EvidenceFieldValue;
  uncertaintyConfidenceNote: EvidenceFieldValue;
  units: EvidenceFieldValue;
}

export interface AssayEvidenceCard {
  assayName: string;
  evidenceStatus: "not supplied";
  filterTags: Exclude<EvidenceFilter, "All">[];
  linkedGate: string;
  linkedMaterialClass: string;
  tests: string;
  whyItMatters: string;
}

export const evidenceFilterOptions: EvidenceFilter[] = [
  "All",
  "Assembly",
  "Gate",
  "Core degradation",
  "Biological interface",
  "Fluxus / mass balance",
  "Comparator controls",
];

export const evidenceSchemaFields: Array<{
  field: keyof EvidenceEntry;
  label: string;
}> = [
  { field: "evidenceId", label: "evidence ID" },
  { field: "title", label: "title" },
  { field: "evidenceType", label: "evidence type" },
  { field: "linkedValidationGate", label: "linked validation checkpoint" },
  { field: "linkedMaterialLedger", label: "linked material ledger" },
  { field: "linkedComparatorControl", label: "linked comparator/control" },
  { field: "assayReadoutType", label: "assay/readout type" },
  { field: "measuredEndpoint", label: "measured endpoint" },
  { field: "units", label: "units" },
  { field: "resultValue", label: "result value" },
  {
    field: "uncertaintyConfidenceNote",
    label: "uncertainty / confidence note",
  },
  { field: "sourceCitationPlaceholder", label: "source / citation placeholder" },
  { field: "limitations", label: "limitations" },
  { field: "evidenceStatus", label: "evidence status" },
];

export const assayEvidenceCards: AssayEvidenceCard[] = [
  {
    assayName: "DLS / NTA size distribution",
    tests: "Particle size distribution, dispersity, and assembly consistency.",
    linkedGate: "Checkpoint 1 - Assembly identity and colloidal definition",
    linkedMaterialClass: "Complete vehicle / assembly identity",
    evidenceStatus: "not supplied",
    whyItMatters:
      "Size evidence helps distinguish planned assembly from aggregation or batch drift.",
    filterTags: ["Assembly", "Comparator controls"],
  },
  {
    assayName: "cryo-TEM morphology",
    tests: "Particle morphology, shell/core appearance, and aggregation artifacts.",
    linkedGate: "Checkpoint 1 - Assembly identity and colloidal definition",
    linkedMaterialClass: "BPMO core / ELH hull interface",
    evidenceStatus: "not supplied",
    whyItMatters:
      "Morphology evidence supports assembly identity before any higher-level claim.",
    filterTags: ["Assembly", "Biological interface"],
  },
  {
    assayName: "nitrogen sorption / pore structure",
    tests: "Pore structure and ordered porosity in the BPMO core.",
    linkedGate: "Checkpoint 1 - Assembly identity and colloidal definition",
    linkedMaterialClass: "BPMO core / silicon-containing material",
    evidenceStatus: "not supplied",
    whyItMatters:
      "Pore structure evidence checks whether the loading scaffold exists as planned.",
    filterTags: ["Assembly", "Core degradation"],
  },
  {
    assayName: "leakage assay",
    tests: "Payload leakage before intended trigger conditions.",
    linkedGate:
      "Checkpoint 2 - Gate stability, leakage, and triggered-release fidelity",
    linkedMaterialClass: "PEtG gate / payload containment",
    evidenceStatus: "not supplied",
    whyItMatters:
      "Leakage evidence is needed before gate stability can be interpreted.",
    filterTags: ["Gate", "Comparator controls"],
  },
  {
    assayName: "trigger-release assay",
    tests: "Release behavior under planned trigger challenge.",
    linkedGate:
      "Checkpoint 2 - Gate stability, leakage, and triggered-release fidelity",
    linkedMaterialClass: "PEtG gate / payload release",
    evidenceStatus: "not supplied",
    whyItMatters:
      "Trigger evidence separates planned release logic from nonspecific leakage.",
    filterTags: ["Gate", "Comparator controls"],
  },
  {
    assayName: "ICP-MS / ICP-OES silicon tracking",
    tests: "Silicon-containing core material, degradation products, and recovery.",
    linkedGate: "Checkpoint 3 - Core degradation and terminal-product identity",
    linkedMaterialClass: "BPMO core / silicon-containing material",
    evidenceStatus: "not supplied",
    whyItMatters:
      "Silicon tracking is needed to separate degradation, retention, and missing material.",
    filterTags: ["Core degradation", "Fluxus / mass balance"],
  },
  {
    assayName: "LC-MS/MS gate-product tracking",
    tests: "Gate-product identity and recovery after trigger or degradation challenge.",
    linkedGate: "Checkpoint 3 - Core degradation and terminal-product identity",
    linkedMaterialClass: "PEtG gate / terminal products",
    evidenceStatus: "not supplied",
    whyItMatters:
      "Gate-product evidence is needed before terminal-fragment burden can be bounded.",
    filterTags: ["Gate", "Core degradation", "Fluxus / mass balance"],
  },
  {
    assayName: "oxalate / glyoxylate burden testing",
    tests: "Potential burden class associated with gate-product chemistry.",
    linkedGate: "Checkpoint 3 - Core degradation and terminal-product identity",
    linkedMaterialClass: "PEtG gate / glyoxylate-oxalate risk class",
    evidenceStatus: "not supplied",
    whyItMatters:
      "Burden testing helps identify whether terminal chemistry creates a boundary concern.",
    filterTags: ["Gate", "Core degradation"],
  },
  {
    assayName: "complement activation",
    tests: "Complement-response signal against controls.",
    linkedGate: "Checkpoint 4 - Biological interface and cellular handling",
    linkedMaterialClass: "ELH hull / complete vehicle interface",
    evidenceStatus: "not supplied",
    whyItMatters:
      "Complement evidence helps bound immune-interface uncertainty.",
    filterTags: ["Biological interface", "Comparator controls"],
  },
  {
    assayName: "cytokine panel",
    tests: "Cytokine-response pattern against controls.",
    linkedGate: "Checkpoint 4 - Biological interface and cellular handling",
    linkedMaterialClass: "ELH hull / complete vehicle interface",
    evidenceStatus: "not supplied",
    whyItMatters:
      "Cytokine evidence helps interpret immune-interface behavior without assuming safety.",
    filterTags: ["Biological interface", "Comparator controls"],
  },
  {
    assayName: "hemolysis",
    tests: "Blood-compatibility boundary screen against controls.",
    linkedGate: "Checkpoint 4 - Biological interface and cellular handling",
    linkedMaterialClass: "Complete vehicle / hull interface",
    evidenceStatus: "not supplied",
    whyItMatters:
      "Hemolysis evidence is a boundary screen, not a clinical readiness claim.",
    filterTags: ["Biological interface", "Comparator controls"],
  },
  {
    assayName: "macrophage uptake",
    tests: "Macrophage-rich cellular handling and uptake pattern.",
    linkedGate: "Checkpoint 4 - Biological interface and cellular handling",
    linkedMaterialClass: "ELH hull / BPMO core / complete vehicle",
    evidenceStatus: "not supplied",
    whyItMatters:
      "Uptake evidence helps separate interface handling from untracked retention.",
    filterTags: ["Biological interface", "Fluxus / mass balance"],
  },
  {
    assayName: "FRET lipid-mixing",
    tests: "Lipid mixing or fusion-like behavior of the ELH hull.",
    linkedGate: "Checkpoint 4 - Biological interface and cellular handling",
    linkedMaterialClass: "ELH hull / lipid-vesicle interface material",
    evidenceStatus: "not supplied",
    whyItMatters:
      "Lipid-mixing evidence helps separate hull fusion behavior from aggregation artifacts.",
    filterTags: ["Biological interface"],
  },
  {
    assayName: "content-mixing assay",
    tests: "Content mixing that may indicate fusion-associated behavior.",
    linkedGate: "Checkpoint 4 - Biological interface and cellular handling",
    linkedMaterialClass: "ELH hull / lipid-vesicle interface material",
    evidenceStatus: "not supplied",
    whyItMatters:
      "Content-mixing evidence helps interpret whether apparent fusion is meaningful.",
    filterTags: ["Biological interface"],
  },
  {
    assayName: "blood / urine / feces / organ recovery mapping",
    tests: "Recovery routes and residual material accounting across fate compartments.",
    linkedGate: "Checkpoint 5 - Material-fate recovery and mass-balance accounting",
    linkedMaterialClass: "Payload / BPMO core / gate products / ELH hull",
    evidenceStatus: "not supplied",
    whyItMatters:
      "Recovery mapping is needed before disappearance from blood can be interpreted as material accounting.",
    filterTags: ["Fluxus / mass balance", "Comparator controls"],
  },
];

export function createEmptyEvidenceEntry(
  overrides: Partial<EvidenceEntry> = {},
): EvidenceEntry {
  return {
    assayReadoutType: "not supplied",
    evidenceId: "not supplied",
    evidenceStatus: "not supplied",
    evidenceType: "not supplied",
    linkedComparatorControl: "not supplied",
    linkedMaterialLedger: "not supplied",
    linkedValidationGate: "not supplied",
    limitations: "not supplied",
    measuredEndpoint: "not supplied",
    resultValue: "not supplied",
    sourceCitationPlaceholder: "not supplied",
    title: "not supplied",
    uncertaintyConfidenceNote: "not supplied",
    units: "not supplied",
    ...overrides,
  };
}

export function formatEvidenceStatus(status: EvidenceStatus): string {
  return status === "not supplied" ? "Not supplied" : capitalize(status);
}

export function getAssayEvidenceCards(
  filter: EvidenceFilter = "All",
): AssayEvidenceCard[] {
  if (filter === "All") {
    return assayEvidenceCards;
  }

  return assayEvidenceCards.filter((card) => card.filterTags.includes(filter));
}

export function getEvidenceSchemaSearchText(): string {
  return [
    ...evidenceSchemaFields.map((field) => field.label),
    ...evidenceFilterOptions,
    ...assayEvidenceCards.flatMap((card) => [
      card.assayName,
      card.tests,
      card.linkedGate,
      card.linkedMaterialClass,
      card.evidenceStatus,
      card.whyItMatters,
      ...card.filterTags,
    ]),
  ].join(" ");
}

function capitalize(value: string): string {
  return `${value.slice(0, 1).toUpperCase()}${value.slice(1)}`;
}
