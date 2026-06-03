import { z } from "zod";
import type { AppMode } from "./selectionModel";
import {
  collaboratorTaskFilterOptions,
  collaboratorTaskSafeLabels,
  generateCollaboratorTaskDrafts,
  type CollaboratorTaskDraft,
  type CollaboratorTaskFilter,
} from "./collaboratorTaskExportModel";
import { REVIEW_BUNDLE_DATA_HANDLING_DISCLAIMER } from "./localDataPrivacyModel";
import {
  getDefaultComparatorStatusMap,
  type ComparatorPlanningStatus,
  type ComparatorStatusMap,
} from "./comparatorControlMatrixModel";
import {
  evidenceJsonEntrySchema,
  type ImportedEvidenceEntry,
} from "./evidenceJsonModel";
import {
  buildEvidenceGateReviews,
  type EvidenceGateReviewStatus,
} from "./evidenceGateReviewModel";
import {
  getDefaultSelectedMaterialId,
  type MaterialFamilyId,
  type RuleSet,
} from "./materialsAtlasModel";
import {
  getDefaultVimanaScenarioInputs,
  type VimanaScenarioInputs,
} from "./vimanaScenarioModel";
import {
  getDefaultVimanaGateStatuses,
  getVimanaHarness,
  type HarnessGateStatus,
  type VimanaGateStatusMap,
} from "./vimanaHarnessModel";
import {
  referenceEntrySchema,
  type ReferenceEntry,
} from "./referenceRegistryModel";
import {
  claimLedgerEntrySchema,
  getDefaultClaimLedgerEntries,
  type ClaimEntry,
} from "./claimsLedgerModel";
import {
  evidenceQualityReviewSchema,
  type EvidenceQualityReview,
} from "./evidenceQualityRubricModel";
import {
  getDefaultReleaseReadinessStatuses,
  mergeReleaseReadinessStatuses,
  releaseReadinessStatusMapSchema,
  type ReleaseReadinessStatusMap,
} from "./releaseReadinessModel";
import {
  workplanStatusValues,
  type WorkplanItemStatus,
} from "./validationWorkplanModel";
import {
  getImportedModelAssetEntries,
  getModelAssetRegistry,
  modelAssetMetadataSchema,
  type ModelAssetMetadata,
} from "./models/modelAssetRegistryModel";
import {
  compoundRegistryEntrySchema,
  type CompoundRegistryEntry,
} from "./compounds/compoundRegistryModel";
import {
  getParameterPackSummary,
  nanocarrierParameterPackSchema,
  type NanocarrierParameterPack,
} from "./nanocarriers/nanocarrierParameterPackModel";

export const REVIEW_BUNDLE_SCHEMA_VERSION = "aurora-vimana-review-bundle-v1";
export const LOCAL_SESSION_STORAGE_KEY =
  "aurora-vimana-validation-planning-session-v1";
export const REVIEW_BUNDLE_DISCLAIMER =
  "This review bundle is a user-generated planning record only. It is not experimental evidence, clinical validation, regulatory qualification, or proof of material performance.";

export type LocalSessionSource = "imported review bundle" | "local saved session";

export interface EvidenceGateReviewSummary {
  evidenceStatusSummary: string[];
  gateName: string;
  linkedEvidenceCount: number;
  missingEvidenceWarning: string;
  suggestedReviewStatus: EvidenceGateReviewStatus;
}

export interface PlanningSessionState {
  claimEntries: ClaimEntry[];
  compoundRegistryEntries: CompoundRegistryEntry[];
  collaboratorTaskFilter: CollaboratorTaskFilter;
  collaboratorTaskNotes: Record<string, string>;
  comparatorStatuses: ComparatorStatusMap;
  evidenceEntries: ImportedEvidenceEntry[];
  evidenceQualityReviews: EvidenceQualityReview[];
  gateStatuses: VimanaGateStatusMap;
  modelAssetEntries: ModelAssetMetadata[];
  nanocarrierParameterPacks: NanocarrierParameterPack[];
  referenceEntries: ReferenceEntry[];
  releaseReadinessStatuses: ReleaseReadinessStatusMap;
  reviewerNotes: Record<string, string>;
  scenarioInputs: VimanaScenarioInputs;
  selectedMaterial: MaterialFamilyId;
  selectedRuleFilter: RuleSet["id"];
  selectedSimulatorMode: AppMode;
  suggestedReviewSummaries: EvidenceGateReviewSummary[];
  traceabilityReviewerNotes: Record<string, string>;
  workplanReviewerNotes: Record<string, string>;
  workplanStatuses: Record<string, WorkplanItemStatus>;
}

