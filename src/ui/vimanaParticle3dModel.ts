import {
  getDefaultVimanaParticleRegionId,
  getVimanaParticleRegionById,
  getVimanaParticleSchematicModel,
  type VimanaParticleRegion,
  type VimanaParticleRegionId,
} from "./vimanaParticleSchematicModel";

export type VimanaParticle3dLayerId = VimanaParticleRegionId;

export interface VimanaParticle3dMetadata {
  anatomicalPrecision: "schematic only";
  assetPolicyNote: string;
  attributionNote: string;
  licenseNote: string;
  licenseStatus: "No external asset";
  modelName: string;
  modelSource: "procedural-fallback" | "licensed-glb";
  renderer: "svg-css-procedural-fallback" | "react-three-fiber";
  requiresExternalModelAsset: false;
  scientificUseBoundary: string;
}

export interface VimanaParticle3dLayer extends VimanaParticleRegion {
  depthOrder: number;
  visibleByDefault: boolean;
}

export interface VimanaParticle3dModel {
  failureMarkers: string[];
  layers: VimanaParticle3dLayer[];
  metadata: VimanaParticle3dMetadata;
  title: "3D Vimana Particle Prototype";
  warning: string;
}

export type VimanaParticleLayerVisibility = Record<
  "failureMarkers" | "gate" | "hull" | "payload",
  boolean
>;

export const VIMANA_PARTICLE_3D_METADATA: VimanaParticle3dMetadata = {
  anatomicalPrecision: "schematic only",
  assetPolicyNote:
    "This prototype uses procedural geometry only. Future external 3D assets may be added only if licensing, attribution, and scientific-use boundaries are clear.",
  attributionNote: "No external model, image, GLB, or GLTF asset is used.",
  licenseNote: "Generated from local React/SVG/CSS primitives.",
  licenseStatus: "No external asset",
  modelName: "Aurora procedural Vimana particle fallback",
  modelSource: "procedural-fallback",
  renderer: "svg-css-procedural-fallback",
  requiresExternalModelAsset: false,
  scientificUseBoundary:
    "Theoretical validation-planning schematic only. Visual shell only; not experimental evidence or proof of material performance.",
};

export const DEFAULT_VIMANA_PARTICLE_LAYER_VISIBILITY: VimanaParticleLayerVisibility =
  {
    failureMarkers: true,
    gate: true,
    hull: true,
    payload: true,
  };

export function getVimanaParticle3dModel(): VimanaParticle3dModel {
  const schematicModel = getVimanaParticleSchematicModel();

  return {
    title: "3D Vimana Particle Prototype",
    warning:
      "This 3D particle is a theoretical planning schematic. It is not experimental evidence, clinical validation, regulatory qualification, or proof of material performance.",
    metadata: VIMANA_PARTICLE_3D_METADATA,
    failureMarkers: schematicModel.failurePathways,
    layers: schematicModel.regions.map((region) => ({
      ...region,
      depthOrder: getLayerDepthOrder(region.id),
      visibleByDefault: getLayerVisibilityDefault(region.id),
    })),
  };
}

export function getDefaultVimanaParticle3dLayerId(): VimanaParticle3dLayerId {
  return getDefaultVimanaParticleRegionId();
}

export function getVimanaParticle3dLayerById(
  id: VimanaParticle3dLayerId,
): VimanaParticle3dLayer {
  const region = getVimanaParticleRegionById(id);

  return {
    ...region,
    depthOrder: getLayerDepthOrder(region.id),
    visibleByDefault: getLayerVisibilityDefault(region.id),
  };
}

export function getDefaultVimanaParticleLayerVisibility(): VimanaParticleLayerVisibility {
  return { ...DEFAULT_VIMANA_PARTICLE_LAYER_VISIBILITY };
}

export function getVimanaParticle3dSearchText(): string {
  const model = getVimanaParticle3dModel();

  return [
    model.title,
    model.warning,
    model.metadata.anatomicalPrecision,
    model.metadata.assetPolicyNote,
    model.metadata.attributionNote,
    model.metadata.licenseNote,
    model.metadata.licenseStatus,
    model.metadata.modelName,
    model.metadata.modelSource,
    model.metadata.renderer,
    model.metadata.scientificUseBoundary,
    String(model.metadata.requiresExternalModelAsset),
    ...model.failureMarkers,
    ...model.layers.flatMap((layer) => [
      layer.label,
      layer.role,
      layer.validationQuestion,
      layer.failureMode,
      layer.linkedGate,
      layer.ledger,
      layer.currentStatus,
      ...layer.controls,
      ...layer.assaysReadouts,
    ]),
  ].join(" ");
}

function getLayerDepthOrder(id: VimanaParticle3dLayerId): number {
  const order: Record<VimanaParticle3dLayerId, number> = {
    "elh-hull": 1,
    "petg-gate": 2,
    "bpmo-core": 3,
    payload: 4,
    "degradation-products": 5,
    "clearance-retention-ledger": 6,
  };

  return order[id];
}

function getLayerVisibilityDefault(id: VimanaParticle3dLayerId): boolean {
  return id !== "degradation-products" && id !== "clearance-retention-ledger";
}
