import { useState, type CSSProperties } from "react";
import {
  formatEvidenceStatus,
  formatEvidenceValue,
  type ImportedEvidenceEntry,
} from "./evidenceJsonModel";
import { buildEvidenceGateReviews } from "./evidenceGateReviewModel";
import {
  buildGateEvidenceQualitySummaries,
  type EvidenceQualityReview,
} from "./evidenceQualityRubricModel";
import { getVimanaCheckpointDisplayName } from "./vimanaHarnessModel";

export function EvidenceToGateReviewPanel({
  evidenceQualityReviews = [],
  importedEntries = [],
  onReviewerNotesChange,
  reviewerNotes,
}: {
  evidenceQualityReviews?: EvidenceQualityReview[];
  importedEntries?: ImportedEvidenceEntry[];
  onReviewerNotesChange?: (notes: Record<string, string>) => void;
  reviewerNotes?: Record<string, string>;
}) {
  const reviews = buildEvidenceGateReviews(importedEntries);
  const qualitySummaries = buildGateEvidenceQualitySummaries(
    importedEntries,
    evidenceQualityReviews,
  );
  const [internalReviewerNotes, setInternalReviewerNotes] = useState<
    Record<string, string>
  >({});
  const activeReviewerNotes = reviewerNotes ?? internalReviewerNotes;

  function updateReviewerNotes(notes: Record<string, string>) {
    setInternalReviewerNotes(notes);
    onReviewerNotesChange?.(notes);
  }

  return (
    <section aria-labelledby="evidence-gate-review-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="evidence-gate-review-title" style={sectionTitleStyle}>
            Evidence-to-Checkpoint Review
          </h2>
          <p style={bodyTextStyle}>
            Imported or placeholder evidence can be reviewed against the Vimana
            validation checkpoints here. Evidence review is not validation, and
            checkpoint status changes remain manual.
          </p>
        </div>
        <span style={statusBadgeStyle}>Review only</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Human review required</h3>
        <p style={bodyTextStyle}>
          Human review is required before any validation status is changed.
          Imported evidence is user-supplied and unverified.
        </p>
      </section>

      <div style={gateGridStyle}>
        {reviews.map((review) => {
          const noteId = getReviewNoteId(review.gateName);
          const qualitySummary = qualitySummaries.find(
            (summary) => summary.gateName === review.gateName,
          );
          const checkpointName = getVimanaCheckpointDisplayName(review.gateName);

          return (
            <article key={review.gateName} style={gateCardStyle}>
              <div style={gateCardHeaderStyle}>
                <div>
                  <h3 style={cardTitleStyle}>{checkpointName}</h3>
                  <p style={cardTextStyle}>{review.missingEvidenceWarning}</p>
                </div>
                <span style={getReviewStatusStyle(review.suggestedReviewStatus)}>
                  {review.suggestedReviewStatus}
                </span>
              </div>

              <DetailLine
                label="Evidence status summary"
                value={review.evidenceStatusSummary.join("; ")}
              />
              <div style={qualitySummaryStyle}>
                <DetailLine
                  label="Linked evidence entries"
                  value={String(qualitySummary?.linkedEvidenceCount ?? 0)}
                />
                <DetailLine
                  label="Quality reviewed"
                  value={String(qualitySummary?.reviewedCount ?? 0)}
                />
                <DetailLine
                  label="Usable for planning"
                  value={String(qualitySummary?.usableForPlanningCount ?? 0)}
                />
                <DetailLine
                  label="Insufficient / conflicting / rejected"
                  value={String(
                    qualitySummary?.insufficientConflictingRejected ?? 0,
                  )}
                />
                <p style={cardTextStyle}>
                  {qualitySummary?.missingQualityReviewWarning ??
                    "No quality review summary available."}
                </p>
              </div>

              <div style={{ marginBottom: "12px" }}>
                <div style={smallLabelStyle}>Required evidence checklist</div>
                <ul style={listStyle}>
                  {review.requiredEvidenceChecklist.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div style={{ marginBottom: "12px" }}>
                <div style={smallLabelStyle}>Linked evidence entries</div>
                {review.linkedEvidenceEntries.length === 0 ? (
                  <p style={emptyStateStyle}>
                    No evidence supplied for this checkpoint.
                  </p>
                ) : (
                  <div style={linkedEvidenceGridStyle}>
                    {review.linkedEvidenceEntries.map((entry, index) => (
                      <section
                        key={`${formatEvidenceValue(entry.evidenceId)}-${index}`}
                        style={linkedEvidenceStyle}
                      >
                        <div style={linkedEvidenceHeaderStyle}>
                          <h4 style={linkedEvidenceTitleStyle}>
                            {formatEvidenceValue(entry.title)}
                          </h4>
                          <span style={statusBadgeStyle}>
                            {formatEvidenceStatus(entry.evidenceStatus)}
                          </span>
                        </div>
                        <DetailLine
                          label="Evidence type"
                          value={formatEvidenceValue(entry.evidenceType)}
                        />
                        <DetailLine
                          label="Source / citation placeholder"
                          value={formatEvidenceValue(
                            entry.sourceCitationPlaceholder,
                          )}
                        />
                        <DetailLine
                          label="Limitations"
                          value={formatEvidenceValue(entry.limitations)}
                        />
                        <p style={provenanceStyle}>User-supplied / unverified.</p>
                      </section>
                    ))}
                  </div>
                )}
              </div>

              <label style={inputLabelStyle} htmlFor={noteId}>
                Reviewer note
              </label>
              <textarea
                aria-label={`Reviewer note for ${checkpointName}`}
                id={noteId}
                onChange={(event) =>
                  updateReviewerNotes({
                    ...activeReviewerNotes,
                    [review.gateName]: event.target.value,
                  })
                }
                placeholder="Optional human reviewer note. This does not change validation status."
                style={noteTextAreaStyle}
                value={activeReviewerNotes[review.gateName] ?? ""}
              />
            </article>
          );
        })}
      </div>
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

function getReviewStatusStyle(status: string): CSSProperties {
  const base: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    border: "1px solid",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 850,
    lineHeight: 1.2,
    padding: "5px 9px",
    whiteSpace: "nowrap",
  };

  if (status === "Evidence ready for human review") {
    return {
      ...base,
      background: "#dcfce7",
      borderColor: "#86efac",
      color: "#166534",
    };
  }

  if (status === "Evidence conflicting") {
    return {
      ...base,
      background: "#fee2e2",
      borderColor: "#fca5a5",
      color: "#991b1b",
    };
  }

  if (status === "Evidence incomplete") {
    return {
      ...base,
      background: "#fef3c7",
      borderColor: "#fcd34d",
      color: "#92400e",
    };
  }

  return {
    ...base,
    background: "#f8fafc",
    borderColor: "#cbd5e1",
    color: "#475569",
  };
}

function getReviewNoteId(gateName: string): string {
  return `review-note-${gateName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const cardTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
};

const cardTitleStyle: CSSProperties = {
  margin: "0 0 6px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const emptyStateStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
  margin: 0,
  padding: "10px",
};

const gateCardHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "12px",
};

const gateCardStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "14px",
};

const gateGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "12px",
  marginTop: "16px",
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
  display: "block",
  color: "#1f2937",
  fontSize: "13px",
  fontWeight: 850,
  lineHeight: 1.3,
  marginBottom: "6px",
};

const linkedEvidenceGridStyle: CSSProperties = {
  display: "grid",
  gap: "10px",
};

const linkedEvidenceHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "10px",
  flexWrap: "wrap",
  marginBottom: "8px",
};

const linkedEvidenceStyle: CSSProperties = {
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "11px",
};

const linkedEvidenceTitleStyle: CSSProperties = {
  margin: 0,
  color: "#1f2937",
  fontSize: "14px",
  lineHeight: 1.3,
};

const listStyle: CSSProperties = {
  margin: 0,
  paddingLeft: "20px",
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.5,
};

const noteTextAreaStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  color: "#1f2937",
  fontSize: "13px",
  lineHeight: 1.45,
  minHeight: "76px",
  padding: "10px",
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

const provenanceStyle: CSSProperties = {
  borderTop: "1px solid #dbe4ef",
  color: "#475569",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.3,
  margin: "10px 0 0",
  paddingTop: "9px",
  textTransform: "uppercase",
};

const qualitySummaryStyle: CSSProperties = {
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  background: "#f8fafc",
  marginBottom: "12px",
  padding: "10px",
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

const warningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};
