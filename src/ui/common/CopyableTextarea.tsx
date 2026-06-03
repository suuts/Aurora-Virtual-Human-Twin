import type { CSSProperties } from "react";
import { auroraTokens } from "./VisualTokens";

export function CopyableTextarea({
  id,
  label,
  onChange,
  placeholder,
  readOnly = true,
  value,
}: {
  id: string;
  label: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  value: string;
}) {
  return (
    <section style={{ marginTop: "16px" }}>
      <label htmlFor={id} style={inputLabelStyle}>
        {label}
      </label>
      <textarea
        id={id}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
        style={textAreaStyle}
        value={value}
      />
    </section>
  );
}

const inputLabelStyle: CSSProperties = {
  display: "block",
  color: auroraTokens.text,
  fontSize: "14px",
  fontWeight: 850,
  lineHeight: 1.3,
  marginBottom: "6px",
};

const textAreaStyle: CSSProperties = {
  border: `1px solid ${auroraTokens.border}`,
  borderRadius: "8px",
  background: auroraTokens.cardBackground,
  color: auroraTokens.text,
  fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace",
  fontSize: "13px",
  lineHeight: 1.45,
  minHeight: "220px",
  padding: "10px",
  resize: "vertical",
  width: "100%",
};
