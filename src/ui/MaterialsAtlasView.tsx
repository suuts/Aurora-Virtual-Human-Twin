import { useState, type CSSProperties } from "react";
import {
  clarusLimenFluxusRules,
  getDefaultSelectedMaterialId,
  getMaterialFamilyById,
  getMaterialFateLedger,
  materialsAtlasFamilies,
  type DecisionStatus,
  type MaterialFamilyId,
  type RuleSet,
} from "./materialsAtlasModel";
import { ComparatorControlMatrixPanel } from "./ComparatorControlMatrixPanel";
import { EvidenceToGateReviewPanel } from "./EvidenceToGateReviewPanel";
import { EvidenceInputSchemaPanel } from "./EvidenceInputSchemaPanel";
import { EvidenceJsonImportExportPanel } from "./EvidenceJsonImportExportPanel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import { MaterialsFailurePathwayPanel } from "./MaterialsFailurePathwayPanel";
import { ReviewReportExportPanel } from "./ReviewReportExportPanel";
import { SessionSaveReviewBundlePanel } from "./SessionSaveReviewBundlePanel";
import { VimanaTestHarnessPanel } from "./VimanaTestHarnessPanel";
import type { AppMode } from "./selectionModel";
import {
  getDefaultComparatorStatusMap,
  type ComparatorStatusMap,
} from "./comparatorControlMatrixModel";
import {
  getDefaultVimanaScenarioInputs,
  type VimanaScenarioInputs,
} from "./vimanaScenarioModel";
import {
  getDefaultVimanaGateStatuses,
  type VimanaGateStatusMap,
} from "./vimanaHarnessModel";
import {
  getEvidenceGateReviewSummaries,
  type PlanningSessionState,
} from "./sessionBundleModel";

const DECISION_STYLES: Record<DecisionStatus, CSSProperties> = {
  Advance: {
    background: "#dcfce7",
    borderColor: "#86efac",
    color: "#166534",
  },
  Redesign: {
    background: "#fef3c7",
    borderColor: "#fcd34d",
    color: "#92400e",
  },
  Defer: {
    background: "#e0f2fe",
    borderColor: "#7dd3fc",
    color: "#075985",
  },
  "Return to Atlas": {
    background: "#f1f5f9",
    borderColor: "#cbd5e1",
    color: "#475569",
  },
};

function DecisionBadge({ status }: { status: DecisionStatus }) {
  return (
    <span
      style={{
        ...DECISION_STYLES[status],
        display: "inline-flex",
        alignItems: "center",
        border: "1px solid",
        borderRadius: "999px",
        fontSize: "12px",
        fontWeight: 800,
        lineHeight: 1.2,
        padding: "4px 9px",
      }}
    >
      {status}
    </span>
  );
}

