export type MaterialsWorkspaceSectionId =
  | "virtual-body-workspace"
  | "vimana-candidate-overview"
  | "vimana-nanoparticle-workspace"
  | "nanocarrier-parameter-pack"
  | "vimana-candidate-harness"
  | "vimana-material-ledger-shell"
  | "gen7-validation-ladder"
  | "traceability-matrix"
  | "materials-atlas"
  | "clarus-limen-fluxus"
  | "selected-material-detail"
  | "material-fate-ledger"
  | "validation-workplan-generator"
  | "collaborator-task-export"
  | "scenario-builder"
  | "materials-failure-pathway"
  | "comparator-control-matrix"
  | "evidence-input-schema"
  | "evidence-json-import-export"
  | "evidence-quality-rubric"
  | "evidence-to-gate-review"
  | "reference-registry-provenance"
  | "claims-ledger-audit"
  | "release-readiness-safety-audit"
  | "local-data-privacy-reset"
  | "session-save-review-bundle"
  | "review-report-export";

export interface MaterialsWorkspaceNavigationItem {
  description: string;
  id: MaterialsWorkspaceSectionId;
  label: string;
}

export type MaterialsWorkspaceExpansionState = Record<
  MaterialsWorkspaceSectionId,
  boolean
>;

export const materialsWorkspaceNavigationItems: MaterialsWorkspaceNavigationItem[] = [
  {
    id: "virtual-body-workspace",
    label: "Virtual Body Workspace",
    description:
      "Connect the synthetic body view to qualitative Vimana material-fate planning. No quantitative nanocarrier biodistribution is implemented.",
  },
  {
    id: "vimana-candidate-overview",
    label: "Vimana Candidate Overview",
    description:
      "Summarize BPMO-PEtG-ELH as the main theoretical nanocarrier candidate and keep comparators in supporting roles.",
  },
  {
    id: "vimana-nanoparticle-workspace",
    label: "Vimana Particle Workspace",
    description:
      "Use local tabs for the BPMO-PEtG-ELH particle overview, 2D schematic, 3D prototype, architecture map, and procedural asset registry.",
  },
  {
    id: "nanocarrier-parameter-pack",
    label: "Parameter Pack Readiness",
    description:
      "Import planning-only nanocarrier parameter packs and inspect mathematical readiness without estimating missing values.",
  },
  {
    id: "vimana-candidate-harness",
    label: "Validation Checkpoints",
    description:
      "Review Vimana validation checkpoints, controls, decision logic, and planning-only status selections.",
  },
  {
    id: "gen7-validation-ladder",
    label: "Vimana Validation Checkpoints",
    description:
      "Manually set validation-planning checkpoint statuses and inspect the decision trace.",
  },
  {
    id: "traceability-matrix",
    label: "Traceability Matrix",
    description:
      "Link Vimana layers, claims, evidence placeholders, references, and checkpoint review needs.",
  },
  {
    id: "materials-atlas",
    label: "Comparator Library",
    description:
      "The comparator library contains baseline and alternative material families used to compare failure modes, clearance questions, and validation requirements against the BPMO-PEtG-ELH candidate.",
  },
  {
    id: "clarus-limen-fluxus",
    label: "Aurora Vocabulary Glossary",
    description:
      "Optional glossary: Clarus = identity / definition, Limen = boundary / failure threshold, Fluxus = fate / recovery pathway.",
  },
  {
    id: "selected-material-detail",
    label: "Selected Comparator Detail",
    description:
      "Review role, strengths, limitations, and cautious comparator status for the selected material.",
  },
  {
    id: "material-fate-ledger",
    label: "Comparator Fate Ledger",
    description:
      "Inspect qualitative fate categories before any quantitative evidence is supplied.",
  },
  {
    id: "validation-workplan-generator",
    label: "Workplan",
    description:
      "Turn current gaps, unresolved claims, evidence needs, references, comparators, and release checks into a planning worklist.",
  },
  {
    id: "collaborator-task-export",
    label: "Collaborator Task Export",
    description:
      "Generate collaborator-ready task drafts and GitHub issue Markdown from current planning gaps.",
  },
  {
    id: "vimana-material-ledger-shell",
    label: "Vimana Material-Ledger Shell",
    description:
      "Separate payload, core, gate, hull, cleared, retained, and unaccounted material classes.",
  },
  {
    id: "scenario-builder",
    label: "Scenario Builder",
    description:
      "Explore hypothetical validation-readiness assumptions without changing checkpoint statuses.",
  },
  {
    id: "materials-failure-pathway",
    label: "Materials Failure Pathway Explorer",
    description:
      "Review qualitative failure modes that may require redesign or return to atlas.",
  },
  {
    id: "comparator-control-matrix",
    label: "Comparator Control Matrix",
    description:
      "Map claims to required controls and planning-only comparator statuses.",
  },
  {
    id: "evidence-input-schema",
    label: "Evidence Review",
    description:
      "Inspect required evidence fields and placeholder assay evidence cards.",
  },
  {
    id: "evidence-json-import-export",
    label: "Evidence JSON Import / Export",
    description:
      "Import or export structured user-supplied evidence placeholders.",
  },
  {
    id: "evidence-quality-rubric",
    label: "Evidence Quality Rubric",
    description:
      "Annotate imported evidence for relevance, controls, uncertainty, reproducibility, and caution.",
  },
  {
    id: "evidence-to-gate-review",
    label: "Evidence-to-Checkpoint Review",
    description:
      "Review linked evidence by checkpoint without automatically changing validation statuses.",
  },
  {
    id: "reference-registry-provenance",
    label: "Reference Registry / Provenance",
    description:
      "Store user-supplied source metadata for future evidence provenance review.",
  },
  {
    id: "claims-ledger-audit",
    label: "Claims Audit",
    description:
      "Audit project statements so planning assumptions are not presented as validated science.",
  },
  {
    id: "release-readiness-safety-audit",
    label: "Privacy / Release Safety",
    description:
      "Check public-sharing safety, evidence integrity, open-source readiness, and software quality.",
  },
  {
    id: "local-data-privacy-reset",
    label: "Local Data Privacy / Workspace Reset",
    description:
      "Inspect browser-local data inventory and clear imported evidence, notes, reports, or saved state before sharing.",
  },
  {
    id: "session-save-review-bundle",
    label: "Session Save / Review Bundle",
    description:
      "Save local planning state or import/export a review bundle as planning state only.",
  },
  {
    id: "review-report-export",
    label: "Reports / Exports",
    description:
      "Generate a readable Markdown planning report from the current workspace state.",
  },
];

