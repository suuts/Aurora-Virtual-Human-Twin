import {
  getComparatorControlMatrix,
  getDefaultComparatorStatusMap,
} from "./comparatorControlMatrixModel";
import {
  formatEvidenceStatus,
  formatEvidenceValue,
  getEvidenceCoverageSummary,
} from "./evidenceJsonModel";
import { buildEvidenceGateReviews } from "./evidenceGateReviewModel";
import {
  clarusLimenFluxusRules,
  getDefaultSelectedMaterialId,
  getMaterialFamilyById,
  getMaterialFateLedger,
  getVimanaCandidate,
} from "./materialsAtlasModel";
import {
  getDefaultVimanaScenarioInputs,
  evaluateVimanaScenario,
} from "./vimanaScenarioModel";
import {
  evaluateVimanaDecision,
  getDefaultVimanaGateStatuses,
  getVimanaCheckpointDisplayName,
  getVimanaHarness,
} from "./vimanaHarnessModel";
import {
  getVimanaMaterialLedgerShell,
} from "./vimanaMaterialLedgerModel";
import {
  getEvidenceGateReviewSummaries,
  getReviewBundleLimitations,
  type PlanningSessionState,
} from "./sessionBundleModel";
import {
  formatReferenceValue,
  formatReferenceVerificationStatus,
  getEvidenceReferenceLinks,
  getProvenanceSummary,
} from "./referenceRegistryModel";
import {
  filterClaimEntries,
  formatClaimValue,
  getClaimLedgerSummary,
  getClaimsRequiringHumanReview,
  getClaimsWithLinkedEvidence,
  getDefaultClaimLedgerEntries,
} from "./claimsLedgerModel";
import {
  getEvidenceQualitySummary,
  normalizeEvidenceQualityReviews,
} from "./evidenceQualityRubricModel";
import {
  evaluateReleaseReadiness,
  getDefaultReleaseReadinessStatuses,
  releaseChecklistItems,
} from "./releaseReadinessModel";
import {
  buildVimanaTraceabilityMatrix,
} from "./vimanaTraceabilityModel";
import {
  generateValidationWorkplan,
  getWorkplanSummary,
} from "./validationWorkplanModel";
import {
  generateCollaboratorTaskDrafts,
  getCollaboratorTaskSummary,
} from "./collaboratorTaskExportModel";
import { REVIEW_REPORT_LOCAL_DATA_WARNING } from "./localDataPrivacyModel";
import {
  getModelAssetRegistry,
  MODEL_ASSET_EXTERNAL_LOADING_DISABLED_NOTE,
} from "./models/modelAssetRegistryModel";
import {
  COMPOUND_METADATA_NOT_VALIDATION_MESSAGE,
  getCompoundReadiness,
  getCompoundRegistrySummary,
} from "./compounds/compoundRegistryModel";
import {
  getParameterPackReadiness,
  getParameterPackSummary,
  PARAMETER_PACK_READINESS_WARNING,
} from "./nanocarriers/nanocarrierParameterPackModel";

export const REVIEW_REPORT_DISCLAIMER =
  "This report is a user-generated validation-planning document only. It is not experimental evidence, clinical validation, regulatory qualification, or proof of material performance.";

export const reviewReportContentChecklist = [
  "Project title and generation timestamp",
  "Vimana candidate, selected comparator family, and optional Aurora vocabulary filter",
  "Current Vimana candidate framing and scientific disclaimer",
  "Vimana validation checkpoint statuses, final decision, trace, and dependency warnings",
  "Scenario inputs and suggested validation focus",
  "Material-fate ledger and comparator-library summaries",
  "Evidence coverage, Evidence-to-Checkpoint review, and reviewer notes",
  "Reference provenance coverage and linked references",
  "Claims ledger summary and unsupported-claim audit",
  "Evidence Quality Rubric summary and human-review annotations",
  "Vimana Traceability Matrix summary and traceability gaps",
  "Validation Workplan summary and critical/high-priority planning items",
  "Collaborator task summary and critical/high-priority task drafts",
  "Public release readiness and safety-audit note",
  "3D model asset status summary and visual-shell boundaries",
  "Compound registry summary and metadata-not-validation statement",
  "Nanocarrier parameter-pack readiness and missing critical categories",
  "Limitations and not evidence / not validated statement",
  "Local data warning and remove-private-data reminder",
] as const;

export type ReviewReportSessionInput = Partial<PlanningSessionState>;

