import { useState, type CSSProperties, type KeyboardEvent } from "react";
import {
  getDefaultVimanaArchitectureElementId,
  getVimanaArchitectureElementById,
  getVimanaArchitectureMap,
  type VimanaArchitectureElement,
  type VimanaArchitectureElementId,
} from "./vimanaArchitectureMapModel";

const NODE_META: Record<
  VimanaArchitectureElementId,
  {
    cx: number;
    cy: number;
    fill: string;
    labelX: number;
    labelY: number;
    rx: number;
    ry: number;
  }
> = {
  "bpmo-core": {
    cx: 210,
    cy: 170,
    fill: "#bae6fd",
    labelX: 180,
    labelY: 175,
    rx: 62,
    ry: 42,
  },
  "petg-gate": {
    cx: 210,
    cy: 170,
    fill: "#fde68a",
    labelX: 178,
    labelY: 132,
    rx: 98,
    ry: 68,
  },
  "elh-hull": {
    cx: 210,
    cy: 170,
    fill: "#ddd6fe",
    labelX: 185,
    labelY: 92,
    rx: 135,
    ry: 98,
  },
  payload: {
    cx: 210,
    cy: 170,
    fill: "#fecaca",
    labelX: 188,
    labelY: 207,
    rx: 24,
    ry: 18,
  },
  "degradation-products": {
    cx: 405,
    cy: 132,
    fill: "#bbf7d0",
    labelX: 350,
    labelY: 137,
    rx: 76,
    ry: 31,
  },
  "clearance-retention-ledger": {
    cx: 405,
    cy: 221,
    fill: "#e2e8f0",
    labelX: 343,
    labelY: 226,
    rx: 84,
    ry: 34,
  },
};