export interface ReviewBundle {
  claimEntries?: ClaimEntry[];
  compoundRegistryEntries?: CompoundRegistryEntry[];
  collaboratorTaskDrafts?: CollaboratorTaskDraft[];
  collaboratorTaskFilter?: CollaboratorTaskFilter;
  collaboratorTaskNotes?: Record<string, string>;
  comparatorStatuses?: Partial<Record<string, ComparatorPlanningStatus>>;
  createdAt: string;
  dataHandlingDisclaimer?: string;
  disclaimer: string;
  evidenceEntries?: ImportedEvidenceEntry[];
  evidenceQualityReviews?: EvidenceQualityReview[];
  gateStatuses?: Partial<Record<string, HarnessGateStatus>>;
  limitations: string[];
  modelAssetRegistry?: ModelAssetMetadata[];
  nanocarrierParameterPacks?: NanocarrierParameterPack[];
  nanocarrierParameterPackReadinessState?: string;
  projectName: "Aurora Virtual Human Twin";
  referenceEntries?: ReferenceEntry[];
  releaseReadinessStatuses?: ReleaseReadinessStatusMap;
  reviewerNotes?: Record<string, string>;
  scenarioInputs?: Partial<VimanaScenarioInputs>;
  schemaVersion: typeof REVIEW_BUNDLE_SCHEMA_VERSION;
  selectedMaterial?: string;
  selectedRuleFilter?: string;
  selectedSimulatorMode?: AppMode;
  suggestedReviewSummaries?: EvidenceGateReviewSummary[];
  traceabilityReviewerNotes?: Record<string, string>;
  workplanReviewerNotes?: Record<string, string>;
  workplanStatuses?: Record<string, WorkplanItemStatus>;
}

export interface SessionSummary {
  claimEntryCount: number;
  compoundRegistryEntryCount: number;
  comparatorStatusCounts: Record<ComparatorPlanningStatus, number>;
  evidenceEntryCount: number;
  evidenceQualityReviewCount: number;
  gateStatusCounts: Record<HarnessGateStatus, number>;
  hasLocalSavedSession: boolean;
  modelAssetEntryCount: number;
  modelAssetMissingLicenseCount: number;
  nanocarrierParameterPackCount: number;
  nanocarrierParameterPackReadinessState: string;
  referenceEntryCount: number;
  releaseReadinessBlockerCount: number;
  releaseReadinessNeedsWorkCount: number;
  selectedMaterial: string;
}

export interface StorageLike {
  getItem(key: string): string | null;
  removeItem(key: string): void;
  setItem(key: string, value: string): void;
}

export type BundleValidationResult =
  | {
      bundle: ReviewBundle;
      ok: true;
    }
  | {
      error: string;
      ok: false;
    };

export type StoredSessionResult =
  | {
      bundle: ReviewBundle;
      ok: true;
    }
  | {
      error: string;
      ok: false;
    };

const appModeSchema = z.enum(["small-molecule-pbpk", "materials-atlas"]);
const collaboratorTaskFilterSchema = z.enum(collaboratorTaskFilterOptions);
const collaboratorTaskLabelSchema = z.enum(collaboratorTaskSafeLabels);
const gateStatusSchema = z.enum(["Pass", "Warn", "Fail", "Not evaluated"]);
const comparatorStatusSchema = z.enum([
  "Not evaluated",
  "Required",
  "In progress placeholder",
  "Evidence needed",
  "Boundary concern",
]);
const workplanStatusSchema = z.enum(workplanStatusValues);
const concernLevelSchema = z.enum(["Low", "Moderate", "High", "Unknown"]);
const confidenceLevelSchema = z.enum(["Strong", "Partial", "Weak", "Unknown"]);
const comparatorAdvantageSchema = z.enum([
  "Clear",
  "Unclear",
  "None",
  "Unknown",
]);

