import {
  getDefaultClaimLedgerEntries,
  type ClaimEntry,
} from "./claimsLedgerModel";
import {
  getDefaultComparatorStatusMap,
  type ComparatorStatusMap,
} from "./comparatorControlMatrixModel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import type { EvidenceQualityReview } from "./evidenceQualityRubricModel";
import {
  getDefaultSelectedMaterialId,
  type MaterialFamilyId,
  type RuleSet,
} from "./materialsAtlasModel";
import type { ReferenceEntry } from "./referenceRegistryModel";
import type { ModelAssetMetadata } from "./models/modelAssetRegistryModel";
import type { CompoundRegistryEntry } from "./compounds/compoundRegistryModel";
import type { NanocarrierParameterPack } from "./nanocarriers/nanocarrierParameterPackModel";
import {
  getDefaultVimanaGateStatuses,
  type VimanaGateStatusMap,
} from "./vimanaHarnessModel";
import {
  getDefaultVimanaScenarioInputs,
  type VimanaScenarioInputs,
} from "./vimanaScenarioModel";
import type { WorkplanItemStatus } from "./validationWorkplanModel";

export type LocalResetActionId =
  | "clear-imported-evidence"
  | "clear-imported-compounds"
  | "clear-imported-references"
  | "clear-parameter-packs"
  | "clear-reviewer-notes"
  | "clear-generated-reports"
  | "clear-saved-local-session"
  | "reset-materials-atlas-workspace"
  | "full-local-prototype-reset";

export interface LocalDataInventoryInput {
  claimEntries: ClaimEntry[];
  collaboratorTaskNotes: Record<string, string>;
  compoundRegistryEntries?: CompoundRegistryEntry[];
  evidenceEntries: ImportedEvidenceEntry[];
  evidenceQualityReviews: EvidenceQualityReview[];
  generatedReportText: string;
  hasLocalSavedSession: boolean;
  modelAssetEntries?: ModelAssetMetadata[];
  nanocarrierParameterPacks?: NanocarrierParameterPack[];
  referenceEntries: ReferenceEntry[];
  reviewerNotes: Record<string, string>;
  traceabilityReviewerNotes: Record<string, string>;
  workplanReviewerNotes: Record<string, string>;
}

export interface LocalDataInventory {
  claimReviewerNotes: number;
  collaboratorTaskNotes: number;
  compoundRegistryEntries: number;
  evidenceQualityReviews: number;
  gateReviewerNotes: number;
  generatedReportPresent: boolean;
  importedEvidenceEntries: number;
  importedReferences: number;
  localSavedSessionPresent: boolean;
  modelAssetMetadataEntries: number;
  nanocarrierParameterPacks: number;
  traceabilityNotes: number;
  workplanNotes: number;
}

export interface LocalResetAction {
  id: LocalResetActionId;
  label: string;
  requiresConfirmation: true;
}

export interface ImportedDataState {
  evidenceEntries: ImportedEvidenceEntry[];
  referenceEntries: ReferenceEntry[];
}

export interface MaterialsAtlasWorkspaceDefaults {
  collaboratorTaskFilter: "All";
  collaboratorTaskNotes: Record<string, string>;
  comparatorStatuses: ComparatorStatusMap;
  gateStatuses: VimanaGateStatusMap;
  generatedReportText: "";
  reviewerNotes: Record<string, string>;
  scenarioInputs: VimanaScenarioInputs;
  selectedMaterial: MaterialFamilyId;
  selectedRuleFilter: RuleSet["id"];
  traceabilityReviewerNotes: Record<string, string>;
  workplanReviewerNotes: Record<string, string>;
  workplanStatuses: Record<string, WorkplanItemStatus>;
}

export interface FullLocalPrototypeResetDefaults
  extends MaterialsAtlasWorkspaceDefaults {
  claimEntries: ClaimEntry[];
  compoundRegistryEntries: CompoundRegistryEntry[];
  evidenceEntries: ImportedEvidenceEntry[];
  evidenceQualityReviews: EvidenceQualityReview[];
  hasLocalSavedSession: false;
  modelAssetEntries: ModelAssetMetadata[];
  nanocarrierParameterPacks: NanocarrierParameterPack[];
  referenceEntries: ReferenceEntry[];
  reviewBundleText: "";
}

export const LOCAL_DATA_PRIVACY_EXPLANATION =
  "This app stores imported evidence, references, notes, reports, and session choices locally in this browser only when the user saves or imports them. Local data is not evidence and is not automatically verified.";

export const LOCAL_DATA_NO_PRIVATE_DATA_WARNING =
  "Do not paste patient data, volunteer-identifiable data, confidential assay files, API keys, or private commercial data into this prototype.";

export const LOCAL_DATA_HANDLING_NOTE =
  "This prototype does not intentionally send imported evidence or notes to a server. Browser extensions, screen sharing, screenshots, or repository commits may still expose data if users share them.";

export const REVIEW_REPORT_LOCAL_DATA_WARNING =
  "Report may contain user-supplied local data. Remove private data before sharing.";

export const REVIEW_BUNDLE_DATA_HANDLING_DISCLAIMER =
  "This review bundle may contain imported entries, references, notes, reports, and saved choices supplied by the user. Imported entries and notes are user-supplied / unverified, are not automatically checked, and should be reviewed for private data before sharing.";