export function generateMarkdownReviewReport(
  sessionInput: ReviewReportSessionInput = {},
  generatedAt: string = new Date().toISOString(),
): string {
  const session = normalizeReportSession(sessionInput);
  const harness = getVimanaHarness();
  const candidate = getVimanaCandidate();
  const selectedMaterial = getMaterialFamilyById(session.selectedMaterial);
  const selectedRule =
    clarusLimenFluxusRules.find(
      (rule) => rule.id === session.selectedRuleFilter,
    ) ?? clarusLimenFluxusRules[0];
  const decisionResult = evaluateVimanaDecision(
    session.gateStatuses,
    harness.gates,
  );
  const scenarioResult = evaluateVimanaScenario(session.scenarioInputs);
  const fateLedger = getMaterialFateLedger();
  const vimanaMaterialLedger = getVimanaMaterialLedgerShell();
  const traceabilityMatrix = buildVimanaTraceabilityMatrix({
    claimEntries: session.claimEntries,
    evidenceEntries: session.evidenceEntries,
    evidenceQualityReviews: session.evidenceQualityReviews,
    parameterPackEntries: session.nanocarrierParameterPacks,
    referenceEntries: session.referenceEntries,
    reviewerNotes: session.traceabilityReviewerNotes,
  });
  const workplanItems = generateValidationWorkplan({
    claimEntries: session.claimEntries,
    comparatorStatuses: session.comparatorStatuses,
    evidenceEntries: session.evidenceEntries,
    evidenceQualityReviews: session.evidenceQualityReviews,
    gateStatuses: session.gateStatuses,
    parameterPackEntries: session.nanocarrierParameterPacks,
    referenceEntries: session.referenceEntries,
    releaseReadinessStatuses: session.releaseReadinessStatuses,
    reviewerNotes: session.traceabilityReviewerNotes,
    scenarioInputs: session.scenarioInputs,
    workplanReviewerNotes: session.workplanReviewerNotes,
    workplanStatuses: session.workplanStatuses,
  });
  const workplanSummary = getWorkplanSummary(workplanItems);
  const criticalHighWorkplanItems = workplanItems.filter((item) =>
    ["Critical", "High"].includes(item.priority),
  );
  const collaboratorTaskDrafts = generateCollaboratorTaskDrafts({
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
  });
  const collaboratorTaskSummary =
    getCollaboratorTaskSummary(collaboratorTaskDrafts);
  const criticalHighCollaboratorTasks = collaboratorTaskDrafts.filter((draft) =>
    ["Critical", "High"].includes(draft.priority),
  );
  const comparatorMatrix = getComparatorControlMatrix();
  const evidenceCoverage = getEvidenceCoverageSummary(session.evidenceEntries);
  const evidenceGateReviews = buildEvidenceGateReviews(session.evidenceEntries);
  const provenanceSummary = getProvenanceSummary(
    session.referenceEntries,
    session.evidenceEntries,
  );
  const evidenceReferenceLinks = getEvidenceReferenceLinks(
    session.evidenceEntries,
    session.referenceEntries,
  );
  const claimSummary = getClaimLedgerSummary(session.claimEntries);
  const unsupportedClaims = filterClaimEntries(session.claimEntries, "Unsupported");
  const conceptualOnlyClaims = filterClaimEntries(
    session.claimEntries,
    "Conceptual only",
  );
  const claimsWithLinkedEvidence = getClaimsWithLinkedEvidence(
    session.claimEntries,
  );
  const claimsRequiringHumanReview = getClaimsRequiringHumanReview(
    session.claimEntries,
  );
  const normalizedQualityReviews = normalizeEvidenceQualityReviews(
    session.evidenceEntries,
    session.evidenceQualityReviews,
  );
  const evidenceQualitySummary = getEvidenceQualitySummary(
    session.evidenceEntries,
    normalizedQualityReviews,
  );
  const qualityReviewerNotes = normalizedQualityReviews.filter(
    (review) => review.reviewerNote?.trim(),
  );
  const releaseEvaluation = evaluateReleaseReadiness(
    session.releaseReadinessStatuses,
  );
  const releaseProblemItems = releaseChecklistItems.filter((item) =>
    ["Needs work", "Blocker"].includes(
      session.releaseReadinessStatuses[item.id] ?? "Not checked",
    ),
  );
  const modelAssetRegistry = getModelAssetRegistry(session.modelAssetEntries);
  const compoundRegistrySummary = getCompoundRegistrySummary(
    session.compoundRegistryEntries,
  );
  const parameterPackSummary = getParameterPackSummary(
    session.nanocarrierParameterPacks,
  );
  const reviewerNotes = Object.entries(session.reviewerNotes).filter(([, note]) =>
    note.trim(),
  );
  const traceabilityReviewerNotes = Object.entries(
    session.traceabilityReviewerNotes,
  ).filter(([, note]) => note.trim());

  return [
    "# Aurora Virtual Human Twin Review Report",
    "",
    `Generated at: ${sanitizeReportText(generatedAt)}`,
    "",
    "## Scientific Disclaimer",
    "",
    REVIEW_REPORT_DISCLAIMER,
    "",
    REVIEW_REPORT_LOCAL_DATA_WARNING,
    "",
    "Remove private notes, private references, unverified imported evidence, and any patient/human/volunteer-identifiable data before sharing this report.",
    "",
    "This Markdown report is not evidence / not validated. Imported evidence remains user-supplied and unverified, and manual validation checkpoint statuses are preserved only as user-selected planning state.",
    "",
    "This report was generated from a prototype that may not be public-release ready.",
    "",
    "## Session Context",
    "",
    `- Selected simulator mode: ${session.selectedSimulatorMode}`,
    `- Vimana candidate: ${candidate.name}`,
    `- Selected comparator family: ${selectedMaterial.name} (${selectedMaterial.id})`,
    `- Selected optional Aurora vocabulary filter: ${selectedRule.title}`,
    `- Filter items: ${selectedRule.items.map(sanitizeReportText).join("; ")}`,
    "",
    "## Nanocarrier Parameter-Pack Summary",
    "",
    PARAMETER_PACK_READINESS_WARNING,
    "Parameter packs are planning inputs only. Missing values are not estimated, and readiness does not run a quantitative fate model.",
    `- Imported parameter packs: ${parameterPackSummary.importedPackCount}`,
    `- Mathematical readiness state: ${parameterPackSummary.readinessState}`,
    `- Missing critical categories: ${formatListOrNone(parameterPackSummary.missingCriticalCategories)}`,
    `- Rejected / unsuitable packs: ${parameterPackSummary.rejectedPackCount}`,
    ...(session.nanocarrierParameterPacks.length === 0
      ? ["- No nanocarrier parameter pack supplied."]
      : session.nanocarrierParameterPacks.map((pack) => {
          const readiness = getParameterPackReadiness(pack);

          return `- ${sanitizeReportText(pack.candidateName)} (${sanitizeReportText(pack.packId)}): ${readiness.readinessState}; source ${pack.sourceStatus}; linked gate ${sanitizeReportText(pack.linkedGate ?? "not supplied")}; supplied parameters ${readiness.suppliedParameterCount}; missing categories ${formatListOrNone(readiness.missingCriticalCategories)}; limitations ${sanitizeReportText(pack.limitations ?? "not supplied")}.`;
        })),
    "",
    "## Compound Registry Summary",
    "",
    COMPOUND_METADATA_NOT_VALIDATION_MESSAGE,
    "Compound registry records are user-supplied / unverified planning metadata and optional educational parameters only.",
    `- Imported compound registry entries: ${compoundRegistrySummary.totalImportedCompounds}`,
    `- Ready to attempt educational simulation review: ${compoundRegistrySummary.compoundsReadyForEducationalSimulation}`,
    `- Missing required educational parameters: ${compoundRegistrySummary.compoundsMissingRequiredParameters}`,
    `- External identifiers only: ${compoundRegistrySummary.compoundsWithExternalIdentifiersOnly}`,
    `- Needing review: ${compoundRegistrySummary.compoundsNeedingReview}`,
    `- Rejected: ${compoundRegistrySummary.compoundsRejected}`,
    ...(session.compoundRegistryEntries.length === 0
      ? ["- No compound registry entries supplied."]
      : session.compoundRegistryEntries.map((entry) => {
          const readiness = getCompoundReadiness(entry);

          const status = readiness.canAttemptEducationalSimulation
            ? "ready for educational adapter review"
            : readiness.externalIdsOnly
              ? "external identifiers only"
              : "missing required educational parameters";

          return `- ${sanitizeReportText(entry.displayName)}: ${status}; supplied parameters ${readiness.suppliedParameterCount}; missing ${formatListOrNone(readiness.missingRequiredParameters)}; verification ${entry.verificationStatus}; provenance ${entry.parameterProvenance}.`;
        })),
    "",
    "## 3D Model Asset Status Summary",
    "",
    "3D models are visual shells only.",
    "Model visuals do not validate scientific claims.",
    MODEL_ASSET_EXTERNAL_LOADING_DISABLED_NOTE,
    `- Total registered assets: ${modelAssetRegistry.summary.totalRegisteredAssets}`,
    `- Procedural fallback assets: ${modelAssetRegistry.summary.proceduralFallbackAssets}`,
    `- External assets: ${modelAssetRegistry.summary.externalAssets}`,
    `- Assets missing license: ${modelAssetRegistry.summary.assetsMissingLicense}`,
    `- Assets missing attribution: ${modelAssetRegistry.summary.assetsMissingAttribution}`,
    `- Approved for private prototype: ${modelAssetRegistry.summary.assetsApprovedForPrivatePrototype}`,
    `- Approved for public release: ${modelAssetRegistry.summary.assetsApprovedForPublicRelease}`,
    `- Rejected assets: ${modelAssetRegistry.summary.rejectedAssets}`,
    ...modelAssetRegistry.entries.map(
      (entry) =>
        `- ${sanitizeReportText(entry.displayName)}: ${entry.sourceType}; ${entry.anatomicalPrecision}; ${entry.reviewStatus}; ${sanitizeReportText(entry.scientificUseBoundary)}`,
    ),
    "",
    "## Current Vimana Candidate Framing",
    "",
    `- Candidate: ${candidate.name}`,
    `- Status: ${candidate.status}`,
    `- Non-claim: ${candidate.nonClaim}`,
    `- Harness framing: ${harness.nonClaim}`,
    `- Layers: ${candidate.layers.map(sanitizeReportText).join("; ")}`,
    "",
    "## Vimana Validation Checkpoint Statuses",
    "",
    ...harness.gates.flatMap((gate) => [
      `- ${gate.displayName}: ${session.gateStatuses[gate.name] ?? "Not evaluated"}`,
      `  - What it tests: ${sanitizeReportText(gate.tests)}`,
    ]),
    "",
    "## Final Decision State",
    "",
    `- Final decision state: ${decisionResult.decision}`,
    `- Explanation: ${decisionResult.explanation}`,
    "",
    "## Decision Trace",
    "",
    ...decisionResult.trace.map(
      (item) =>
        `- ${item.gateName}: ${item.status}. ${sanitizeReportText(item.whyItMatters)}`,
    ),
    "",
    "## Checkpoint Dependency Warnings",
    "",
    ...(decisionResult.dependencyWarnings.length > 0
      ? decisionResult.dependencyWarnings.map(
          (warning) => `- ${sanitizeReportText(warning)}`,
        )
      : ["- No active dependency warnings for the current planning statuses."]),
    "",
    "## Vimana Scenario Builder Inputs",
    "",
    `- Scenario summary: ${scenarioResult.summary}`,
    ...scenarioResult.trace.map(
      (item) =>
        `- ${sanitizeReportText(item.inputLabel)}: ${sanitizeReportText(item.selectedValue)}. ${sanitizeReportText(item.whyItMatters)}`,
    ),
    "",
    "## Suggested Validation Focus",
    "",
    ...scenarioResult.suggestedValidationFocus.map(
      (focus) => `- ${sanitizeReportText(focus)}`,
    ),
    "",
    "## Material-Fate Ledger Summary",
    "",
    ...fateLedger.map(
      (entry) =>
        `- ${sanitizeReportText(entry.category)}: ${sanitizeReportText(entry.note)}`,
    ),
    "",
    "### Vimana Material-Ledger Shell",
    "",
    `- ${sanitizeReportText(vimanaMaterialLedger.conceptualBarLabel)}`,
    `- ${sanitizeReportText(vimanaMaterialLedger.whyThisMatters)}`,
    ...vimanaMaterialLedger.ledgers.map(
      (ledger) =>
        `- ${sanitizeReportText(ledger.materialClassName)}: ${sanitizeReportText(ledger.currentEvidenceStatus)}; ${sanitizeReportText(ledger.represents)}`,
    ),
    "",
    "## Vimana Traceability Matrix Summary",
    "",
    "Traceability does not equal validation. It is a planning structure for human review.",
    ...traceabilityMatrix.rows.map(
      (row) =>
        `- ${sanitizeReportText(row.architectureLayer)}: ${sanitizeReportText(getVimanaCheckpointDisplayName(row.linkedGen7Gate))}; ledger: ${sanitizeReportText(row.linkedMaterialLedger)}; evidence: ${sanitizeReportText(row.currentEvidenceStatus)}; review: ${sanitizeReportText(row.currentReviewStatus)}; risk: ${sanitizeReportText(row.currentRiskStatus)}.`,
    ),
    "",
    "### Traceability Gaps",
    "",
    `- Layers with no linked evidence: ${formatListOrNone(traceabilityMatrix.gaps.layersWithNoLinkedEvidence)}`,
    `- Layers with no linked references: ${formatListOrNone(traceabilityMatrix.gaps.layersWithNoLinkedReferences)}`,
    `- Layers with no required controls mapped: ${formatListOrNone(traceabilityMatrix.gaps.layersWithNoRequiredControlsMapped)}`,
    `- Layers with claims but no evidence: ${formatListOrNone(traceabilityMatrix.gaps.claimsButNoEvidence)}`,
    `- Layers with evidence but no human review: ${formatListOrNone(traceabilityMatrix.gaps.evidenceButNoHumanReview)}`,
    `- Checkpoint 5 material-fate rows missing mass-balance evidence: ${formatListOrNone(traceabilityMatrix.gaps.layersLinkedToGate5MissingMassBalanceEvidence)}`,
    "",
    "### Traceability Reviewer Notes",
    "",
    ...(traceabilityReviewerNotes.length > 0
      ? traceabilityReviewerNotes.map(
          ([layerId, note]) =>
            `- ${sanitizeReportText(layerId)}: ${sanitizeReportText(note)}`,
        )
      : ["- No traceability reviewer notes supplied."]),
    "",
    "## Validation Workplan Summary",
    "",
    "Workplan items do not equal evidence. They are planning tasks for human review and are not protocols.",
    `- Total workplan items: ${workplanSummary.totalWorkplanItems}`,
    `- Critical items: ${workplanSummary.criticalItems}`,
    `- High-priority items: ${workplanSummary.highPriorityItems}`,
    `- Items needing evidence: ${workplanSummary.itemsNeedingEvidence}`,
    `- Items needing human review: ${workplanSummary.itemsNeedingHumanReview}`,
    `- Blocked items: ${workplanSummary.blockedItems}`,
    `- Done items: ${workplanSummary.doneItems}`,
    "",
    "### Critical and High-Priority Workplan Items",
    "",
    ...(criticalHighWorkplanItems.length > 0
      ? criticalHighWorkplanItems.map(
          (item) =>
            `- ${sanitizeReportText(item.itemTitle)}: ${item.priority}; ${item.currentStatus}; ${sanitizeReportText(item.reasonNeeded)}`,
        )
      : ["- No critical or high-priority workplan items are currently generated."]),
    "",
    "## Collaborator Task Export Summary",
    "",
    "Collaborator task drafts are not evidence, not protocols, and not clinical guidance.",
    `- Total drafts: ${collaboratorTaskSummary.totalDrafts}`,
    `- Critical tasks: ${collaboratorTaskSummary.criticalTasks}`,
    `- High-priority tasks: ${collaboratorTaskSummary.highPriorityTasks}`,
    `- Needing evidence: ${collaboratorTaskSummary.needingEvidence}`,
    `- Needing references: ${collaboratorTaskSummary.needingReferences}`,
    `- Needing human review: ${collaboratorTaskSummary.needingHumanReview}`,
    `- Public-release blockers: ${collaboratorTaskSummary.publicReleaseBlockers}`,
    "",
    "### Critical and High-Priority Collaborator Tasks",
    "",
    ...(criticalHighCollaboratorTasks.length > 0
      ? criticalHighCollaboratorTasks.map(
          (draft) =>
            `- ${sanitizeReportText(draft.taskTitle)}: ${draft.priority}; ${draft.category}; ${sanitizeReportText(draft.linkedGateOrSection)}; labels ${draft.suggestedLabels.join(", ")}.`,
        )
      : ["- No critical or high-priority collaborator task drafts are currently generated."]),
    "",
    "## Comparator Library / Control Matrix Summary",
    "",
    ...comparatorMatrix.controls.map((control) => {
      const status =
        session.comparatorStatuses[control.id] ??
        control.defaultPlanningStatus;

      return `- ${control.name}: ${status}. Challenges: ${sanitizeReportText(control.claimChallenged)}`;
    }),
    "",
    "## Evidence Coverage Summary",
    "",
    `- Imported evidence entries: ${evidenceCoverage.importedEntryCount}`,
    `- Checkpoints with imported evidence: ${formatListOrNone(evidenceCoverage.gatesWithImportedEvidence)}`,
    `- Checkpoints with no imported evidence: ${formatListOrNone(evidenceCoverage.gatesWithoutImportedEvidence)}`,
    `- Evidence statuses represented: ${formatListOrNone(evidenceCoverage.evidenceStatusesRepresented)}`,
    session.evidenceEntries.length === 0
      ? "No evidence supplied."
      : "User-supplied / unverified.",
    "",
    "## Imported Evidence Entries",
    "",
    ...(session.evidenceEntries.length === 0
      ? ["- No evidence supplied."]
      : session.evidenceEntries.map(
          (entry) =>
            `- ${formatEvidenceValue(entry.title)}: ${formatEvidenceStatus(entry.evidenceStatus)}; ${formatEvidenceValue(entry.evidenceType)}; User-supplied / unverified.`,
        )),
    "",
    "## Evidence-to-Checkpoint Review Summary",
    "",
    ...evidenceGateReviews.map(
      (review) =>
        `- ${getVimanaCheckpointDisplayName(review.gateName)}: ${review.suggestedReviewStatus}; linked evidence entries: ${review.linkedEvidenceEntries.length}; statuses: ${review.evidenceStatusSummary.join(", ")}; ${sanitizeReportText(review.missingEvidenceWarning)}`,
    ),
    "",
    "## Evidence Quality Rubric Summary",
    "",
    "Rubric scoring does not equal validation and does not change gate, material, or claim status.",
    `- Total evidence entries: ${evidenceQualitySummary.totalEvidenceEntries}`,
    `- Reviewed entries: ${evidenceQualitySummary.reviewedEntries}`,
    `- Not reviewed entries: ${evidenceQualitySummary.notReviewedEntries}`,
    `- Insufficient entries: ${evidenceQualitySummary.insufficientEntries}`,
    `- Usable-for-planning entries: ${evidenceQualitySummary.usableForPlanningEntries}`,
    `- Conflicting or rejected entries: ${evidenceQualitySummary.conflictingOrRejectedEntries}`,
    `- Entries missing references: ${evidenceQualitySummary.entriesMissingReferences}`,
    `- Entries missing comparator support: ${evidenceQualitySummary.entriesMissingComparatorSupport}`,
    `- Entries missing uncertainty reporting: ${evidenceQualitySummary.entriesMissingUncertaintyReporting}`,
    "",
    "### Evidence Quality Review Statuses",
    "",
    ...(normalizedQualityReviews.length === 0
      ? ["- No imported evidence available for review."]
      : normalizedQualityReviews.map(
          (review) =>
            `- ${formatEvidenceValue(review.linkedEvidenceId)}: ${review.overallReviewStatus}; relevance ${review.relevanceRating}; controls ${review.controlQuality}; uncertainty ${review.uncertaintyReporting}.`,
        )),
    "",
    "### Evidence Quality Reviewer Notes",
    "",
    ...(qualityReviewerNotes.length === 0
      ? ["- No evidence quality reviewer notes supplied."]
      : qualityReviewerNotes.map(
          (review) =>
            `- ${formatEvidenceValue(review.linkedEvidenceId)}: ${sanitizeReportText(review.reviewerNote ?? "")}`,
        )),
    "",
    "## Reference Coverage Summary",
    "",
    `- Imported references: ${provenanceSummary.importedReferenceCount}`,
    `- References linked to evidence entries: ${provenanceSummary.referenceCountLinkedToEvidenceEntries}`,
    `- Gates with linked references: ${formatListOrNone(provenanceSummary.gatesWithLinkedReferences)}`,
    `- Gates with no linked references: ${formatListOrNone(provenanceSummary.gatesWithoutLinkedReferences)}`,
    `- Materials with linked references: ${formatListOrNone(provenanceSummary.materialsWithLinkedReferences)}`,
    `- References needing review: ${formatListOrNone(provenanceSummary.referencesNeedingReview)}`,
    `- Conflicting or rejected references: ${formatListOrNone(provenanceSummary.conflictingOrRejectedReferences)}`,
    session.referenceEntries.length === 0
      ? "No references supplied."
      : "References are user-supplied / unverified unless separately reviewed.",
    "",
    "## Linked References",
    "",
    ...(session.referenceEntries.length === 0
      ? ["- No references supplied."]
      : session.referenceEntries.map(
          (entry) =>
            `- ${formatReferenceValue(entry.referenceId)}: ${formatReferenceValue(entry.title)}; ${formatReferenceValue(entry.sourceType)}; ${formatReferenceVerificationStatus(entry.verificationStatus)}.`,
        )),
    "",
    "## Evidence-to-Reference Links",
    "",
    ...(evidenceReferenceLinks.length > 0
      ? evidenceReferenceLinks.map(
          (link) =>
            `- ${link.evidenceId} (${link.evidenceTitle}) -> ${link.referenceId} (${link.referenceTitle})`,
        )
      : ["- No linked reference."]),
    "",
    "## Claims Ledger Summary",
    "",
    "Claims do not equal validation. Claim support status is planning metadata and does not change Vimana validation checkpoint statuses.",
    `- Total claims: ${claimSummary.totalClaims}`,
    `- Conceptual-only claims: ${claimSummary.conceptualOnlyClaims}`,
    `- Unsupported claims: ${claimSummary.unsupportedClaims}`,
    `- Evidence-linked / unreviewed claims: ${claimSummary.evidenceLinkedUnreviewedClaims}`,
    `- Reviewed claims: ${claimSummary.reviewedClaims}`,
    `- Conflicting or rejected claims: ${claimSummary.conflictingOrRejectedClaims}`,
    `- Claims missing references: ${formatListOrNone(claimSummary.claimsMissingReferences)}`,
    `- Claims missing evidence: ${formatListOrNone(claimSummary.claimsMissingEvidence)}`,
    "",
    "## Unsupported Claims",
    "",
    ...formatClaimList(unsupportedClaims, "No unsupported claims are currently marked."),
    "",
    "## Conceptual-Only Claims",
    "",
    ...formatClaimList(conceptualOnlyClaims, "No conceptual-only claims are currently marked."),
    "",
    "## Claims With Linked Evidence",
    "",
    ...formatClaimList(claimsWithLinkedEvidence, "No claims have linked evidence IDs."),
    "",
    "## Claims Requiring Human Review",
    "",
    ...formatClaimList(claimsRequiringHumanReview, "No claims are currently marked for human review beyond standard caution."),
    "",
    "## Public Release Readiness / Safety Audit",
    "",
    "Release-readiness status is a planning aid only and does not validate the project.",
    `- Calculated release state: ${releaseEvaluation.state}`,
    `- Needs work items: ${releaseEvaluation.needsWork.length}`,
    `- Blocker items: ${releaseEvaluation.blockers.length}`,
    ...(releaseProblemItems.length === 0
      ? ["- No Needs work or Blocker items are currently marked."]
      : releaseProblemItems.map(
          (item) =>
            `- ${sanitizeReportText(item.label)}: ${session.releaseReadinessStatuses[item.id]}`,
        )),
    "",
    "### Recommended Release Actions",
    "",
    ...releaseEvaluation.recommendedNextActions.map(
      (action) => `- ${sanitizeReportText(action)}`,
    ),
    "",
    "## Reviewer Notes",
    "",
    ...(reviewerNotes.length > 0
      ? reviewerNotes.map(
          ([gateName, note]) =>
            `- ${sanitizeReportText(gateName)}: ${sanitizeReportText(note)}`,
        )
      : ["- No reviewer notes supplied."]),
    "",
    "## Limitations",
    "",
    ...getReviewBundleLimitations().map((limitation) => `- ${limitation}`),
    "- The exported report is a planning document only.",
    "- It does not create fake evidence, fake results, or fake references.",
    "- Evidence entries do not automatically convert into gate Pass / Warn / Fail statuses.",
    "",
    "## Not Evidence / Not Validated Statement",
    "",
    "This report is a planning document only. It is not evidence / not validated and does not prove BPMO-PEtG-ELH works.",
  ].join("\n");
}

