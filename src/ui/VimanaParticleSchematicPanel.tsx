import { useState, type CSSProperties, type KeyboardEvent } from "react";
import { auroraTokens } from "./common/VisualTokens";
import {
  getDefaultVimanaParticleAnimationOptions,
  getVimanaParticleAnimationClassName,
  getVimanaParticleFailureMarkerClassName,
  getVimanaParticleLayerAnimationClassName,
  shouldShowVimanaParticleFailureMarker,
  vimanaParticleFailureMarkers,
  type VimanaParticleAnimationOptions,
  type VimanaParticleFailureMarker,
} from "./vimanaParticleAnimationModel";
import {
  getDefaultVimanaParticleRegionId,
  getVimanaParticleRegionById,
  getVimanaParticleSchematicModel,
  type VimanaParticleRegion,
  type VimanaParticleRegionId,
} from "./vimanaParticleSchematicModel";

export function VimanaParticleSchematicPanel({
  animationOptions,
  initialSelectedRegionId,
  onSelectedRegionIdChange,
  selectedRegionId,
}: {
  animationOptions?: VimanaParticleAnimationOptions;
  initialSelectedRegionId?: VimanaParticleRegionId;
  onSelectedRegionIdChange?: (id: VimanaParticleRegionId) => void;
  selectedRegionId?: VimanaParticleRegionId;
}) {
  const model = getVimanaParticleSchematicModel();
  const [internalSelectedRegionId, setInternalSelectedRegionId] =
    useState<VimanaParticleRegionId>(
      () => initialSelectedRegionId ?? getDefaultVimanaParticleRegionId(),
    );
  const currentSelectedRegionId = selectedRegionId ?? internalSelectedRegionId;
  const selectedRegion = getVimanaParticleRegionById(currentSelectedRegionId);
  const currentAnimationOptions: VimanaParticleAnimationOptions = {
    ...(animationOptions ??
      getDefaultVimanaParticleAnimationOptions(currentSelectedRegionId)),
    selectedLayerId: currentSelectedRegionId,
  };

  function updateSelectedRegion(id: VimanaParticleRegionId) {
    setInternalSelectedRegionId(id);
    onSelectedRegionIdChange?.(id);
  }

  function selectFromKeyboard(
    event: KeyboardEvent<SVGGElement>,
    id: VimanaParticleRegionId,
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      updateSelectedRegion(id);
    }
  }

  return (
    <section aria-labelledby="vimana-particle-schematic-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="vimana-particle-schematic-title" style={sectionTitleStyle}>
            {model.title}
          </h2>
          <p style={bodyTextStyle}>
            A clean, read-only 2D planning diagram for the theoretical
            BPMO-PEtG-ELH layered candidate. It explains relationships between
            layers, gates, ledgers, controls, and failure pathways without
            presenting experimental results.
          </p>
        </div>
        <span style={statusBadgeStyle}>theoretical / not evaluated</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Planning Diagram Warning</h3>
        <p style={bodyTextStyle}>{model.warning}</p>
      </section>

      <div style={layoutStyle}>
        <div style={schematicColumnStyle}>
          <div
            aria-label="Vimana particle region selector"
            role="group"
            style={selectorGridStyle}
          >
            {model.regions.map((region) => {
              const selected = region.id === currentSelectedRegionId;

              return (
                <button
                  key={region.id}
                  aria-pressed={selected}
                  onClick={() => updateSelectedRegion(region.id)}
                  style={{
                    ...selectorButtonStyle,
                    borderColor: selected ? auroraTokens.clinicalBlue : "#d8dee6",
                    background: selected ? auroraTokens.selectedBlue : "#ffffff",
                    boxShadow: selected
                      ? `inset 4px 0 0 ${auroraTokens.clinicalBlue}`
                      : "none",
                  }}
                  type="button"
                >
                  {region.label}
                </button>
              );
            })}
          </div>

          <div style={schematicShellStyle}>
            <svg
              aria-labelledby="vimana-particle-svg-title"
              className={getVimanaParticleAnimationClassName(currentAnimationOptions)}
              role="img"
              style={schematicStyle}
              viewBox="0 0 720 430"
            >
              <title id="vimana-particle-svg-title">
                2D Vimana particle schematic showing BPMO core, payload, PEtG
                gate, ELH hull, degradation products, and Fluxus ledger
              </title>
              <defs>
                <filter id="particle-soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow
                    dx="0"
                    dy="8"
                    floodColor="#0f172a"
                    floodOpacity="0.12"
                    stdDeviation="8"
                  />
                </filter>
                <radialGradient id="hull-gradient" cx="50%" cy="45%" r="62%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#ddd6fe" stopOpacity="0.72" />
                </radialGradient>
                <radialGradient id="gate-gradient" cx="50%" cy="50%" r="58%">
                  <stop offset="0%" stopColor="#fff7cc" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#fde68a" stopOpacity="0.8" />
                </radialGradient>
                <radialGradient id="core-gradient" cx="50%" cy="50%" r="62%">
                  <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.9" />
                </radialGradient>
              </defs>

              <rect
                fill="#f8fafc"
                height="404"
                rx="18"
                stroke="#dbe4ef"
                width="696"
                x="12"
                y="12"
              />
              <line
                stroke="#d6b25e"
                strokeLinecap="round"
                strokeWidth="3"
                x1="44"
                x2="676"
                y1="50"
                y2="50"
              />
              <text fill="#334155" fontSize="15" fontWeight="850" x="44" y="36">
                Layered candidate planning view
              </text>

              <path
                d="M464 174 C514 164 534 140 570 118"
                fill="none"
                stroke="#64748b"
                strokeDasharray="7 7"
                strokeWidth="2"
              />
              <path
                d="M466 246 C515 268 537 300 570 323"
                fill="none"
                stroke="#64748b"
                strokeDasharray="7 7"
                strokeWidth="2"
              />
              <path
                d="M532 133 L570 118 L544 151"
                fill="none"
                stroke="#64748b"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
              <path
                d="M535 303 L570 323 L532 328"
                fill="none"
                stroke="#64748b"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />

              <SelectableEllipse
                fill="url(#hull-gradient)"
                id="elh-hull"
                label="ELH hull"
                labelX={235}
                labelY={91}
                layerAnimationClassName={getVimanaParticleLayerAnimationClassName(
                  "elh-hull",
                  currentAnimationOptions,
                )}
                onKeyDown={selectFromKeyboard}
                onSelect={updateSelectedRegion}
                rx={168}
                ry={112}
                selected={currentSelectedRegionId === "elh-hull"}
                stroke="#7c3aed"
                x={314}
                y={218}
              />
              <SelectableEllipse
                fill="url(#gate-gradient)"
                id="petg-gate"
                label="PEtG gate"
                labelX={236}
                labelY={139}
                layerAnimationClassName={getVimanaParticleLayerAnimationClassName(
                  "petg-gate",
                  currentAnimationOptions,
                )}
                onKeyDown={selectFromKeyboard}
                onSelect={updateSelectedRegion}
                rx={126}
                ry={82}
                selected={currentSelectedRegionId === "petg-gate"}
                stroke="#d97706"
                x={314}
                y={218}
              />
              <SelectableEllipse
                fill="url(#core-gradient)"
                id="bpmo-core"
                label="BPMO core"
                labelX={255}
                labelY={221}
                layerAnimationClassName={getVimanaParticleLayerAnimationClassName(
                  "bpmo-core",
                  currentAnimationOptions,
                )}
                onKeyDown={selectFromKeyboard}
                onSelect={updateSelectedRegion}
                rx={78}
                ry={50}
                selected={currentSelectedRegionId === "bpmo-core"}
                stroke="#0284c7"
                x={314}
                y={218}
              />

              <g
                aria-label="Select Payload"
                onClick={() => updateSelectedRegion("payload")}
                onKeyDown={(event) => selectFromKeyboard(event, "payload")}
                role="button"
                tabIndex={0}
                style={{ cursor: "pointer" }}
              >
                <ellipse
                  className={getVimanaParticleLayerAnimationClassName(
                    "payload",
                    currentAnimationOptions,
                  )}
                  cx="314"
                  cy="218"
                  fill="#fecaca"
                  fillOpacity={currentSelectedRegionId === "payload" ? 0.36 : 0.01}
                  rx="62"
                  ry="37"
                  stroke={currentSelectedRegionId === "payload" ? "#2563eb" : "transparent"}
                  strokeWidth={currentSelectedRegionId === "payload" ? 4 : 1}
                />
                {[286, 314, 342].map((cx, index) => (
                  <circle
                    className={getVimanaParticleLayerAnimationClassName(
                      "payload",
                      currentAnimationOptions,
                    )}
                    key={cx}
                    cx={cx}
                    cy={index === 1 ? 208 : 228}
                    fill="#fca5a5"
                    r={currentSelectedRegionId === "payload" ? 12 : 9}
                    stroke={currentSelectedRegionId === "payload" ? "#b91c1c" : "#ef4444"}
                    strokeWidth="2"
                  />
                ))}
                <text fill="#334155" fontSize="12" fontWeight="850" x="283" y="267">
                  payload domains
                </text>
              </g>

              <SelectableSideNode
                fill="#bbf7d0"
                id="degradation-products"
                label="Degradation products"
                layerAnimationClassName={getVimanaParticleLayerAnimationClassName(
                  "degradation-products",
                  currentAnimationOptions,
                )}
                onKeyDown={selectFromKeyboard}
                onSelect={updateSelectedRegion}
                selected={currentSelectedRegionId === "degradation-products"}
                subtitle="terminal outputs"
                x={555}
                y={92}
              />
              <SelectableSideNode
                fill="#e2e8f0"
                id="clearance-retention-ledger"
                label="Fluxus ledger"
                layerAnimationClassName={getVimanaParticleLayerAnimationClassName(
                  "clearance-retention-ledger",
                  currentAnimationOptions,
                )}
                onKeyDown={selectFromKeyboard}
                onSelect={updateSelectedRegion}
                selected={currentSelectedRegionId === "clearance-retention-ledger"}
                subtitle="clearance / retention"
                x={555}
                y={292}
              />

              <text fill="#64748b" fontSize="12" fontWeight="800" x="487" y="158">
                degradation / gate-product outputs
              </text>
              <text fill="#64748b" fontSize="12" fontWeight="800" x="493" y="284">
                Fluxus ledger arrows
              </text>
              <FailureAttentionMarkers options={currentAnimationOptions} />
            </svg>
          </div>

          <section style={legendCardStyle}>
            <h3 style={subheadingStyle}>Layer Legend</h3>
            <div style={legendGridStyle}>
              {model.legendItems.map((item) => (
                <div key={item.label} style={legendItemStyle}>
                  <span
                    aria-hidden="true"
                    style={{ ...legendSwatchStyle, background: item.color }}
                  />
                  <div>
                    <strong style={legendLabelStyle}>{item.label}</strong>
                    <p style={smallTextStyle}>{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <RegionDetailCard region={selectedRegion} />
      </div>

      <section style={failureCardStyle}>
        <h3 style={subheadingStyle}>Failure Pathway Overlay</h3>
        <ul style={failureListStyle}>
          {model.failurePathways.map((failurePathway) => (
            <li key={failurePathway}>{failurePathway}</li>
          ))}
        </ul>
      </section>
    </section>
  );
}

function SelectableEllipse({
  fill,
  id,
  label,
  labelX,
  labelY,
  layerAnimationClassName,
  onKeyDown,
  onSelect,
  rx,
  ry,
  selected,
  stroke,
  x,
  y,
}: {
  fill: string;
  id: VimanaParticleRegionId;
  label: string;
  labelX: number;
  labelY: number;
  layerAnimationClassName?: string;
  onKeyDown: (
    event: KeyboardEvent<SVGGElement>,
    id: VimanaParticleRegionId,
  ) => void;
  onSelect: (id: VimanaParticleRegionId) => void;
  rx: number;
  ry: number;
  selected: boolean;
  stroke: string;
  x: number;
  y: number;
}) {
  return (
    <g
      aria-label={`Select ${label}`}
      onClick={() => onSelect(id)}
      onKeyDown={(event) => onKeyDown(event, id)}
      role="button"
      tabIndex={0}
      style={{ cursor: "pointer" }}
    >
      <ellipse
        className={layerAnimationClassName}
        cx={x}
        cy={y}
        fill={fill}
        filter="url(#particle-soft-shadow)"
        opacity={selected ? 1 : 0.82}
        rx={rx}
        ry={ry}
        stroke={selected ? auroraTokens.clinicalBlue : stroke}
        strokeWidth={selected ? 5 : 2}
      />
      <text fill="#1f2937" fontSize="13" fontWeight="850" x={labelX} y={labelY}>
        {label}
      </text>
    </g>
  );
}

function SelectableSideNode({
  fill,
  id,
  label,
  layerAnimationClassName,
  onKeyDown,
  onSelect,
  selected,
  subtitle,
  x,
  y,
}: {
  fill: string;
  id: VimanaParticleRegionId;
  label: string;
  layerAnimationClassName?: string;
  onKeyDown: (
    event: KeyboardEvent<SVGGElement>,
    id: VimanaParticleRegionId,
  ) => void;
  onSelect: (id: VimanaParticleRegionId) => void;
  selected: boolean;
  subtitle: string;
  x: number;
  y: number;
}) {
  return (
    <g
      aria-label={`Select ${label}`}
      onClick={() => onSelect(id)}
      onKeyDown={(event) => onKeyDown(event, id)}
      role="button"
      tabIndex={0}
      style={{ cursor: "pointer" }}
    >
      <rect
        className={layerAnimationClassName}
        fill={fill}
        height="68"
        rx="14"
        stroke={selected ? auroraTokens.clinicalBlue : "#64748b"}
        strokeWidth={selected ? 4 : 2}
        width="150"
        x={x}
        y={y}
      />
      <SvgTextLines
        anchor="start"
        color="#1f2937"
        fontSize={12}
        fontWeight={850}
        lines={splitNodeLabel(label)}
        x={x + 14}
        y={y + 24}
      />
      <text fill="#475569" fontSize="11" fontWeight="750" x={x + 14} y={y + 49}>
        {subtitle}
      </text>
    </g>
  );
}

function FailureAttentionMarkers({
  options,
}: {
  options: VimanaParticleAnimationOptions;
}) {
  const visibleMarkers = vimanaParticleFailureMarkers.filter((marker) =>
    shouldShowVimanaParticleFailureMarker(marker, options),
  );

  if (visibleMarkers.length === 0) {
    return null;
  }

  return (
    <g aria-label="Qualitative failure attention markers">
      {visibleMarkers.map((marker) => (
        <FailureAttentionMarker
          key={marker.id}
          marker={marker}
          options={options}
        />
      ))}
    </g>
  );
}

function FailureAttentionMarker({
  marker,
  options,
}: {
  marker: VimanaParticleFailureMarker;
  options: VimanaParticleAnimationOptions;
}) {
  return (
    <g
      aria-label={`${marker.label}: ${marker.shortLabel}`}
      className={getVimanaParticleFailureMarkerClassName(marker, options)}
    >
      <title>{`${marker.label}: ${marker.shortLabel}`}</title>
      <circle cx={marker.x} cy={marker.y} r="8" />
      <path
        d={`M ${marker.x - 4} ${marker.y + 4} L ${marker.x} ${marker.y - 5} L ${
          marker.x + 5
        } ${marker.y + 4} Z`}
        fill="none"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </g>
  );
}

function splitNodeLabel(label: string): string[] {
  if (label === "Degradation products") {
    return ["Degradation", "products"];
  }

  return [label];
}

function SvgTextLines({
  anchor,
  color,
  fontSize,
  fontWeight,
  lines,
  x,
  y,
}: {
  anchor: "middle" | "start" | "end";
  color: string;
  fontSize: number;
  fontWeight: number;
  lines: string[];
  x: number;
  y: number;
}) {
  return (
    <text
      fill={color}
      fontSize={fontSize}
      fontWeight={fontWeight}
      textAnchor={anchor}
      x={x}
      y={y}
    >
      {lines.map((line, index) => (
        <tspan key={line} x={x} dy={index === 0 ? 0 : 14}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

function RegionDetailCard({ region }: { region: VimanaParticleRegion }) {
  return (
    <article style={detailCardStyle}>
      <div style={detailHeaderStyle}>
        <div>
          <h3 style={detailTitleStyle}>{region.label}</h3>
          <p style={bodyTextStyle}>Current status: {region.currentStatus}</p>
        </div>
        <span style={statusBadgeStyle}>selected region</span>
      </div>

      <DetailLine label="Intended role" value={region.role} />
      <DetailLine
        label="Linked Vimana validation checkpoint"
        value={region.linkedGate}
      />
      <DetailLine label="Linked material ledger" value={region.ledger} />
      <DetailLine
        label="Main validation question"
        value={region.validationQuestion}
      />
      <DetailLine label="Main failure mode" value={region.failureMode} />
      <TagList label="Required controls" values={region.controls} />
      <TagList label="Required assays / readouts" values={region.assaysReadouts} />
    </article>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: "11px" }}>
      <div style={smallLabelStyle}>{label}</div>
      <p style={bodyTextStyle}>{value}</p>
    </div>
  );
}

function TagList({ label, values }: { label: string; values: string[] }) {
  return (
    <div style={{ marginBottom: "11px" }}>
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
  alignSelf: "start",
  border: "1px solid #d8dee6",
  borderRadius: auroraTokens.radius,
  background: auroraTokens.cardBackground,
  boxShadow: auroraTokens.shadow,
  padding: "16px",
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
  color: auroraTokens.textPrimary,
  fontSize: "17px",
  lineHeight: 1.3,
};

const failureCardStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: auroraTokens.radius,
  background: "#f8fafc",
  padding: "14px",
};

const failureListStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
  gap: "8px 18px",
  margin: 0,
  paddingLeft: "18px",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.5,
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "14px",
  flexWrap: "wrap",
};

const layoutStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "16px",
};

const legendCardStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: auroraTokens.radius,
  background: "#ffffff",
  marginTop: "12px",
  padding: "13px",
};

const legendGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
  gap: "10px",
};

const legendItemStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "18px minmax(0, 1fr)",
  gap: "8px",
  alignItems: "start",
};

const legendLabelStyle: CSSProperties = {
  display: "block",
  color: auroraTokens.textPrimary,
  fontSize: "13px",
  lineHeight: 1.25,
};

const legendSwatchStyle: CSSProperties = {
  border: "1px solid #94a3b8",
  borderRadius: "999px",
  display: "inline-block",
  height: "16px",
  marginTop: "2px",
  width: "16px",
};

const panelStyle: CSSProperties = {
  display: "grid",
  gap: "14px",
};

const schematicColumnStyle: CSSProperties = {
  minWidth: 0,
};

const schematicShellStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: auroraTokens.radius,
  background: "#ffffff",
  marginTop: "12px",
  overflowX: "auto",
  padding: "12px",
};

const schematicStyle: CSSProperties = {
  display: "block",
  width: "100%",
  minWidth: "560px",
  height: "auto",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: auroraTokens.textPrimary,
  fontSize: "18px",
  lineHeight: 1.3,
};

const selectorButtonStyle: CSSProperties = {
  border: "1px solid",
  borderRadius: "8px",
  color: auroraTokens.textPrimary,
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 850,
  padding: "9px 10px",
  textAlign: "left",
};

const selectorGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
  gap: "8px",
};

const smallLabelStyle: CSSProperties = {
  color: auroraTokens.mutedText,
  fontSize: "11px",
  fontWeight: 850,
  letterSpacing: 0,
  lineHeight: 1.25,
  marginBottom: "4px",
  textTransform: "uppercase",
};

const smallTextStyle: CSSProperties = {
  margin: "3px 0 0",
  color: auroraTokens.mutedText,
  fontSize: "12px",
  lineHeight: 1.4,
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
  color: auroraTokens.textPrimary,
  fontSize: "15px",
  lineHeight: 1.3,
};

const warningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: auroraTokens.radius,
  background: "#fffbeb",
  padding: "12px",
};
