import { z } from "zod";

export const modelAssetTypeValues = [
  "synthetic-body",
  "organ-compartment",
  "vimana-particle",
  "material-layer",
  "other",
] as const;

export const modelAssetSourceTypeValues = [
  "procedural-fallback",
  "local-glb",
  "local-gltf",
  "external-reviewed",
  "unknown",
] as const;

export const anatomicalPrecisionValues = [
  "schematic-only",
  "approximate-educational",
  "anatomical-reference",
  "unknown",
] as const;

export const modelAssetReviewStatusValues = [
  "not-reviewed",
  "needs-license-review",
  "approved-for-private-prototype",
  "approved-for-public-release",
  "rejected",
] as const;

export type ModelAssetType = (typeof modelAssetTypeValues)[number];
export type ModelAssetSourceType = (typeof modelAssetSourceTypeValues)[number];
export type AnatomicalPrecision = (typeof anatomicalPrecisionValues)[number];
export type ModelAssetReviewStatus =
  (typeof modelAssetReviewStatusValues)[number];

export interface ModelAssetMetadata {
  anatomicalPrecision: AnatomicalPrecision;
  assetId: string;
  assetType: ModelAssetType;
  attributionText: string | null;
  authorOrSource: string | null;
  displayName: string;
  filePath: string | null;
  licenseName: string | null;
  licenseUrl: string | null;
  notes: string | null;
  reviewStatus: ModelAssetReviewStatus;
  scientificUseBoundary: string;
  sourceType: ModelAssetSourceType;
}

export interface ModelAssetReadinessSummary {
  assetsApprovedForPrivatePrototype: number;
  assetsApprovedForPublicRelease: number;
  assetsMissingAttribution: number;
  assetsMissingLicense: number;
  externalAssets: number;
  proceduralFallbackAssets: number;
  rejectedAssets: number;
  totalRegisteredAssets: number;
}

export interface ModelAssetRegistry {
  entries: ModelAssetMetadata[];
  summary: ModelAssetReadinessSummary;
}

export type ModelAssetJsonValidationResult =
  | {
      assets: ModelAssetMetadata[];
      ok: true;
    }
  | {
      error: string;
      ok: false;
    };

export const MODEL_ASSET_EXTERNAL_LOADING_DISABLED_NOTE =
  "External GLB/GLTF loading is not enabled until asset licensing, attribution, and scientific-use boundaries are reviewed.";

export const MODEL_ASSET_POLICY_WARNING =
  "Model metadata is planning information only. It does not load a model file, approve an asset, validate anatomy, or support scientific claims.";

export const PROCEDURAL_MODEL_ASSET_IDS = [
  "procedural-synthetic-body-fallback",
  "procedural-vimana-particle-fallback",
] as const;

export const modelAssetMetadataSchema: z.ZodType<ModelAssetMetadata> = z.object({
  anatomicalPrecision: z.enum(anatomicalPrecisionValues),
  assetId: z.string().min(1),
  assetType: z.enum(modelAssetTypeValues),
  attributionText: z.string().nullable(),
  authorOrSource: z.string().nullable(),
  displayName: z.string().min(1),
  filePath: z.string().nullable(),
  licenseName: z.string().nullable(),
  licenseUrl: z.string().nullable(),
  notes: z.string().nullable(),
  reviewStatus: z.enum(modelAssetReviewStatusValues),
  scientificUseBoundary: z.string().min(1),
  sourceType: z.enum(modelAssetSourceTypeValues),
});

export const modelAssetRegistryJsonSchema = z.union([
  modelAssetMetadataSchema,
  z.array(modelAssetMetadataSchema),
  z.object({
    assets: z.array(modelAssetMetadataSchema),
  }),
]);

export const builtInModelAssetRegistryEntries: ModelAssetMetadata[] = [
  {
    anatomicalPrecision: "schematic-only",
    assetId: "procedural-synthetic-body-fallback",
    assetType: "synthetic-body",
    attributionText:
      "No external asset; generated from local procedural SVG/CSS primitives.",
    authorOrSource: "Aurora local procedural fallback",
    displayName: "Procedural synthetic body fallback",
    filePath: null,
    licenseName: "No external asset",
    licenseUrl: null,
    notes:
      "Procedural-fallback visual shell. No external asset. Not anatomical. Not clinically validated.",
    reviewStatus: "approved-for-private-prototype",
    scientificUseBoundary:
      "Educational visualization only. Visual shell only; not anatomical, diagnostic, clinical, regulatory, or scientific validation evidence.",
    sourceType: "procedural-fallback",
  },
  {
    anatomicalPrecision: "schematic-only",
    assetId: "procedural-vimana-particle-fallback",
    assetType: "vimana-particle",
    attributionText:
      "No external asset; generated from local procedural SVG/CSS primitives.",
    authorOrSource: "Aurora local procedural fallback",
    displayName: "Procedural Vimana particle fallback",
    filePath: null,
    licenseName: "No external asset",
    licenseUrl: null,
    notes:
      "Procedural-fallback theoretical planning schematic. No external asset. Not evidence. Not anatomical validation.",
    reviewStatus: "approved-for-private-prototype",
    scientificUseBoundary:
      "Theoretical validation-planning schematic only. Visual shell only; not experimental evidence or proof of material performance.",
    sourceType: "procedural-fallback",
  },
];

export const blankModelAssetExample: ModelAssetMetadata = {
  anatomicalPrecision: "unknown",
  assetId: "placeholder-model-asset-id",
  assetType: "other",
  attributionText: null,
  authorOrSource: null,
  displayName: "Placeholder only - no model file supplied",
  filePath: null,
  licenseName: null,
  licenseUrl: null,
  notes:
    "placeholder only; no model file supplied; not reviewed; not approved for public release; not evidence; not anatomical validation",
  reviewStatus: "not-reviewed",
  scientificUseBoundary:
    "placeholder only; no model file supplied; not evidence; not anatomical validation",
  sourceType: "unknown",
};

