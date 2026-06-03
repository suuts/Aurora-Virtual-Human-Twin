import { z } from "zod";

export type ParameterPackSourceStatus =
  | "placeholder only"
  | "user-supplied / unverified"
  | "literature-derived / needs review"
  | "experimental / needs review"
  | "reviewed";

export type ParameterPackReviewerDecision =
  | "not reviewed"
  | "rejected / unsuitable";

export type ParameterValue = number | "not supplied" | null;
export type BooleanEvidenceValue = boolean | "not supplied" | null;

export type MathematicalReadinessState =
  | "Not ready: no usable parameter pack"
  | "Incomplete: critical parameters missing"
  | "Evidence-linked but unreviewed"
  | "Ready for model-design review"
  | "Rejected / unsuitable";

export interface NanocarrierParameterPack {
  aggregationState: string | null;
  architectureType: string | null;
  baselineLeakagePercent: ParameterValue;
  bloodPersistenceAssessed: BooleanEvidenceValue;
  bpmoCoreAloneComparatorAvailable: BooleanEvidenceValue;
  burstReleasePercent: ParameterValue;
  candidateName: string;
  complementActivationAssessed: BooleanEvidenceValue;
  coreMaterial: string | null;
  cytokinePanelAssessed: BooleanEvidenceValue;
  degradationHalfTimeHours: ParameterValue;
  emptyVehicleComparatorAvailable: BooleanEvidenceValue;
  encapsulationEfficiencyPercent: ParameterValue;
  fecalRecoveryAssessed: BooleanEvidenceValue;
  freePayloadComparatorAvailable: BooleanEvidenceValue;
  fusionIdentityAssessed: BooleanEvidenceValue;
  gateChemistry: string | null;
  gateProductIdentityKnown: BooleanEvidenceValue;
  hemolysisAssessed: BooleanEvidenceValue;
  hydrodynamicDiameterNm: ParameterValue;
  hullType: string | null;
  kidneyBurdenAssessed: BooleanEvidenceValue;
  liposomeComparatorAvailable: BooleanEvidenceValue;
  linkedEvidenceIds: string[];
  linkedGate: string | null;
  linkedMaterial: string | null;
  linkedReferenceIds: string[];
  linkedVimanaLayer: string | null;
  liverSpleenRetentionAssessed: BooleanEvidenceValue;
  limitations: string | null;
  macrophageUptakeAssessed: BooleanEvidenceValue;
  massBalanceRecoveryPercent: ParameterValue;
  materialFamily: string | null;
  morphologyDescription: string | null;
  noGateComparatorAvailable: BooleanEvidenceValue;
  noHullComparatorAvailable: BooleanEvidenceValue;
  oxalateGlyoxylateRiskAssessed: BooleanEvidenceValue;
  packId: string;
  payloadLoadingPercent: ParameterValue;
  payloadName: string | null;
  payloadReleaseHalfTimeHours: ParameterValue;
  plgaComparatorAvailable: BooleanEvidenceValue;
  poreSizeNm: ParameterValue;
  proteinCoronaAssessed: BooleanEvidenceValue;
  residualMaterialAssessed: BooleanEvidenceValue;
  residualTissueBurdenAssessed: BooleanEvidenceValue;
  reviewerDecision: ParameterPackReviewerDecision;
  reviewerNote: string | null;
  sba15Mcm41ComparatorAvailable: BooleanEvidenceValue;
  siliconSpeciesTracked: BooleanEvidenceValue;
  sizeDistributionPdi: ParameterValue;
  sourceStatus: ParameterPackSourceStatus;
  stabilityMedium: string | null;
  stabilityTimeHours: ParameterValue;
  surfaceChemistry: string | null;
  terminalProductsIdentified: BooleanEvidenceValue;
  triggerReleasePercent: ParameterValue;
  triggerReleaseTimeHours: ParameterValue;
  triggerType: string | null;
  unaccountedMaterialPercent: ParameterValue;
  urineRecoveryAssessed: BooleanEvidenceValue;
  zetaPotentialMv: ParameterValue;
}

export interface CriticalParameterCategoryResult {
  category: CriticalParameterCategory;
  missing: boolean;
  missingFields: string[];
}

export interface ParameterPackReadiness {
  linkedEvidenceCount: number;
  missingCriticalCategories: CriticalParameterCategory[];
  missingCriticalFieldCount: number;
  readinessState: MathematicalReadinessState;
  suppliedParameterCount: number;
  warning: string;
}

