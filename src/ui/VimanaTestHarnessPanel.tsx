import { useState, type CSSProperties, type ReactNode } from "react";
import { VimanaMaterialLedgerPanel } from "./VimanaMaterialLedgerPanel";
import { VimanaScenarioBuilderPanel } from "./VimanaScenarioBuilderPanel";
import {
  evaluateVimanaDecision,
  getDefaultVimanaGateStatuses,
  getVimanaCheckpointDisplayName,
  getVimanaGateStatus,
  resetVimanaGateStatuses,
  type HarnessGateStatus,
  type VimanaDecision,
  type VimanaGateStatusMap,
} from "./vimanaHarnessModel";
import { getVimanaHarness } from "./vimanaHarnessModel";
import type { VimanaScenarioInputs } from "./vimanaScenarioModel";
import {
  isMaterialsWorkspaceSectionExpanded,
  materialsWorkspaceNavigationItems,
  type MaterialsWorkspaceExpansionState,
  type MaterialsWorkspaceSectionId,
} from "./materialsWorkspaceNavigationModel";

const STATUS_STYLES: Record<HarnessGateStatus, CSSProperties> = {
  Pass: {
    background: "#dcfce7",
    borderColor: "#86efac",
    color: "#166534",
  },
  Warn: {
    background: "#fef3c7",
    borderColor: "#fcd34d",
    color: "#92400e",
  },
  Fail: {
    background: "#fee2e2",
    borderColor: "#fca5a5",
    color: "#991b1b",
  },
  "Not evaluated": {
    background: "#f1f5f9",
    borderColor: "#cbd5e1",
    color: "#475569",
  },
};

const DECISION_STYLES: Record<VimanaDecision, CSSProperties> = {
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
  "Return to Atlas": {
    background: "#fee2e2",
    borderColor: "#fca5a5",
    color: "#991b1b",
  },
  "No decision — incomplete evidence": {
    background: "#f1f5f9",
    borderColor: "#cbd5e1",
    color: "#475569",
  },
};

const GATE_STATUS_OPTIONS: HarnessGateStatus[] = [
  "Not evaluated",
  "Pass",
  "Warn",
  "Fail",
];

