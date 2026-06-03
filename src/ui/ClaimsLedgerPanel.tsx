import { type CSSProperties, useState } from "react";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import type { ReferenceEntry } from "./referenceRegistryModel";
import {
  getClaimEvidenceQualitySummary,
  type EvidenceQualityReview,
} from "./evidenceQualityRubricModel";
import {
  claimFilterOptions,
  claimSupportStatusValues,
  filterClaimEntries,
  formatClaimValue,
  getClaimAuditDetail,
  getClaimLedgerSummary,
  updateClaimReviewerNote,
  updateClaimSupportStatus,
  type ClaimEntry,
  type ClaimFilter,
  type ClaimSupportStatus,
} from "./claimsLedgerModel";

export function ClaimsLedgerPanel({
  claimEntries,
  evidenceEntries = [],
  evidenceQualityReviews = [],
  onClaimEntriesChange,
  referenceEntries = [],
}: {
  claimEntries: ClaimEntry[];
  evidenceEntries?: ImportedEvidenceEntry[];
  evidenceQualityReviews?: EvidenceQualityReview[];
  onClaimEntriesChange: (entries: ClaimEntry[]) => void;
  referenceEntries?: ReferenceEntry[];
}) {
  const [selectedFilter, setSelectedFilter] = useState<ClaimFilter>("All");
  const summary = getClaimLedgerSummary(claimEntries);
  const filteredClaims = filterClaimEntries(claimEntries, selectedFilter);

  function handleStatusChange(claimId: string, status: ClaimSupportStatus) {
    onClaimEntriesChange(updateClaimSupportStatus(claimEntries, claimId, status));
  }

  function handleReviewerNoteChange(claimId: string, note: string) {
    onClaimEntriesChange(updateClaimReviewerNote(claimEntries, claimId, note));
  }

  return (
    <section aria-labelledby="claims-ledger-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="claims-ledger-title" style={sectionTitleStyle}>
            Claims Ledger / Unsupported-Claim Audit
          </h2>
          <p style={bodyTextStyle}>
            The claims ledger tracks what the project is saying, what evidence
            would be required, and whether the statement is currently
            conceptual, unsupported, user-supplied, evidence-linked, or
            reviewed.
          </p>
        </div>
        <span style={statusBadgeStyle}>Planning statements only</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Claim promotion warning</h3>
        <p style={bodyTextStyle}>
          Claims should not be promoted from conceptual planning to supported
          status without human review of evidence quality, controls, relevance,
          and limitations.
        </p>
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Unsupported Claims Summary</h3>
        <div style={summaryGridStyle}>
          <SummaryLine label="Total claims" value={String(summary.totalClaims)} />
          <SummaryLine
            label="Conceptual-only claims"
            value={String(summary.conceptualOnlyClaims)}
          />
          <SummaryLine
            label="Unsupported claims"
            value={String(summary.unsupportedClaims)}
          />
          <SummaryLine
            label="Evidence-linked / unreviewed"
            value={String(summary.evidenceLinkedUnreviewedClaims)}
          />
          <SummaryLine
            label="Reviewed claims"
            value={String(summary.reviewedClaims)}
          />
          <SummaryLine
            label="Conflicting or rejected"
            value={String(summary.conflictingOrRejectedClaims)}
          />
          <SummaryLine
            label="Claims missing references"
            value={formatList(summary.claimsMissingReferences)}
          />
          <SummaryLine
            label="Claims missing evidence"
            value={formatList(summary.claimsMissingEvidence)}
          />
        </div>
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Claim Filters</h3>
        <div role="group" aria-label="Claim filters" style={filterWrapStyle}>
          {claimFilterOptions.map((filter) => {
            const selected = filter === selectedFilter;

            return (
              <button
                key={filter}
                aria-pressed={selected}
                onClick={() => setSelectedFilter(filter)}
                style={{
                  ...filterButtonStyle,
                  background: selected ? "#eff6ff" : "#ffffff",
                  borderColor: selected ? "#2563eb" : "#cbd5e1",
                  color: selected ? "#1d4ed8" : "#334155",
                }}
                type="button"
              >
                {filter}
              </button>
            );
          })}
        </div>
      </section>

      <section style={{ marginTop: "16px" }}>
        <div style={sectionHeaderStyle}>
          <h3 style={subheadingStyle}>Claim Entries</h3>
          <span style={statusBadgeStyle}>
            References and evidence do not auto-validate claims
          </span>
        </div>
        <div style={cardGridStyle}>
          {filteredClaims.map((entry) => {
            const claimId = formatClaimValue(entry.claimId);
            const detail = getClaimAuditDetail(
              entry,
              evidenceEntries,
              referenceEntries,
            );
            const qualitySummary = getClaimEvidenceQualitySummary(
              entry,
              evidenceQualityReviews,
            );

            return (
              <article key={claimId} style={claimCardStyle}>
                <div style={cardHeaderStyle}>
                  <h4 style={claimTitleStyle}>
                    {formatClaimValue(entry.claimText)}
                  </h4>
                  <span style={statusBadgeStyle}>
                    {entry.currentSupportStatus}
                  </span>
                </div>
                <div style={detailGridStyle}>
                  <DetailLine label="Category" value={entry.claimCategory} />
                  <DetailLine
                    label="Linked material"
                    value={formatClaimValue(entry.linkedMaterialFamily)}
                  />
                  <DetailLine
                    label="Linked gate"
                    value={formatClaimValue(entry.linkedValidationGate)}
                  />
                  <DetailLine
                    label="Linked comparator"
                    value={formatClaimValue(entry.linkedComparatorControl)}
                  />
                  <DetailLine
                    label="Linked evidence count"
                    value={String(detail.evidenceCount)}
                  />
                  <DetailLine
                    label="Linked reference count"
                    value={String(detail.referenceCount)}
                  />
                  <DetailLine
                    label="Evidence quality status summary"
                    value={qualitySummary.qualityStatusSummary.join("; ")}
                  />
                  <DetailLine
                    label="Reviewed / unreviewed linked evidence"
                    value={`${qualitySummary.reviewedEvidenceCount} reviewed; ${qualitySummary.unreviewedEvidenceCount} unreviewed`}
                  />
                </div>
                <DetailLine
                  label="Required evidence"
                  value={formatClaimValue(entry.requiredEvidenceType)}
                />
                <DetailLine
                  label="Caution note"
                  value={formatClaimValue(entry.cautionNote)}
                />
                <p style={supportNoticeStyle}>{detail.supportNotice}</p>
                <p style={supportNoticeStyle}>{qualitySummary.warning}</p>
                <label style={inputLabelStyle}>
                  Current support status
                  <select
                    aria-label={`Current support status for ${claimId}`}
                    onChange={(event) =>
                      handleStatusChange(
                        claimId,
                        event.target.value as ClaimSupportStatus,
                      )
                    }
                    style={selectStyle}
                    value={entry.currentSupportStatus}
                  >
                    {claimSupportStatusValues.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>
                <label style={inputLabelStyle}>
                  Reviewer note
                  <textarea
                    aria-label={`Reviewer note for ${claimId}`}
                    onChange={(event) =>
                      handleReviewerNoteChange(claimId, event.target.value)
                    }
                    placeholder="Optional human reviewer note. Notes do not validate claims."
                    style={noteTextAreaStyle}
                    value={entry.reviewerNote ?? ""}
                  />
                </label>
              </article>
            );
          })}
        </div>
      </section>
    </section>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: "9px" }}>
      <div style={smallLabelStyle}>{label}</div>
      <p style={cardTextStyle}>{value}</p>
    </div>
  );
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={smallLabelStyle}>{label}</div>
      <p style={bodyTextStyle}>{value}</p>
    </div>
  );
}

