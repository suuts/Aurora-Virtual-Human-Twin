export type MaterialLedgerStatus =
  | "Not evaluated"
  | "Requires assay"
  | "Boundary concern"
  | "Comparator needed"
  | "Candidate strength";

export interface VimanaMaterialLedgerEntry {
  clearanceOrRetentionRoute: string;
  currentEvidenceStatus: Extract<
    MaterialLedgerStatus,
    "Not evaluated" | "Requires assay"
  >;
  materialClassName: string;
  possibleReadouts: string[];
  represents: string;
}

export interface VimanaMaterialLedgerShell {
  comparisonBaselines: string[];
  conceptualBarLabel: string;
  ledgers: VimanaMaterialLedgerEntry[];
  quantificationNeeds: string[];
  routeCategories: string[];
  scientificFraming: string[];
  statusChips: MaterialLedgerStatus[];
  title: string;
  whyThisMatters: string;
}

export const vimanaMaterialLedgerShell: VimanaMaterialLedgerShell = {
  title: "Vimana Material-Ledger Simulator Shell",
  scientificFraming: [
    "BPMO–PEtG–ELH is theoretical only.",
    "It is not synthesized, not characterized, not experimentally validated, and not clinical.",
    "This is a conceptual mass-ledger planning interface for education and validation design only.",
    "No experimental fate data are supplied, and material success is not implied.",
  ],
  ledgers: [
    {
      materialClassName: "Payload",
      represents:
        "The carried educational payload, tracked separately from vehicle material.",
      possibleReadouts: [
        "payload assay",
        "matched LC-MS/MS method if appropriate",
        "blood / urine / feces / organ recovery mapping",
      ],
      clearanceOrRetentionRoute:
        "Mapped only if payload recovery is separately measured across blood, excreta, organs, and residual tissue.",
      currentEvidenceStatus: "Not evaluated",
    },
    {
      materialClassName: "BPMO core / silicon-containing material",
      represents:
        "The organosilica core, silicon-containing degradation products, and possible residual material pool.",
      possibleReadouts: [
        "ICP-MS / ICP-OES for silicon species",
        "nitrogen sorption",
        "residual tissue burden accounting",
      ],
      clearanceOrRetentionRoute:
        "Urine recovery, fecal recovery, liver / spleen / macrophage-rich retention, kidney / renal-boundary burden, and residual tissue burden must be distinguished.",
      currentEvidenceStatus: "Not evaluated",
    },
    {
      materialClassName: "PEtG gate / glyoxylate-oxalate risk class",
      represents:
        "The self-immolative gate and its possible terminal-product burden class.",
      possibleReadouts: [
        "LC-MS/MS for gate products",
        "oxalate / glyoxylate burden testing",
        "trigger-release assay",
      ],
      clearanceOrRetentionRoute:
        "Gate products require separate recovery and renal-boundary burden assessment before any clearance claim.",
      currentEvidenceStatus: "Not evaluated",
    },
    {
      materialClassName: "ELH hull / lipid-vesicle interface material",
      represents:
        "The biomimetic hull and lipid-vesicle interface material surrounding the candidate architecture.",
      possibleReadouts: [
        "lipid / protein hull characterization",
        "protein corona assessment",
        "FRET lipid-mixing assay",
        "content-mixing assay",
      ],
      clearanceOrRetentionRoute:
        "Blood persistence, macrophage-rich handling, liver / spleen retention, and residual tissue burden require separate mapping.",
      currentEvidenceStatus: "Not evaluated",
    },
    {
      materialClassName: "Cleared fraction",
      represents:
        "The portion recovered as defined eliminated payload, material, gate products, or hull components.",
      possibleReadouts: [
        "blood / urine / feces / organ recovery mapping",
        "payload assay",
        "ICP-MS / ICP-OES for silicon species",
      ],
      clearanceOrRetentionRoute:
        "Urine recovery and fecal recovery only after component-specific recovery is shown.",
      currentEvidenceStatus: "Not evaluated",
    },
    {
      materialClassName: "Retained fraction",
      represents:
        "The portion still associated with organs, macrophage-rich tissue, renal-boundary tissue, or residual tissue compartments.",
      possibleReadouts: [
        "organ recovery mapping",
        "residual tissue burden accounting",
        "macrophage uptake screen",
      ],
      clearanceOrRetentionRoute:
        "Liver / spleen / macrophage-rich retention, kidney / renal-boundary burden, and residual tissue burden.",
      currentEvidenceStatus: "Not evaluated",
    },
    {
      materialClassName: "Unaccounted material",
      represents:
        "Any material class not reconciled by the conceptual ledger until assay coverage closes the balance.",
      possibleReadouts: [
        "cross-assay reconciliation",
        "blood / urine / feces / organ recovery mapping",
        "residual tissue burden accounting",
      ],
      clearanceOrRetentionRoute:
        "Unaccounted material remains a boundary concern rather than a clearance result.",
      currentEvidenceStatus: "Requires assay",
    },
  ],
  routeCategories: [
    "blood persistence",
    "urine recovery",
    "fecal recovery",
    "liver / spleen / macrophage-rich retention",
    "kidney / renal-boundary burden",
    "residual tissue burden",
    "unaccounted material",
  ],
  statusChips: [
    "Not evaluated",
    "Requires assay",
    "Boundary concern",
    "Comparator needed",
    "Candidate strength",
  ],
  conceptualBarLabel:
    "Conceptual placeholder: no experimental mass-balance data supplied.",
  quantificationNeeds: [
    "ICP-MS / ICP-OES for silicon species",
    "LC-MS/MS for gate products",
    "oxalate / glyoxylate burden testing",
    "lipid / protein hull characterization",
    "payload assay",
    "blood / urine / feces / organ recovery mapping",
    "residual tissue burden accounting",
  ],
  whyThisMatters:
    "Disappearance from blood is not the same as clearance. Redistribution to liver, spleen, kidney, macrophage-rich tissue, or residual tissue must be distinguished from true elimination.",
  comparisonBaselines: [
    "Classical SBA-15 / MCM-41 persistence baseline",
    "BPMO core alone",
    "BPMO–PEtG without ELH",
    "pure liposome-coated comparator",
    "PLGA / lipid-polymer fallback comparator",
    "free payload",
    "empty complete vehicle",
  ],
};

export function getVimanaMaterialLedgerShell(): VimanaMaterialLedgerShell {
  return vimanaMaterialLedgerShell;
}

export function getVimanaMaterialLedgerSearchText(): string {
  const shell = getVimanaMaterialLedgerShell();

  return [
    shell.title,
    shell.conceptualBarLabel,
    shell.whyThisMatters,
    ...shell.scientificFraming,
    ...shell.routeCategories,
    ...shell.statusChips,
    ...shell.quantificationNeeds,
    ...shell.comparisonBaselines,
    ...shell.ledgers.flatMap((ledger) => [
      ledger.materialClassName,
      ledger.represents,
      ledger.clearanceOrRetentionRoute,
      ledger.currentEvidenceStatus,
      ...ledger.possibleReadouts,
    ]),
  ].join(" ");
}
