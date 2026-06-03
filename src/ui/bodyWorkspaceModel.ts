import type { ConcentrationTimeCurve } from "../core/pbpkTypes";
import { getBodyAtlasModel } from "./bodyAtlasModel";

export type BodyWorkspaceMode =
  | "small-molecule-pbpk"
  | "nanocarrier-fate-planning";

export type NanocarrierFateStatus =
  | "Not quantified"
  | "Evidence required"
  | "User-supplied / unverified"
  | "Requires assay"
  | "Boundary concern";

export interface BodyWorkspaceStatusCard {
  bodyWorkspaceMode: BodyWorkspaceMode;
  label: string;
  modelStatus: string;
  warning: string;
}

export interface SmallMoleculeBodyWorkspaceModel {
  bodyWorkspaceMode: "small-molecule-pbpk";
  modelStatus: string;
  quantitativeSource: "existing PBPK simulation output";
  selectedTimeH: number | null;
  simulatedRegionCount: number;
}

export interface NanocarrierFateCompartment {
  evidenceNeed: string;
  id: string;
  label: string;
  planningMeaning: string;
  routeCategory: string;
  status: NanocarrierFateStatus;
}

export interface NanocarrierBodyWorkspaceModel {
  bodyWorkspaceMode: "nanocarrier-fate-planning";
  compartments: NanocarrierFateCompartment[];
  evidenceGapSummary: string[];
  hasUserSuppliedEvidence: boolean;
  modelStatus: string;
  quantitativeStatus: "no quantitative nanocarrier biodistribution model";
  warning: string;
}

export const SHARED_BODY_WORKSPACE_EXPLANATION =
  "The same synthetic body workspace is used for both small-molecule PBPK demonstrations and nanocarrier material-fate planning. The nanocarrier view is not a validated biodistribution model.";

export const SMALL_MOLECULE_BODY_WORKSPACE_STATUS =
  "Educational simplified PBPK simulation.";

export const NANOCARRIER_BODY_WORKSPACE_STATUS =
  "Material-fate planning view only. Quantitative nanocarrier biodistribution is not implemented or validated.";

export const NANOCARRIER_BODY_WORKSPACE_WARNING =
  "No quantitative nanocarrier biodistribution model is implemented or validated. These compartments are qualitative planning categories only.";

export function getBodyWorkspaceStatusCard(
  bodyWorkspaceMode: BodyWorkspaceMode,
): BodyWorkspaceStatusCard {
  if (bodyWorkspaceMode === "small-molecule-pbpk") {
    return {
      bodyWorkspaceMode,
      label: "Small Molecule PBPK",
      modelStatus: SMALL_MOLECULE_BODY_WORKSPACE_STATUS,
      warning:
        "Uses existing simplified PBPK simulation outputs from the educational benchmark core.",
    };
  }

  return {
    bodyWorkspaceMode,
    label: "Vimana Nanocarrier Candidate",
    modelStatus: NANOCARRIER_BODY_WORKSPACE_STATUS,
    warning: NANOCARRIER_BODY_WORKSPACE_WARNING,
  };
}

export function getSmallMoleculeBodyWorkspaceModel(
  curve: ConcentrationTimeCurve | null,
  selectedTimeH: number,
): SmallMoleculeBodyWorkspaceModel {
  const atlas = getBodyAtlasModel(curve, selectedTimeH);

  return {
    bodyWorkspaceMode: "small-molecule-pbpk",
    modelStatus: SMALL_MOLECULE_BODY_WORKSPACE_STATUS,
    quantitativeSource: "existing PBPK simulation output",
    selectedTimeH: atlas.selectedTimeH,
    simulatedRegionCount: atlas.regions.length,
  };
}

export function getNanocarrierBodyWorkspaceModel({
  hasUserSuppliedEvidence = false,
}: {
  hasUserSuppliedEvidence?: boolean;
} = {}): NanocarrierBodyWorkspaceModel {
  const importedEvidenceStatus: NanocarrierFateStatus = hasUserSuppliedEvidence
    ? "User-supplied / unverified"
    : "Evidence required";

  return {
    bodyWorkspaceMode: "nanocarrier-fate-planning",
    hasUserSuppliedEvidence,
    modelStatus: NANOCARRIER_BODY_WORKSPACE_STATUS,
    quantitativeStatus: "no quantitative nanocarrier biodistribution model",
    warning: NANOCARRIER_BODY_WORKSPACE_WARNING,
    compartments: [
      {
        id: "blood-central-circulation",
        label: "Blood / central circulation",
        routeCategory: "blood persistence",
        status: importedEvidenceStatus,
        evidenceNeed:
          "Blood persistence and recovery mapping would be needed before this category could be quantified.",
        planningMeaning:
          "Represents central circulation as a planning ledger, not a simulated concentration compartment.",
      },
      {
        id: "liver-spleen-macrophage-retention",
        label: "Liver / spleen / macrophage-rich retention",
        routeCategory: "liver / spleen / macrophage-rich retention",
        status: "Boundary concern",
        evidenceNeed:
          "Organ recovery, macrophage uptake, and material mass-balance assays are required.",
        planningMeaning:
          "Flags a retention pathway that must be distinguished from true clearance.",
      },
      {
        id: "kidney-renal-boundary",
        label: "Kidney / renal-boundary burden",
        routeCategory: "kidney / renal-boundary burden",
        status: "Boundary concern",
        evidenceNeed:
          "Renal-boundary burden and urine recovery mapping would be required.",
        planningMeaning:
          "Represents renal-boundary planning concerns, not a predicted kidney exposure.",
      },
      {
        id: "fecal-hepatobiliary-route",
        label: "Fecal / hepatobiliary route",
        routeCategory: "fecal recovery",
        status: "Requires assay",
        evidenceNeed:
          "Fecal recovery and hepatobiliary routing evidence would be needed.",
        planningMeaning:
          "Separates possible fecal recovery from disappearance from blood.",
      },
      {
        id: "residual-tissue-burden",
        label: "Residual tissue burden",
        routeCategory: "residual tissue burden",
        status: "Requires assay",
        evidenceNeed:
          "Residual tissue burden accounting is required before a closure claim is testable.",
        planningMeaning:
          "Represents material that may remain outside measured clearance routes.",
      },
      {
        id: "unaccounted-material",
        label: "Unaccounted material",
        routeCategory: "unaccounted material",
        status: "Not quantified",
        evidenceNeed:
          "Fluxus mass-balance recovery is required to close the material ledger.",
        planningMeaning:
          "Represents the explicit unknown, not a hidden clearance prediction.",
      },
    ],
    evidenceGapSummary: [
      "No validated quantitative nanocarrier biodistribution model is supplied.",
      "No fake clearance or retention values are generated.",
      "Material-fate categories require traceable assays before interpretation.",
      hasUserSuppliedEvidence
        ? "Imported evidence remains user-supplied / unverified."
        : "No imported evidence is being treated as quantitative biodistribution.",
    ],
  };
}

export function getBodyWorkspaceSearchText(): string {
  const nanocarrier = getNanocarrierBodyWorkspaceModel();

  return [
    "Virtual Body Workspace",
    SHARED_BODY_WORKSPACE_EXPLANATION,
    SMALL_MOLECULE_BODY_WORKSPACE_STATUS,
    NANOCARRIER_BODY_WORKSPACE_STATUS,
    NANOCARRIER_BODY_WORKSPACE_WARNING,
    ...nanocarrier.compartments.flatMap((compartment) => [
      compartment.label,
      compartment.routeCategory,
      compartment.status,
      compartment.evidenceNeed,
    ]),
  ].join(" ");
}
