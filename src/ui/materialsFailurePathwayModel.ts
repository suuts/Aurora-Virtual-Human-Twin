import {
  getDefaultSelectedMaterialId,
  type DecisionStatus,
  type MaterialFamilyId,
} from "./materialsAtlasModel";

export type FailureCriterionStatus =
  | "Candidate strength"
  | "Requires assay"
  | "Boundary concern"
  | "Comparator needed"
  | "Not evaluated";

export type FailureCriterionName =
  | "Ordered / measurable loading"
  | "Programmed degradation"
  | "Identifiable terminal products"
  | "Credible clearance route"
  | "Bounded toxicity uncertainty"
  | "Reproducible testability"
  | "Comparator advantage"
  | "Mass-balance recoverability";

export interface FailureCriterionResult {
  criterion: FailureCriterionName;
  rationale: string;
  status: FailureCriterionStatus;
}

export interface MaterialsFailurePathway {
  criteria: FailureCriterionResult[];
  materialId: MaterialFamilyId;
  suggestedNextAssays: string[];
  successEvidence: string[];
  whyItMayFail: string[];
}

export interface DecisionExplanation {
  detail: string;
  status: DecisionStatus;
}

export const failureCriteriaNames: FailureCriterionName[] = [
  "Ordered / measurable loading",
  "Programmed degradation",
  "Identifiable terminal products",
  "Credible clearance route",
  "Bounded toxicity uncertainty",
  "Reproducible testability",
  "Comparator advantage",
  "Mass-balance recoverability",
];

const decisionExplanations: Record<DecisionStatus, string> = {
  Advance: "Evidence path is coherent but still not validated.",
  Redesign: "One or more risks require architecture changes.",
  Defer: "Promising but missing tractable evidence.",
  "Return to Atlas": "Failure modes dominate current usefulness.",
};

const sharedSuccessEvidence = [
  "reproducible synthesis",
  "quantified loading",
  "terminal product identity",
  "silicon / metal / polymer / lipid / payload mass recovery",
  "urine/feces/organ mapping",
  "comparator advantage versus simpler controls",
  "immune-interface evidence below or comparable to controls",
];