const scenarioInputsSchema = z
  .object({
    bpmoDegradationConfidence: confidenceLevelSchema.optional(),
    comparatorAdvantage: comparatorAdvantageSchema.optional(),
    elhFusionIdentityConfidence: confidenceLevelSchema.optional(),
    gateLeakageRisk: concernLevelSchema.optional(),
    immuneInterfaceConcern: concernLevelSchema.optional(),
    overallMassBalanceClosureConfidence: confidenceLevelSchema.optional(),
    oxalateGlyoxylateBurdenConcern: concernLevelSchema.optional(),
    petgGateProductConcern: concernLevelSchema.optional(),
    siliconMassRecoveryConfidence: confidenceLevelSchema.optional(),
    triggerFidelity: confidenceLevelSchema.optional(),
  })
  .optional();

const evidenceGateReviewSummarySchema = z.object({
  evidenceStatusSummary: z.array(z.string()),
  gateName: z.string(),
  linkedEvidenceCount: z.number(),
  missingEvidenceWarning: z.string(),
  suggestedReviewStatus: z.enum([
    "No evidence",
    "Evidence incomplete",
    "Evidence conflicting",
    "Evidence ready for human review",
  ]),
});

const collaboratorTaskDraftSchema = z.object({
  blockedStatus: z.enum(["Blocked", "Not blocked"]),
  category: z.enum([
    "Documentation",
    "Evidence",
    "Claims audit",
    "Comparator controls",
    "Fluxus / mass-balance",
    "Public release",
    "UI / accessibility",
    "Validation planning",
  ]),
  expectedSafeOutput: z.string(),
  id: z.string(),
  linkedGateOrSection: z.string(),
  linkedMaterialLayer: z.string(),
  priority: z.enum(["Low", "Medium", "High", "Critical"]),
  reasonTaskExists: z.string(),
  reviewerNote: z.string(),
  safetyNote: z.string(),
  suggestedLabels: z.array(collaboratorTaskLabelSchema),
  taskTitle: z.string(),
});

export const reviewBundleSchema = z.object({
  collaboratorTaskDrafts: z
    .array(collaboratorTaskDraftSchema)
    .optional()
    .default([]),
  collaboratorTaskFilter: collaboratorTaskFilterSchema.optional().default("All"),
  collaboratorTaskNotes: z.record(z.string(), z.string()).optional().default({}),
  comparatorStatuses: z
    .record(z.string(), comparatorStatusSchema)
    .optional(),
  claimEntries: z
    .array(claimLedgerEntrySchema)
    .optional()
    .default(getDefaultClaimLedgerEntries()),
  compoundRegistryEntries: z
    .array(compoundRegistryEntrySchema)
    .optional()
    .default([]),
  createdAt: z.string().optional().default("not supplied"),
  dataHandlingDisclaimer: z
    .string()
    .optional()
    .default(REVIEW_BUNDLE_DATA_HANDLING_DISCLAIMER),
  disclaimer: z.string().optional().default(REVIEW_BUNDLE_DISCLAIMER),
  evidenceEntries: z.array(evidenceJsonEntrySchema).optional().default([]),
  evidenceQualityReviews: z
    .array(evidenceQualityReviewSchema)
    .optional()
    .default([]),
  gateStatuses: z.record(z.string(), gateStatusSchema).optional(),
  limitations: z.array(z.string()).optional().default(getReviewBundleLimitations()),
  modelAssetRegistry: z
    .array(modelAssetMetadataSchema)
    .optional()
    .default([]),
  nanocarrierParameterPacks: z
    .array(nanocarrierParameterPackSchema)
    .optional()
    .default([]),
  nanocarrierParameterPackReadinessState: z.string().optional(),
  projectName: z
    .literal("Aurora Virtual Human Twin")
    .optional()
    .default("Aurora Virtual Human Twin"),
  reviewerNotes: z.record(z.string(), z.string()).optional().default({}),
  referenceEntries: z.array(referenceEntrySchema).optional().default([]),
  releaseReadinessStatuses: releaseReadinessStatusMapSchema
    .optional()
    .default(getDefaultReleaseReadinessStatuses()),
  scenarioInputs: scenarioInputsSchema,
  schemaVersion: z.literal(REVIEW_BUNDLE_SCHEMA_VERSION),
  selectedMaterial: z.string().optional(),
  selectedRuleFilter: z.string().optional(),
  selectedSimulatorMode: appModeSchema.optional(),
  suggestedReviewSummaries: z
    .array(evidenceGateReviewSummarySchema)
    .optional()
    .default([]),
  traceabilityReviewerNotes: z.record(z.string(), z.string()).optional().default({}),
  workplanReviewerNotes: z.record(z.string(), z.string()).optional().default({}),
  workplanStatuses: z.record(z.string(), workplanStatusSchema).optional().default({}),
});

