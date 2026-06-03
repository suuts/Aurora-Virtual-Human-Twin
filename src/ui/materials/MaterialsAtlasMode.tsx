import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { CollapsiblePanel } from "../common/CollapsiblePanel";
import { ClaimsLedgerPanel } from "./ClaimsLedgerPanel";
import { ClarusLimenFluxusPanel } from "./ClarusLimenFluxusPanel";
import { CollaboratorTaskExportPanel } from "./CollaboratorTaskExportPanel";
import { ComparatorControlMatrix } from "./ComparatorControlMatrix";
import { EvidenceInputSchemaPanel } from "./EvidenceInputSchemaPanel";
import { EvidenceJsonImportExport } from "./EvidenceJsonImportExport";
import { EvidenceQualityRubric } from "./EvidenceQualityRubric";
import { EvidenceToGateReview } from "./EvidenceToGateReview";
import { LocalDataPrivacyPanel } from "./LocalDataPrivacyPanel";
import { MaterialFateLedgerPanel } from "./MaterialFateLedgerPanel";
import { MaterialsAtlasCards } from "./MaterialsAtlasCards";
import { MaterialsFailurePathwayExplorer } from "./MaterialsFailurePathwayExplorer";
import { PublicReleaseReadinessPanel } from "./PublicReleaseReadinessPanel";
import { ReferenceRegistryPanel } from "./ReferenceRegistryPanel";
import { ReviewReportExportPanel } from "./ReviewReportExportPanel";
import { SelectedMaterialDetail } from "./SelectedMaterialDetail";
import { SessionSaveReviewBundlePanel } from "./SessionSaveReviewBundlePanel";
import { ValidationWorkplanGenerator } from "./ValidationWorkplanGenerator";
import { VimanaCandidateHarness } from "./VimanaCandidateHarness";
import { VimanaNanoparticleWorkspace } from "./VimanaNanoparticleWorkspace";
import { VimanaTraceabilityMatrix } from "./VimanaTraceabilityMatrix";
import { NanocarrierParameterPackPanel } from "../nanocarriers/NanocarrierParameterPackPanel";
import {
  NanocarrierFateBodyWorkspace,
  VirtualBodyWorkspaceFrame,
} from "../VirtualBodyWorkspace";
import {
  clearPlanningSessionFromStorage,
  getEvidenceGateReviewSummaries,
  hasSavedPlanningSession,
  type PlanningSessionState,
  type StorageLike,
} from "../sessionBundleModel";
import {
  clarusLimenFluxusRules,
  getDefaultSelectedMaterialId,
  getMaterialFamilyById,
  getMaterialFateLedger,
  type MaterialFamilyId,
  type RuleSet,
} from "../materialsAtlasModel";
import {
  getDefaultComparatorStatusMap,
  type ComparatorStatusMap,
} from "../comparatorControlMatrixModel";
import {
  getDefaultVimanaScenarioInputs,
  type VimanaScenarioInputs,
} from "../vimanaScenarioModel";
import {
  getDefaultVimanaGateStatuses,
  type VimanaGateStatusMap,
} from "../vimanaHarnessModel";
import type { AppMode } from "../selectionModel";
import type { ImportedEvidenceEntry } from "../evidenceJsonModel";
import type { ReferenceEntry } from "../referenceRegistryModel";
import {
  getDefaultClaimLedgerEntries,
  type ClaimEntry,
} from "../claimsLedgerModel";
import {
  normalizeEvidenceQualityReviews,
  type EvidenceQualityReview,
} from "../evidenceQualityRubricModel";
import {
  getDefaultReleaseReadinessStatuses,
  type ReleaseReadinessStatusMap,
} from "../releaseReadinessModel";
import type { WorkplanItemStatus } from "../validationWorkplanModel";
import type { CollaboratorTaskFilter } from "../collaboratorTaskExportModel";
import type { ModelAssetMetadata } from "../models/modelAssetRegistryModel";
import type { CompoundRegistryEntry } from "../compounds/compoundRegistryModel";
import {
  getParameterPackSummary,
  type NanocarrierParameterPack,
} from "../nanocarriers/nanocarrierParameterPackModel";
import {
  clearClaimReviewerNotes,
  clearEvidenceQualityReviewerNotes,
  clearImportedEvidenceOnly,
  clearImportedReferencesOnly,
  getFullLocalPrototypeResetDefaults,
  getMaterialsAtlasWorkspaceDefaults,
} from "../localDataPrivacyModel";
import {
  collapseAllMaterialsWorkspaceSections,
  expandAllMaterialsWorkspaceSections,
  getDefaultMaterialsWorkspaceExpansionState,
  isMaterialsWorkspaceSectionExpanded,
  materialsWorkspaceNavigationItems,
  toggleMaterialsWorkspaceSection,
  type MaterialsWorkspaceExpansionState,
  type MaterialsWorkspaceSectionId,
} from "../materialsWorkspaceNavigationModel";