const pathwayByMaterial: Record<MaterialFamilyId, MaterialsFailurePathway> = {
  "classical-sba15-mcm41": {
    materialId: "classical-sba15-mcm41",
    criteria: buildCriteria({
      "Ordered / measurable loading": [
        "Candidate strength",
        "Ordered porosity and loading are the reason this family remains useful as a historical baseline.",
      ],
      "Programmed degradation": [
        "Boundary concern",
        "Classical silica persistence remains a core boundary risk to test.",
      ],
      "Identifiable terminal products": [
        "Requires assay",
        "Terminal silicon species and residual material would need explicit accounting.",
      ],
      "Credible clearance route": [
        "Boundary concern",
        "Clearance cannot be inferred from blood disappearance or organ distribution alone.",
      ],
      "Bounded toxicity uncertainty": [
        "Requires assay",
        "Retention, renal-boundary burden, and residue questions remain assay-dependent.",
      ],
      "Reproducible testability": [
        "Candidate strength",
        "This family is useful as a repeatable persistence and retention comparator.",
      ],
      "Comparator advantage": [
        "Comparator needed",
        "Usefulness is mainly as a baseline rather than a forward candidate.",
      ],
      "Mass-balance recoverability": [
        "Boundary concern",
        "Untracked residue and incomplete recovery remain failure-pathway risks.",
      ],
    }),
    whyItMayFail: [
      "persistence",
      "incomplete clearance",
      "untracked residue",
      "organ-retention uncertainty",
    ],
    successEvidence: [
      "silicon / metal / polymer / lipid / payload mass recovery",
      "urine/feces/organ mapping",
      "persistence boundaries relative to degradable comparators",
      "immune-interface evidence below or comparable to controls",
    ],
    suggestedNextAssays: [
      "silicon tracking",
      "organ-retention mapping",
      "urine/feces recovery",
      "persistence comparator study",
    ],
  },
  "bpmo-pmo": {
    materialId: "bpmo-pmo",
    criteria: buildCriteria({
      "Ordered / measurable loading": [
        "Candidate strength",
        "The porous core concept supports ordered loading if measured directly.",
      ],
      "Programmed degradation": [
        "Requires assay",
        "Degradation must be demonstrated rather than assumed from architecture.",
      ],
      "Identifiable terminal products": [
        "Boundary concern",
        "Terminal silicon products and organic fragments require identity mapping.",
      ],
      "Credible clearance route": [
        "Requires assay",
        "Clearance routes need blood, urine, feces, organ, and residual mapping.",
      ],
      "Bounded toxicity uncertainty": [
        "Requires assay",
        "Immune response and terminal-product burden remain unresolved.",
      ],
      "Reproducible testability": [
        "Candidate strength",
        "The architecture is testable if synthesis and degradation assays are reproducible.",
      ],
      "Comparator advantage": [
        "Comparator needed",
        "It must remain useful versus simpler silica and polymer controls.",
      ],
      "Mass-balance recoverability": [
        "Boundary concern",
        "Mass-balance recovery is a central uncertainty for this material family.",
      ],
    }),
    whyItMayFail: [
      "incomplete degradation",
      "uncertain terminal silicon products",
      "immune response",
      "mass-balance recovery",
    ],
    successEvidence: [
      "reproducible synthesis",
      "quantified loading",
      "terminal product identity",
      "silicon / metal / polymer / lipid / payload mass recovery",
      "urine/feces/organ mapping",
      "immune-interface evidence below or comparable to controls",
    ],
    suggestedNextAssays: [
      "degradation-product identity",
      "ICP-MS / ICP-OES silicon tracking",
      "macrophage uptake",
      "mass-balance recovery",
    ],
  },
  "petg-gate": {
    materialId: "petg-gate",
    criteria: buildCriteria({
      "Ordered / measurable loading": [
        "Requires assay",
        "Gate performance depends on measured payload containment.",
      ],
      "Programmed degradation": [
        "Candidate strength",
        "Self-immolative logic is the planned design advantage if trigger-specific.",
      ],
      "Identifiable terminal products": [
        "Boundary concern",
        "Gate products and burden classes must be identified directly.",
      ],
      "Credible clearance route": [
        "Requires assay",
        "Gate fragments need recovery and burden mapping.",
      ],
      "Bounded toxicity uncertainty": [
        "Boundary concern",
        "Glyoxylate / oxalate burden remains a boundary concern.",
      ],
      "Reproducible testability": [
        "Requires assay",
        "Leakage and trigger fidelity must be reproducible under planned conditions.",
      ],
      "Comparator advantage": [
        "Comparator needed",
        "The gate must outperform simpler release controls.",
      ],
      "Mass-balance recoverability": [
        "Requires assay",
        "Payload and gate-product recovery must both close.",
      ],
    }),
    whyItMayFail: [
      "premature leakage",
      "trigger failure",
      "glyoxylate / oxalate burden",
    ],
    successEvidence: [
      "low premature leakage",
      "trigger-specific release",
      "terminal product identity",
      "silicon / metal / polymer / lipid / payload mass recovery",
      "comparator advantage versus simpler controls",
    ],
    suggestedNextAssays: [
      "leakage assay",
      "trigger-release assay",
      "LC-MS/MS gate-product tracking",
      "oxalate / glyoxylate burden testing",
    ],
  },
  "elh-hybrid-vesicle": {
    materialId: "elh-hybrid-vesicle",
    criteria: buildCriteria({
      "Ordered / measurable loading": [
        "Requires assay",
        "Hull loading and association need direct characterization.",
      ],
      "Programmed degradation": [
        "Not evaluated",
        "This hull is primarily an interface layer rather than a degradation engine.",
      ],
      "Identifiable terminal products": [
        "Requires assay",
        "Lipid, protein, and hull-associated products need tracking.",
      ],
      "Credible clearance route": [
        "Requires assay",
        "Biomimetic handling must be separated from persistence or redistribution.",
      ],
      "Bounded toxicity uncertainty": [
        "Boundary concern",
        "Immune activation and protein-corona ambiguity are central risks.",
      ],
      "Reproducible testability": [
        "Requires assay",
        "Heterogeneity and batch-to-batch identity must be bounded.",
      ],
      "Comparator advantage": [
        "Comparator needed",
        "It must outperform simpler liposome-coated comparators.",
      ],
      "Mass-balance recoverability": [
        "Requires assay",
        "Hull material needs lipid and protein accounting across fate routes.",
      ],
    }),
    whyItMayFail: [
      "heterogeneity",
      "fusion uncertainty",
      "protein-corona ambiguity",
      "immune activation",
    ],
    successEvidence: [
      "reproducible synthesis",
      "quantified loading",
      "lipid / protein hull identity",
      "urine/feces/organ mapping",
      "immune-interface evidence below or comparable to controls",
      "comparator advantage versus simpler controls",
    ],
    suggestedNextAssays: [
      "FRET lipid-mixing",
      "content-mixing assay",
      "cryo-TEM",
      "protein-corona assessment",
      "complement/cytokine/hemolysis assays",
    ],
  },
  "plga-lipid-polymer": {
    materialId: "plga-lipid-polymer",
    criteria: buildCriteria({
      "Ordered / measurable loading": [
        "Requires assay",
        "Payload loading and leakage need direct measurement.",
      ],
      "Programmed degradation": [
        "Candidate strength",
        "Polymer degradation provides a useful comparator frame.",
      ],
      "Identifiable terminal products": [
        "Requires assay",
        "Polymer, lipid, and payload products need fate attribution.",
      ],
      "Credible clearance route": [
        "Requires assay",
        "Clearance requires blood, excreta, organ, and residue mapping.",
      ],
      "Bounded toxicity uncertainty": [
        "Requires assay",
        "Interface and payload-dependent concerns remain study-specific.",
      ],
      "Reproducible testability": [
        "Requires assay",
        "Polydispersity and leakage must be controlled for comparator use.",
      ],
      "Comparator advantage": [
        "Candidate strength",
        "This family is useful as a fallback comparator.",
      ],
      "Mass-balance recoverability": [
        "Requires assay",
        "Mass recovery needs component-resolved methods.",
      ],
    }),
    whyItMayFail: [
      "payload leakage",
      "polydispersity",
      "fate attribution complexity",
    ],
    successEvidence: sharedSuccessEvidence,
    suggestedNextAssays: [
      "payload assay",
      "polymer degradation tracking",
      "lipid characterization",
      "urine/feces/organ mapping",
    ],
  },
  "mof-cof": {
    materialId: "mof-cof",
    criteria: buildCriteria({
      "Ordered / measurable loading": [
        "Candidate strength",
        "Framework structure supports high loading if measured directly.",
      ],
      "Programmed degradation": [
        "Requires assay",
        "Framework breakdown must be mapped under intended conditions.",
      ],
      "Identifiable terminal products": [
        "Boundary concern",
        "Metal or linker terminal products can dominate uncertainty.",
      ],
      "Credible clearance route": [
        "Boundary concern",
        "Elemental and linker burden require fate-route mapping.",
      ],
      "Bounded toxicity uncertainty": [
        "Boundary concern",
        "Metal/linker toxicity and clearance uncertainty are key failure pathways.",
      ],
      "Reproducible testability": [
        "Requires assay",
        "Framework stability and degradation must be reproducible.",
      ],
      "Comparator advantage": [
        "Comparator needed",
        "High loading must justify added terminal-product uncertainty.",
      ],
      "Mass-balance recoverability": [
        "Requires assay",
        "Metal, linker, and payload recovery need separate accounting.",
      ],
    }),
    whyItMayFail: [
      "metal/linker toxicity",
      "clearance uncertainty",
      "framework persistence",
    ],
    successEvidence: sharedSuccessEvidence,
    suggestedNextAssays: [
      "metal/linker release",
      "degradation-product identity",
      "clearance and tissue-burden mapping",
    ],
  },
  "black-phosphorus": {
    materialId: "black-phosphorus",
    criteria: buildCriteria({
      "Ordered / measurable loading": [
        "Requires assay",
        "Layered surface loading needs direct quantification.",
      ],
      "Programmed degradation": [
        "Candidate strength",
        "Degradation potential is a useful hypothesis if product fate is mapped.",
      ],
      "Identifiable terminal products": [
        "Requires assay",
        "Phosphate and intermediate species need accounting.",
      ],
      "Credible clearance route": [
        "Requires assay",
        "Degradation products and tissue retention need recovery mapping.",
      ],
      "Bounded toxicity uncertainty": [
        "Requires assay",
        "Oxidation and exposure stability remain context-dependent.",
      ],
      "Reproducible testability": [
        "Requires assay",
        "Oxidative degradation must be controlled and reproducible.",
      ],
      "Comparator advantage": [
        "Comparator needed",
        "The 2D module must justify complexity versus simpler degradable controls.",
      ],
      "Mass-balance recoverability": [
        "Requires assay",
        "Phosphorus species and payload recovery must be reconciled.",
      ],
    }),
    whyItMayFail: [
      "oxidation control",
      "product mapping",
      "exposure stability",
    ],
    successEvidence: sharedSuccessEvidence,
    suggestedNextAssays: [
      "oxidative degradation tracking",
      "phosphate/species accounting",
      "tissue-retention assessment",
    ],
  },
  mxenes: {
    materialId: "mxenes",
    criteria: buildCriteria({
      "Ordered / measurable loading": [
        "Requires assay",
        "Surface loading must be quantified under intended conditions.",
      ],
      "Programmed degradation": [
        "Boundary concern",
        "Persistence and oxidation pathways remain central risks.",
      ],
      "Identifiable terminal products": [
        "Boundary concern",
        "Elemental and oxidation products need direct identity mapping.",
      ],
      "Credible clearance route": [
        "Boundary concern",
        "Persistent residue and tissue retention must be bounded.",
      ],
      "Bounded toxicity uncertainty": [
        "Boundary concern",
        "Elemental toxicity and immune response remain unresolved.",
      ],
      "Reproducible testability": [
        "Requires assay",
        "Oxidation and surface state need reproducible characterization.",
      ],
      "Comparator advantage": [
        "Comparator needed",
        "Functional surface value must justify residue uncertainty.",
      ],
      "Mass-balance recoverability": [
        "Boundary concern",
        "Elemental persistence and residual material require full accounting.",
      ],
    }),
    whyItMayFail: [
      "persistence",
      "oxidation",
      "elemental toxicity",
    ],
    successEvidence: sharedSuccessEvidence,
    suggestedNextAssays: [
      "elemental persistence",
      "oxidation products",
      "immune and tissue-retention assessment",
    ],
  },
  coacervates: {
    materialId: "coacervates",
    criteria: buildCriteria({
      "Ordered / measurable loading": [
        "Requires assay",
        "Encapsulation and retention need direct measurement.",
      ],
      "Programmed degradation": [
        "Requires assay",
        "Termination and release behavior must be bounded.",
      ],
      "Identifiable terminal products": [
        "Requires assay",
        "Material and payload fate require component attribution.",
      ],
      "Credible clearance route": [
        "Requires assay",
        "Dilution, release, and fate routes need separate testing.",
      ],
      "Bounded toxicity uncertainty": [
        "Requires assay",
        "Biological dilution sensitivity remains context-dependent.",
      ],
      "Reproducible testability": [
        "Boundary concern",
        "Reproducible assembly and containment are central failure risks.",
      ],
      "Comparator advantage": [
        "Comparator needed",
        "Soft compartment value must beat simpler release controls.",
      ],
      "Mass-balance recoverability": [
        "Requires assay",
        "Released payload and carrier material need recovery accounting.",
      ],
    }),
    whyItMayFail: [
      "containment",
      "termination",
      "reproducibility",
    ],
    successEvidence: sharedSuccessEvidence,
    suggestedNextAssays: [
      "containment stability",
      "release termination",
      "reproducibility",
    ],
  },
  "magnetite-grafts": {
    materialId: "magnetite-grafts",
    criteria: buildCriteria({
      "Ordered / measurable loading": [
        "Requires assay",
        "Graft loading and payload association need direct measurement.",
      ],
      "Programmed degradation": [
        "Requires assay",
        "Graft stability and terminal handling require evidence.",
      ],
      "Identifiable terminal products": [
        "Requires assay",
        "Iron, graft, and payload products need separate accounting.",
      ],
      "Credible clearance route": [
        "Boundary concern",
        "Macrophage-rich handling and organ retention must be tested.",
      ],
      "Bounded toxicity uncertainty": [
        "Boundary concern",
        "Iron handling and long-term retention remain risks.",
      ],
      "Reproducible testability": [
        "Requires assay",
        "Graft stability and magnetic behavior must be reproducible.",
      ],
      "Comparator advantage": [
        "Comparator needed",
        "Magnetic utility must justify retention and handling complexity.",
      ],
      "Mass-balance recoverability": [
        "Requires assay",
        "Iron, graft, and payload mass recovery must be reconciled.",
      ],
    }),
    whyItMayFail: [
      "graft stability",
      "iron handling",
      "macrophage uptake",
      "organ retention",
    ],
    successEvidence: sharedSuccessEvidence,
    suggestedNextAssays: [
      "graft stability",
      "iron handling",
      "macrophage uptake",
      "organ retention",
    ],
  },
};

export function getMaterialsFailurePathway(
  materialId: MaterialFamilyId,
): MaterialsFailurePathway {
  return pathwayByMaterial[materialId] ?? pathwayByMaterial[getDefaultSelectedMaterialId()];
}

export function getDecisionExplanation(
  status: DecisionStatus,
): DecisionExplanation {
  return {
    status,
    detail: decisionExplanations[status],
  };
}

export function getMaterialsFailurePathwaySearchText(
  materialId: MaterialFamilyId,
): string {
  const pathway = getMaterialsFailurePathway(materialId);

  return [
    pathway.materialId,
    ...pathway.whyItMayFail,
    ...pathway.successEvidence,
    ...pathway.suggestedNextAssays,
    ...pathway.criteria.flatMap((criterion) => [
      criterion.criterion,
      criterion.status,
      criterion.rationale,
    ]),
  ].join(" ");
}

function buildCriteria(
  values: Record<FailureCriterionName, [FailureCriterionStatus, string]>,
): FailureCriterionResult[] {
  return failureCriteriaNames.map((criterion) => {
    const [status, rationale] = values[criterion];

    return {
      criterion,
      rationale,
      status,
    };
  });
}
