import { useState, type CSSProperties } from "react";
import {
  generateMarkdownReviewReport,
  reviewReportContentChecklist,
  type ReviewReportSessionInput,
} from "./reviewReportModel";
import { REVIEW_REPORT_LOCAL_DATA_WARNING } from "./localDataPrivacyModel";

export function ReviewReportExportPanel({
  onReportTextChange,
  reportText: controlledReportText,
  session,
}: {
  onReportTextChange?: (text: string) => void;
  reportText?: string;
  session: ReviewReportSessionInput;
}) {
  const [internalReportText, setInternalReportText] = useState("");
  const [message, setMessage] = useState(
    "No Markdown report generated yet. Generated reports are planning documents only.",
  );
  const reportText = controlledReportText ?? internalReportText;

  function updateReportText(nextText: string) {
    if (onReportTextChange !== undefined) {
      onReportTextChange(nextText);
      return;
    }

    setInternalReportText(nextText);
  }

  function generateReport() {
    updateReportText(generateMarkdownReviewReport(session));
    setMessage("Markdown report generated as a planning document only.");
  }

  async function copyReportToClipboard() {
    if (reportText.trim() === "") {
      setMessage("Generate a Markdown report before copying.");
      return;
    }

    if (typeof navigator === "undefined" || !navigator.clipboard) {
      setMessage("Clipboard access is not available in this browser context.");
      return;
    }

    await navigator.clipboard.writeText(reportText);
    setMessage("Markdown report copied to clipboard.");
  }

  function clearReport() {
    updateReportText("");
    setMessage("Generated Markdown report cleared.");
  }

  return (
    <section aria-labelledby="review-report-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="review-report-title" style={sectionTitleStyle}>
            Review Report Export
          </h2>
          <p style={bodyTextStyle}>
            Generate a human-readable Markdown report from the current
            validation-planning session. The report can be shared without raw
            JSON, but it remains a planning document only.
          </p>
        </div>
        <span style={statusBadgeStyle}>Markdown planning report</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Markdown report is not evidence</h3>
        <p style={bodyTextStyle}>
          The exported report is not experimental evidence, clinical
          validation, regulatory qualification, or proof of material
          performance. Imported evidence remains user-supplied and unverified.
        </p>
        <p style={{ ...bodyTextStyle, marginTop: "8px" }}>
          {REVIEW_REPORT_LOCAL_DATA_WARNING}
        </p>
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Report contents</h3>
        <div style={checklistGridStyle}>
          {reviewReportContentChecklist.map((item) => (
            <div key={item} style={checklistItemStyle}>
              <span aria-hidden="true" style={checkMarkStyle}>
                OK
              </span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      <div style={buttonWrapStyle}>
        <button onClick={generateReport} style={buttonStyle} type="button">
          Generate Markdown report
        </button>
        <button onClick={copyReportToClipboard} style={buttonStyle} type="button">
          Copy report to clipboard
        </button>
        <button onClick={clearReport} style={buttonStyle} type="button">
          Clear generated report
        </button>
      </div>

      <p aria-live="polite" style={messageStyle}>
        {message}
      </p>

      <section style={{ marginTop: "16px" }}>
        <label htmlFor="review-report-output" style={inputLabelStyle}>
          Generated Markdown report
        </label>
        <textarea
          id="review-report-output"
          readOnly
          placeholder="Generated Markdown report will appear here."
          style={textAreaStyle}
          value={reportText}
        />
      </section>
    </section>
  );
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const buttonStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  background: "#ffffff",
  color: "#334155",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 800,
  padding: "8px 10px",
};

const buttonWrapStyle: CSSProperties = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  marginTop: "16px",
};

const checkMarkStyle: CSSProperties = {
  color: "#166534",
  fontWeight: 900,
};

const checklistGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
  gap: "10px",
};

const checklistItemStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  gap: "8px",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
  padding: "10px",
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
  fontSize: "14px",
  fontWeight: 850,
  lineHeight: 1.3,
  marginBottom: "6px",
};

const messageStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
  margin: "12px 0 0",
  padding: "10px",
};

const panelStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  padding: "18px 20px",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "18px",
  lineHeight: 1.3,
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

const textAreaStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  color: "#1f2937",
  fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace",
  fontSize: "13px",
  lineHeight: 1.45,
  minHeight: "260px",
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
