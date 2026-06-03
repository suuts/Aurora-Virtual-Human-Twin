export type VimanaParticleRegionId =
  | "bpmo-core"
  | "payload"
  | "petg-gate"
  | "elh-hull"
  | "degradation-products"
  | "clearance-retention-ledger";

export interface VimanaParticleRegion {
  assaysReadouts: string[];
  controls: string[];
  currentStatus: "theoretical / not evaluated";
  failureMode: string;
  id: VimanaParticleRegionId;
  label: string;
  ledger: string;
  linkedGate: string;
  role: string;
  validationQuestion: string;
}

export interface VimanaParticleLegendItem {
  color: string;
  description: string;
  label: string;
}

export interface VimanaParticleSchematicModel {
  failurePathways: string[];
  legendItems: VimanaParticleLegendItem[];
  regions: VimanaParticleRegion[];
  title: "2D Vimana Particle Schematic";
  warning: string;
}

export const vimanaParticleRegions: VimanaParticleRegion[] = [
  {
    id: "bpmo-core",
    label: "BPMO core",
    role: "Degradable porous core for loading and terminal-product mapping.",
    validationQuestion:
      "Can core degradation products and residual silicon-containing material be identified and reconciled against persistence controls?",
    failureMode: "Incomplete degradation or untracked silicon residue.",
    linkedGate: "Checkpoint 3 - Core degradation and terminal-product identity",
    ledger: "BPMO core / silicon-containing material",
    controls: ["classical SBA-15 / MCM-41", "BPMO core alone"],
    assaysReadouts: [
      "ICP-MS / ICP-OES silicon tracking",
      "degradation-product identity",
      "residual material accounting",
    ],
    currentStatus: "theoretical / not evaluated",
  },
  {
    id: "payload",
    label: "Payload",
    role: "Educational payload placeholder for release and recovery planning.",
    validationQuestion:
      "Can payload loading, release, and recovery be interpreted against free payload and empty vehicle controls?",
    failureMode: "Poor payload recovery or no advantage versus free payload.",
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
    id: "petg-gate",
    label: "PEtG gate",
    role: "Programmed gate intended to retain payload before trigger and degrade after activation.",
    validationQuestion:
      "Can the gate retain payload before trigger, open after the planned trigger, and produce interpretable gate-product readouts?",
    failureMode:
      "Premature leakage, toxic gate fragments, or failure to open under trigger.",
    linkedGate:
      "Checkpoint 2 - Gate stability, leakage, and triggered-release fidelity",
    ledger: "PEtG gate / glyoxylate-oxalate risk class",
    controls: [
      "BPMO plus payload without gate",
      "inactive/non-cleavable gate",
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
    role: "Biomimetic interface layer for shielding and biological-interface testing.",
    validationQuestion:
      "Can shielding and immune-interface behavior be distinguished from aggregation, corona effects, or simpler lipid comparators?",
    failureMode:
      "Aggregation mistaken for fusion, immune activation, or protein-corona ambiguity.",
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
    id: "degradation-products",
    label: "Degradation products",
    role: "Terminal material and gate-product accounting.",
    validationQuestion:
      "Can terminal silicon species, gate products, and burden-class concerns be identified without unaccounted residue?",
    failureMode:
      "Unidentified terminal products or unacceptable residue burden.",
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
    label: "Fluxus ledger",
    role: "Clearance, retention, and unaccounted-material reconciliation.",
    validationQuestion:
      "Can blood persistence, urine and fecal recovery, organ retention, residual tissue burden, and unaccounted material be separated?",
    failureMode: "Disappearance from blood mistaken for clearance.",
    linkedGate:
      "Checkpoint 5 - Material-fate recovery and mass-balance accounting",
    ledger:
      "blood persistence, urine recovery, fecal recovery, organ retention, residual tissue burden, unaccounted material",
    controls: ["complete vehicle", "empty vehicle", "simpler comparator systems"],
    assaysReadouts: [
      "blood / urine / feces / organ recovery mapping",
      "residual tissue accounting",
    ],
    currentStatus: "theoretical / not evaluated",
  },
];

export const vimanaParticleSchematicModel: VimanaParticleSchematicModel = {
  title: "2D Vimana Particle Schematic",
  warning:
    "This particle schematic is a theoretical planning diagram only. It is not experimental evidence, clinical validation, regulatory qualification, or proof of material performance.",
  regions: vimanaParticleRegions,
  legendItems: [
    {
      label: "core",
      color: "#bae6fd",
      description: "BPMO / PMO degradable porous core planning layer.",
    },
    {
      label: "gate",
      color: "#fde68a",
      description: "PEtG self-immolative polymer gate planning layer.",
    },
    {
      label: "hull",
      color: "#ddd6fe",
      description: "ELH biomimetic vesicle hull planning layer.",
    },
    {
      label: "payload",
      color: "#fecaca",
      description: "Educational payload domains tracked separately.",
    },
    {
      label: "degradation products",
      color: "#bbf7d0",
      description: "Terminal material and gate-product outputs.",
    },
    {
      label: "clearance / retention ledger",
      color: "#e2e8f0",
      description: "Fluxus recovery, retention, and unaccounted-material ledger.",
    },
  ],
  failurePathways: [
    "premature leakage",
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
};

export function getVimanaParticleSchematicModel(): VimanaParticleSchematicModel {
  return vimanaParticleSchematicModel;
}

export function getDefaultVimanaParticleRegionId(): VimanaParticleRegionId {
  return "bpmo-core";
}

export function getVimanaParticleRegionById(
  id: VimanaParticleRegionId,
): VimanaParticleRegion {
  return (
    vimanaParticleRegions.find((region) => region.id === id) ??
    vimanaParticleRegions[0]
  );
}

export function getVimanaParticleSchematicSearchText(): string {
  const model = getVimanaParticleSchematicModel();

  return [
    model.title,
    model.warning,
    ...model.failurePathways,
    ...model.legendItems.flatMap((item) => [
      item.label,
      item.description,
      item.color,
    ]),
    ...model.regions.flatMap((region) => [
      region.label,
      region.role,
      region.validationQuestion,
      region.failureMode,
      region.linkedGate,
      region.ledger,
      region.currentStatus,
      ...region.controls,
      ...region.assaysReadouts,
    ]),
  ].join(" ");
}