export interface ParameterPackSummary {
  importedPackCount: number;
  missingCriticalCategories: CriticalParameterCategory[];
  packReadiness: Array<{
    candidateName: string;
    packId: string;
    readinessState: MathematicalReadinessState;
  }>;
  readinessState: MathematicalReadinessState;
  rejectedPackCount: number;
}

export type CriticalParameterCategory =
  | "size / distribution"
  | "surface chemistry"
  | "payload loading / recovery"
  | "gate leakage / trigger release"
  | "core degradation / terminal products"
  | "biological-interface safety screens"
  | "Fluxus mass-balance recovery"
  | "comparator availability";

export type ParameterPackValidationResult =
  | {
      entries: NanocarrierParameterPack[];
      ok: true;
    }
  | {
      error: string;
      ok: false;
    };

export const NANOCARRIER_PARAMETER_PACK_EXPLANATION =
  "A nanocarrier parameter pack defines the evidence and values that would be required before a material can be tested in a quantitative fate model. Missing values are not estimated.";

export const PARAMETER_PACK_READINESS_WARNING =
  "Readiness for model-design review is not validation. It only means enough reviewed inputs may exist to design a mathematical model.";

export const sourceStatusValues = [
  "placeholder only",
  "user-supplied / unverified",
  "literature-derived / needs review",
  "experimental / needs review",
  "reviewed",
] as const satisfies readonly ParameterPackSourceStatus[];

export const reviewerDecisionValues = [
  "not reviewed",
  "rejected / unsuitable",
] as const satisfies readonly ParameterPackReviewerDecision[];

export const criticalParameterCategories: CriticalParameterCategory[] = [
  "size / distribution",
  "surface chemistry",
  "payload loading / recovery",
  "gate leakage / trigger release",
  "core degradation / terminal products",
  "biological-interface safety screens",
  "Fluxus mass-balance recovery",
  "comparator availability",
];

const parameterValueSchema = z.union([
  z.number(),
  z.literal("not supplied"),
  z.null(),
]);
const booleanEvidenceValueSchema = z.union([
  z.boolean(),
  z.literal("not supplied"),
  z.null(),
]);