// The Materials Atlas UI is a planning and visualization layer. It must not become the scientific authority.
export function MaterialsAtlasMode({
  compoundRegistryEntries = [],
  initialWorkspaceExpansion,
  onCompoundRegistryEntriesChange,
  onSimulatorModeChange,
  selectedSimulatorMode = "materials-atlas",
}: {
  compoundRegistryEntries?: CompoundRegistryEntry[];
  initialWorkspaceExpansion?: MaterialsWorkspaceExpansionState;
  onCompoundRegistryEntriesChange?: (entries: CompoundRegistryEntry[]) => void;
  onSimulatorModeChange?: (mode: AppMode) => void;
  selectedSimulatorMode?: AppMode;
}) {
  const [selectedMaterialId, setSelectedMaterialId] = useState<MaterialFamilyId>(
    () => getDefaultSelectedMaterialId(),
  );
  const [selectedRuleId, setSelectedRuleId] = useState<RuleSet["id"]>("clarus");
  const [importedEvidenceEntries, setImportedEvidenceEntries] = useState<
    ImportedEvidenceEntry[]
  >([]);
  const [gateStatuses, setGateStatuses] = useState<VimanaGateStatusMap>(() =>
    getDefaultVimanaGateStatuses(),
  );
  const [scenarioInputs, setScenarioInputs] = useState<VimanaScenarioInputs>(() =>
    getDefaultVimanaScenarioInputs(),
  );
  const [comparatorStatuses, setComparatorStatuses] = useState<ComparatorStatusMap>(
    () => getDefaultComparatorStatusMap(),
  );
  const [reviewerNotes, setReviewerNotes] = useState<Record<string, string>>({});
  const [traceabilityReviewerNotes, setTraceabilityReviewerNotes] = useState<
    Record<string, string>
  >({});
  const [workplanStatuses, setWorkplanStatuses] = useState<
    Record<string, WorkplanItemStatus>
  >({});
  const [workplanReviewerNotes, setWorkplanReviewerNotes] = useState<
    Record<string, string>
  >({});
  const [collaboratorTaskNotes, setCollaboratorTaskNotes] = useState<
    Record<string, string>
  >({});
  const [collaboratorTaskFilter, setCollaboratorTaskFilter] =
    useState<CollaboratorTaskFilter>("All");
  const [generatedReportText, setGeneratedReportText] = useState("");
  const [reviewBundleText, setReviewBundleText] = useState("");
  const [hasLocalSavedSession, setHasLocalSavedSession] = useState(false);
  const [referenceEntries, setReferenceEntries] = useState<ReferenceEntry[]>([]);
  const [claimEntries, setClaimEntries] = useState<ClaimEntry[]>(() =>
    getDefaultClaimLedgerEntries(),
  );
  const [evidenceQualityReviews, setEvidenceQualityReviews] = useState<
    EvidenceQualityReview[]
  >([]);
  const [releaseReadinessStatuses, setReleaseReadinessStatuses] =
    useState<ReleaseReadinessStatusMap>(() =>
      getDefaultReleaseReadinessStatuses(),
    );
  const [modelAssetEntries, setModelAssetEntries] = useState<
    ModelAssetMetadata[]
  >([]);
  const [nanocarrierParameterPacks, setNanocarrierParameterPacks] = useState<
    NanocarrierParameterPack[]
  >([]);
  const [workspaceExpansion, setWorkspaceExpansion] =
    useState<MaterialsWorkspaceExpansionState>(
      () => initialWorkspaceExpansion ?? getDefaultMaterialsWorkspaceExpansionState(),
    );
  const selectedMaterial = getMaterialFamilyById(selectedMaterialId);
  const selectedRule =
    clarusLimenFluxusRules.find((rule) => rule.id === selectedRuleId) ??
    clarusLimenFluxusRules[0];
  const fateLedger = getMaterialFateLedger();
  const parameterPackSummary = getParameterPackSummary(nanocarrierParameterPacks);

  useEffect(() => {
    setHasLocalSavedSession(hasSavedPlanningSession(getBrowserStorage()));
  }, []);

  const currentEvidenceQualityReviews = normalizeEvidenceQualityReviews(
    importedEvidenceEntries,
    evidenceQualityReviews,
  );
  const currentSession: PlanningSessionState = {
    selectedSimulatorMode,
    selectedMaterial: selectedMaterialId,
    selectedRuleFilter: selectedRuleId,
    compoundRegistryEntries,
    gateStatuses,
    modelAssetEntries,
    scenarioInputs,
    comparatorStatuses,
    collaboratorTaskFilter,
    collaboratorTaskNotes,
    nanocarrierParameterPacks,
    evidenceEntries: importedEvidenceEntries,
    referenceEntries,
    claimEntries,
    evidenceQualityReviews: currentEvidenceQualityReviews,
    releaseReadinessStatuses,
    reviewerNotes,
    traceabilityReviewerNotes,
    workplanReviewerNotes,
    workplanStatuses,
    suggestedReviewSummaries:
      getEvidenceGateReviewSummaries(importedEvidenceEntries),
  };

  function restorePlanningSession(session: PlanningSessionState) {
    onSimulatorModeChange?.(session.selectedSimulatorMode);
    setSelectedMaterialId(session.selectedMaterial);
    setSelectedRuleId(session.selectedRuleFilter);
    setGateStatuses(session.gateStatuses);
    onCompoundRegistryEntriesChange?.(session.compoundRegistryEntries);
    setModelAssetEntries(session.modelAssetEntries);
    setNanocarrierParameterPacks(session.nanocarrierParameterPacks);
    setScenarioInputs(session.scenarioInputs);
    setComparatorStatuses(session.comparatorStatuses);
    setImportedEvidenceEntries(session.evidenceEntries);
    setReferenceEntries(session.referenceEntries);
    setClaimEntries(session.claimEntries);
    setEvidenceQualityReviews(session.evidenceQualityReviews);
    setReleaseReadinessStatuses(session.releaseReadinessStatuses);
    setReviewerNotes(session.reviewerNotes);
    setTraceabilityReviewerNotes(session.traceabilityReviewerNotes);
    setWorkplanReviewerNotes(session.workplanReviewerNotes);
    setWorkplanStatuses(session.workplanStatuses);
    setCollaboratorTaskNotes(session.collaboratorTaskNotes);
    setCollaboratorTaskFilter(session.collaboratorTaskFilter);
  }

  function clearImportedEvidenceOnlyAction() {
    const next = clearImportedEvidenceOnly({
      evidenceEntries: importedEvidenceEntries,
      referenceEntries,
    });

    setImportedEvidenceEntries(next.evidenceEntries);
  }

  function clearImportedReferencesOnlyAction() {
    const next = clearImportedReferencesOnly({
      evidenceEntries: importedEvidenceEntries,
      referenceEntries,
    });

    setReferenceEntries(next.referenceEntries);
  }

  function clearImportedCompoundsOnlyAction() {
    onCompoundRegistryEntriesChange?.([]);
  }

  function clearParameterPacksOnlyAction() {
    setNanocarrierParameterPacks([]);
  }

  function clearReviewerNotesOnlyAction() {
    setReviewerNotes({});
    setTraceabilityReviewerNotes({});
    setWorkplanReviewerNotes({});
    setCollaboratorTaskNotes({});
    setClaimEntries((current) => clearClaimReviewerNotes(current));
    setEvidenceQualityReviews((current) =>
      clearEvidenceQualityReviewerNotes(current),
    );
  }

  function clearSavedLocalSessionOnlyAction() {
    const storage = getBrowserStorage();

    if (storage !== null) {
      clearPlanningSessionFromStorage(storage);
    }

    setHasLocalSavedSession(false);
  }

  function resetMaterialsAtlasWorkspaceDefaultsAction() {
    const defaults = getMaterialsAtlasWorkspaceDefaults();

    setSelectedMaterialId(defaults.selectedMaterial);
    setSelectedRuleId(defaults.selectedRuleFilter);
    setGateStatuses(defaults.gateStatuses);
    setScenarioInputs(defaults.scenarioInputs);
    setComparatorStatuses(defaults.comparatorStatuses);
    setReviewerNotes(defaults.reviewerNotes);
    setTraceabilityReviewerNotes(defaults.traceabilityReviewerNotes);
    setWorkplanStatuses(defaults.workplanStatuses);
    setWorkplanReviewerNotes(defaults.workplanReviewerNotes);
    setCollaboratorTaskNotes(defaults.collaboratorTaskNotes);
    setCollaboratorTaskFilter(defaults.collaboratorTaskFilter);
    setGeneratedReportText(defaults.generatedReportText);
  }

  function fullLocalPrototypeResetAction() {
    const defaults = getFullLocalPrototypeResetDefaults();

    resetMaterialsAtlasWorkspaceDefaultsAction();
    setImportedEvidenceEntries(defaults.evidenceEntries);
    setNanocarrierParameterPacks(defaults.nanocarrierParameterPacks);
    onCompoundRegistryEntriesChange?.(defaults.compoundRegistryEntries);
    setModelAssetEntries(defaults.modelAssetEntries);
    setReferenceEntries(defaults.referenceEntries);
    setEvidenceQualityReviews(defaults.evidenceQualityReviews);
    setClaimEntries(defaults.claimEntries);
    setReviewBundleText(defaults.reviewBundleText);
    clearSavedLocalSessionOnlyAction();
  }

  function toggleWorkspaceSection(id: MaterialsWorkspaceSectionId) {
    setWorkspaceExpansion((current) =>
      toggleMaterialsWorkspaceSection(current, id),
    );
  }

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <WorkspaceNavigation
        onCollapseAll={() =>
          setWorkspaceExpansion(collapseAllMaterialsWorkspaceSections())
        }
        onExpandAll={() =>
          setWorkspaceExpansion(expandAllMaterialsWorkspaceSections())
        }
      />

      <WorkspaceSection
        id="virtual-body-workspace"
        title="Virtual Body Workspace"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <VirtualBodyWorkspaceFrame bodyWorkspaceMode="nanocarrier-fate-planning">
          <NanocarrierFateBodyWorkspace
            hasUserSuppliedEvidence={importedEvidenceEntries.length > 0}
            mathematicalReadinessState={parameterPackSummary.readinessState}
            missingCriticalCategories={
              parameterPackSummary.missingCriticalCategories
            }
            selectedMaterialName={selectedMaterial.name}
          />
        </VirtualBodyWorkspaceFrame>
      </WorkspaceSection>

      <WorkspaceSection
        id="vimana-candidate-overview"
        title="Vimana Candidate Overview"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <VimanaCandidateOverview />
      </WorkspaceSection>

      <WorkspaceSection
        id="vimana-nanoparticle-workspace"
        title="Vimana Particle Workspace"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <VimanaNanoparticleWorkspace
          claimEntries={claimEntries}
          evidenceEntries={importedEvidenceEntries}
          evidenceQualityReviews={currentEvidenceQualityReviews}
          importedModelAssets={modelAssetEntries}
          onImportedModelAssetsChange={setModelAssetEntries}
          onTraceabilityReviewerNotesChange={setTraceabilityReviewerNotes}
          parameterPackEntries={nanocarrierParameterPacks}
          referenceEntries={referenceEntries}
          traceabilityReviewerNotes={traceabilityReviewerNotes}
        />
      </WorkspaceSection>

      <WorkspaceSection
        id="nanocarrier-parameter-pack"
        title="Parameter Pack Readiness"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <NanocarrierParameterPackPanel
          entries={nanocarrierParameterPacks}
          onEntriesChange={setNanocarrierParameterPacks}
        />
      </WorkspaceSection>

      <VimanaCandidateHarness
        gateStatuses={gateStatuses}
        onGateStatusesChange={setGateStatuses}
        onScenarioInputsChange={setScenarioInputs}
        onWorkspaceSectionToggle={toggleWorkspaceSection}
        scenarioInputs={scenarioInputs}
        workspaceExpansion={workspaceExpansion}
      />

      <WorkspaceSection
        id="traceability-matrix"
        title="Traceability Matrix"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <VimanaTraceabilityMatrix
          claimEntries={claimEntries}
          evidenceEntries={importedEvidenceEntries}
          evidenceQualityReviews={currentEvidenceQualityReviews}
          onReviewerNotesChange={setTraceabilityReviewerNotes}
          onSelectedLayerIdChange={() => undefined}
          parameterPackEntries={nanocarrierParameterPacks}
          referenceEntries={referenceEntries}
          reviewerNotes={traceabilityReviewerNotes}
        />
      </WorkspaceSection>

      <WorkspaceSection
        id="materials-atlas"
        title="Comparator Library"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <MaterialsAtlasCards
          onSelectMaterial={setSelectedMaterialId}
          selectedMaterialId={selectedMaterialId}
        />
      </WorkspaceSection>

      <WorkspaceSection
        id="clarus-limen-fluxus"
        title="Aurora Vocabulary Glossary"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <ClarusLimenFluxusPanel
          onSelectRule={setSelectedRuleId}
          selectedRule={selectedRule}
        />
      </WorkspaceSection>

      <WorkspaceSection
        id="selected-material-detail"
        title="Selected Comparator Detail"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <SelectedMaterialDetail material={selectedMaterial} />
      </WorkspaceSection>

      <WorkspaceSection
        id="material-fate-ledger"
        title="Comparator Fate Ledger"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <MaterialFateLedgerPanel entries={fateLedger} />
      </WorkspaceSection>

      <WorkspaceSection
        id="materials-failure-pathway"
        title="Materials Failure Pathway Explorer"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <MaterialsFailurePathwayExplorer material={selectedMaterial} />
      </WorkspaceSection>

      <WorkspaceSection
        id="comparator-control-matrix"
        title="Comparator Control Matrix"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <ComparatorControlMatrix
          onPlanningStatusesChange={setComparatorStatuses}
          planningStatuses={comparatorStatuses}
        />
      </WorkspaceSection>

      <WorkspaceSection
        id="evidence-input-schema"
        title="Evidence Input Schema"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <EvidenceInputSchemaPanel />
      </WorkspaceSection>

      <WorkspaceSection
        id="evidence-json-import-export"
        title="Evidence JSON Import / Export"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <EvidenceJsonImportExport
          importedEntries={importedEvidenceEntries}
          onImportedEntriesChange={setImportedEvidenceEntries}
        />
      </WorkspaceSection>

      <WorkspaceSection
        id="evidence-quality-rubric"
        title="Evidence Quality Rubric"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <EvidenceQualityRubric
          importedEntries={importedEvidenceEntries}
          onQualityReviewsChange={setEvidenceQualityReviews}
          qualityReviews={currentEvidenceQualityReviews}
          referenceEntries={referenceEntries}
        />
      </WorkspaceSection>

      <WorkspaceSection
        id="evidence-to-gate-review"
        title="Evidence-to-Checkpoint Review"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <EvidenceToGateReview
          evidenceQualityReviews={currentEvidenceQualityReviews}
          importedEntries={importedEvidenceEntries}
          onReviewerNotesChange={setReviewerNotes}
          reviewerNotes={reviewerNotes}
        />
      </WorkspaceSection>

      <WorkspaceSection
        id="reference-registry-provenance"
        title="Reference Registry / Provenance"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <ReferenceRegistryPanel
          evidenceEntries={importedEvidenceEntries}
          onReferenceEntriesChange={setReferenceEntries}
          referenceEntries={referenceEntries}
        />
      </WorkspaceSection>

      <WorkspaceSection
        id="claims-ledger-audit"
        title="Claims Audit"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <ClaimsLedgerPanel
          claimEntries={claimEntries}
          evidenceEntries={importedEvidenceEntries}
          evidenceQualityReviews={currentEvidenceQualityReviews}
          onClaimEntriesChange={setClaimEntries}
          referenceEntries={referenceEntries}
        />
      </WorkspaceSection>

      <WorkspaceSection
        id="validation-workplan-generator"
        title="Workplan"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <ValidationWorkplanGenerator
          claimEntries={claimEntries}
          comparatorStatuses={comparatorStatuses}
          evidenceEntries={importedEvidenceEntries}
          evidenceQualityReviews={currentEvidenceQualityReviews}
          gateStatuses={gateStatuses}
          onReviewerNotesChange={setWorkplanReviewerNotes}
          onStatusesChange={setWorkplanStatuses}
          parameterPackEntries={nanocarrierParameterPacks}
          referenceEntries={referenceEntries}
          releaseReadinessStatuses={releaseReadinessStatuses}
          reviewerNotes={workplanReviewerNotes}
          scenarioInputs={scenarioInputs}
          traceabilityReviewerNotes={traceabilityReviewerNotes}
          workplanStatuses={workplanStatuses}
        />
      </WorkspaceSection>

      <WorkspaceSection
        id="collaborator-task-export"
        title="Collaborator Task Export"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <CollaboratorTaskExportPanel
          claimEntries={claimEntries}
          comparatorStatuses={comparatorStatuses}
          evidenceEntries={importedEvidenceEntries}
          evidenceQualityReviews={currentEvidenceQualityReviews}
          filter={collaboratorTaskFilter}
          gateStatuses={gateStatuses}
          onFilterChange={setCollaboratorTaskFilter}
          onTaskReviewerNotesChange={setCollaboratorTaskNotes}
          referenceEntries={referenceEntries}
          releaseReadinessStatuses={releaseReadinessStatuses}
          scenarioInputs={scenarioInputs}
          taskReviewerNotes={collaboratorTaskNotes}
          traceabilityReviewerNotes={traceabilityReviewerNotes}
          workplanReviewerNotes={workplanReviewerNotes}
          workplanStatuses={workplanStatuses}
        />
      </WorkspaceSection>

      <WorkspaceSection
        id="release-readiness-safety-audit"
        title="Privacy / Release Safety"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <PublicReleaseReadinessPanel
          onStatusesChange={setReleaseReadinessStatuses}
          statuses={releaseReadinessStatuses}
        />
      </WorkspaceSection>

      <WorkspaceSection
        id="local-data-privacy-reset"
        title="Local Data Privacy / Workspace Reset"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <LocalDataPrivacyPanel
          inventoryInput={{
            claimEntries,
            collaboratorTaskNotes,
            compoundRegistryEntries,
            evidenceEntries: importedEvidenceEntries,
            evidenceQualityReviews: currentEvidenceQualityReviews,
            generatedReportText,
            hasLocalSavedSession,
            modelAssetEntries,
            nanocarrierParameterPacks,
            referenceEntries,
            reviewerNotes,
            traceabilityReviewerNotes,
            workplanReviewerNotes,
          }}
          onClearGeneratedReportsOnly={() => setGeneratedReportText("")}
          onClearImportedCompoundsOnly={clearImportedCompoundsOnlyAction}
          onClearImportedEvidenceOnly={clearImportedEvidenceOnlyAction}
          onClearParameterPacksOnly={clearParameterPacksOnlyAction}
          onClearImportedReferencesOnly={clearImportedReferencesOnlyAction}
          onClearReviewerNotesOnly={clearReviewerNotesOnlyAction}
          onClearSavedLocalSessionOnly={clearSavedLocalSessionOnlyAction}
          onFullLocalPrototypeReset={fullLocalPrototypeResetAction}
          onResetMaterialsAtlasWorkspace={
            resetMaterialsAtlasWorkspaceDefaultsAction
          }
        />
      </WorkspaceSection>

      <WorkspaceSection
        id="session-save-review-bundle"
        title="Session Save / Review Bundle"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <SessionSaveReviewBundlePanel
          bundleText={reviewBundleText}
          hasSavedSession={hasLocalSavedSession}
          onBundleTextChange={setReviewBundleText}
          onHasSavedSessionChange={setHasLocalSavedSession}
          onRestoreSession={restorePlanningSession}
          session={currentSession}
        />
      </WorkspaceSection>

      <WorkspaceSection
        id="review-report-export"
        title="Reports / Exports"
        workspaceExpansion={workspaceExpansion}
        onToggle={toggleWorkspaceSection}
      >
        <ReviewReportExportPanel
          onReportTextChange={setGeneratedReportText}
          reportText={generatedReportText}
          session={currentSession}
        />
      </WorkspaceSection>
    </div>
  );
}

