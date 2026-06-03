import { type CSSProperties } from "react";
import {
  formatEvidenceValue,
  type ImportedEvidenceEntry,
} from "./evidenceJsonModel";
import type { ReferenceEntry } from "./referenceRegistryModel";
import {
  evidenceQualityReviewStatusValues,
  getEvidenceQualitySummary,
  getEvidenceQualityWarnings,
  normalizeEvidenceQualityReviews,
  qualityRatingValues,
  relevanceRatingValues,
  reportingRatingValues,
  translationCautionValues,
  updateEvidenceQualityReview,
  type EvidenceQualityReview,
  type EvidenceQualityReviewStatus,
  type QualityRating,
  type RelevanceRating,
  type ReportingRating,
  type TranslationCaution,
} from "./evidenceQualityRubricModel";

export function EvidenceQualityRubricPanel({
  importedEntries = [],
  onQualityReviewsChange,
  qualityReviews = [],
  referenceEntries = [],
}: {
  importedEntries?: ImportedEvidenceEntry[];
  onQualityReviewsChange: (reviews: EvidenceQualityReview[]) => void;
  qualityReviews?: EvidenceQualityReview[];
  referenceEntries?: ReferenceEntry[];
}) {
  const activeReviews = normalizeEvidenceQualityReviews(
    importedEntries,
    qualityReviews,
  );
  const summary = getEvidenceQualitySummary(importedEntries, activeReviews);

  function handleReviewChange(updatedReview: EvidenceQualityReview) {
    onQualityReviewsChange(
      updateEvidenceQualityReview(activeReviews, updatedReview),
    );
  }

  return (
    <section aria-labelledby="evidence-quality-rubric-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="evidence-quality-rubric-title" style={sectionTitleStyle}>
            Evidence Quality Rubric
          </h2>
          <p style={bodyTextStyle}>
            This rubric helps reviewers assess whether supplied evidence is
            relevant, controlled, reproducible, and interpretable. It does not
            validate the candidate or automatically change validation
            checkpoint status.
          </p>
        </div>
        <span style={statusBadgeStyle}>Human-review aid only</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Human Review Required</h3>
        <p style={bodyTextStyle}>
          Rubric scores are reviewer annotations only. They do not create
          validation, regulatory qualification, or clinical evidence.
        </p>
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Rubric Summary</h3>
        <div style={summaryGridStyle}>
          <SummaryLine
            label="Total evidence entries"
            value={String(summary.totalEvidenceEntries)}
          />
          <SummaryLine
            label="Reviewed entries"
            value={String(summary.reviewedEntries)}
          />
          <SummaryLine
            label="Not reviewed entries"
            value={String(summary.notReviewedEntries)}
          />
          <SummaryLine
            label="Insufficient entries"
            value={String(summary.insufficientEntries)}
          />
          <SummaryLine
            label="Usable-for-planning entries"
            value={String(summary.usableForPlanningEntries)}
          />
          <SummaryLine
            label="Conflicting / rejected entries"
            value={String(summary.conflictingOrRejectedEntries)}
          />
          <SummaryLine
            label="Entries missing references"
            value={String(summary.entriesMissingReferences)}
          />
          <SummaryLine
            label="Entries missing comparator support"
            value={String(summary.entriesMissingComparatorSupport)}
          />
          <SummaryLine
            label="Entries missing uncertainty reporting"
            value={String(summary.entriesMissingUncertaintyReporting)}
          />
        </div>
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Evidence Review Cards</h3>
        {importedEntries.length === 0 ? (
          <p style={emptyStateStyle}>No imported evidence available for review.</p>
        ) : (
          <div style={cardGridStyle}>
            {importedEntries.map((entry, index) => {
              const review = activeReviews[index];
              const referenceLabel = getReferenceLabel(
                review.linkedReferenceId,
                referenceEntries,
              );
              const warnings = getEvidenceQualityWarnings(entry, review);

              return (
                <article
                  key={`${formatEvidenceValue(entry.evidenceId)}-${index}`}
                  style={reviewCardStyle}
                >
                  <div style={cardHeaderStyle}>
                    <div>
                      <h4 style={cardTitleStyle}>
                        {formatEvidenceValue(entry.title)}
                      </h4>
                      <p style={cardTextStyle}>
                        {formatEvidenceValue(entry.evidenceType)}
                      </p>
                    </div>
                    <span style={statusBadgeStyle}>
                      {review.overallReviewStatus}
                    </span>
                  </div>

                  <div style={detailGridStyle}>
                    <DetailLine
                      label="Linked gate"
                      value={formatEvidenceValue(entry.linkedValidationGate)}
                    />
                    <DetailLine
                      label="Linked material / ledger"
                      value={formatEvidenceValue(entry.linkedMaterialLedger)}
                    />
                    <DetailLine
                      label="Linked comparator/control"
                      value={formatEvidenceValue(entry.linkedComparatorControl)}
                    />
                    <DetailLine label="Linked reference" value={referenceLabel} />
                  </div>

                  <div style={controlGridStyle}>
                    <SelectField
                      label="Relevance rating"
                      onChange={(value) =>
                        handleReviewChange({
                          ...review,
                          relevanceRating: value as RelevanceRating,
                        })
                      }
                      options={relevanceRatingValues}
                      value={review.relevanceRating}
                    />
                    <SelectField
                      label="Control quality"
                      onChange={(value) =>
                        handleReviewChange({
                          ...review,
                          controlQuality: value as QualityRating,
                        })
                      }
                      options={qualityRatingValues}
                      value={review.controlQuality}
                    />
                    <SelectField
                      label="Assay suitability"
                      onChange={(value) =>
                        handleReviewChange({
                          ...review,
                          assaySuitability: value as QualityRating,
                        })
                      }
                      options={qualityRatingValues}
                      value={review.assaySuitability}
                    />
                    <SelectField
                      label="Uncertainty reporting"
                      onChange={(value) =>
                        handleReviewChange({
                          ...review,
                          uncertaintyReporting: value as ReportingRating,
                        })
                      }
                      options={reportingRatingValues}
                      value={review.uncertaintyReporting}
                    />
                    <SelectField
                      label="Reproducibility support"
                      onChange={(value) =>
                        handleReviewChange({
                          ...review,
                          reproducibilitySupport: value as ReportingRating,
                        })
                      }
                      options={reportingRatingValues}
                      value={review.reproducibilitySupport}
                    />
                    <SelectField
                      label="Comparator support"
                      onChange={(value) =>
                        handleReviewChange({
                          ...review,
                          comparatorSupport: value as ReportingRating,
                        })
                      }
                      options={reportingRatingValues}
                      value={review.comparatorSupport}
                    />
                    <SelectField
                      label="Material-fate relevance"
                      onChange={(value) =>
                        handleReviewChange({
                          ...review,
                          materialFateRelevance: value as RelevanceRating,
                        })
                      }
                      options={relevanceRatingValues}
                      value={review.materialFateRelevance}
                    />
                    <SelectField
                      label="Translation caution"
                      onChange={(value) =>
                        handleReviewChange({
                          ...review,
                          translationCaution: value as TranslationCaution,
                        })
                      }
                      options={translationCautionValues}
                      value={review.translationCaution}
                    />
                    <SelectField
                      label="Overall review status"
                      onChange={(value) =>
                        handleReviewChange({
                          ...review,
                          overallReviewStatus:
                            value as EvidenceQualityReviewStatus,
                        })
                      }
                      options={evidenceQualityReviewStatusValues}
                      value={review.overallReviewStatus}
                    />
                  </div>

                  <div style={linkedInputGridStyle}>
                    <TextField
                      label="Linked reference ID"
                      onChange={(value) =>
                        handleReviewChange({
                          ...review,
                          linkedReferenceId: value,
                        })
                      }
                      value={review.linkedReferenceId ?? ""}
                    />
                    <TextField
                      label="Linked claim ID"
                      onChange={(value) =>
                        handleReviewChange({
                          ...review,
                          linkedClaimId: value,
                        })
                      }
                      value={review.linkedClaimId ?? ""}
                    />
                  </div>

                  <label style={inputLabelStyle}>
                    Reviewer note
                    <textarea
                      aria-label={`Reviewer note for ${formatEvidenceValue(
                        entry.evidenceId,
                      )}`}
                      onChange={(event) =>
                        handleReviewChange({
                          ...review,
                          reviewerNote: event.target.value,
                        })
                      }
                      placeholder="Optional human reviewer annotation. This does not validate evidence or gates."
                      style={noteTextAreaStyle}
                      value={review.reviewerNote ?? ""}
                    />
                  </label>

                  <section style={qualityWarningStyle}>
                    <h5 style={miniHeadingStyle}>Quality Warnings</h5>
                    <ul style={listStyle}>
                      {warnings.map((warning) => (
                        <li key={warning}>{warning}</li>
                      ))}
                    </ul>
                  </section>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </section>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={smallLabelStyle}>{label}</div>
      <p style={cardTextStyle}>{value}</p>
    </div>
  );
}

function SelectField({
  label,
  onChange,
  options,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  options: readonly string[];
  value: string;
}) {
  return (
    <label style={inputLabelStyle}>
      {label}
      <select
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
        style={selectStyle}
        value={value}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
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

function TextField({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <label style={inputLabelStyle}>
      {label}
      <input
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
        style={inputStyle}
        value={value}
      />
    </label>
  );
}

function getReferenceLabel(
  referenceId: string | null,
  referenceEntries: ReferenceEntry[],
): string {
  const normalizedReferenceId =
    referenceId === null || referenceId.trim() === ""
      ? "not supplied"
      : referenceId;
  const reference = referenceEntries.find(
    (entry) => entry.referenceId === normalizedReferenceId,
  );

  return reference === undefined
    ? normalizedReferenceId
    : `${normalizedReferenceId}: ${reference.title ?? "not supplied"}`;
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
  marginBottom: "12px",
};

const cardTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
};

const cardTitleStyle: CSSProperties = {
  margin: "0 0 5px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.35,
};

const controlGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
  gap: "10px",
  marginTop: "12px",
};

const detailGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
  gap: "10px",
};

const emptyStateStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
  margin: 0,
  padding: "12px",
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
};

const inputStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  color: "#1f2937",
  fontSize: "13px",
  padding: "8px 9px",
};

const linkedInputGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
  gap: "10px",
  marginTop: "12px",
};

const listStyle: CSSProperties = {
  margin: 0,
  paddingLeft: "18px",
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.5,
};

const miniHeadingStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "13px",
  lineHeight: 1.3,
};

const noteTextAreaStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  color: "#1f2937",
  fontFamily: "inherit",
  fontSize: "13px",
  lineHeight: 1.45,
  minHeight: "70px",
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

const qualityWarningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  marginTop: "12px",
  padding: "10px",
};

const reviewCardStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "14px",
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
  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
  gap: "12px",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const warningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};