export const nanocarrierParameterPackSchema = z.object({
  aggregationState: z.string().nullable().default(null),
  architectureType: z.string().nullable().default(null),
  baselineLeakagePercent: parameterValueSchema.default("not supplied"),
  bloodPersistenceAssessed: booleanEvidenceValueSchema.default("not supplied"),
  bpmoCoreAloneComparatorAvailable: booleanEvidenceValueSchema.default("not supplied"),
  burstReleasePercent: parameterValueSchema.default("not supplied"),
  candidateName: z.string().min(1),
  complementActivationAssessed: booleanEvidenceValueSchema.default("not supplied"),
  coreMaterial: z.string().nullable().default(null),
  cytokinePanelAssessed: booleanEvidenceValueSchema.default("not supplied"),
  degradationHalfTimeHours: parameterValueSchema.default("not supplied"),
  emptyVehicleComparatorAvailable: booleanEvidenceValueSchema.default("not supplied"),
  encapsulationEfficiencyPercent: parameterValueSchema.default("not supplied"),
  fecalRecoveryAssessed: booleanEvidenceValueSchema.default("not supplied"),
  freePayloadComparatorAvailable: booleanEvidenceValueSchema.default("not supplied"),
  fusionIdentityAssessed: booleanEvidenceValueSchema.default("not supplied"),
  gateChemistry: z.string().nullable().default(null),
  gateProductIdentityKnown: booleanEvidenceValueSchema.default("not supplied"),
  hemolysisAssessed: booleanEvidenceValueSchema.default("not supplied"),
  hydrodynamicDiameterNm: parameterValueSchema.default("not supplied"),
  hullType: z.string().nullable().default(null),
  kidneyBurdenAssessed: booleanEvidenceValueSchema.default("not supplied"),
  liposomeComparatorAvailable: booleanEvidenceValueSchema.default("not supplied"),
  linkedEvidenceIds: z.array(z.string()).optional().default([]),
  linkedGate: z.string().nullable().default(null),
  linkedMaterial: z.string().nullable().default(null),
  linkedReferenceIds: z.array(z.string()).optional().default([]),
  linkedVimanaLayer: z.string().nullable().default(null),
  liverSpleenRetentionAssessed: booleanEvidenceValueSchema.default("not supplied"),
  limitations: z.string().nullable().default(null),
  macrophageUptakeAssessed: booleanEvidenceValueSchema.default("not supplied"),
  massBalanceRecoveryPercent: parameterValueSchema.default("not supplied"),
  materialFamily: z.string().nullable().default(null),
  morphologyDescription: z.string().nullable().default(null),
  noGateComparatorAvailable: booleanEvidenceValueSchema.default("not supplied"),
  noHullComparatorAvailable: booleanEvidenceValueSchema.default("not supplied"),
  oxalateGlyoxylateRiskAssessed: booleanEvidenceValueSchema.default("not supplied"),
  packId: z.string().min(1),
  payloadLoadingPercent: parameterValueSchema.default("not supplied"),
  payloadName: z.string().nullable().default(null),
  payloadReleaseHalfTimeHours: parameterValueSchema.default("not supplied"),
  plgaComparatorAvailable: booleanEvidenceValueSchema.default("not supplied"),
  poreSizeNm: parameterValueSchema.default("not supplied"),
  proteinCoronaAssessed: booleanEvidenceValueSchema.default("not supplied"),
  residualMaterialAssessed: booleanEvidenceValueSchema.default("not supplied"),
  residualTissueBurdenAssessed: booleanEvidenceValueSchema.default("not supplied"),
  reviewerDecision: z.enum(reviewerDecisionValues).optional().default("not reviewed"),
  reviewerNote: z.string().nullable().default(null),
  sba15Mcm41ComparatorAvailable: booleanEvidenceValueSchema.default("not supplied"),
  siliconSpeciesTracked: booleanEvidenceValueSchema.default("not supplied"),
  sizeDistributionPdi: parameterValueSchema.default("not supplied"),
  sourceStatus: z.enum(sourceStatusValues).optional().default("placeholder only"),
  stabilityMedium: z.string().nullable().default(null),
  stabilityTimeHours: parameterValueSchema.default("not supplied"),
  surfaceChemistry: z.string().nullable().default(null),
  terminalProductsIdentified: booleanEvidenceValueSchema.default("not supplied"),
  triggerReleasePercent: parameterValueSchema.default("not supplied"),
  triggerReleaseTimeHours: parameterValueSchema.default("not supplied"),
  triggerType: z.string().nullable().default(null),
  unaccountedMaterialPercent: parameterValueSchema.default("not supplied"),
  urineRecoveryAssessed: booleanEvidenceValueSchema.default("not supplied"),
  zetaPotentialMv: parameterValueSchema.default("not supplied"),
}) satisfies z.ZodType<NanocarrierParameterPack>;

export const nanocarrierParameterPackJsonSchema = z.union([
  nanocarrierParameterPackSchema,
  z.array(nanocarrierParameterPackSchema),
  z.object({
    parameterPacks: z.array(nanocarrierParameterPackSchema),
  }),
]);

export const blankNanocarrierParameterPack: NanocarrierParameterPack = {
  aggregationState: null,
  architectureType: null,
  baselineLeakagePercent: "not supplied",
  bloodPersistenceAssessed: "not supplied",
  bpmoCoreAloneComparatorAvailable: "not supplied",
  burstReleasePercent: "not supplied",
  candidateName: "Placeholder only - not real parameter data",
  complementActivationAssessed: "not supplied",
  coreMaterial: null,
  cytokinePanelAssessed: "not supplied",
  degradationHalfTimeHours: "not supplied",
  emptyVehicleComparatorAvailable: "not supplied",
  encapsulationEfficiencyPercent: "not supplied",
  fecalRecoveryAssessed: "not supplied",
  freePayloadComparatorAvailable: "not supplied",
  fusionIdentityAssessed: "not supplied",
  gateChemistry: null,
  gateProductIdentityKnown: "not supplied",
  hemolysisAssessed: "not supplied",
  hydrodynamicDiameterNm: "not supplied",
  hullType: null,
  kidneyBurdenAssessed: "not supplied",
  liposomeComparatorAvailable: "not supplied",
  linkedEvidenceIds: [],
  linkedGate: null,
  linkedMaterial: null,
  linkedReferenceIds: [],
  linkedVimanaLayer: null,
  liverSpleenRetentionAssessed: "not supplied",
  limitations:
    "placeholder only; not real parameter data; not experimentally validated; not suitable for quantitative simulation; no evidence supplied",
  macrophageUptakeAssessed: "not supplied",
  massBalanceRecoveryPercent: "not supplied",
  materialFamily: null,
  morphologyDescription: null,
  noGateComparatorAvailable: "not supplied",
  noHullComparatorAvailable: "not supplied",
  oxalateGlyoxylateRiskAssessed: "not supplied",
  packId: "placeholder-parameter-pack",
  payloadLoadingPercent: "not supplied",
  payloadName: null,
  payloadReleaseHalfTimeHours: "not supplied",
  plgaComparatorAvailable: "not supplied",
  poreSizeNm: "not supplied",
  proteinCoronaAssessed: "not supplied",
  residualMaterialAssessed: "not supplied",
  residualTissueBurdenAssessed: "not supplied",
  reviewerDecision: "not reviewed",
  reviewerNote: null,
  sba15Mcm41ComparatorAvailable: "not supplied",
  siliconSpeciesTracked: "not supplied",
  sizeDistributionPdi: "not supplied",
  sourceStatus: "placeholder only",
  stabilityMedium: null,
  stabilityTimeHours: "not supplied",
  surfaceChemistry: null,
  terminalProductsIdentified: "not supplied",
  triggerReleasePercent: "not supplied",
  triggerReleaseTimeHours: "not supplied",
  triggerType: null,
  unaccountedMaterialPercent: "not supplied",
  urineRecoveryAssessed: "not supplied",
  zetaPotentialMv: "not supplied",
};

