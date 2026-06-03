import { useState, type ChangeEvent, type CSSProperties } from "react";
import {
  evaluateVimanaScenario,
  getDefaultVimanaScenarioInputs,
  resetVimanaScenarioInputs,
  updateVimanaScenarioInput,
  vimanaScenarioInputDefinitions,
  type ScenarioSummary,
  type VimanaScenarioInputs,
  type VimanaScenarioInputId,
  type VimanaScenarioInputValue,
} from "./vimanaScenarioModel";

const SUMMARY_STYLES: Record<ScenarioSummary, CSSProperties> = {
  "Low concern": {
    background: "#dcfce7",
    borderColor: "#86efac",
    color: "#166534",
  },
  "Moderate concern": {
    background: "#fef3c7",
    borderColor: "#fcd34d",
    color: "#92400e",
  },
  "High concern": {
    background: "#fee2e2",
    borderColor: "#fca5a5",
    color: "#991b1b",
  },
  "Incomplete / unknown": {
    background: "#f1f5f9",
    borderColor: "#cbd5e1",
    color: "#475569",
  },
};

export function VimanaScenarioBuilderPanel({
  onScenarioInputsChange,
  scenarioInputs,
}: {
  onScenarioInputsChange?: (inputs: VimanaScenarioInputs) => void;
  scenarioInputs?: VimanaScenarioInputs;
}) {
  const [internalScenarioInputs, setInternalScenarioInputs] = useState(() =>
    getDefaultVimanaScenarioInputs(),
  );
  const activeScenarioInputs = scenarioInputs ?? internalScenarioInputs;
  const scenarioResult = evaluateVimanaScenario(activeScenarioInputs);

  function updateScenarioInputs(inputs: VimanaScenarioInputs) {
    setInternalScenarioInputs(inputs);
    onScenarioInputsChange?.(inputs);
  }

  function handleScenarioChange(
    id: VimanaScenarioInputId,
    event: ChangeEvent<HTMLSelectElement>,
  ) {
    const value = event.target.value as VimanaScenarioInputValue;

    updateScenarioInputs(
      updateVimanaScenarioInput(activeScenarioInputs, id, value),
    );
  }

  function resetScenario() {
    updateScenarioInputs(resetVimanaScenarioInputs());
  }

  return (
    <section aria-labelledby="vimana-scenario-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h3 id="vimana-scenario-title" style={sectionTitleStyle}>
            Vimana Scenario Builder
          </h3>
          <p style={bodyTextStyle}>{scenarioResult.caution}</p>
        </div>
        <button
          aria-label="Reset scenario"
          onClick={resetScenario}
          style={resetButtonStyle}
          type="button"
        >
          Reset scenario
        </button>
      </div>

      <section style={summaryStyle}>
        <div>
          <div style={smallLabelStyle}>Hypothetical scenario summary</div>
          <SummaryBadge summary={scenarioResult.summary} />
        </div>
        <p style={{ ...bodyTextStyle, fontWeight: 750 }}>
          This is a synthetic validation-planning interface only. It does not
          validate BPMO–PEtG–ELH, imply material success, or provide clinical,
          dosing, regulatory, or treatment guidance.
        </p>
      </section>

      <section style={{ marginBottom: "16px" }}>
        <h4 style={subheadingStyle}>Hypothetical Inputs</h4>
        <div style={inputGridStyle}>
          {vimanaScenarioInputDefinitions.map((definition) => (
            <label key={definition.id} style={inputCardStyle}>
              <span style={inputLabelStyle}>{definition.label}</span>
              <select
                aria-label={definition.label}
                onChange={(event) => handleScenarioChange(definition.id, event)}
                style={selectStyle}
                value={activeScenarioInputs[definition.id]}
              >
                {definition.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <span style={inputHelpStyle}>{definition.whyItMatters}</span>
            </label>
          ))}
        </div>
      </section>

      <section style={twoColumnStyle}>
        <div style={ruleBoxStyle}>
          <h4 style={subheadingStyle}>Suggested validation focus</h4>
          <ul style={listStyle}>
            {scenarioResult.suggestedValidationFocus.map((focus) => (
              <li key={focus}>{focus}</li>
            ))}
          </ul>
        </div>

        <div style={ruleBoxStyle}>
          <h4 style={subheadingStyle}>Manual checkpoint-status separation</h4>
          <p style={bodyTextStyle}>
            Scenario assumptions do not overwrite Vimana validation checkpoint
            statuses. The checkpoint decision engine remains manually
            controlled.
          </p>
        </div>
      </section>

      <section style={{ ...ruleBoxStyle, marginTop: "14px" }}>
        <h4 style={subheadingStyle}>Scenario Trace</h4>
        <div style={{ display: "grid", gap: "10px" }}>
          {scenarioResult.trace.map((item) => (
            <article key={item.inputLabel} style={traceItemStyle}>
              <div style={traceHeaderStyle}>
                <h5 style={traceTitleStyle}>{item.inputLabel}</h5>
                <span style={traceValueStyle}>{item.selectedValue}</span>
              </div>
              <p style={bodyTextStyle}>{item.whyItMatters}</p>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

function SummaryBadge({ summary }: { summary: ScenarioSummary }) {
  return (
    <span
      style={{
        ...SUMMARY_STYLES[summary],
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
      {summary}
    </span>
  );
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "14px",
};

const inputCardStyle: CSSProperties = {
  display: "grid",
  gap: "7px",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "12px",
};

const inputGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
  gap: "12px",
};

const inputHelpStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "12px",
  lineHeight: 1.45,
};

const inputLabelStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "13px",
  fontWeight: 850,
  lineHeight: 1.25,
};

const listStyle: CSSProperties = {
  margin: 0,
  paddingLeft: "20px",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const panelStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  background: "#fbfdff",
  padding: "16px",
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

const ruleBoxStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "17px",
  lineHeight: 1.3,
};

const selectStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  background: "#ffffff",
  color: "#1f2937",
  fontSize: "14px",
  padding: "8px 10px",
};

const smallLabelStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "11px",
  fontWeight: 850,
  letterSpacing: "0.03em",
  lineHeight: 1.25,
  marginBottom: "5px",
  textTransform: "uppercase",
};

const subheadingStyle: CSSProperties = {
  margin: "0 0 10px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const summaryStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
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

const traceValueStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #cbd5e1",
  borderRadius: "999px",
  background: "#ffffff",
  color: "#334155",
  fontSize: "12px",
  fontWeight: 800,
  lineHeight: 1.2,
  padding: "4px 9px",
};

const twoColumnStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
  gap: "12px",
};