export function normalizeReportSession(
  sessionInput: ReviewReportSessionInput = {},
): PlanningSessionState {
  const defaults = getDefaultReportSession();
  const evidenceEntries =
    sessionInput.evidenceEntries ?? defaults.evidenceEntries;
  const referenceEntries =
    sessionInput.referenceEntries ?? defaults.referenceEntries;
  const claimEntries = sessionInput.claimEntries ?? defaults.claimEntries;
  const evidenceQualityReviews =
    sessionInput.evidenceQualityReviews ?? defaults.evidenceQualityReviews;
  const releaseReadinessStatuses =
    sessionInput.releaseReadinessStatuses ?? defaults.releaseReadinessStatuses;
  const modelAssetEntries =
    sessionInput.modelAssetEntries ?? defaults.modelAssetEntries;
  const compoundRegistryEntries =
    sessionInput.compoundRegistryEntries ?? defaults.compoundRegistryEntries;
  const nanocarrierParameterPacks =
    sessionInput.nanocarrierParameterPacks ??
    defaults.nanocarrierParameterPacks;

  return {
    selectedSimulatorMode:
      sessionInput.selectedSimulatorMode ?? defaults.selectedSimulatorMode,
    selectedMaterial:
      sessionInput.selectedMaterial ?? defaults.selectedMaterial,
    selectedRuleFilter:
      sessionInput.selectedRuleFilter ?? defaults.selectedRuleFilter,
    gateStatuses: {
      ...defaults.gateStatuses,
      ...(sessionInput.gateStatuses ?? {}),
    },
    modelAssetEntries,
    compoundRegistryEntries,
    nanocarrierParameterPacks,
    scenarioInputs: {
      ...defaults.scenarioInputs,
      ...(sessionInput.scenarioInputs ?? {}),
    },
    comparatorStatuses: {
      ...defaults.comparatorStatuses,
      ...(sessionInput.comparatorStatuses ?? {}),
    },
    collaboratorTaskFilter:
      sessionInput.collaboratorTaskFilter ?? defaults.collaboratorTaskFilter,
    collaboratorTaskNotes:
      sessionInput.collaboratorTaskNotes ?? defaults.collaboratorTaskNotes,
    claimEntries,
    evidenceEntries,
    evidenceQualityReviews,
    referenceEntries,
    releaseReadinessStatuses,
    reviewerNotes: sessionInput.reviewerNotes ?? defaults.reviewerNotes,
    traceabilityReviewerNotes:
      sessionInput.traceabilityReviewerNotes ??
      defaults.traceabilityReviewerNotes,
    workplanReviewerNotes:
      sessionInput.workplanReviewerNotes ?? defaults.workplanReviewerNotes,
    workplanStatuses: sessionInput.workplanStatuses ?? defaults.workplanStatuses,
    suggestedReviewSummaries:
      sessionInput.suggestedReviewSummaries ??
      getEvidenceGateReviewSummaries(evidenceEntries),
  };
}

