import { describe, expect, it } from "vitest";
import {
  exportModelAssetRegistryJson,
  getBlankModelAssetExampleJson,
  getModelAssetReadinessSummary,
  getModelAssetRegistry,
  getModelAssetRegistrySearchText,
  modelAssetMetadataDoesNotLoadFiles,
  validateModelAssetJson,
  type ModelAssetMetadata,
} from "./modelAssetRegistryModel";

const importedAsset: ModelAssetMetadata = {
  anatomicalPrecision: "approximate-educational",
  assetId: "future-local-body-shell",
  assetType: "synthetic-body",
  attributionText: null,
  authorOrSource: "not supplied",
  displayName: "Future local body shell metadata",
  filePath: "assets/models/future-body.glb",
  licenseName: null,
  licenseUrl: null,
  notes: "metadata only; no model file loaded",
  reviewStatus: "needs-license-review",
  scientificUseBoundary:
    "Future visual shell only; not evidence or scientific validation.",
  sourceType: "local-glb",
};

describe("model asset registry model", () => {
  it("renders procedural body and Vimana particle fallbacks in the registry", () => {
    const registry = getModelAssetRegistry();

    expect(registry.entries.map((entry) => entry.assetId)).toContain(
      "procedural-synthetic-body-fallback",
    );
    expect(registry.entries.map((entry) => entry.assetId)).toContain(
      "procedural-vimana-particle-fallback",
    );
    expect(registry.summary.proceduralFallbackAssets).toBe(2);
  });

  it("blank example schema is labelled placeholder only and not reviewed", () => {
    const example = getBlankModelAssetExampleJson();

    expect(example).toContain("placeholder only");
    expect(example).toContain("no model file supplied");
    expect(example).toContain("not reviewed");
    expect(example).toContain("not approved for public release");
    expect(example).toContain("not evidence");
    expect(example).toContain("not anatomical validation");
  });

  it("validates metadata without loading external model files", () => {
    const result = validateModelAssetJson(
      JSON.stringify({ assets: [importedAsset] }),
    );

    expect(result.ok).toBe(true);
    expect(modelAssetMetadataDoesNotLoadFiles()).toBe(true);
    if (result.ok) {
      expect(result.assets[0].filePath).toBe("assets/models/future-body.glb");
    }
  });

  it("counts missing license and attribution in readiness summary", () => {
    const summary = getModelAssetReadinessSummary([importedAsset]);

    expect(summary.assetsMissingLicense).toBe(1);
    expect(summary.assetsMissingAttribution).toBe(1);
    expect(summary.externalAssets).toBe(1);
  });

  it("exports model asset registry metadata", () => {
    const exported = exportModelAssetRegistryJson([importedAsset]);

    expect(exported).toContain("procedural-synthetic-body-fallback");
    expect(exported).toContain("future-local-body-shell");
    expect(exported).toContain("External GLB/GLTF loading is not enabled");
  });

  it("does not introduce affirmative clinical validation language", () => {
    const searchText = getModelAssetRegistrySearchText().toLowerCase();

    expect(searchText).not.toContain("validated for clinical");
    expect(searchText).not.toContain("clinical validation achieved");
    expect(searchText).not.toContain("clinically validated for use");
  });
});