export function getBlankModelAssetExampleJson(): string {
  return JSON.stringify(
    {
      note:
        "placeholder only; no model file supplied; not reviewed; not approved for public release; not evidence; not anatomical validation",
      assets: [blankModelAssetExample],
    },
    null,
    2,
  );
}

export function validateModelAssetJson(
  input: string,
): ModelAssetJsonValidationResult {
  let parsed: unknown;

  try {
    parsed = JSON.parse(input);
  } catch {
    return {
      ok: false,
      error: "Invalid model asset JSON. Check brackets, commas, and quotation marks.",
    };
  }

  const result = modelAssetRegistryJsonSchema.safeParse(parsed);

  if (!result.success) {
    return {
      ok: false,
      error: result.error.issues
        .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
        .join("; "),
    };
  }

  return {
    ok: true,
    assets: normalizeModelAssetInput(result.data),
  };
}

export function getModelAssetRegistry(
  importedEntries: ModelAssetMetadata[] = [],
): ModelAssetRegistry {
  const entries = dedupeModelAssets([
    ...builtInModelAssetRegistryEntries,
    ...importedEntries,
  ]);

  return {
    entries,
    summary: getModelAssetReadinessSummary(entries),
  };
}

export function getImportedModelAssetEntries(
  entries: ModelAssetMetadata[] | undefined,
): ModelAssetMetadata[] {
  return (entries ?? []).filter(
    (entry) =>
      !PROCEDURAL_MODEL_ASSET_IDS.includes(
        entry.assetId as (typeof PROCEDURAL_MODEL_ASSET_IDS)[number],
      ),
  );
}

export function exportModelAssetRegistryJson(
  importedEntries: ModelAssetMetadata[] = [],
): string {
  const registry = getModelAssetRegistry(importedEntries);

  return JSON.stringify(
    {
      note: MODEL_ASSET_POLICY_WARNING,
      externalLoading: MODEL_ASSET_EXTERNAL_LOADING_DISABLED_NOTE,
      assets: registry.entries,
      summary: registry.summary,
    },
    null,
    2,
  );
}

export function getModelAssetReadinessSummary(
  entries: ModelAssetMetadata[],
): ModelAssetReadinessSummary {
  return {
    totalRegisteredAssets: entries.length,
    proceduralFallbackAssets: entries.filter(
      (entry) => entry.sourceType === "procedural-fallback",
    ).length,
    externalAssets: entries.filter(
      (entry) => entry.sourceType !== "procedural-fallback",
    ).length,
    assetsMissingLicense: entries.filter(hasMissingLicense).length,
    assetsMissingAttribution: entries.filter(hasMissingAttribution).length,
    assetsApprovedForPrivatePrototype: entries.filter(
      (entry) => entry.reviewStatus === "approved-for-private-prototype",
    ).length,
    assetsApprovedForPublicRelease: entries.filter(
      (entry) => entry.reviewStatus === "approved-for-public-release",
    ).length,
    rejectedAssets: entries.filter((entry) => entry.reviewStatus === "rejected")
      .length,
  };
}

export function modelAssetMetadataDoesNotLoadFiles(): true {
  return true;
}

export function getModelAssetRegistrySearchText(
  importedEntries: ModelAssetMetadata[] = [],
): string {
  const registry = getModelAssetRegistry(importedEntries);

  return [
    "3D Model Asset Registry",
    MODEL_ASSET_POLICY_WARNING,
    MODEL_ASSET_EXTERNAL_LOADING_DISABLED_NOTE,
    "accepted future formats .glb .gltf",
    "no unlicensed assets",
    "no patient-identifiable 3D data",
    "models are visual shells only",
    "anatomical models must not imply clinical validity",
    "blank example schema placeholder only no model file supplied not reviewed not approved for public release not evidence not anatomical validation",
    ...registry.entries.flatMap((entry) => [
      entry.assetId,
      entry.displayName,
      entry.assetType,
      entry.sourceType,
      entry.filePath ?? "no model file supplied",
      entry.licenseName ?? "missing license",
      entry.attributionText ?? "missing attribution",
      entry.authorOrSource ?? "source not supplied",
      entry.scientificUseBoundary,
      entry.anatomicalPrecision,
      entry.reviewStatus,
      entry.notes ?? "",
    ]),
  ].join(" ");
}

function normalizeModelAssetInput(
  input:
    | ModelAssetMetadata
    | ModelAssetMetadata[]
    | { assets: ModelAssetMetadata[] },
): ModelAssetMetadata[] {
  if (Array.isArray(input)) {
    return input;
  }

  if ("assets" in input) {
    return input.assets;
  }

  return [input];
}

function dedupeModelAssets(entries: ModelAssetMetadata[]): ModelAssetMetadata[] {
  const byId = new Map<string, ModelAssetMetadata>();

  for (const entry of entries) {
    byId.set(entry.assetId, entry);
  }

  return Array.from(byId.values());
}

function hasMissingLicense(entry: ModelAssetMetadata): boolean {
  return entry.sourceType !== "procedural-fallback" && isMissing(entry.licenseName);
}

function hasMissingAttribution(entry: ModelAssetMetadata): boolean {
  return (
    entry.sourceType !== "procedural-fallback" && isMissing(entry.attributionText)
  );
}

function isMissing(value: string | null): boolean {
  return (
    value === null ||
    value.trim() === "" ||
    value.trim().toLowerCase() === "not supplied"
  );
}
