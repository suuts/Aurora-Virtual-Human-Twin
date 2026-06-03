export type DecisionStatus = "Advance" | "Redesign" | "Defer" | "Return to Atlas";

export type MaterialFamilyId =
  | "black-phosphorus"
  | "bpmo-pmo"
  | "classical-sba15-mcm41"
  | "coacervates"
  | "elh-hybrid-vesicle"
  | "magnetite-grafts"
  | "mof-cof"
  | "mxenes"
  | "petg-gate"
  | "plga-lipid-polymer";

export interface MaterialFamily {
  caution: string;
  gen6Status: string;
  id: MaterialFamilyId;
  mainLimitation: string;
  mainStrength: string;
  name: string;
  primaryRole: string;
  status: DecisionStatus;
}

export interface FateLedgerEntry {
  category:
    | "blood persistence"
    | "urine recovery"
    | "fecal recovery"
    | "liver / spleen / macrophage-rich retention"
    | "kidney / renal-boundary burden"
    | "residual tissue burden"
    | "unaccounted material";
  note: string;
}

export interface RuleSet {
  id: "clarus" | "limen" | "fluxus";
  items: string[];
  title: string;
}

export interface VimanaCandidate {
  finalDecisionOptions: DecisionStatus[];
  gates: string[];
  layers: string[];
  name: string;
  nonClaim: string;
  status: string;
}

export const materialsAtlasFamilies: MaterialFamily[] = [
  {
    id: "classical-sba15-mcm41",
    name: "Classical SBA-15 / MCM-41",
    primaryRole: "historical ordered-porosity baseline",
    mainStrength: "ordered porosity and loading",
    mainLimitation: "persistence and incomplete clearance",
    gen6Status:
      "Historical comparison baseline; use to define persistence, retention, and clearance-testing boundaries.",
    status: "Return to Atlas",
    caution:
      "Organ retention and renal-boundary questions must be tested rather than assumed.",
  },
  {
    id: "bpmo-pmo",
    name: "BPMO / PMO organosilica",
    primaryRole: "degradable porous core",
    mainStrength: "ordered loading plus programmable degradation",
    mainLimitation:
      "product identity, immune response, and mass-balance uncertainty",
    gen6Status:
      "Potential Gen 6 core candidate if terminal products and quantitative recovery can be resolved.",
    status: "Advance",
    caution:
      "Theoretical materials-atlas status only; requires literature or experimental validation.",
  },
  {
    id: "petg-gate",
    name: "PEtG / self-immolative polymer gate",
    primaryRole: "programmed payload gate and trigger layer",
    mainStrength: "tunable release logic and degradation-coupled gating",
    mainLimitation: "gate chemistry toxicity and uncontrolled leakage uncertainty",
    gen6Status:
      "Redesign around trigger fidelity, terminal fragments, and reproducible leakage tests.",
    status: "Redesign",
    caution:
      "Gate safety and product identity are unresolved in this educational prototype.",
  },
  {
    id: "elh-hybrid-vesicle",
    name: "ELH hybrid vesicle hull",
    primaryRole: "biomimetic interface and shielding hull",
    mainStrength: "interface tuning and potential immune-facing camouflage",
    mainLimitation: "unstable biomimetic assembly and batch reproducibility",
    gen6Status:
      "Redesign until assembly identity, stability, and handling by cells are trackable.",
    status: "Redesign",
    caution:
      "Biomimetic behavior is hypothesis-generating only without characterization.",
  },
  {
    id: "plga-lipid-polymer",
    name: "PLGA / lipid-polymer comparator",
    primaryRole: "benchmark degradable carrier comparator",
    mainStrength: "broad comparator familiarity and degradable polymer framing",
    mainLimitation: "payload leakage, polydispersity, and fate attribution complexity",
    gen6Status:
      "Comparator family for assay calibration and clearance-led design controls.",
    status: "Defer",
    caution:
      "Comparator role only; no clinical or dosing inference is made here.",
  },
  {
    id: "mof-cof",
    name: "MOF / COF scaffold",
    primaryRole: "high-surface-area framework scaffold",
    mainStrength: "programmable structure and high loading potential",
    mainLimitation: "node/linker fate, stability, and elemental burden uncertainty",
    gen6Status:
      "Defer until scaffold breakdown products and recovery pathways are bounded.",
    status: "Defer",
    caution:
      "Framework persistence and terminal-product identity need explicit evidence.",
  },
  {
    id: "black-phosphorus",
    name: "Black phosphorus degradable 2D module",
    primaryRole: "degradable 2D material module",
    mainStrength: "degradation potential and layered functional surface",
    mainLimitation: "oxidation control, product mapping, and exposure stability",
    gen6Status:
      "Defer pending controlled degradation, recovery, and biological interface tests.",
    status: "Defer",
    caution:
      "Degradation does not equal validated clearance without product recovery.",
  },
  {
    id: "mxenes",
    name: "MXenes",
    primaryRole: "functional 2D surface and responsive material module",
    mainStrength: "surface tunability and responsive properties",
    mainLimitation: "elemental burden, persistence, and long-term residue tracking",
    gen6Status:
      "Return to Atlas until terminal fate and residue accounting are credible.",
    status: "Return to Atlas",
    caution:
      "Persistent residue and untracked elemental burden remain boundary concerns.",
  },
  {
    id: "coacervates",
    name: "Coacervates",
    primaryRole: "soft phase-separated carrier compartment",
    mainStrength: "mild assembly and tunable encapsulation environment",
    mainLimitation: "stability, leakage, and biological dilution sensitivity",
    gen6Status:
      "Redesign around reproducible assembly and leakage-under-dilution testing.",
    status: "Redesign",
    caution:
      "Soft-assembly behavior is context-sensitive and not validated here.",
  },
  {
    id: "magnetite-grafts",
    name: "Magnetite grafts",
    primaryRole: "magnetic guidance or imaging-adjacent graft module",
    mainStrength: "magnetic responsiveness and trackable inorganic core possibility",
    mainLimitation: "iron burden, macrophage handling, and long-term retention",
    gen6Status:
      "Defer until macrophage-rich retention and terminal iron accounting are explicit.",
    status: "Defer",
    caution:
      "Magnetic utility does not resolve retention or clearance uncertainty.",
  },
];