export function getBlankNanocarrierParameterPackJson(): string {
  return JSON.stringify(
    {
      note:
        "placeholder only; not real parameter data; not experimentally validated; not suitable for quantitative simulation; no evidence supplied",
      parameterPacks: [blankNanocarrierParameterPack],
    },
    null,
    2,
  );
}

export function validateNanocarrierParameterPackJson(
  input: string,
): ParameterPackValidationResult {
  let parsed: unknown;

  try {
    parsed = JSON.parse(input);
  } catch {
    return {
      ok: false,
      error:
        "Invalid nanocarrier parameter pack JSON. Check brackets, commas, and quotation marks.",
    };
  }

  const result = nanocarrierParameterPackJsonSchema.safeParse(parsed);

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
    entries: normalizeParameterPackInput(result.data),
  };
}

export function exportNanocarrierParameterPackJson(
  entries: NanocarrierParameterPack[],
): string {
  return JSON.stringify(
    {
      note:
        "User-supplied nanocarrier parameter packs only. This export is not validation, not experimental evidence, and does not run a quantitative fate model.",
      parameterPacks: entries,
      summary: getParameterPackSummary(entries),
    },
    null,
    2,
  );
}

export function getParameterPackReadiness(
  pack: NanocarrierParameterPack,
): ParameterPackReadiness {
  const categoryResults = getCriticalParameterCategoryResults(pack);
  const missingCriticalCategories = categoryResults
    .filter((result) => result.missing)
    .map((result) => result.category);
  const missingCriticalFieldCount = categoryResults.reduce(
    (count, result) => count + result.missingFields.length,
    0,
  );
  const suppliedParameterCount = countSuppliedParameters(pack);
  const linkedEvidenceCount = pack.linkedEvidenceIds.length;
  const readinessState = getPackReadinessState(
    pack,
    missingCriticalCategories,
    suppliedParameterCount,
  );

  return {
    linkedEvidenceCount,
    missingCriticalCategories,
    missingCriticalFieldCount,
    readinessState,
    suppliedParameterCount,
    warning: PARAMETER_PACK_READINESS_WARNING,
  };
}

export function getParameterPackSummary(
  entries: NanocarrierParameterPack[],
): ParameterPackSummary {
  if (entries.length === 0) {
    return {
      importedPackCount: 0,
      missingCriticalCategories: criticalParameterCategories,
      packReadiness: [],
      readinessState: "Not ready: no usable parameter pack",
      rejectedPackCount: 0,
    };
  }

  const readiness = entries.map((pack) => ({
    pack,
    readiness: getParameterPackReadiness(pack),
  }));
  const nonRejected = readiness.filter(
    (item) => item.readiness.readinessState !== "Rejected / unsuitable",
  );
  const best = getBestReadinessState(readiness.map((item) => item.readiness.readinessState));
  const missingCriticalCategories = Array.from(
    new Set(
      nonRejected.flatMap((item) => item.readiness.missingCriticalCategories),
    ),
  );

  return {
    importedPackCount: entries.length,
    missingCriticalCategories,
    packReadiness: readiness.map((item) => ({
      candidateName: item.pack.candidateName,
      packId: item.pack.packId,
      readinessState: item.readiness.readinessState,
    })),
    readinessState: best,
    rejectedPackCount: readiness.filter(
      (item) => item.readiness.readinessState === "Rejected / unsuitable",
    ).length,
  };
}

