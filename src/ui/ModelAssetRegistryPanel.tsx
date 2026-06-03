import { useState, type CSSProperties } from "react";
import {
  exportModelAssetRegistryJson,
  getBlankModelAssetExampleJson,
  getModelAssetRegistry,
  MODEL_ASSET_EXTERNAL_LOADING_DISABLED_NOTE,
  MODEL_ASSET_POLICY_WARNING,
  modelAssetMetadataDoesNotLoadFiles,
  validateModelAssetJson,
  type ModelAssetMetadata,
  type ModelAssetReadinessSummary,
} from "./models/modelAssetRegistryModel";

export function ModelAssetRegistryPanel({
  importedAssets,
  onImportedAssetsChange,
}: {
  importedAssets: ModelAssetMetadata[];
  onImportedAssetsChange: (assets: ModelAssetMetadata[]) => void;
}) {
  const [jsonText, setJsonText] = useState("");
  const [message, setMessage] = useState(
    "No model asset metadata action yet. Imported metadata remains user-supplied planning information only.",
  );
  const registry = getModelAssetRegistry(importedAssets);

  function validateJson() {
    const result = validateModelAssetJson(jsonText);

    if (!result.ok) {
      setMessage(result.error);
      return;
    }

    setMessage(
      `Model asset metadata validates for ${result.assets.length} entry/entries. No model files were loaded.`,
    );
  }

  function importMetadata() {
    const result = validateModelAssetJson(jsonText);

    if (!result.ok) {
      setMessage(result.error);
      return;
    }

    modelAssetMetadataDoesNotLoadFiles();
    onImportedAssetsChange(result.assets);
    setMessage(
      "Imported model asset metadata as user-supplied / unverified planning information only. No model files were loaded.",
    );
  }

  function exportRegistry() {
    setJsonText(exportModelAssetRegistryJson(importedAssets));
    setMessage(
      "Current model asset registry JSON exported into the text area. It is metadata only.",
    );
  }

  function clearImportedMetadata() {
    onImportedAssetsChange([]);
    setMessage("Imported model asset metadata cleared. Built-in procedural fallbacks remain registered.");
  }

  function loadBlankExample() {
    setJsonText(getBlankModelAssetExampleJson());
    setMessage(
      "Loaded blank example schema only: placeholder only, no model file supplied, not reviewed, not evidence.",
    );
  }

  return (
    <section aria-labelledby="model-asset-registry-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="model-asset-registry-title" style={sectionTitleStyle}>
            3D Model Asset Registry
          </h2>
          <p style={bodyTextStyle}>
            Track procedural fallbacks and future GLB/GLTF metadata before any
            asset is loaded or committed. Metadata here is not evidence, model
            approval, anatomical validation, or scientific validation.
          </p>
        </div>
        <span style={statusBadgeStyle}>metadata only</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Asset policy warning</h3>
        <p style={bodyTextStyle}>{MODEL_ASSET_POLICY_WARNING}</p>
        <p style={{ ...bodyTextStyle, marginTop: "8px" }}>
          {MODEL_ASSET_EXTERNAL_LOADING_DISABLED_NOTE}
        </p>
        <p style={{ ...bodyTextStyle, marginTop: "8px" }}>
          No model files are loaded by this metadata registry.
        </p>
      </section>

      <ReadinessSummary summary={registry.summary} />

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Registered Assets</h3>
        <div style={assetGridStyle}>
          {registry.entries.map((asset) => (
            <AssetCard asset={asset} key={asset.assetId} />
          ))}
        </div>
      </section>

      <section style={exampleStyle}>
        <h3 style={subheadingStyle}>Blank example JSON schema</h3>
        <p style={bodyTextStyle}>
          placeholder only; no model file supplied; not reviewed; not approved
          for public release; not evidence; not anatomical validation.
        </p>
      </section>

      <div style={buttonWrapStyle}>
        <button onClick={validateJson} style={buttonStyle} type="button">
          Validate model asset JSON
        </button>
        <button onClick={importMetadata} style={buttonStyle} type="button">
          Import model asset metadata
        </button>
        <button onClick={exportRegistry} style={buttonStyle} type="button">
          Export model asset registry JSON
        </button>
        <button onClick={clearImportedMetadata} style={buttonStyle} type="button">
          Clear imported model asset metadata
        </button>
        <button onClick={loadBlankExample} style={buttonStyle} type="button">
          Load blank example schema
        </button>
      </div>

      <p aria-live="polite" style={messageStyle}>
        {message}
      </p>

      <section style={{ marginTop: "16px" }}>
        <label htmlFor="model-asset-json" style={inputLabelStyle}>
          Model asset metadata JSON
        </label>
        <textarea
          id="model-asset-json"
          onChange={(event) => setJsonText(event.target.value)}
          placeholder="Paste future model asset metadata here. Importing metadata does not load files, fetch URLs, or approve assets."
          style={textAreaStyle}
          value={jsonText}
        />
      </section>
    </section>
  );
}