export function getDefaultPlanningSessionState(
  selectedSimulatorMode: AppMode = "materials-atlas",
): PlanningSessionState {
  const evidenceEntries: ImportedEvidenceEntry[] = [];

  return {
    selectedSimulatorMode,
    selectedMaterial: getDefaultSelectedMaterialId(),
    selectedRuleFilter: "clarus",
    gateStatuses: getDefaultVimanaGateStatuses(),
    modelAssetEntries: [],
    scenarioInputs: getDefaultVimanaScenarioInputs(),
    comparatorStatuses: getDefaultComparatorStatusMap(),
    collaboratorTaskFilter: "All",
    collaboratorTaskNotes: {},
    claimEntries: getDefaultClaimLedgerEntries(),
    compoundRegistryEntries: [],
    nanocarrierParameterPacks: [],
    evidenceEntries,
    evidenceQualityReviews: [],
    referenceEntries: [],
    releaseReadinessStatuses: getDefaultReleaseReadinessStatuses(),
    reviewerNotes: {},
    suggestedReviewSummaries: getEvidenceGateReviewSummaries(evidenceEntries),
    traceabilityReviewerNotes: {},
    workplanReviewerNotes: {},
    workplanStatuses: {},
  };
}

export function getEvidenceGateReviewSummaries(
  evidenceEntries: ImportedEvidenceEntry[],
): EvidenceGateReviewSummary[] {
  return buildEvidenceGateReviews(evidenceEntries).map((review) => ({
    gateName: review.gateName,
    evidenceStatusSummary: review.evidenceStatusSummary,
    linkedEvidenceCount: review.linkedEvidenceEntries.length,
    missingEvidenceWarning: review.missingEvidenceWarning,
    suggestedReviewStatus: review.suggestedReviewStatus,
  }));
}