function WorkspaceSection({
  children,
  id,
  onToggle,
  title,
  workspaceExpansion,
}: {
  children: ReactNode;
  id: MaterialsWorkspaceSectionId;
  onToggle: (id: MaterialsWorkspaceSectionId) => void;
  title: string;
  workspaceExpansion: MaterialsWorkspaceExpansionState;
}) {
  return (
    <CollapsiblePanel
      description={getWorkspaceDescription(id)}
      expanded={isMaterialsWorkspaceSectionExpanded(workspaceExpansion, id)}
      id={id}
      onToggle={onToggle}
      title={title}
    >
      {children}
    </CollapsiblePanel>
  );
}

function VimanaCandidateOverview() {
  const architectureItems = [
    "BPMO core",
    "PEtG gate",
    "ELH hull",
    "Payload",
    "Degradation/byproduct ledger",
    "Material-fate ledger",
  ];

  return (
    <section aria-labelledby="vimana-candidate-overview-title" style={overviewCardStyle}>
      <div style={overviewHeaderStyle}>
        <div>
          <h3 id="vimana-candidate-overview-title" style={sectionTitleStyle}>
            BPMO-PEtG-ELH
          </h3>
          <p style={bodyTextStyle}>
            Bridged Periodic Mesoporous Organosilica core + Poly(ethyl
            glyoxylate) self-immolative gate + Extracellular-vesicle/liposome
            hybrid hull.
          </p>
        </div>
        <span style={candidateStatusStyle}>
          theoretical / not synthesized / not characterized / not experimentally
          validated / not clinical
        </span>
      </div>

      <section style={candidateQuestionStyle}>
        <h4 style={minorHeadingStyle}>Intended research question</h4>
        <p style={bodyTextStyle}>
          Can a degradable porous core, programmable gate, and biomimetic hull
          be validated as a safer and more traceable delivery architecture than
          persistent mesoporous silica baselines?
        </p>
      </section>

      <div style={overviewGridStyle}>
        <section style={overviewSubcardStyle}>
          <h4 style={minorHeadingStyle}>Core architecture</h4>
          <div style={architectureListStyle}>
            {architectureItems.map((item) => (
              <span key={item} style={architectureChipStyle}>
                {item}
              </span>
            ))}
          </div>
        </section>
        <section style={overviewSubcardStyle}>
          <h4 style={minorHeadingStyle}>Comparator note</h4>
          <p style={bodyTextStyle}>
            SBA-15 / MCM-41 and other materials are retained as comparators and
            failure baselines, not as the primary candidate.
          </p>
        </section>
      </div>

      <section style={candidateBoundaryStyle}>
        <h4 style={minorHeadingStyle}>Current implementation boundary</h4>
        <p style={bodyTextStyle}>
          This workspace supports validation planning, parameter readiness,
          qualitative material-fate body views, traceability, evidence review,
          references, claims audit, workplans, and exports. It does not implement
          quantitative nanocarrier biodistribution, release, degradation, or
          clearance prediction.
        </p>
      </section>
    </section>
  );
}

