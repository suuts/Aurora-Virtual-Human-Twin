import type { CSSProperties } from "react";
import { auroraTokens } from "./VisualTokens";

export function StatusSelect<Value extends string>({
  ariaLabel,
  onChange,
  options,
  value,
}: {
  ariaLabel: string;
  onChange: (value: Value) => void;
  options: readonly Value[];
  value: Value;
}) {
  return (
    <select
      aria-label={ariaLabel}
      onChange={(event) => onChange(event.target.value as Value)}
      style={selectStyle}
      value={value}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

const selectStyle: CSSProperties = {
  border: `1px solid ${auroraTokens.border}`,
  borderRadius: "8px",
  background: auroraTokens.cardBackground,
  color: auroraTokens.text,
  fontSize: "13px",
  padding: "8px 9px",
  width: "100%",
};