export function createReviewBundle(
  session: PlanningSessionState,
  createdAt: string = new Date().toISOString(),
): ReviewBundle {
  return {
    schemaVersion: REVIEW_BUNDLE_SCHEMA_VERSION,
    createdAt,
    projectName: "Aurora Virtual Human Twin",
    disclaimer: REVIEW_BUNDLE_DISCLAIMER,
    dataHandlingDisclaimer: REVIEW_BUNDLE_DATA_HANDLING_DISCLAIMER,
    selectedSimulatorMode: session.selectedSimulatorMode,
    selectedMaterial: session.selectedMaterial,
    selectedRuleFilter: session.selectedRuleFilter,
    gateStatuses: session.gateStatuses,
    scenarioInputs: session.scenarioInputs,
    comparatorStatuses: session.comparatorStatuses,
    collaboratorTaskDrafts: generateCollaboratorTaskDrafts({
      claimEntries: session.claimEntries,
      comparatorStatuses: session.comparatorStatuses,
      evidenceEntries: session.evidenceEntries,
      evidenceQualityReviews: session.evidenceQualityReviews,
      gateStatuses: session.gateStatuses,
      referenceEntries: session.referenceEntries,
      releaseReadinessStatuses: session.releaseReadinessStatuses,
      scenarioInputs: session.scenarioInputs,
      taskReviewerNotes: session.collaboratorTaskNotes,
      traceabilityReviewerNotes: session.traceabilityReviewerNotes,
      workplanReviewerNotes: session.workplanReviewerNotes,
      workplanStatuses: session.workplanStatuses,
    }),
    collaboratorTaskFilter: session.collaboratorTaskFilter,
    collaboratorTaskNotes: session.collaboratorTaskNotes,
    claimEntries: session.claimEntries,
    compoundRegistryEntries: session.compoundRegistryEntries,
    nanocarrierParameterPacks: session.nanocarrierParameterPacks,
    nanocarrierParameterPackReadinessState: getParameterPackSummary(
      session.nanocarrierParameterPacks,
    ).readinessState,
    evidenceEntries: session.evidenceEntries,
    evidenceQualityReviews: session.evidenceQualityReviews,
    modelAssetRegistry: getModelAssetRegistry(session.modelAssetEntries).entries,
    referenceEntries: session.referenceEntries,
    releaseReadinessStatuses: session.releaseReadinessStatuses,
    reviewerNotes: session.reviewerNotes,
    suggestedReviewSummaries: session.suggestedReviewSummaries,
    traceabilityReviewerNotes: session.traceabilityReviewerNotes,
    workplanReviewerNotes: session.workplanReviewerNotes,
    workplanStatuses: session.workplanStatuses,
    limitations: getReviewBundleLimitations(),
  };
}

export function exportReviewBundleJson(session: PlanningSessionState): string {
  return JSON.stringify(createReviewBundle(session), null, 2);
}

export function validateReviewBundleJson(input: string): BundleValidationResult {
  let parsed: unknown;

  try {
    parsed = JSON.parse(input);
  } catch {
    return {
      ok: false,
      error: "Invalid review bundle JSON. Check brackets, commas, and quotation marks.",
    };
  }

  const result = reviewBundleSchema.safeParse(parsed);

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
    bundle: result.data,
  };
}

export function restorePlanningSessionFromBundle(
  bundle: ReviewBundle,
  fallback: PlanningSessionState = getDefaultPlanningSessionState(),
): PlanningSessionState {
  const evidenceEntries = bundle.evidenceEntries ?? fallback.evidenceEntries;
  const evidenceQualityReviews =
    bundle.evidenceQualityReviews ?? fallback.evidenceQualityReviews;
  const referenceEntries = bundle.referenceEntries ?? fallback.referenceEntries;
  const claimEntries = bundle.claimEntries ?? fallback.claimEntries;
  const compoundRegistryEntries =
    bundle.compoundRegistryEntries ?? fallback.compoundRegistryEntries;
  const nanocarrierParameterPacks =
    bundle.nanocarrierParameterPacks ?? fallback.nanocarrierParameterPacks;
  const modelAssetEntries =
    bundle.modelAssetRegistry === undefined
      ? fallback.modelAssetEntries
      : getImportedModelAssetEntries(bundle.modelAssetRegistry);
  const releaseReadinessStatuses =
    bundle.releaseReadinessStatuses === undefined
      ? fallback.releaseReadinessStatuses
      : mergeReleaseReadinessStatuses(bundle.releaseReadinessStatuses);

  return {
    selectedSimulatorMode:
      bundle.selectedSimulatorMode ?? fallback.selectedSimulatorMode,
    selectedMaterial: isMaterialFamilyId(bundle.selectedMaterial)
      ? bundle.selectedMaterial
      : fallback.selectedMaterial,
    selectedRuleFilter: isRuleFilterId(bundle.selectedRuleFilter)
      ? bundle.selectedRuleFilter
      : fallback.selectedRuleFilter,
    gateStatuses: mergeGateStatuses(bundle.gateStatuses, fallback.gateStatuses),
    modelAssetEntries,
    scenarioInputs: {
      ...fallback.scenarioInputs,
      ...(bundle.scenarioInputs ?? {}),
    },
    comparatorStatuses: mergeComparatorStatuses(
      bundle.comparatorStatuses,
      fallback.comparatorStatuses,
    ),
    collaboratorTaskFilter:
      bundle.collaboratorTaskFilter ?? fallback.collaboratorTaskFilter,
    collaboratorTaskNotes:
      bundle.collaboratorTaskNotes ?? fallback.collaboratorTaskNotes,
    claimEntries,
    compoundRegistryEntries,
    nanocarrierParameterPacks,
    evidenceEntries,
    evidenceQualityReviews,
    referenceEntries,
    releaseReadinessStatuses,
    reviewerNotes: bundle.reviewerNotes ?? fallback.reviewerNotes,
    traceabilityReviewerNotes:
      bundle.traceabilityReviewerNotes ?? fallback.traceabilityReviewerNotes,
    workplanReviewerNotes:
      bundle.workplanReviewerNotes ?? fallback.workplanReviewerNotes,
    workplanStatuses: bundle.workplanStatuses ?? fallback.workplanStatuses,
    suggestedReviewSummaries:
      bundle.suggestedReviewSummaries?.length === 0 ||
      bundle.suggestedReviewSummaries === undefined
        ? getEvidenceGateReviewSummaries(evidenceEntries)
        : bundle.suggestedReviewSummaries,
  };
}