function ReadinessSummary({
  summary,
}: {
  summary: ModelAssetReadinessSummary;
}) {
  const cells: Array<[string, number]> = [
    ["Total registered assets", summary.totalRegisteredAssets],
    ["Procedural fallback assets", summary.proceduralFallbackAssets],
    ["External assets", summary.externalAssets],
    ["Assets missing license", summary.assetsMissingLicense],
    ["Assets missing attribution", summary.assetsMissingAttribution],
    [
      "Approved for private prototype",
      summary.assetsApprovedForPrivatePrototype,
    ],
    ["Approved for public release", summary.assetsApprovedForPublicRelease],
    ["Rejected assets", summary.rejectedAssets],
  ];

  return (
    <section aria-label="Asset Readiness Summary" style={summaryStyle}>
      {cells.map(([label, value]) => (
        <div key={label}>
          <div style={smallLabelStyle}>{label}</div>
          <p style={summaryValueStyle}>{value}</p>
        </div>
      ))}
    </section>
  );
}

function AssetCard({ asset }: { asset: ModelAssetMetadata }) {
  return (
    <article style={assetCardStyle}>
      <div style={assetHeaderStyle}>
        <div>
          <h4 style={assetTitleStyle}>{asset.displayName}</h4>
          <p style={bodyTextStyle}>{asset.assetId}</p>
        </div>
        <span style={chipStyle}>{asset.reviewStatus}</span>
      </div>
      <dl style={metadataGridStyle}>
        <MetadataLine label="Asset type" value={asset.assetType} />
        <MetadataLine label="Source type" value={asset.sourceType} />
        <MetadataLine label="File path" value={formatNullable(asset.filePath)} />
        <MetadataLine label="License / status" value={formatNullable(asset.licenseName)} />
        <MetadataLine label="License URL" value={formatNullable(asset.licenseUrl)} />
        <MetadataLine
          label="Attribution"
          value={formatNullable(asset.attributionText)}
        />
        <MetadataLine
          label="Author / source"
          value={formatNullable(asset.authorOrSource)}
        />
        <MetadataLine
          label="Anatomical precision"
          value={asset.anatomicalPrecision}
        />
        <MetadataLine
          label="Scientific-use boundary"
          value={asset.scientificUseBoundary}
        />
        <MetadataLine label="Notes" value={formatNullable(asset.notes)} />
      </dl>
    </article>
  );
}

function MetadataLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt style={metadataTermStyle}>{label}</dt>
      <dd style={metadataValueStyle}>{value}</dd>
    </div>
  );
}

function formatNullable(value: string | null): string {
  return value === null || value.trim() === "" ? "Not supplied" : value;
}

const assetCardStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "14px",
};

const assetGridStyle: CSSProperties = {
  display: "grid",
  gap: "12px",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(360px, 100%), 1fr))",
};

const assetHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "10px",
  flexWrap: "wrap",
  marginBottom: "12px",
};

const assetTitleStyle: CSSProperties = {
  margin: "0 0 4px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const buttonStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  background: "#ffffff",
  color: "#334155",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 850,
  padding: "8px 10px",
};

const buttonWrapStyle: CSSProperties = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  marginTop: "16px",
};

const chipStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #bfdbfe",
  borderRadius: "999px",
  background: "#eff6ff",
  color: "#1d4ed8",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.25,
  padding: "5px 8px",
};

const exampleStyle: CSSProperties = {
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  background: "#f8fafc",
  marginTop: "16px",
  padding: "12px",
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "14px",
  flexWrap: "wrap",
  marginBottom: "16px",
};

const inputLabelStyle: CSSProperties = {
  display: "block",
  color: "#1f2937",
  fontSize: "14px",
  fontWeight: 850,
  lineHeight: 1.3,
  marginBottom: "6px",
};

const messageStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
  margin: "12px 0 0",
  padding: "10px",
};

const metadataGridStyle: CSSProperties = {
  display: "grid",
  gap: "9px",
  margin: 0,
};

const metadataTermStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "12px",
  fontWeight: 800,
  lineHeight: 1.35,
  marginBottom: "2px",
};

const metadataValueStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "13px",
  lineHeight: 1.45,
  margin: 0,
  overflowWrap: "anywhere",
};

const panelStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  padding: "18px 20px",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "18px",
  lineHeight: 1.3,
};

const smallLabelStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "11px",
  fontWeight: 850,
  letterSpacing: 0,
  lineHeight: 1.25,
  marginBottom: "4px",
  textTransform: "uppercase",
};

const statusBadgeStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #cbd5e1",
  borderRadius: "999px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.2,
  padding: "7px 10px",
};

const subheadingStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "14px",
  lineHeight: 1.3,
};

const summaryStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
  gap: "10px",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const summaryValueStyle: CSSProperties = {
  margin: 0,
  color: "#1f2937",
  fontSize: "16px",
  fontWeight: 850,
  lineHeight: 1.25,
};

const textAreaStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  boxSizing: "border-box",
  color: "#1f2937",
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  fontSize: "12px",
  lineHeight: 1.45,
  minHeight: "220px",
  padding: "10px",
  resize: "vertical",
  width: "100%",
};

const warningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  marginBottom: "16px",
  padding: "12px",
};