export const defaultCollapsedWorkspaceSections: MaterialsWorkspaceSectionId[] = [
  "evidence-input-schema",
  "evidence-json-import-export",
  "evidence-quality-rubric",
  "reference-registry-provenance",
  "claims-ledger-audit",
  "release-readiness-safety-audit",
  "collaborator-task-export",
  "local-data-privacy-reset",
  "session-save-review-bundle",
  "review-report-export",
];

export function getDefaultMaterialsWorkspaceExpansionState(): MaterialsWorkspaceExpansionState {
  return Object.fromEntries(
    materialsWorkspaceNavigationItems.map((item) => [
      item.id,
      !defaultCollapsedWorkspaceSections.includes(item.id),
    ]),
  ) as MaterialsWorkspaceExpansionState;
}

export function expandAllMaterialsWorkspaceSections(): MaterialsWorkspaceExpansionState {
  return Object.fromEntries(
    materialsWorkspaceNavigationItems.map((item) => [item.id, true]),
  ) as MaterialsWorkspaceExpansionState;
}

export function collapseAllMaterialsWorkspaceSections(): MaterialsWorkspaceExpansionState {
  return Object.fromEntries(
    materialsWorkspaceNavigationItems.map((item) => [item.id, false]),
  ) as MaterialsWorkspaceExpansionState;
}

export function toggleMaterialsWorkspaceSection(
  state: MaterialsWorkspaceExpansionState,
  id: MaterialsWorkspaceSectionId,
): MaterialsWorkspaceExpansionState {
  return {
    ...state,
    [id]: !state[id],
  };
}

export function isMaterialsWorkspaceSectionExpanded(
  state: Partial<MaterialsWorkspaceExpansionState> | undefined,
  id: MaterialsWorkspaceSectionId,
): boolean {
  return state?.[id] ?? getDefaultMaterialsWorkspaceExpansionState()[id];
}