export function getSessionSummary(
  session: PlanningSessionState,
  hasLocalSavedSession: boolean,
): SessionSummary {
  return {
    selectedMaterial: session.selectedMaterial,
    claimEntryCount: session.claimEntries.length,
    compoundRegistryEntryCount: session.compoundRegistryEntries.length,
    evidenceEntryCount: session.evidenceEntries.length,
    evidenceQualityReviewCount: session.evidenceQualityReviews.length,
    referenceEntryCount: session.referenceEntries.length,
    modelAssetEntryCount: getModelAssetRegistry(session.modelAssetEntries).summary
      .totalRegisteredAssets,
    modelAssetMissingLicenseCount: getModelAssetRegistry(session.modelAssetEntries)
      .summary.assetsMissingLicense,
    nanocarrierParameterPackCount: session.nanocarrierParameterPacks.length,
    nanocarrierParameterPackReadinessState: getParameterPackSummary(
      session.nanocarrierParameterPacks,
    ).readinessState,
    releaseReadinessBlockerCount: Object.values(
      session.releaseReadinessStatuses,
    ).filter((status) => status === "Blocker").length,
    releaseReadinessNeedsWorkCount: Object.values(
      session.releaseReadinessStatuses,
    ).filter((status) => status === "Needs work").length,
    gateStatusCounts: countGateStatuses(session.gateStatuses),
    comparatorStatusCounts: countComparatorStatuses(session.comparatorStatuses),
    hasLocalSavedSession,
  };
}

export function savePlanningSessionToStorage(
  storage: StorageLike,
  session: PlanningSessionState,
): StoredSessionResult {
  const bundle = createReviewBundle(session);

  storage.setItem(LOCAL_SESSION_STORAGE_KEY, JSON.stringify(bundle));

  return {
    ok: true,
    bundle,
  };
}

export function loadPlanningSessionFromStorage(
  storage: StorageLike,
): StoredSessionResult {
  const stored = storage.getItem(LOCAL_SESSION_STORAGE_KEY);

  if (stored === null) {
    return {
      ok: false,
      error: "No local saved planning session was found.",
    };
  }

  return validateReviewBundleJson(stored);
}

export function clearPlanningSessionFromStorage(storage: StorageLike): void {
  storage.removeItem(LOCAL_SESSION_STORAGE_KEY);
}

export function hasSavedPlanningSession(storage: StorageLike | null): boolean {
  return storage?.getItem(LOCAL_SESSION_STORAGE_KEY) !== null;
}

