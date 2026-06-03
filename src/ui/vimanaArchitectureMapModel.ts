export type VimanaArchitectureElementId =
  | "bpmo-core"
  | "petg-gate"
  | "elh-hull"
  | "payload"
  | "degradation-products"
  | "clearance-retention-ledger";

export interface VimanaArchitectureElement {
  assaysReadouts: string[];
  controls: string[];
  currentStatus: "theoretical / not evaluated";
  failureMode: string;
  id: VimanaArchitectureElementId;
  label: string;
  ledger: string;
  linkedGate: string;
  role: string;
  validationQuestion: string;
}

export interface VimanaArchitectureMap {
  elements: VimanaArchitectureElement[];
  failurePoints: string[];
  linkedValidationChain: string[];
  title: "Vimana Architecture Interaction Map";
  warning: string;
}

export const vimanaArchitectureElements: VimanaArchitectureElement[] = [
  {
    id: "bpmo-core",
    label: "BPMO core",
    role: "Degradable ordered organosilica core intended to separate payload loading from terminal material-fate accounting.",
    validationQuestion:
      "Can the core be identified, degraded, and reconciled without untracked silicon-containing residue?",
    failureMode:
      "Incomplete BPMO degradation, unidentified products, or residual silicon material outside the ledger.",
    linkedGate: "Checkpoint 3 - Core degradation and terminal-product identity",
    ledger: "BPMO core / silicon-containing material",
    controls: [
      "Classical SBA-15 / MCM-41 persistence baseline",
      "BPMO core alone",
    ],
    assaysReadouts: [
      "ICP-MS / ICP-OES silicon tracking",
      "degradation-product identity",
      "residual material accounting",
    ],
    currentStatus: "theoretical / not evaluated",
  },
  {
    id: "petg-gate",
    label: "PEtG gate",
    role: "Self-immolative lysis gate concept intended to separate retained payload from trigger-challenged release.",
    validationQuestion:
      "Can the gate remain stable before trigger and open under the planned trigger without ambiguous leakage?",
    failureMode:
      "Premature gate leakage, weak trigger response, or concerning gate-product burden.",
    linkedGate:
      "Checkpoint 2 - Gate stability, leakage, and triggered-release fidelity",
    ledger: "PEtG gate / glyoxylate-oxalate risk class",
    controls: [
      "BPMO plus payload without gate",
      "BPMO plus inactive/non-cleavable gate",
    ],
    assaysReadouts: [
      "leakage assay",
      "trigger-release assay",
      "LC-MS/MS gate-product tracking",
      "oxalate / glyoxylate burden check",
    ],
    currentStatus: "theoretical / not evaluated",
  },
  {
    id: "elh-hull",
    label: "ELH hull",
    role: "Biomimetic hull concept intended to test interface behavior separately from core and gate behavior.",
    validationQuestion:
      "Can the hull identity, fusion behavior, cellular handling, and immune interface be interpreted against controls?",
    failureMode:
      "ELH aggregation mistaken for fusion, protein-corona ambiguity, or immune activation above controls.",
    linkedGate: "Checkpoint 4 - Biological interface and cellular handling",
    ledger: "ELH hull / lipid-vesicle interface material",
    controls: [
      "BPMO-PEtG without ELH",
      "ELH hull alone",
      "pure liposome-coated comparator",
    ],
    assaysReadouts: [
      "FRET lipid-mixing",
      "content-mixing assay",
      "cryo-TEM",
      "protein-corona assessment",
      "complement activation",
      "cytokine panel",
      "hemolysis",
      "macrophage uptake",
    ],
    currentStatus: "theoretical / not evaluated",
  },
  {
    id: "payload",
    label: "Payload",
    role: "Payload planning path tracked separately from vehicle material so handling is not confused with carrier fate.",
    validationQuestion:
      "Can payload loading, release, recovery, and comparator exposure be interpreted without treating the vehicle as evidence?",
    failureMode:
      "Payload behavior is indistinguishable from simpler controls or cannot be recovered separately.",
    linkedGate: "Checkpoint 2 and comparator controls",
    ledger: "Payload",
    controls: [
      "free payload",
      "empty complete vehicle",
      "BPMO plus payload without gate",
    ],
    assaysReadouts: [
      "payload loading",
      "release profile",
      "payload recovery",
      "comparator exposure",
    ],
    currentStatus: "theoretical / not evaluated",
  },
  {
    id: "degradation-products",
    label: "Degradation products",
    role: "Terminal-product planning layer for silicon species, gate products, and burden-class checks.",
    validationQuestion:
      "Can degradation products be identified and connected to recovery routes without unbounded residue?",
    failureMode:
      "Untracked silicon residue, unresolved gate products, or oxalate / glyoxylate burden concern.",
    linkedGate: "Checkpoint 3 and Checkpoint 5",
    ledger: "silicon species, gate products, oxalate/glyoxylate risk class",
    controls: [
      "BPMO core alone",
      "PEtG/gate-only comparator where applicable",
    ],
    assaysReadouts: [
      "ICP-MS / ICP-OES",
      "LC-MS/MS",
      "oxalate / glyoxylate burden testing",
    ],
    currentStatus: "theoretical / not evaluated",
  },
  {
    id: "clearance-retention-ledger",
    label: "Clearance / retention ledger",
    role: "Fluxus accounting layer separating disappearance from blood from recovery, retention, residual burden, and unaccounted material.",
    validationQuestion:
      "Can payload, core, gate, hull, retained material, and unaccounted material be reconciled across routes?",
    failureMode:
      "Organ retention mistaken for clearance, poor mass-balance recovery, or no advantage versus simpler comparator.",
    linkedGate:
      "Checkpoint 5 - Material-fate recovery and mass-balance accounting",
    ledger:
      "blood persistence, urine recovery, fecal recovery, organ retention, residual tissue burden, unaccounted material",
    controls: [
      "complete vehicle",
      "empty vehicle",
      "simpler comparator systems",
    ],
    assaysReadouts: [
      "blood / urine / feces / organ recovery mapping",
      "residual tissue accounting",
    ],
    currentStatus: "theoretical / not evaluated",
  },
];