export function getCriticalParameterCategoryResults(
  pack: NanocarrierParameterPack,
): CriticalParameterCategoryResult[] {
  return [
    categoryResult("size / distribution", [
      ["hydrodynamic diameter", pack.hydrodynamicDiameterNm],
      ["size distribution PDI", pack.sizeDistributionPdi],
    ]),
    categoryResult("surface chemistry", [
      ["surface chemistry", pack.surfaceChemistry],
      ["zeta potential", pack.zetaPotentialMv],
      ["aggregation state", pack.aggregationState],
    ]),
    categoryResult("payload loading / recovery", [
      ["payload name", pack.payloadName],
      ["payload loading", pack.payloadLoadingPercent],
      ["encapsulation efficiency", pack.encapsulationEfficiencyPercent],
      ["free payload comparator", pack.freePayloadComparatorAvailable],
    ]),
    categoryResult("gate leakage / trigger release", [
      ["gate chemistry", pack.gateChemistry],
      ["baseline leakage", pack.baselineLeakagePercent],
      ["trigger type", pack.triggerType],
      ["trigger release", pack.triggerReleasePercent],
      ["trigger release time", pack.triggerReleaseTimeHours],
    ]),
    categoryResult("core degradation / terminal products", [
      ["core material", pack.coreMaterial],
      ["degradation half-time", pack.degradationHalfTimeHours],
      ["terminal products identified", pack.terminalProductsIdentified],
      ["silicon species tracked", pack.siliconSpeciesTracked],
      ["residual material assessed", pack.residualMaterialAssessed],
    ]),
    categoryResult("biological-interface safety screens", [
      ["protein corona assessed", pack.proteinCoronaAssessed],
      ["complement activation assessed", pack.complementActivationAssessed],
      ["cytokine panel assessed", pack.cytokinePanelAssessed],
      ["hemolysis assessed", pack.hemolysisAssessed],
      ["macrophage uptake assessed", pack.macrophageUptakeAssessed],
      ["fusion identity assessed", pack.fusionIdentityAssessed],
    ]),
    categoryResult("Fluxus mass-balance recovery", [
      ["blood persistence assessed", pack.bloodPersistenceAssessed],
      ["urine recovery assessed", pack.urineRecoveryAssessed],
      ["fecal recovery assessed", pack.fecalRecoveryAssessed],
      ["liver/spleen retention assessed", pack.liverSpleenRetentionAssessed],
      ["kidney burden assessed", pack.kidneyBurdenAssessed],
      ["residual tissue burden assessed", pack.residualTissueBurdenAssessed],
      ["unaccounted material", pack.unaccountedMaterialPercent],
      ["mass-balance recovery", pack.massBalanceRecoveryPercent],
    ]),
    categoryResult("comparator availability", [
      ["SBA-15 / MCM-41 comparator", pack.sba15Mcm41ComparatorAvailable],
      ["BPMO core-alone comparator", pack.bpmoCoreAloneComparatorAvailable],
      ["no-gate comparator", pack.noGateComparatorAvailable],
      ["no-hull comparator", pack.noHullComparatorAvailable],
      ["liposome comparator", pack.liposomeComparatorAvailable],
      ["PLGA comparator", pack.plgaComparatorAvailable],
      ["free payload comparator", pack.freePayloadComparatorAvailable],
      ["empty vehicle comparator", pack.emptyVehicleComparatorAvailable],
    ]),
  ];
}

export function getNanocarrierParameterPackSearchText(
  entries: NanocarrierParameterPack[] = [],
): string {
  const summary = getParameterPackSummary(entries);

  return [
    "Nanocarrier Fate Parameter Pack",
    "Mathematical Readiness Gate",
    NANOCARRIER_PARAMETER_PACK_EXPLANATION,
    PARAMETER_PACK_READINESS_WARNING,
    summary.readinessState,
    ...criticalParameterCategories,
    ...entries.flatMap((entry) => [
      entry.packId,
      entry.candidateName,
      entry.sourceStatus,
      entry.reviewerDecision,
      entry.limitations ?? "",
      getParameterPackReadiness(entry).readinessState,
      ...getParameterPackReadiness(entry).missingCriticalCategories,
    ]),
  ].join(" ");
}