export function getReviewBundleLimitations(): string[] {
  return [
    "Saved sessions are user-generated planning states only.",
    "Saved sessions are not experimental evidence.",
    "Saved sessions do not validate BPMO-PEtG-ELH.",
    "Imported or saved data remain user-supplied / unverified.",
    "Imported entries, references, notes, reports, and saved choices may contain user-supplied local data and should be reviewed before sharing.",
    "Reference entries remain user-supplied / unverified unless reviewed separately.",
    "Claim ledger entries remain planning statements unless reviewed evidence supports them.",
    "Compound registry entries remain user-supplied metadata and optional educational parameters only; they do not validate pharmacokinetic behavior.",
    "Nanocarrier parameter packs remain user-supplied planning inputs only; mathematical readiness is not validation and does not run a quantitative fate model.",
    "Evidence quality rubric scores are human-review annotations only.",
    "Release readiness checklist statuses are planning checks, not public-release approval.",
    "Traceability reviewer notes are planning annotations only, not evidence or validation.",
    "Workplan item statuses and notes are planning annotations only, not evidence, protocol, or validation.",
    "Collaborator task drafts and task notes are planning exports only, not evidence, protocols, or validation.",
    "3D model asset metadata is planning information only and does not load model files, approve assets, or validate scientific claims.",
    "Validation checkpoint statuses are restored only as user-saved planning choices, not evidence.",
  ];
}

export function getSessionBundleSearchText(): string {
  return [
    "Session Save / Review Bundle",
    REVIEW_BUNDLE_DISCLAIMER,
    "Saving a session preserves planning choices only. It does not create or verify evidence.",
    "User-saved / planning state only",
    ...getReviewBundleLimitations(),
  ].join(" ");
}

function countGateStatuses(
  statuses: VimanaGateStatusMap,
): Record<HarnessGateStatus, number> {
  const counts: Record<HarnessGateStatus, number> = {
    Pass: 0,
    Warn: 0,
    Fail: 0,
    "Not evaluated": 0,
  };

  for (const gate of getVimanaHarness().gates) {
    counts[statuses[gate.name] ?? "Not evaluated"] += 1;
  }

  return counts;
}

function countComparatorStatuses(
  statuses: ComparatorStatusMap,
): Record<ComparatorPlanningStatus, number> {
  const counts: Record<ComparatorPlanningStatus, number> = {
    "Not evaluated": 0,
    Required: 0,
    "In progress placeholder": 0,
    "Evidence needed": 0,
    "Boundary concern": 0,
  };

  for (const status of Object.values(statuses)) {
    counts[status] += 1;
  }

  return counts;
}

function mergeGateStatuses(
  savedStatuses: ReviewBundle["gateStatuses"],
  fallback: VimanaGateStatusMap,
): VimanaGateStatusMap {
  const merged: VimanaGateStatusMap = { ...fallback };

  for (const [gateName, status] of Object.entries(savedStatuses ?? {})) {
    if (status !== undefined) {
      merged[gateName] = status;
    }
  }

  return merged;
}

function mergeComparatorStatuses(
  savedStatuses: ReviewBundle["comparatorStatuses"],
  fallback: ComparatorStatusMap,
): ComparatorStatusMap {
  const merged: ComparatorStatusMap = { ...fallback };

  for (const [controlId, status] of Object.entries(savedStatuses ?? {})) {
    if (status !== undefined) {
      merged[controlId as keyof ComparatorStatusMap] = status;
    }
  }

  return merged;
}

function isMaterialFamilyId(value: string | undefined): value is MaterialFamilyId {
  return [
    "black-phosphorus",
    "bpmo-pmo",
    "classical-sba15-mcm41",
    "coacervates",
    "elh-hybrid-vesicle",
    "magnetite-grafts",
    "mof-cof",
    "mxenes",
    "petg-gate",
    "plga-lipid-polymer",
  ].includes(value ?? "");
}

function isRuleFilterId(value: string | undefined): value is RuleSet["id"] {
  return ["clarus", "limen", "fluxus"].includes(value ?? "");
}