export function VimanaTestHarnessPanel({
  gateStatuses,
  onGateStatusesChange,
  onScenarioInputsChange,
  onWorkspaceSectionToggle,
  scenarioInputs,
  workspaceExpansion,
}: {
  gateStatuses?: VimanaGateStatusMap;
  onGateStatusesChange?: (statuses: VimanaGateStatusMap) => void;
  onScenarioInputsChange?: (inputs: VimanaScenarioInputs) => void;
  onWorkspaceSectionToggle?: (id: MaterialsWorkspaceSectionId) => void;
  scenarioInputs?: VimanaScenarioInputs;
  workspaceExpansion?: MaterialsWorkspaceExpansionState;
}) {
  const harness = getVimanaHarness();
  const [selectedGateName, setSelectedGateName] = useState(
    () => harness.gates[0]?.name ?? "",
  );
  const [internalGateStatuses, setInternalGateStatuses] = useState<VimanaGateStatusMap>(() =>
    getDefaultVimanaGateStatuses(harness.gates),
  );
  const activeGateStatuses = gateStatuses ?? internalGateStatuses;
  const decisionResult = evaluateVimanaDecision(activeGateStatuses, harness.gates);
  const harnessExpanded = isMaterialsWorkspaceSectionExpanded(
    workspaceExpansion,
    "vimana-candidate-harness",
  );

  function updateGateStatuses(statuses: VimanaGateStatusMap) {
    setInternalGateStatuses(statuses);
    onGateStatusesChange?.(statuses);
  }

  function setGateStatus(gateName: string, status: HarnessGateStatus) {
    setSelectedGateName(gateName);
    updateGateStatuses({
      ...activeGateStatuses,
      [gateName]: status,
    });
  }

  function resetGateStatuses() {
    updateGateStatuses(resetVimanaGateStatuses(harness.gates));
    setSelectedGateName(harness.gates[0]?.name ?? "");
  }

  return (
    <section
      aria-labelledby="vimana-harness-title"
      id="vimana-candidate-harness"
      style={panelStyle}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "14px",
          flexWrap: "wrap",
          marginBottom: "14px",
        }}
      >
        <div>
          <h2 id="vimana-harness-title" style={sectionTitleStyle}>
            {harness.title}
          </h2>
          <p style={bodyTextStyle}>{harness.nonClaim}</p>
          <p style={{ ...bodyTextStyle, marginTop: "6px" }}>
            {getWorkspaceDescription("vimana-candidate-harness")}
          </p>
        </div>
        <div style={headerActionStyle}>
          <span style={decisionDefaultStyle}>{harness.decisionDefault}</span>
          <button
            aria-controls="vimana-candidate-harness-content"
            aria-expanded={harnessExpanded}
            aria-label={`${harnessExpanded ? "Collapse" : "Expand"} Vimana Validation Checkpoints`}
            onClick={() => onWorkspaceSectionToggle?.("vimana-candidate-harness")}
            style={collapseButtonStyle}
            type="button"
          >
            {harnessExpanded ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      <div
        id="vimana-candidate-harness-content"
        style={{ display: harnessExpanded ? "block" : "none" }}
      >
      <section style={{ ...ruleBoxStyle, marginBottom: "16px" }}>
        <h3 style={subheadingStyle}>Scientific Framing</h3>
        <ul style={listStyle}>
          {harness.framingNotes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>

      <section style={{ marginBottom: "16px" }}>
        <h3 style={subheadingStyle}>Architecture Layers</h3>
        <div style={gridStyle}>
          {harness.layers.map((layer) => (
            <article key={layer.name} style={cardStyle}>
              <h4 style={cardTitleStyle}>{layer.name}</h4>
              <DetailLine label="Intended role" value={layer.intendedRole} />
              <DetailLine
                label="Main validation question"
                value={layer.validationQuestion}
              />
              <DetailLine label="Main failure mode" value={layer.failureMode} />
              <DetailLine label="Required evidence" value={layer.requiredEvidence} />
            </article>
          ))}
        </div>
      </section>

      <HarnessSubsection
        description={getWorkspaceDescription("vimana-material-ledger-shell")}
        expanded={isMaterialsWorkspaceSectionExpanded(
          workspaceExpansion,
          "vimana-material-ledger-shell",
        )}
        id="vimana-material-ledger-shell"
        onToggle={onWorkspaceSectionToggle}
        title="Vimana Material-Ledger Shell"
      >
        <VimanaMaterialLedgerPanel />
      </HarnessSubsection>

      <HarnessSubsection
        description={getWorkspaceDescription("scenario-builder")}
        expanded={isMaterialsWorkspaceSectionExpanded(
          workspaceExpansion,
          "scenario-builder",
        )}
        id="scenario-builder"
        onToggle={onWorkspaceSectionToggle}
        title="Scenario Builder"
      >
        <VimanaScenarioBuilderPanel
          onScenarioInputsChange={onScenarioInputsChange}
          scenarioInputs={scenarioInputs}
        />
      </HarnessSubsection>

      <HarnessSubsection
        description={getWorkspaceDescription("gen7-validation-ladder")}
        expanded={isMaterialsWorkspaceSectionExpanded(
          workspaceExpansion,
          "gen7-validation-ladder",
        )}
        id="gen7-validation-ladder"
        onToggle={onWorkspaceSectionToggle}
        title="Vimana Validation Checkpoints"
      >
        <p style={{ ...bodyTextStyle, marginBottom: "10px" }}>
          Selected planning checkpoint:{" "}
          {selectedGateName
            ? getVimanaCheckpointDisplayName(selectedGateName)
            : "None"}
        </p>

        <section aria-live="polite" style={decisionEngineStyle}>
          <div style={decisionHeaderStyle}>
            <div>
              <h4 style={{ ...subheadingStyle, marginBottom: "5px" }}>
                Calculated Final Decision
              </h4>
              <DecisionBadge decision={decisionResult.decision} />
            </div>
            <button
              aria-label="Reset validation statuses"
              onClick={resetGateStatuses}
              style={resetButtonStyle}
              type="button"
            >
              Reset validation statuses
            </button>
          </div>
          <p style={{ ...bodyTextStyle, marginTop: "10px" }}>
            {decisionResult.explanation}
          </p>
          <p style={{ ...bodyTextStyle, marginTop: "8px", fontWeight: 750 }}>
            This is an educational decision model for validation planning only.
            It is not experimental evidence, regulatory qualification, or
            clinical validation. It does not validate BPMO-PEtG-ELH or provide
            clinical, dosing, regulatory, or treatment guidance.
          </p>
        </section>

        <div style={{ display: "grid", gap: "12px" }}>
          {harness.gates.map((gate) => {
            const selected = gate.name === selectedGateName;
            const currentStatus = getVimanaGateStatus(activeGateStatuses, gate.name);

            return (
              <article
                key={gate.name}
                onClick={() => setSelectedGateName(gate.name)}
                style={{
                  ...gateCardStyle,
                  borderColor: selected ? "#2563eb" : "#d8dee6",
                  boxShadow: selected
                    ? "inset 4px 0 0 #2563eb, 0 8px 18px rgba(37, 99, 235, 0.12)"
                    : "none",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "10px",
                    flexWrap: "wrap",
                    marginBottom: "10px",
                  }}
                >
                  <h4 style={cardTitleStyle}>{gate.displayName}</h4>
                  <div>
                    <div style={smallLabelStyle}>Current status</div>
                    <StatusBadge status={currentStatus} />
                  </div>
                </div>
                <DetailLine label="What it tests" value={gate.tests} />
                <div style={{ marginBottom: "9px" }}>
                  <div style={smallLabelStyle}>Required assays or evidence</div>
                  <div style={chipWrapStyle}>
                    {gate.requiredEvidence.map((item) => (
                      <span key={item} style={chipStyle}>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
                <DetailLine
                  label="Pass criteria placeholder"
                  value={gate.passCriteriaPlaceholder}
                />
                <DetailLine
                  label="Failure criteria placeholder"
                  value={gate.failureCriteriaPlaceholder}
                />
                <div>
                  <div style={smallLabelStyle}>Set validation status</div>
                  <div style={chipWrapStyle}>
                    {GATE_STATUS_OPTIONS.map((status) => {
                      const active = currentStatus === status;

                      return (
                        <button
                          key={status}
                          aria-label={`Set ${gate.displayName} to ${status}`}
                          aria-pressed={active}
                          onClick={(event) => {
                            event.stopPropagation();
                            setGateStatus(gate.name, status);
                          }}
                          style={{
                            ...statusButtonStyle,
                            ...(active
                              ? STATUS_STYLES[status]
                              : inactiveStatusButtonStyle),
                          }}
                          type="button"
                        >
                          {status}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <section style={{ ...warningBoxStyle, marginTop: "14px" }}>
          <h4 style={subheadingStyle}>Checkpoint Dependency Warning</h4>
          <ul style={listStyle}>
            <li>
              Checkpoint 5 cannot be treated as complete if Checkpoint 3 is
              Fail or Not evaluated.
            </li>
            <li>
              Checkpoint 4 cannot justify biological-interface claims if
              Checkpoint 1 is Fail or Not evaluated.
            </li>
          </ul>
          {decisionResult.dependencyWarnings.length > 0 ? (
            <div style={{ marginTop: "10px" }}>
              <div style={smallLabelStyle}>Active dependency warnings</div>
              <ul style={listStyle}>
                {decisionResult.dependencyWarnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p style={{ ...bodyTextStyle, marginTop: "10px" }}>
              No active dependency warning for the current planning statuses.
            </p>
          )}
        </section>

        <section style={{ ...ruleBoxStyle, marginTop: "14px" }}>
          <h4 style={subheadingStyle}>Decision Trace</h4>
          <div style={{ display: "grid", gap: "10px" }}>
            {decisionResult.trace.map((item) => (
              <article key={item.gateName} style={traceItemStyle}>
                <div style={traceHeaderStyle}>
                  <h5 style={traceTitleStyle}>{item.gateName}</h5>
                  <StatusBadge status={item.status} />
                </div>
                <p style={bodyTextStyle}>{item.whyItMatters}</p>
              </article>
            ))}
          </div>
        </section>
      </HarnessSubsection>

      <section style={{ marginBottom: "16px" }}>
        <h3 style={subheadingStyle}>Assay Examples</h3>
        <div style={chipWrapStyle}>
          {harness.assayExamples.map((assay) => (
            <span key={assay} style={chipStyle}>
              {assay}
            </span>
          ))}
        </div>
      </section>

      <div style={twoColumnStyle}>
        <section>
          <h3 style={subheadingStyle}>Controls Required</h3>
          <ul style={listStyle}>
            {harness.controlsRequired.map((control) => (
              <li key={control}>{control}</li>
            ))}
          </ul>
        </section>

        <section>
          <h3 style={subheadingStyle}>Failure Criteria</h3>
          <ul style={listStyle}>
            {harness.failureCriteria.map((criterion) => (
              <li key={criterion}>{criterion}</li>
            ))}
          </ul>
        </section>
      </div>

      <section style={decisionStripStyle}>
        <div>
          <h3 style={{ ...subheadingStyle, marginBottom: "4px" }}>
            Decision Options
          </h3>
          <p style={bodyTextStyle}>
            Current calculated decision: {decisionResult.decision}
          </p>
        </div>
        <div style={chipWrapStyle}>
          {harness.decisionOptions.map((option) => (
            <span key={option} style={decisionOptionStyle}>
              {option}
            </span>
          ))}
        </div>
      </section>
      </div>
    </section>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: "9px" }}>
      <div style={smallLabelStyle}>{label}</div>
      <p style={bodyTextStyle}>{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: HarnessGateStatus }) {
  return (
    <span
      style={{
        ...STATUS_STYLES[status],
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

function DecisionBadge({ decision }: { decision: VimanaDecision }) {
  return (
    <span
      style={{
        ...DECISION_STYLES[decision],
        display: "inline-flex",
        alignItems: "center",
        border: "1px solid",
        borderRadius: "999px",
        fontSize: "13px",
        fontWeight: 850,
        lineHeight: 1.2,
        padding: "6px 10px",
      }}
    >
      {decision}
    </span>
  );
}

function HarnessSubsection({
  children,
  description,
  expanded,
  id,
  onToggle,
  title,
}: {
  children: ReactNode;
  description: string;
  expanded: boolean;
  id: MaterialsWorkspaceSectionId;
  onToggle?: (id: MaterialsWorkspaceSectionId) => void;
  title: string;
}) {
  const contentId = `${id}-content`;

  return (
    <section id={id} style={subsectionShellStyle}>
      <div style={subsectionHeaderStyle}>
        <div>
          <h3 style={subheadingStyle}>{title}</h3>
          <p style={bodyTextStyle}>{description}</p>
        </div>
        <button
          aria-controls={contentId}
          aria-expanded={expanded}
          aria-label={`${expanded ? "Collapse" : "Expand"} ${title}`}
          onClick={() => onToggle?.(id)}
          style={collapseButtonStyle}
          type="button"
        >
          {expanded ? "Hide" : "Show"}
        </button>
      </div>
      <div id={contentId} style={{ display: expanded ? "block" : "none" }}>
        {children}
      </div>
    </section>
  );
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

const cardStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const cardTitleStyle: CSSProperties = {
  margin: "0 0 9px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const collapseButtonStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  background: "#ffffff",
  color: "#334155",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 850,
  padding: "8px 10px",
};

const chipStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #cbd5e1",
  borderRadius: "999px",
  background: "#ffffff",
  color: "#334155",
  fontSize: "12px",
  fontWeight: 700,
  lineHeight: 1.25,
  padding: "4px 8px",
};

const chipWrapStyle: CSSProperties = {
  display: "flex",
  gap: "7px",
  flexWrap: "wrap",
};

const decisionDefaultStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #cbd5e1",
  borderRadius: "999px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "13px",
  fontWeight: 850,
  lineHeight: 1.2,
  padding: "6px 10px",
};

const decisionEngineStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  background: "#fbfdff",
  marginBottom: "14px",
  padding: "14px",
};

const decisionHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
};

const decisionOptionStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #bfdbfe",
  borderRadius: "999px",
  background: "#eff6ff",
  color: "#1d4ed8",
  fontSize: "12px",
  fontWeight: 800,
  lineHeight: 1.2,
  padding: "4px 9px",
};

const decisionStripStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  marginTop: "16px",
  padding: "12px",
};

const gateCardStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  background: "#ffffff",
  color: "inherit",
  padding: "13px",
  textAlign: "left",
  width: "100%",
};

const gridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
  gap: "12px",
};

const headerActionStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  flexWrap: "wrap",
};

const inactiveStatusButtonStyle: CSSProperties = {
  background: "#ffffff",
  borderColor: "#cbd5e1",
  color: "#334155",
};

const listStyle: CSSProperties = {
  margin: 0,
  paddingLeft: "20px",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const panelStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  padding: "18px 20px",
};

const ruleBoxStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const resetButtonStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  background: "#ffffff",
  color: "#334155",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 800,
  padding: "8px 10px",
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
  marginBottom: "4px",
  textTransform: "uppercase",
};

const subheadingStyle: CSSProperties = {
  margin: "0 0 10px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const statusButtonStyle: CSSProperties = {
  border: "1px solid",
  borderRadius: "999px",
  cursor: "pointer",
  fontSize: "12px",
  fontWeight: 800,
  lineHeight: 1.2,
  padding: "5px 9px",
};

const subsectionHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "12px",
};

const subsectionShellStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  marginBottom: "16px",
  padding: "12px",
};

const traceHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "10px",
  flexWrap: "wrap",
  marginBottom: "6px",
};

const traceItemStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "10px",
};

const traceTitleStyle: CSSProperties = {
  margin: 0,
  color: "#1f2937",
  fontSize: "14px",
  lineHeight: 1.3,
};

const twoColumnStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
  gap: "16px",
};

const warningBoxStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};