function WorkspaceNavigation({
  onCollapseAll,
  onExpandAll,
}: {
  onCollapseAll: () => void;
  onExpandAll: () => void;
}) {
  return (
    <nav aria-labelledby="workspace-navigation-title" style={navigationStyle}>
      <div style={navigationHeaderStyle}>
        <div>
          <h2 id="workspace-navigation-title" style={sectionTitleStyle}>
            Workspace Navigation
          </h2>
          <p style={bodyTextStyle}>
            Jump between planning sections. Collapsing sections hides content
            without clearing the current workspace state.
          </p>
        </div>
        <div style={navigationButtonWrapStyle}>
          <button onClick={onExpandAll} style={navButtonStyle} type="button">
            Expand all
          </button>
          <button onClick={onCollapseAll} style={navButtonStyle} type="button">
            Collapse all
          </button>
        </div>
      </div>
      <div style={navigationLinkGridStyle}>
        {materialsWorkspaceNavigationItems.map((item) => (
          <a key={item.id} href={`#${item.id}`} style={navigationLinkStyle}>
            {item.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

function getBrowserStorage(): StorageLike | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage;
}

function getWorkspaceDescription(id: MaterialsWorkspaceSectionId): string {
  return (
    materialsWorkspaceNavigationItems.find((item) => item.id === id)
      ?.description ?? ""
  );
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const architectureChipStyle: CSSProperties = {
  border: "1px solid #bfdbfe",
  borderRadius: "999px",
  background: "#eff6ff",
  color: "#1d4ed8",
  display: "inline-flex",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.25,
  padding: "5px 9px",
};

const architectureListStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "8px",
};

const candidateBoundaryStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};

const candidateQuestionStyle: CSSProperties = {
  border: "1px solid #bfdbfe",
  borderRadius: "8px",
  background: "#eff6ff",
  padding: "12px",
};

const candidateStatusStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "999px",
  background: "#f8fafc",
  color: "#475569",
  display: "inline-flex",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.3,
  maxWidth: "420px",
  padding: "6px 10px",
};

const minorHeadingStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "14px",
  lineHeight: 1.3,
};

const navButtonStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  background: "#ffffff",
  color: "#334155",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 850,
  padding: "8px 10px",
};

const navigationButtonWrapStyle: CSSProperties = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
};

const navigationHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "14px",
  flexWrap: "wrap",
  marginBottom: "12px",
};

const navigationLinkGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
  gap: "8px",
};

const navigationLinkStyle: CSSProperties = {
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  background: "#f8fafc",
  color: "#1d4ed8",
  fontSize: "13px",
  fontWeight: 800,
  lineHeight: 1.25,
  padding: "9px 10px",
  textDecoration: "none",
};

const navigationStyle: CSSProperties = {
  position: "sticky",
  top: "10px",
  zIndex: 3,
  background: "#ffffff",
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
  maxHeight: "min(70vh, 520px)",
  overflowY: "auto",
  padding: "16px 18px",
};

const overviewCardStyle: CSSProperties = {
  display: "grid",
  gap: "13px",
};

const overviewGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: "12px",
};

const overviewHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
};

const overviewSubcardStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "18px",
  lineHeight: 1.3,
};