export const clarusLimenFluxusRules: RuleSet[] = [
  {
    id: "clarus",
    title: "Clarus Rule",
    items: [
      "ordered loading",
      "programmed degradation",
      "identifiable terminal products",
      "credible clearance route",
      "bounded toxicity uncertainty",
      "reproducible testability",
    ],
  },
  {
    id: "limen",
    title: "Limen Boundary",
    items: [
      "persistent residue",
      "untracked elemental burden",
      "uncontrolled leakage",
      "toxic gate chemistry",
      "unstable biomimetic assembly",
      "clinical overclaiming",
    ],
  },
  {
    id: "fluxus",
    title: "Fluxus Pathway",
    items: [
      "terminal product identity",
      "quantitative mass tracking",
      "blood/urine/feces mapping",
      "organ retention",
      "clearance versus redistribution",
    ],
  },
];

export const fateLedgerEntries: FateLedgerEntry[] = [
  {
    category: "blood persistence",
    note: "Qualitative placeholder for circulation-time evidence.",
  },
  {
    category: "urine recovery",
    note: "Qualitative placeholder for urinary recovery or renal-boundary testing.",
  },
  {
    category: "fecal recovery",
    note: "Qualitative placeholder for fecal or hepatobiliary recovery evidence.",
  },
  {
    category: "liver / spleen / macrophage-rich retention",
    note: "Qualitative placeholder for macrophage-rich organ retention evidence.",
  },
  {
    category: "kidney / renal-boundary burden",
    note: "Qualitative placeholder for renal-boundary burden evidence.",
  },
  {
    category: "residual tissue burden",
    note: "Qualitative placeholder for tissue residue mapping.",
  },
  {
    category: "unaccounted material",
    note: "Qualitative placeholder for missing mass or untracked residue.",
  },
];

export const vimanaCandidate: VimanaCandidate = {
  name: "BPMO-PEtG-ELH Vimana nanocarrier candidate",
  layers: [
    "BPMO core",
    "PEtG gate",
    "ELH hull",
    "payload",
    "degradation/byproduct ledger",
    "material-fate ledger",
  ],
  status:
    "theoretical / not synthesized / not characterized / not experimentally validated / not clinical",
  nonClaim:
    "not synthesized, not characterized, not experimentally validated, not clinical",
  gates: [
    "Checkpoint 1: assembly identity and colloidal definition",
    "Checkpoint 2: gate stability, leakage, and triggered-release fidelity",
    "Checkpoint 3: core degradation and terminal-product identity",
    "Checkpoint 4: biological interface and cellular handling",
    "Checkpoint 5: material-fate recovery and mass-balance accounting",
  ],
  finalDecisionOptions: ["Advance", "Redesign", "Return to Atlas"],
};

export function getDefaultSelectedMaterialId(): MaterialFamilyId {
  return "classical-sba15-mcm41";
}

export function getMaterialFamilyById(id: MaterialFamilyId): MaterialFamily {
  return (
    materialsAtlasFamilies.find((family) => family.id === id) ??
    materialsAtlasFamilies[0]
  );
}

export function getMaterialFateLedger(): FateLedgerEntry[] {
  return fateLedgerEntries;
}

export function getVimanaCandidate(): VimanaCandidate {
  return vimanaCandidate;
}
