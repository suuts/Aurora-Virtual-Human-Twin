import type { VimanaParticleRegionId } from "./vimanaParticleSchematicModel";

export const vimanaNanoparticleWorkspaceTabIds = [
  "particle-overview",
  "particle-schematic-2d",
  "particle-prototype-3d",
  "architecture-map",
  "traceability-matrix",
  "model-asset-registry",
] as const;

export type VimanaNanoparticleWorkspaceTabId =
  (typeof vimanaNanoparticleWorkspaceTabIds)[number];

export interface VimanaNanoparticleWorkspaceTab {
  id: VimanaNanoparticleWorkspaceTabId;
  label: string;
  description: string;
}

export interface VimanaNanoparticleWorkspaceState {
  selectedLayerId: VimanaParticleRegionId;
  selectedTabId: VimanaNanoparticleWorkspaceTabId;
}

export const defaultVimanaNanoparticleWorkspaceTabId: VimanaNanoparticleWorkspaceTabId =
  "particle-overview";

export const defaultVimanaNanoparticleWorkspaceLayerId: VimanaParticleRegionId =
  "bpmo-core";

export const vimanaNanoparticleWorkspaceTabs: VimanaNanoparticleWorkspaceTab[] = [
  {
    id: "particle-overview",
    label: "Particle Overview",
    description:
      "Compact theoretical layer summary and non-evidence status.",
  },
  {
    id: "particle-schematic-2d",
    label: "2D Particle Schematic",
    description:
      "Focused 2D planning schematic for selectable candidate layers.",
  },
  {
    id: "particle-prototype-3d",
    label: "3D Particle Prototype",
    description:
      "Procedural pseudo-3D fallback view with layer controls.",
  },
  {
    id: "architecture-map",
    label: "Architecture Map",
    description:
      "Architecture-to-gate interaction map for the theoretical candidate.",
  },
  {
    id: "traceability-matrix",
    label: "Traceability Matrix",
    description:
      "Layer-to-evidence traceability rows and reviewer notes.",
  },
  {
    id: "model-asset-registry",
    label: "Model Asset Registry",
    description:
      "Procedural fallback metadata and future asset licensing boundaries.",
  },
];

export const vimanaLayerQuickSelectItems: Array<{
  id: VimanaParticleRegionId;
  label: string;
}> = [
  { id: "bpmo-core", label: "BPMO core" },
  { id: "payload", label: "Payload" },
  { id: "petg-gate", label: "PEtG gate" },
  { id: "elh-hull", label: "ELH hull" },
  { id: "degradation-products", label: "Degradation products" },
  { id: "clearance-retention-ledger", label: "Fluxus ledger" },
];

export function getDefaultVimanaNanoparticleWorkspaceState(): VimanaNanoparticleWorkspaceState {
  return {
    selectedLayerId: defaultVimanaNanoparticleWorkspaceLayerId,
    selectedTabId: defaultVimanaNanoparticleWorkspaceTabId,
  };
}

export function selectVimanaNanoparticleWorkspaceTab(
  state: VimanaNanoparticleWorkspaceState,
  selectedTabId: VimanaNanoparticleWorkspaceTabId,
): VimanaNanoparticleWorkspaceState {
  return {
    ...state,
    selectedTabId,
  };
}

export function selectVimanaNanoparticleWorkspaceLayer(
  state: VimanaNanoparticleWorkspaceState,
  selectedLayerId: VimanaParticleRegionId,
): VimanaNanoparticleWorkspaceState {
  return {
    ...state,
    selectedLayerId,
  };
}

export function getVimanaNanoparticleWorkspaceSearchText(): string {
  return [
    "Vimana / Nanoparticle Workspace",
    "Particle Overview",
    "2D Particle Schematic",
    "3D Particle Prototype",
    "Architecture Map",
    "Traceability Matrix",
    "Model Asset Registry",
    "theoretical only",
    "not synthesized",
    "not characterized",
    "not experimentally validated",
    "not clinical",
    "procedural visual fallback only",
    ...vimanaLayerQuickSelectItems.map((item) => item.label),
    ...vimanaNanoparticleWorkspaceTabs.flatMap((tab) => [
      tab.label,
      tab.description,
    ]),
  ].join(" ");
}