function getPackReadinessState(
  pack: NanocarrierParameterPack,
  missingCriticalCategories: CriticalParameterCategory[],
  suppliedParameterCount: number,
): MathematicalReadinessState {
  if (pack.reviewerDecision === "rejected / unsuitable") {
    return "Rejected / unsuitable";
  }

  if (suppliedParameterCount === 0 && pack.sourceStatus === "placeholder only") {
    return "Not ready: no usable parameter pack";
  }

  if (missingCriticalCategories.length > 0) {
    return "Incomplete: critical parameters missing";
  }

  if (pack.sourceStatus === "reviewed") {
    return "Ready for model-design review";
  }

  return "Evidence-linked but unreviewed";
}

function getBestReadinessState(
  states: MathematicalReadinessState[],
): MathematicalReadinessState {
  const order: MathematicalReadinessState[] = [
    "Ready for model-design review",
    "Evidence-linked but unreviewed",
    "Incomplete: critical parameters missing",
    "Not ready: no usable parameter pack",
    "Rejected / unsuitable",
  ];

  return (
    order.find((state) => states.includes(state)) ??
    "Not ready: no usable parameter pack"
  );
}

function categoryResult(
  category: CriticalParameterCategory,
  fields: Array<[string, ParameterValue | BooleanEvidenceValue | string | null]>,
): CriticalParameterCategoryResult {
  const missingFields = fields
    .filter(([, value]) => !isSuppliedValue(value))
    .map(([label]) => label);

  return {
    category,
    missing: missingFields.length > 0,
    missingFields,
  };
}

function countSuppliedParameters(pack: NanocarrierParameterPack): number {
  return [
    pack.hydrodynamicDiameterNm,
    pack.sizeDistributionPdi,
    pack.zetaPotentialMv,
    pack.morphologyDescription,
    pack.poreSizeNm,
    pack.surfaceChemistry,
    pack.aggregationState,
    pack.stabilityMedium,
    pack.stabilityTimeHours,
    pack.payloadName,
    pack.payloadLoadingPercent,
    pack.encapsulationEfficiencyPercent,
    pack.payloadReleaseHalfTimeHours,
    pack.burstReleasePercent,
    pack.freePayloadComparatorAvailable,
    pack.gateChemistry,
    pack.baselineLeakagePercent,
    pack.triggerType,
    pack.triggerReleasePercent,
    pack.triggerReleaseTimeHours,
    pack.gateProductIdentityKnown,
    pack.oxalateGlyoxylateRiskAssessed,
    pack.coreMaterial,
    pack.degradationHalfTimeHours,
    pack.terminalProductsIdentified,
    pack.siliconSpeciesTracked,
    pack.residualMaterialAssessed,
    pack.hullType,
    pack.proteinCoronaAssessed,
    pack.complementActivationAssessed,
    pack.cytokinePanelAssessed,
    pack.hemolysisAssessed,
    pack.macrophageUptakeAssessed,
    pack.fusionIdentityAssessed,
    pack.bloodPersistenceAssessed,
    pack.urineRecoveryAssessed,
    pack.fecalRecoveryAssessed,
    pack.liverSpleenRetentionAssessed,
    pack.kidneyBurdenAssessed,
    pack.residualTissueBurdenAssessed,
    pack.unaccountedMaterialPercent,
    pack.massBalanceRecoveryPercent,
    pack.sba15Mcm41ComparatorAvailable,
    pack.bpmoCoreAloneComparatorAvailable,
    pack.noGateComparatorAvailable,
    pack.noHullComparatorAvailable,
    pack.liposomeComparatorAvailable,
    pack.plgaComparatorAvailable,
    pack.emptyVehicleComparatorAvailable,
  ].filter(isSuppliedValue).length;
}

function isSuppliedValue(
  value: ParameterValue | BooleanEvidenceValue | string | null,
): boolean {
  if (typeof value === "number") {
    return Number.isFinite(value);
  }

  if (typeof value === "boolean") {
    return value === true;
  }

  return value !== null && value !== "not supplied" && value.trim().length > 0;
}

function normalizeParameterPackInput(
  input:
    | NanocarrierParameterPack
    | NanocarrierParameterPack[]
    | { parameterPacks: NanocarrierParameterPack[] },
): NanocarrierParameterPack[] {
  if (Array.isArray(input)) {
    return input;
  }

  if ("parameterPacks" in input) {
    return input.parameterPacks;
  }

  return [input];
}