export function getReviewReportSearchText(): string {
  return [
    "Review Report Export",
    "Generate Markdown report",
    "Copy report to clipboard",
    "Clear generated report",
    "Markdown report is not evidence",
    REVIEW_REPORT_DISCLAIMER,
    ...reviewReportContentChecklist,
  ].join(" ");
}

function getDefaultReportSession(): PlanningSessionState {
  const evidenceEntries: PlanningSessionState["evidenceEntries"] = [];
  const referenceEntries: PlanningSessionState["referenceEntries"] = [];
  const claimEntries: PlanningSessionState["claimEntries"] =
    getDefaultClaimLedgerEntries();
  const evidenceQualityReviews: PlanningSessionState["evidenceQualityReviews"] =
    [];
  const releaseReadinessStatuses: PlanningSessionState["releaseReadinessStatuses"] =
    getDefaultReleaseReadinessStatuses();

  return {
    selectedSimulatorMode: "materials-atlas",
    selectedMaterial: getDefaultSelectedMaterialId(),
    selectedRuleFilter: "clarus",
    gateStatuses: getDefaultVimanaGateStatuses(),
    modelAssetEntries: [],
    compoundRegistryEntries: [],
    nanocarrierParameterPacks: [],
    scenarioInputs: getDefaultVimanaScenarioInputs(),
    comparatorStatuses: getDefaultComparatorStatusMap(),
    collaboratorTaskFilter: "All",
    collaboratorTaskNotes: {},
    claimEntries,
    evidenceEntries,
    evidenceQualityReviews,
    referenceEntries,
    releaseReadinessStatuses,
    reviewerNotes: {},
    suggestedReviewSummaries: getEvidenceGateReviewSummaries(evidenceEntries),
    traceabilityReviewerNotes: {},
    workplanReviewerNotes: {},
    workplanStatuses: {},
  };
}

function formatListOrNone(values: string[]): string {
  return values.length > 0 ? values.map(sanitizeReportText).join("; ") : "None";
}

function formatClaimList(claims: Array<{ claimText: string | null; currentSupportStatus: string }>, emptyText: string): string[] {
  return claims.length > 0
    ? claims.map(
        (claim) =>
          `- ${sanitizeReportText(formatClaimValue(claim.claimText))}: ${sanitizeReportText(claim.currentSupportStatus)}`,
      )
    : [`- ${emptyText}`];
}

function sanitizeReportText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}
