import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ModelAssetRegistryPanel } from "./ModelAssetRegistryPanel";
import type { ModelAssetMetadata } from "./models/modelAssetRegistryModel";

const importedAsset: ModelAssetMetadata = {
  anatomicalPrecision: "unknown",
  assetId: "future-layer-shell",
  assetType: "material-layer",
  attributionText: "not supplied",
  authorOrSource: "not supplied",
  displayName: "Future layer shell metadata",
  filePath: "assets/models/future-layer.gltf",
  licenseName: null,
  licenseUrl: null,
  notes: "metadata only; no external asset is loaded by import",
  reviewStatus: "not-reviewed",
  scientificUseBoundary:
    "Planning metadata only; visual shell status not reviewed.",
  sourceType: "local-gltf",
};

describe("ModelAssetRegistryPanel", () => {
  it("renders procedural body and Vimana particle fallbacks", () => {
    const html = renderToStaticMarkup(
      <ModelAssetRegistryPanel
        importedAssets={[]}
        onImportedAssetsChange={() => undefined}
      />,
    );

    expect(html).toContain("3D Model Asset Registry");
    expect(html).toContain("Procedural synthetic body fallback");
    expect(html).toContain("Procedural Vimana particle fallback");
    expect(html).toContain("procedural-fallback");
  });

  it("renders blank example labels and import/export controls", () => {
    const html = renderToStaticMarkup(
      <ModelAssetRegistryPanel
        importedAssets={[]}
        onImportedAssetsChange={() => undefined}
      />,
    );

    expect(html).toContain("placeholder only");
    expect(html).toContain("no model file supplied");
    expect(html).toContain("not reviewed");
    expect(html).toContain("not approved for public release");
    expect(html).toContain("not evidence");
    expect(html).toContain("Validate model asset JSON");
    expect(html).toContain("Import model asset metadata");
    expect(html).toContain("Export model asset registry JSON");
  });

  it("renders imported metadata as metadata only without loading files", () => {
    const html = renderToStaticMarkup(
      <ModelAssetRegistryPanel
        importedAssets={[importedAsset]}
        onImportedAssetsChange={() => undefined}
      />,
    );

    expect(html).toContain("Future layer shell metadata");
    expect(html).toContain("assets/models/future-layer.gltf");
    expect(html).toContain("Metadata here is not evidence");
    expect(html).toContain("No model files are loaded");
  });
});