function formatList(values: string[]): string {
  return values.length > 0 ? values.join("; ") : "None";
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const cardGridStyle: CSSProperties = {
  display: "grid",
  gap: "12px",
};

const cardHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "10px",
};

const cardTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
};

const claimCardStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "14px",
};

const claimTitleStyle: CSSProperties = {
  margin: 0,
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.35,
};

const detailGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "8px 12px",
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
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "14px",
  flexWrap: "wrap",
  marginBottom: "16px",
};

const inputLabelStyle: CSSProperties = {
  display: "grid",
  gap: "6px",
  color: "#1f2937",
  fontSize: "13px",
  fontWeight: 850,
  lineHeight: 1.3,
  marginTop: "10px",
};

const noteTextAreaStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  color: "#1f2937",
  fontFamily: "inherit",
  fontSize: "13px",
  lineHeight: 1.45,
  minHeight: "68px",
  padding: "9px",
  resize: "vertical",
  width: "100%",
};

const panelStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  padding: "18px 20px",
};

const sectionHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "10px",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "18px",
  lineHeight: 1.3,
};

const selectStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  color: "#1f2937",
  fontSize: "13px",
  padding: "8px 9px",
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

const summaryGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "12px",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const supportNoticeStyle: CSSProperties = {
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "13px",
  fontWeight: 750,
  lineHeight: 1.45,
  margin: "10px 0 0",
  padding: "10px",
};

const warningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};