export function MaterialsAtlasView({
  onSimulatorModeChange,
  selectedSimulatorMode = "materials-atlas",
}: {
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
  const selectedMaterial = getMaterialFamilyById(selectedMaterialId);
  const selectedRule =
    clarusLimenFluxusRules.find((rule) => rule.id === selectedRuleId) ??
    clarusLimenFluxusRules[0];
  const fateLedger = getMaterialFateLedger();
  const currentSession: PlanningSessionState = {
    selectedSimulatorMode,
    selectedMaterial: selectedMaterialId,
    selectedRuleFilter: selectedRuleId,
    gateStatuses,
    scenarioInputs,
    comparatorStatuses,
    evidenceEntries: importedEvidenceEntries,
    reviewerNotes,
    suggestedReviewSummaries:
      getEvidenceGateReviewSummaries(importedEvidenceEntries),
  };

  function restorePlanningSession(session: PlanningSessionState) {
    onSimulatorModeChange?.(session.selectedSimulatorMode);
    setSelectedMaterialId(session.selectedMaterial);
    setSelectedRuleId(session.selectedRuleFilter);
    setGateStatuses(session.gateStatuses);
    setScenarioInputs(session.scenarioInputs);
    setComparatorStatuses(session.comparatorStatuses);
    setImportedEvidenceEntries(session.evidenceEntries);
    setReviewerNotes(session.reviewerNotes);
  }

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <section
        aria-labelledby="materials-atlas-title"
        style={panelStyle}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "16px",
            flexWrap: "wrap",
            marginBottom: "14px",
          }}
        >
          <div>
            <h2 id="materials-atlas-title" style={sectionTitleStyle}>
              Materials Atlas / Nanocarrier Prototype
            </h2>
            <p style={bodyTextStyle}>
              Qualitative comparison mode for theoretical material families,
              clearance questions, and Gen 6 / Gen 7 design triage.
            </p>
          </div>
          <p style={{ ...bodyTextStyle, maxWidth: "420px" }}>
            Educational, theoretical, and hypothesis-generating only. Not
            synthesized, not clinical, and not a regulatory decision tool.
          </p>
        </div>

        <div style={cardGridStyle}>
          {materialsAtlasFamilies.map((family) => {
            const selected = family.id === selectedMaterialId;

            return (
              <button
                key={family.id}
                aria-pressed={selected}
                onClick={() => setSelectedMaterialId(family.id)}
                style={{
                  ...materialCardStyle,
                  borderColor: selected ? "#2563eb" : "#d8dee6",
                  boxShadow: selected
                    ? "inset 4px 0 0 #2563eb, 0 8px 18px rgba(37, 99, 235, 0.12)"
                    : "0 6px 16px rgba(15, 23, 42, 0.05)",
                }}
                type="button"
              >
                <span style={cardTitleStyle}>{family.name}</span>
                <span style={smallLabelStyle}>Role</span>
                <span style={cardTextStyle}>{family.primaryRole}</span>
                <span style={smallLabelStyle}>Strength</span>
                <span style={cardTextStyle}>{family.mainStrength}</span>
                <DecisionBadge status={family.status} />
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="clf-filter-title" style={panelStyle}>
        <h2 id="clf-filter-title" style={sectionTitleStyle}>
          Clarus / Limen / Fluxus Filter
        </h2>
        <div
          role="group"
          aria-label="Clarus Limen Fluxus filter"
          style={{
            display: "flex",
            gap: "8px",
            flexWrap: "wrap",
            marginBottom: "12px",
          }}
        >
          {clarusLimenFluxusRules.map((rule) => {
            const selected = rule.id === selectedRuleId;

            return (
              <button
                key={rule.id}
                aria-pressed={selected}
                onClick={() => setSelectedRuleId(rule.id)}
                style={{
                  ...filterButtonStyle,
                  background: selected ? "#eff6ff" : "#ffffff",
                  borderColor: selected ? "#2563eb" : "#cbd5e1",
                  color: selected ? "#1d4ed8" : "#334155",
                }}
                type="button"
              >
                {rule.title}
              </button>
            );
          })}
        </div>
        <div style={ruleCardStyle}>
          <h3 style={{ margin: "0 0 8px", fontSize: "15px", lineHeight: 1.3 }}>
            {selectedRule.title}
          </h3>
          <ul style={listStyle}>
            {selectedRule.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="selected-material-title" style={panelStyle}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "12px",
          }}
        >
          <div>
            <h2 id="selected-material-title" style={sectionTitleStyle}>
              {selectedMaterial.name}
            </h2>
            <p style={bodyTextStyle}>{selectedMaterial.caution}</p>
          </div>
          <DecisionBadge status={selectedMaterial.status} />
        </div>
        <div style={detailGridStyle}>
          <DetailCell label="Primary role" value={selectedMaterial.primaryRole} />
          <DetailCell label="Main strength" value={selectedMaterial.mainStrength} />
          <DetailCell label="Main limitation" value={selectedMaterial.mainLimitation} />
          <DetailCell label="Gen 6 status" value={selectedMaterial.gen6Status} />
        </div>
      </section>

      <MaterialsFailurePathwayPanel material={selectedMaterial} />

      <ComparatorControlMatrixPanel
        onPlanningStatusesChange={setComparatorStatuses}
        planningStatuses={comparatorStatuses}
      />

      <EvidenceInputSchemaPanel />

      <EvidenceJsonImportExportPanel
        importedEntries={importedEvidenceEntries}
        onImportedEntriesChange={setImportedEvidenceEntries}
      />

      <EvidenceToGateReviewPanel
        importedEntries={importedEvidenceEntries}
        onReviewerNotesChange={setReviewerNotes}
        reviewerNotes={reviewerNotes}
      />

      <SessionSaveReviewBundlePanel
        onRestoreSession={restorePlanningSession}
        session={currentSession}
      />

      <ReviewReportExportPanel session={currentSession} />

      <section aria-labelledby="fate-ledger-title" style={panelStyle}>
        <h2 id="fate-ledger-title" style={sectionTitleStyle}>
          Material Fate Ledger
        </h2>
        <p style={{ ...bodyTextStyle, marginBottom: "12px", fontWeight: 750 }}>
          Conceptual material-fate ledger. Placeholder until experimental or
          literature-derived parameters are supplied.
        </p>
        <div style={detailGridStyle}>
          {fateLedger.map((entry) => (
            <DetailCell
              key={entry.category}
              label={entry.category}
              value={entry.note}
            />
          ))}
        </div>
      </section>

      <VimanaTestHarnessPanel
        gateStatuses={gateStatuses}
        onGateStatusesChange={setGateStatuses}
        onScenarioInputsChange={setScenarioInputs}
        scenarioInputs={scenarioInputs}
      />
    </div>
  );
}

function DetailCell({ label, value }: { label: string; value: string }) {
  return (
    <div style={detailCellStyle}>
      <div style={smallLabelStyle}>{label}</div>
      <p style={cardTextStyle}>{value}</p>
    </div>
  );
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const cardGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "12px",
};

const cardTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
};

const cardTitleStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "15px",
  fontWeight: 850,
  lineHeight: 1.3,
};

const detailCellStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const detailGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: "10px",
};

const filterButtonStyle: CSSProperties = {
  border: "1px solid",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "14px",
  fontWeight: 750,
  padding: "8px 12px",
};

const listStyle: CSSProperties = {
  margin: 0,
  paddingLeft: "20px",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const materialCardStyle: CSSProperties = {
  display: "grid",
  gap: "7px",
  border: "1px solid",
  borderRadius: "8px",
  background: "#ffffff",
  cursor: "pointer",
  padding: "13px",
  textAlign: "left",
};

const panelStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  padding: "18px 20px",
};

const ruleCardStyle: CSSProperties = {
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

const smallLabelStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "11px",
  fontWeight: 850,
  letterSpacing: "0.03em",
  lineHeight: 1.25,
  textTransform: "uppercase",
};