export function VimanaArchitectureMapPanel({
  initialSelectedElementId,
  onSelectedElementIdChange,
  selectedElementId,
}: {
  initialSelectedElementId?: VimanaArchitectureElementId;
  onSelectedElementIdChange?: (id: VimanaArchitectureElementId) => void;
  selectedElementId?: VimanaArchitectureElementId;
}) {
  const map = getVimanaArchitectureMap();
  const [internalSelectedElementId, setInternalSelectedElementId] =
    useState<VimanaArchitectureElementId>(
      () => initialSelectedElementId ?? getDefaultVimanaArchitectureElementId(),
    );
  const currentSelectedElementId = selectedElementId ?? internalSelectedElementId;
  const selectedElement = getVimanaArchitectureElementById(
    currentSelectedElementId,
  );

  function updateSelectedElement(id: VimanaArchitectureElementId) {
    setInternalSelectedElementId(id);
    onSelectedElementIdChange?.(id);
  }

  function selectFromKeyboard(
    event: KeyboardEvent<SVGGElement>,
    id: VimanaArchitectureElementId,
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      updateSelectedElement(id);
    }
  }

  return (
    <section aria-labelledby="vimana-architecture-map-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="vimana-architecture-map-title" style={sectionTitleStyle}>
            {map.title}
          </h2>
          <p style={bodyTextStyle}>
            A read-only planning schematic for the theoretical BPMO-PEtG-ELH
            architecture, linking layers to gates, ledgers, controls, and
            failure points.
          </p>
        </div>
        <span style={statusBadgeStyle}>theoretical / not evaluated</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Planning Schematic Warning</h3>
        <p style={bodyTextStyle}>{map.warning}</p>
      </section>

      <div style={layoutStyle}>
        <div>
          <div
            aria-label="Architecture element selector"
            role="group"
            style={selectorGridStyle}
          >
            {map.elements.map((element) => {
              const selected = element.id === currentSelectedElementId;

              return (
                <button
                  key={element.id}
                  aria-pressed={selected}
                  onClick={() => updateSelectedElement(element.id)}
                  style={{
                    ...selectorButtonStyle,
                    borderColor: selected ? "#2563eb" : "#d8dee6",
                    background: selected ? "#eff6ff" : "#ffffff",
                    boxShadow: selected ? "inset 4px 0 0 #2563eb" : "none",
                  }}
                  type="button"
                >
                  {element.label}
                </button>
              );
            })}
          </div>

          <div style={schematicShellStyle}>
            <svg
              aria-labelledby="architecture-schematic-title"
              role="img"
              style={schematicStyle}
              viewBox="0 0 520 320"
            >
              <title id="architecture-schematic-title">
                2D schematic of BPMO core, PEtG gate, ELH hull, payload,
                degradation products, and clearance retention ledger
              </title>
              <path
                d="M302 151 C338 140 354 133 367 132"
                fill="none"
                stroke="#64748b"
                strokeDasharray="5 5"
                strokeWidth="2"
              />
              <path
                d="M292 192 C333 210 353 221 367 221"
                fill="none"
                stroke="#64748b"
                strokeDasharray="5 5"
                strokeWidth="2"
              />
              <text fill="#475569" fontSize="11" fontWeight="800" x="306" y="127">
                degradation path
              </text>
              <text fill="#475569" fontSize="11" fontWeight="800" x="307" y="241">
                fate ledger
              </text>
              {map.elements.map((element) => (
                <ArchitectureNode
                  key={element.id}
                  element={element}
                  onKeyDown={selectFromKeyboard}
                  onSelect={updateSelectedElement}
                  selected={element.id === currentSelectedElementId}
                />
              ))}
            </svg>
            <p style={{ ...bodyTextStyle, marginTop: "10px" }}>
              Nested layers show hull, gate, core, and payload. Side nodes show
              degradation products and clearance / retention ledger planning.
            </p>
          </div>
        </div>

        <ElementDetailCard element={selectedElement} />
      </div>

      <div style={supportGridStyle}>
        <section style={supportCardStyle}>
          <h3 style={subheadingStyle}>Failure Points</h3>
          <ul style={listStyle}>
            {map.failurePoints.map((failurePoint) => (
              <li key={failurePoint}>{failurePoint}</li>
            ))}
          </ul>
        </section>

        <section style={supportCardStyle}>
          <h3 style={subheadingStyle}>Linked Validation Chain</h3>
          <ol style={listStyle}>
            {map.linkedValidationChain.map((chainItem) => {
              const highlighted = isChainItemLinked(chainItem, selectedElement);

              return (
                <li
                  key={chainItem}
                  style={highlighted ? highlightedListItemStyle : undefined}
                >
                  {chainItem}
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </section>
  );
}

function ArchitectureNode({
  element,
  onKeyDown,
  onSelect,
  selected,
}: {
  element: VimanaArchitectureElement;
  onKeyDown: (
    event: KeyboardEvent<SVGGElement>,
    id: VimanaArchitectureElementId,
  ) => void;
  onSelect: (id: VimanaArchitectureElementId) => void;
  selected: boolean;
}) {
  const meta = NODE_META[element.id];

  return (
    <g
      aria-label={`Select ${element.label}`}
      onClick={() => onSelect(element.id)}
      onKeyDown={(event) => onKeyDown(event, element.id)}
      role="button"
      tabIndex={0}
      style={{ cursor: "pointer" }}
    >
      <ellipse
        cx={meta.cx}
        cy={meta.cy}
        fill={meta.fill}
        fillOpacity={selected ? 0.95 : 0.58}
        rx={meta.rx}
        ry={meta.ry}
        stroke={selected ? "#2563eb" : "#64748b"}
        strokeWidth={selected ? 4 : 2}
      />
      <text
        fill="#1f2937"
        fontSize="12"
        fontWeight="850"
        x={meta.labelX}
        y={meta.labelY}
      >
        {element.label}
      </text>
    </g>
  );
}

function ElementDetailCard({ element }: { element: VimanaArchitectureElement }) {
  return (
    <article style={detailCardStyle}>
      <div style={detailHeaderStyle}>
        <div>
          <h3 style={detailTitleStyle}>{element.label}</h3>
          <p style={bodyTextStyle}>Current status: {element.currentStatus}</p>
        </div>
        <span style={statusBadgeStyle}>selected layer</span>
      </div>
      <DetailLine label="Role in the architecture" value={element.role} />
      <DetailLine
        label="Main validation question"
        value={element.validationQuestion}
      />
      <DetailLine label="Key failure mode" value={element.failureMode} />
      <DetailLine
        label="Linked Vimana validation checkpoint"
        value={element.linkedGate}
      />
      <DetailLine label="Linked material ledger" value={element.ledger} />
      <TagList label="Required controls" values={element.controls} />
      <TagList label="Required assays / readouts" values={element.assaysReadouts} />
    </article>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: "10px" }}>
      <div style={smallLabelStyle}>{label}</div>
      <p style={bodyTextStyle}>{value}</p>
    </div>
  );
}

function TagList({ label, values }: { label: string; values: string[] }) {
  return (
    <div style={{ marginBottom: "10px" }}>
      <div style={smallLabelStyle}>{label}</div>
      <div style={chipWrapStyle}>
        {values.map((value) => (
          <span key={value} style={chipStyle}>
            {value}
          </span>
        ))}
      </div>
    </div>
  );
}

function isChainItemLinked(
  chainItem: string,
  element: VimanaArchitectureElement,
): boolean {
  const normalizedChain = chainItem.toLowerCase();
  const normalizedGate = element.linkedGate.toLowerCase();

  return (
    normalizedGate.includes("gate 2") && normalizedChain.includes("gate 2")
  ) || (
    normalizedGate.includes("gate 3") && normalizedChain.includes("gate 3")
  ) || (
    normalizedGate.includes("gate 4") && normalizedChain.includes("gate 4")
  ) || (
    normalizedGate.includes("gate 5") && normalizedChain.includes("gate 5")
  ) || (
    normalizedGate.includes("comparator") &&
    normalizedChain.includes("final decision")
  );
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const chipStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #cbd5e1",
  borderRadius: "999px",
  background: "#ffffff",
  color: "#334155",
  fontSize: "12px",
  fontWeight: 750,
  lineHeight: 1.25,
  padding: "5px 8px",
};

const chipWrapStyle: CSSProperties = {
  display: "flex",
  gap: "7px",
  flexWrap: "wrap",
};

const detailCardStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  background: "#ffffff",
  boxShadow: "0 8px 18px rgba(15, 23, 42, 0.06)",
  padding: "14px",
};

const detailHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "10px",
  flexWrap: "wrap",
  marginBottom: "12px",
};

const detailTitleStyle: CSSProperties = {
  margin: "0 0 5px",
  color: "#1f2937",
  fontSize: "17px",
  lineHeight: 1.3,
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "14px",
  flexWrap: "wrap",
  marginBottom: "14px",
};

const highlightedListItemStyle: CSSProperties = {
  color: "#1d4ed8",
  fontWeight: 850,
};

const layoutStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "16px",
  marginTop: "16px",
};

const listStyle: CSSProperties = {
  margin: 0,
  paddingLeft: "20px",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const panelStyle: CSSProperties = {
  display: "grid",
  gap: "14px",
};

const schematicShellStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  background: "#f8fafc",
  marginTop: "12px",
  padding: "12px",
};

const schematicStyle: CSSProperties = {
  display: "block",
  width: "100%",
  height: "auto",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "18px",
  lineHeight: 1.3,
};

const selectorButtonStyle: CSSProperties = {
  border: "1px solid",
  borderRadius: "8px",
  color: "#1f2937",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 850,
  padding: "9px 10px",
  textAlign: "left",
};

const selectorGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
  gap: "8px",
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

const supportCardStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const supportGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
  gap: "12px",
};

const warningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};