export const beforeSharingChecklist = [
  "remove private notes",
  "remove unverified imported evidence if not meant to share",
  "remove user-supplied compound registry entries if not meant to share",
  "remove user-supplied nanocarrier parameter packs if not meant to share",
  "remove private references if not meant to share",
  "confirm no patient/human/volunteer-identifiable data is present",
  "confirm screenshots show prototype / not validated labels",
  "confirm generated reports include disclaimers",
] as const;

export const localResetActions: LocalResetAction[] = [
  {
    id: "clear-imported-evidence",
    label: "Clear imported evidence only",
    requiresConfirmation: true,
  },
  {
    id: "clear-imported-compounds",
    label: "Clear imported compound registry entries only",
    requiresConfirmation: true,
  },
  {
    id: "clear-imported-references",
    label: "Clear imported references only",
    requiresConfirmation: true,
  },
  {
    id: "clear-parameter-packs",
    label: "Clear imported parameter packs only",
    requiresConfirmation: true,
  },
  {
    id: "clear-reviewer-notes",
    label: "Clear reviewer notes only",
    requiresConfirmation: true,
  },
  {
    id: "clear-generated-reports",
    label: "Clear generated reports only",
    requiresConfirmation: true,
  },
  {
    id: "clear-saved-local-session",
    label: "Clear saved local session only",
    requiresConfirmation: true,
  },
  {
    id: "reset-materials-atlas-workspace",
    label: "Reset Vimana candidate workspace to defaults",
    requiresConfirmation: true,
  },
  {
    id: "full-local-prototype-reset",
    label: "Full local prototype reset",
    requiresConfirmation: true,
  },
];

export function getLocalDataInventory(
  input: LocalDataInventoryInput,
): LocalDataInventory {
  return {
    importedEvidenceEntries: input.evidenceEntries.length,
    compoundRegistryEntries: input.compoundRegistryEntries?.length ?? 0,
    importedReferences: input.referenceEntries.length,
    claimReviewerNotes: input.claimEntries.filter((entry) =>
      hasText(entry.reviewerNote),
    ).length,
    evidenceQualityReviews: input.evidenceQualityReviews.length,
    gateReviewerNotes: countRecordNotes(input.reviewerNotes),
    traceabilityNotes: countRecordNotes(input.traceabilityReviewerNotes),
    workplanNotes: countRecordNotes(input.workplanReviewerNotes),
    collaboratorTaskNotes: countRecordNotes(input.collaboratorTaskNotes),
    generatedReportPresent: input.generatedReportText.trim().length > 0,
    localSavedSessionPresent: input.hasLocalSavedSession,
    modelAssetMetadataEntries: input.modelAssetEntries?.length ?? 0,
    nanocarrierParameterPacks: input.nanocarrierParameterPacks?.length ?? 0,
  };
}

export function clearImportedEvidenceOnly<T extends ImportedDataState>(
  state: T,
): T {
  return {
    ...state,
    evidenceEntries: [],
  };
}

export function clearImportedReferencesOnly<T extends ImportedDataState>(
  state: T,
): T {
  return {
    ...state,
    referenceEntries: [],
  };
}

export function clearClaimReviewerNotes(entries: ClaimEntry[]): ClaimEntry[] {
  return entries.map((entry) => ({
    ...entry,
    reviewerNote: null,
  }));
}

export function clearEvidenceQualityReviewerNotes(
  reviews: EvidenceQualityReview[],
): EvidenceQualityReview[] {
  return reviews.map((review) => ({
    ...review,
    reviewerNote: null,
  }));
}

export function getMaterialsAtlasWorkspaceDefaults(): MaterialsAtlasWorkspaceDefaults {
  return {
    selectedMaterial: getDefaultSelectedMaterialId(),
    selectedRuleFilter: "clarus",
    gateStatuses: getDefaultVimanaGateStatuses(),
    scenarioInputs: getDefaultVimanaScenarioInputs(),
    comparatorStatuses: getDefaultComparatorStatusMap(),
    reviewerNotes: {},
    traceabilityReviewerNotes: {},
    workplanStatuses: {},
    workplanReviewerNotes: {},
    collaboratorTaskNotes: {},
    collaboratorTaskFilter: "All",
    generatedReportText: "",
  };
}

export function getFullLocalPrototypeResetDefaults(): FullLocalPrototypeResetDefaults {
  return {
    ...getMaterialsAtlasWorkspaceDefaults(),
    evidenceEntries: [],
    compoundRegistryEntries: [],
    referenceEntries: [],
    evidenceQualityReviews: [],
    modelAssetEntries: [],
    nanocarrierParameterPacks: [],
    claimEntries: getDefaultClaimLedgerEntries(),
    reviewBundleText: "",
    hasLocalSavedSession: false,
  };
}

export function getLocalDataPrivacySearchText(): string {
  return [
    "Local Data Privacy / Workspace Reset",
    LOCAL_DATA_PRIVACY_EXPLANATION,
    LOCAL_DATA_NO_PRIVATE_DATA_WARNING,
    LOCAL_DATA_HANDLING_NOTE,
    REVIEW_REPORT_LOCAL_DATA_WARNING,
    REVIEW_BUNDLE_DATA_HANDLING_DISCLAIMER,
    ...beforeSharingChecklist,
    ...localResetActions.map((action) => action.label),
  ].join(" ");
}

function countRecordNotes(notes: Record<string, string>): number {
  return Object.values(notes).filter(hasText).length;
}

function hasText(value: string | null | undefined): boolean {
  return value !== null && value !== undefined && value.trim().length > 0;
}
