import { z } from "zod";
import type { AppMode } from "./selectionModel";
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
  comparatorStatuses: ComparatorStatusMap;
  evidenceEntries: ImportedEvidenceEntry[];
  gateStatuses: VimanaGateStatusMap;
  reviewerNotes: Record<string, string>;
  scenarioInputs: VimanaScenarioInputs;
  selectedMaterial: MaterialFamilyId;
  selectedRuleFilter: RuleSet["id"];
  selectedSimulatorMode: AppMode;
  suggestedReviewSummaries: EvidenceGateReviewSummary[];
}

export interface ReviewBundle {
  comparatorStatuses?: Partial<Record<string, ComparatorPlanningStatus>>;
  createdAt: string;
  disclaimer: string;
  evidenceEntries?: ImportedEvidenceEntry[];
  gateStatuses?: Partial<Record<string, HarnessGateStatus>>;
  limitations: string[];
  projectName: "Aurora Virtual Human Twin";
  reviewerNotes?: Record<string, string>;
  scenarioInputs?: Partial<VimanaScenarioInputs>;
  schemaVersion: typeof REVIEW_BUNDLE_SCHEMA_VERSION;
  selectedMaterial?: string;
  selectedRuleFilter?: string;
  selectedSimulatorMode?: AppMode;
  suggestedReviewSummaries?: EvidenceGateReviewSummary[];
}

export interface SessionSummary {
  comparatorStatusCounts: Record<ComparatorPlanningStatus, number>;
  evidenceEntryCount: number;
  gateStatusCounts: Record<HarnessGateStatus, number>;
  hasLocalSavedSession: boolean;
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
const gateStatusSchema = z.enum(["Pass", "Warn", "Fail", "Not evaluated"]);
const comparatorStatusSchema = z.enum([
  "Not evaluated",
  "Required",
  "In progress placeholder",
  "Evidence needed",
  "Boundary concern",
]);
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

export const reviewBundleSchema = z.object({
  comparatorStatuses: z
    .record(z.string(), comparatorStatusSchema)
    .optional(),
  createdAt: z.string().optional().default("not supplied"),
  disclaimer: z.string().optional().default(REVIEW_BUNDLE_DISCLAIMER),
  evidenceEntries: z.array(evidenceJsonEntrySchema).optional().default([]),
  gateStatuses: z.record(z.string(), gateStatusSchema).optional(),
  limitations: z.array(z.string()).optional().default(getReviewBundleLimitations()),
  projectName: z
    .literal("Aurora Virtual Human Twin")
    .optional()
    .default("Aurora Virtual Human Twin"),
  reviewerNotes: z.record(z.string(), z.string()).optional().default({}),
  scenarioInputs: scenarioInputsSchema,
  schemaVersion: z.literal(REVIEW_BUNDLE_SCHEMA_VERSION),
  selectedMaterial: z.string().optional(),
  selectedRuleFilter: z.string().optional(),
  selectedSimulatorMode: appModeSchema.optional(),
  suggestedReviewSummaries: z
    .array(evidenceGateReviewSummarySchema)
    .optional()
    .default([]),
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
    scenarioInputs: getDefaultVimanaScenarioInputs(),
    comparatorStatuses: getDefaultComparatorStatusMap(),
    evidenceEntries,
    reviewerNotes: {},
    suggestedReviewSummaries: getEvidenceGateReviewSummaries(evidenceEntries),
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
    selectedSimulatorMode: session.selectedSimulatorMode,
    selectedMaterial: session.selectedMaterial,
    selectedRuleFilter: session.selectedRuleFilter,
    gateStatuses: session.gateStatuses,
    scenarioInputs: session.scenarioInputs,
    comparatorStatuses: session.comparatorStatuses,
    evidenceEntries: session.evidenceEntries,
    reviewerNotes: session.reviewerNotes,
    suggestedReviewSummaries: session.suggestedReviewSummaries,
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
    scenarioInputs: {
      ...fallback.scenarioInputs,
      ...(bundle.scenarioInputs ?? {}),
    },
    comparatorStatuses: mergeComparatorStatuses(
      bundle.comparatorStatuses,
      fallback.comparatorStatuses,
    ),
    evidenceEntries,
    reviewerNotes: bundle.reviewerNotes ?? fallback.reviewerNotes,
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
    evidenceEntryCount: session.evidenceEntries.length,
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
    "Gate statuses are restored only as user-saved planning choices, not evidence.",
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
