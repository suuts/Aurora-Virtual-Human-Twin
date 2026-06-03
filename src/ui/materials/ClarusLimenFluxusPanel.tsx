import type { CSSProperties } from "react";
import {
  clarusLimenFluxusRules,
  type RuleSet,
} from "../materialsAtlasModel";

export function ClarusLimenFluxusPanel({
  onSelectRule,
  selectedRule,
}: {
  onSelectRule: (ruleId: RuleSet["id"]) => void;
  selectedRule: RuleSet;
}) {
  return (
    <>
      <p style={{ ...bodyTextStyle, marginBottom: "10px" }}>
        Optional Aurora vocabulary glossary. Clarus = Identity / definition;
        Limen = Boundary / failure threshold; Fluxus = Fate / recovery pathway.
        These labels support review organization and do not replace assays,
        evidence, or validation checkpoints.
      </p>
      <div
        role="group"
        aria-label="Clarus Limen Fluxus filter"
        style={filterGroupStyle}
      >
        {clarusLimenFluxusRules.map((rule) => {
          const selected = rule.id === selectedRule.id;

          return (
            <button
              key={rule.id}
              aria-pressed={selected}
              onClick={() => onSelectRule(rule.id)}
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
    </>
  );
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const filterButtonStyle: CSSProperties = {
  border: "1px solid",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "14px",
  fontWeight: 750,
  padding: "8px 12px",
};

const filterGroupStyle: CSSProperties = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  marginBottom: "12px",
};

const listStyle: CSSProperties = {
  margin: 0,
  paddingLeft: "20px",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const ruleCardStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};
