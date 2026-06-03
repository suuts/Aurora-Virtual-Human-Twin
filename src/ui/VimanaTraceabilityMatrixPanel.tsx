import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import type { ClaimEntry } from "./claimsLedgerModel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import type { EvidenceQualityReview } from "./evidenceQualityRubricModel";
import type { NanocarrierParameterPack } from "./nanocarriers/nanocarrierParameterPackModel";
import type { ReferenceEntry } from "./referenceRegistryModel";
import { getVimanaCheckpointDisplayName } from "./vimanaHarnessModel";
import type { VimanaArchitectureElementId } from "./vimanaArchitectureMapModel";
import {
  buildVimanaTraceabilityMatrix,
  filterVimanaTraceabilityRows,
  getVimanaTraceabilityGaps,
  updateTraceabilityReviewerNote,
  vimanaTraceabilityFilterOptions,
  type VimanaTraceabilityFilter,
  type VimanaTraceabilityRow,
} from "./vimanaTraceabilityModel";

export function VimanaTraceabilityMatrixPanel({
  claimEntries,
  evidenceEntries,
  evidenceQualityReviews,
  onReviewerNotesChange,
  onSelectedLayerIdChange,
  parameterPackEntries = [],
  referenceEntries,
  reviewerNotes,
  selectedLayerId,
}: {
  claimEntries: ClaimEntry[];
  evidenceEntries: ImportedEvidenceEntry[];
  evidenceQualityReviews: EvidenceQualityReview[];
  onReviewerNotesChange: (notes: Record<string, string>) => void;
  onSelectedLayerIdChange?: (id: VimanaArchitectureElementId) => void;
  parameterPackEntries?: NanocarrierParameterPack[];
  referenceEntries: ReferenceEntry[];
  reviewerNotes: Record<string, string>;
  selectedLayerId?: VimanaArchitectureElementId;
}) {
  const [filter, setFilter] = useState<VimanaTraceabilityFilter>("All");
  const [internalSelectedLayerId, setInternalSelectedLayerId] =
    useState<VimanaArchitectureElementId>("bpmo-core");
  const currentSelectedLayerId = selectedLayerId ?? internalSelectedLayerId;
  const matrix = useMemo(
    () =>
      buildVimanaTraceabilityMatrix({
        claimEntries,
        evidenceEntries,
        evidenceQualityReviews,
        parameterPackEntries,
        referenceEntries,
        reviewerNotes,
      }),
    [
      claimEntries,
      evidenceEntries,
      evidenceQualityReviews,
      parameterPackEntries,
      referenceEntries,
      reviewerNotes,
    ],
  );
  const filteredRows = filterVimanaTraceabilityRows(matrix.rows, filter);
  const selectedRow =
    matrix.rows.find((row) => row.layerId === currentSelectedLayerId) ??
    matrix.rows[0];

  function updateSelectedLayer(id: VimanaArchitectureElementId) {
    setInternalSelectedLayerId(id);
    onSelectedLayerIdChange?.(id);
  }

  function updateReviewerNote(layerId: VimanaArchitectureElementId, note: string) {
    onReviewerNotesChange(
      updateTraceabilityReviewerNote(reviewerNotes, layerId, note),
    );
  }

  return (
    <section aria-labelledby="vimana-traceability-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="vimana-traceability-title" style={sectionTitleStyle}>
            Vimana Traceability Matrix
          </h2>
          <p style={bodyTextStyle}>
            Connect each theoretical architecture layer to gates, ledgers,
            controls, evidence placeholders, references, claims, and review
            status.
          </p>
        </div>
        <span style={statusBadgeStyle}>planning / traceability only</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Why this matters</h3>
        <p style={bodyTextStyle}>{matrix.warning}</p>
      </section>

      <div
        aria-label="Traceability matrix filters"
        role="group"
        style={filterWrapStyle}
      >
        {vimanaTraceabilityFilterOptions.map((option) => {
          const selected = filter === option;

          return (
            <button
              key={option}
              aria-pressed={selected}
              onClick={() => setFilter(option)}
              style={{
                ...filterButtonStyle,
                background: selected ? "#eff6ff" : "#ffffff",
                borderColor: selected ? "#2563eb" : "#cbd5e1",
                color: selected ? "#1d4ed8" : "#334155",
              }}
              type="button"
            >
              {option}
            </button>
          );
        })}
      </div>

      <TraceabilityGapsSummary rows={matrix.rows} />

      <section style={{ marginTop: "14px" }}>
        <h3 style={subheadingStyle}>Traceability Rows</h3>
        <div style={tableScrollStyle}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <HeaderCell>Architecture layer</HeaderCell>
                <HeaderCell>Linked gate</HeaderCell>
                <HeaderCell>Material ledger</HeaderCell>
                <HeaderCell>Claim IDs</HeaderCell>
                <HeaderCell>Evidence IDs</HeaderCell>
                <HeaderCell>Parameter packs</HeaderCell>
                <HeaderCell>Reference IDs</HeaderCell>
                <HeaderCell>Controls</HeaderCell>
                <HeaderCell>Assays / readouts</HeaderCell>
                <HeaderCell>Evidence status</HeaderCell>
                <HeaderCell>Review status</HeaderCell>
                <HeaderCell>Risk status</HeaderCell>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => {
                const selected = row.layerId === selectedRow.layerId;

                return (
                  <tr
                    key={row.layerId}
                    onClick={() => updateSelectedLayer(row.layerId)}
                    style={{
                      ...rowStyle,
                      background: selected ? "#eff6ff" : "#ffffff",
                      boxShadow: selected ? "inset 4px 0 0 #2563eb" : "none",
                    }}
                  >
                    <BodyCell>
                      <button
                        aria-label={`Select ${row.architectureLayer} traceability row`}
                        onClick={(event) => {
                          event.stopPropagation();
                          updateSelectedLayer(row.layerId);
                        }}
                        style={rowButtonStyle}
                        type="button"
                      >
                        {row.architectureLayer}
                      </button>
                    </BodyCell>
                    <BodyCell>
                      {getVimanaCheckpointDisplayName(row.linkedGen7Gate)}
                    </BodyCell>
                    <BodyCell>{row.linkedMaterialLedger}</BodyCell>
                    <BodyCell>{formatList(row.linkedClaimIds)}</BodyCell>
                    <BodyCell>{formatList(row.linkedEvidenceIds)}</BodyCell>
                    <BodyCell>
                      {formatList(row.linkedParameterPackIds)}
                      <br />
                      {row.parameterPackCoverageStatus}
                    </BodyCell>
                    <BodyCell>{formatList(row.linkedReferenceIds)}</BodyCell>
                    <BodyCell>{formatList(row.requiredControls)}</BodyCell>
                    <BodyCell>{formatList(row.requiredAssaysReadouts)}</BodyCell>
                    <BodyCell>{row.currentEvidenceStatus}</BodyCell>
                    <BodyCell>{row.currentReviewStatus}</BodyCell>
                    <BodyCell>{row.currentRiskStatus}</BodyCell>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredRows.length === 0 ? (
          <p style={emptyStateStyle}>No rows match the selected filter.</p>
        ) : null}
      </section>

      <RowDetailCard
        onReviewerNoteChange={updateReviewerNote}
        row={selectedRow}
      />
    </section>
  );
}

function TraceabilityGapsSummary({ rows }: { rows: VimanaTraceabilityRow[] }) {
  const gaps = getVimanaTraceabilityGaps(rows);

  return (
    <section style={gapSummaryStyle}>
      <h3 style={subheadingStyle}>Traceability Gaps</h3>
      <div style={gapGridStyle}>
        <GapCell
          label="Layers with no linked evidence"
          values={gaps.layersWithNoLinkedEvidence}
        />
        <GapCell
          label="Layers with no linked references"
          values={gaps.layersWithNoLinkedReferences}
        />
        <GapCell
          label="Layers with no parameter-pack support"
          values={gaps.layersWithNoParameterPackSupport}
        />
        <GapCell
          label="Layers with no required controls mapped"
          values={gaps.layersWithNoRequiredControlsMapped}
        />
        <GapCell
          label="Layers with claims but no evidence"
          values={gaps.claimsButNoEvidence}
        />
        <GapCell
          label="Layers with evidence but no human review"
          values={gaps.evidenceButNoHumanReview}
        />
        <GapCell
          label="Checkpoint 5 material-fate rows missing mass-balance evidence"
          values={gaps.layersLinkedToGate5MissingMassBalanceEvidence}
        />
      </div>
    </section>
  );
}

function RowDetailCard({
  onReviewerNoteChange,
  row,
}: {
  onReviewerNoteChange: (
    layerId: VimanaArchitectureElementId,
    note: string,
  ) => void;
  row: VimanaTraceabilityRow;
}) {
  return (
    <section style={detailCardStyle}>
      <div style={detailHeaderStyle}>
        <div>
          <h3 style={detailTitleStyle}>{row.architectureLayer}</h3>
          <p style={bodyTextStyle}>{row.intendedRole}</p>
        </div>
        <span style={statusBadgeStyle}>{row.currentRiskStatus}</span>
      </div>

      <div style={detailGridStyle}>
        <DetailCell
          label="Linked checkpoint"
          value={getVimanaCheckpointDisplayName(row.linkedGen7Gate)}
        />
        <DetailCell label="Linked material ledger" value={row.linkedMaterialLedger} />
        <DetailCell
          label="Major failure modes"
          value={formatList(row.majorFailureModes)}
        />
        <DetailCell
          label="Required controls"
          value={formatList(row.requiredControls)}
        />
        <DetailCell
          label="Required assays"
          value={formatList(row.requiredAssaysReadouts)}
        />
        <DetailCell
          label="Parameter-pack coverage"
          value={`${formatList(row.linkedParameterPackIds)}; ${row.parameterPackCoverageStatus}`}
        />
        <DetailCell
          label="Missing evidence warnings"
          value={formatList(row.missingEvidenceWarnings)}
        />
        <DetailCell
          label="Missing reference warnings"
          value={formatList(row.missingReferenceWarnings)}
        />
        <DetailCell
          label="Claims needing review"
          value={formatList(row.linkedClaimIds)}
        />
      </div>

      <label htmlFor={`traceability-note-${row.layerId}`} style={inputLabelStyle}>
        Reviewer note
      </label>
      <textarea
        id={`traceability-note-${row.layerId}`}
        onChange={(event) =>
          onReviewerNoteChange(row.layerId, event.target.value)
        }
        placeholder="Add a planning note for this architecture layer. Notes are not evidence or validation."
        style={textAreaStyle}
        value={row.reviewerNote}
      />
    </section>
  );
}

function HeaderCell({ children }: { children: string }) {
  return <th style={headerCellStyle}>{children}</th>;
}

function BodyCell({ children }: { children: ReactNode }) {
  return <td style={bodyCellStyle}>{children}</td>;
}

function GapCell({ label, values }: { label: string; values: string[] }) {
  return (
    <div style={gapCellStyle}>
      <div style={smallLabelStyle}>{label}</div>
      <p style={bodyTextStyle}>{formatList(values)}</p>
    </div>
  );
}

function DetailCell({ label, value }: { label: string; value: string }) {
  return (
    <div style={detailCellStyle}>
      <div style={smallLabelStyle}>{label}</div>
      <p style={bodyTextStyle}>{value}</p>
    </div>
  );
}

function formatList(values: string[]): string {
  return values.length > 0 ? values.join("; ") : "None";
}

const bodyCellStyle: CSSProperties = {
  borderTop: "1px solid #e5eaf0",
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
  minWidth: "180px",
  padding: "10px",
  verticalAlign: "top",
};

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const detailCardStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  background: "#ffffff",
  boxShadow: "0 8px 18px rgba(15, 23, 42, 0.06)",
  marginTop: "16px",
  padding: "14px",
};

const detailCellStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "10px",
};

const detailGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "10px",
  marginBottom: "14px",
};

const detailHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "12px",
};

const detailTitleStyle: CSSProperties = {
  margin: "0 0 6px",
  color: "#1f2937",
  fontSize: "17px",
  lineHeight: 1.3,
};

const emptyStateStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
  margin: "10px 0 0",
  padding: "10px",
};

const filterButtonStyle: CSSProperties = {
  border: "1px solid",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 800,
  padding: "8px 10px",
};

const filterWrapStyle: CSSProperties = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  marginTop: "14px",
};

const gapCellStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "10px",
};

const gapGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
  gap: "10px",
};

const gapSummaryStyle: CSSProperties = {
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  background: "#f8fafc",
  marginTop: "14px",
  padding: "12px",
};

const headerCellStyle: CSSProperties = {
  background: "#f8fafc",
  borderBottom: "1px solid #cbd5e1",
  color: "#1f2937",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.25,
  minWidth: "180px",
  padding: "10px",
  textAlign: "left",
  verticalAlign: "bottom",
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "14px",
  flexWrap: "wrap",
  marginBottom: "14px",
};

const inputLabelStyle: CSSProperties = {
  display: "block",
  color: "#1f2937",
  fontSize: "14px",
  fontWeight: 850,
  lineHeight: 1.3,
  marginBottom: "6px",
};

const panelStyle: CSSProperties = {
  display: "grid",
  gap: "14px",
};

const rowButtonStyle: CSSProperties = {
  border: "0",
  background: "transparent",
  color: "#1d4ed8",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 850,
  lineHeight: 1.3,
  padding: 0,
  textAlign: "left",
};

const rowStyle: CSSProperties = {
  cursor: "pointer",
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
  padding: "5px 9px",
};

const subheadingStyle: CSSProperties = {
  margin: "0 0 10px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const tableScrollStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  overflowX: "auto",
};

const tableStyle: CSSProperties = {
  borderCollapse: "collapse",
  minWidth: "1420px",
  width: "100%",
};

const textAreaStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  color: "#1f2937",
  fontSize: "13px",
  lineHeight: 1.45,
  minHeight: "86px",
  padding: "10px",
  resize: "vertical",
  width: "100%",
};

const warningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};