export const vimanaArchitectureMap: VimanaArchitectureMap = {
  title: "Vimana Architecture Interaction Map",
  warning:
    "This architecture map is a theoretical planning schematic. It is not experimental evidence, clinical validation, or regulatory qualification.",
  elements: vimanaArchitectureElements,
  failurePoints: [
    "premature gate leakage",
    "trigger failure",
    "incomplete BPMO degradation",
    "untracked silicon residue",
    "oxalate / glyoxylate burden concern",
    "ELH aggregation mistaken for fusion",
    "immune activation above controls",
    "organ retention mistaken for clearance",
    "poor mass-balance recovery",
    "no advantage versus simpler comparator",
  ],
  linkedValidationChain: [
    "Checkpoint 1: assembly identity / colloidal definition",
    "Checkpoint 2: gate stability / triggered-release fidelity",
    "Checkpoint 3: core degradation / terminal-product identity",
    "Checkpoint 4: biological interface / cellular handling",
    "Checkpoint 5: material-fate / mass-balance recovery",
    "final decision: Advance / Redesign / Return to Atlas / No decision",
  ],
};

export function getVimanaArchitectureMap(): VimanaArchitectureMap {
  return vimanaArchitectureMap;
}

export function getDefaultVimanaArchitectureElementId(): VimanaArchitectureElementId {
  return "bpmo-core";
}

export function getVimanaArchitectureElementById(
  id: VimanaArchitectureElementId,
): VimanaArchitectureElement {
  return (
    vimanaArchitectureElements.find((element) => element.id === id) ??
    vimanaArchitectureElements[0]
  );
}

export function getVimanaArchitectureSearchText(): string {
  const map = getVimanaArchitectureMap();

  return [
    map.title,
    map.warning,
    ...map.failurePoints,
    ...map.linkedValidationChain,
    ...map.elements.flatMap((element) => [
      element.label,
      element.role,
      element.validationQuestion,
      element.failureMode,
      element.linkedGate,
      element.ledger,
      element.currentStatus,
      ...element.controls,
      ...element.assaysReadouts,
    ]),
  ].join(" ");
}
