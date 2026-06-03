import { useState, type CSSProperties, type ReactNode } from "react";
import {
  getBodyWorkspaceStatusCard,
  getNanocarrierBodyWorkspaceModel,
  type BodyWorkspaceMode,
  type NanocarrierFateCompartment,
  type NanocarrierFateStatus,
} from "./bodyWorkspaceModel";
import type {
  CriticalParameterCategory,
  MathematicalReadinessState,
} from "./nanocarriers/nanocarrierParameterPackModel";

export function VirtualBodyWorkspaceFrame({
  bodyWorkspaceMode,
  children,
}: {
  bodyWorkspaceMode: BodyWorkspaceMode;
  children: ReactNode;
}) {
  const statusCard = getBodyWorkspaceStatusCard(bodyWorkspaceMode);

  return (
    <section aria-labelledby="virtual-body-workspace-heading" style={workspaceStyle}>
      <div style={workspaceHeaderStyle}>
        <div>
          <h2 id="virtual-body-workspace-heading" style={workspaceTitleStyle}>
            Virtual Body Workspace
          </h2>
          <p style={bodyTextStyle}>
            Shared synthetic-body workspace for exposure visualization and
            material-fate planning. Interpretation depends on the active mode.
          </p>
        </div>
        <span style={modeBadgeStyle}>{statusCard.label}</span>
      </div>

      <section aria-label="Model status" style={modelStatusStyle}>
        <div style={smallLabelStyle}>Model status</div>
        <p style={modelStatusTextStyle}>{statusCard.modelStatus}</p>
        <p style={{ ...bodyTextStyle, marginTop: "6px" }}>{statusCard.warning}</p>
      </section>

      <div style={workspaceContentStyle}>{children}</div>
    </section>
  );
}

export function NanocarrierFateBodyWorkspace({
  hasUserSuppliedEvidence = false,
  mathematicalReadinessState = "Not ready: no usable parameter pack",
  missingCriticalCategories = [],
  selectedMaterialName,
}: {
  hasUserSuppliedEvidence?: boolean;
  mathematicalReadinessState?: MathematicalReadinessState;
  missingCriticalCategories?: CriticalParameterCategory[];
  selectedMaterialName?: string;
}) {
  const model = getNanocarrierBodyWorkspaceModel({ hasUserSuppliedEvidence });
  const selectedMaterialLabel = selectedMaterialName ?? "selected material";
  const [animateQualitativeAttention, setAnimateQualitativeAttention] =
    useState(true);
  const [highlightSelectedCategoryOnly, setHighlightSelectedCategoryOnly] =
    useState(true);
  const [reducedMotion, setReducedMotion] = useState(getPrefersReducedMotion);
  const [selectedCompartmentId, setSelectedCompartmentId] = useState(
    () => model.compartments[0]?.id ?? "",
  );
  const selectedCompartment =
    model.compartments.find(
      (compartment) => compartment.id === selectedCompartmentId,
    ) ??
    model.compartments[0] ??
    null;
  const animationOptions: QualitativeAnimationOptions = {
    animateQualitativeAttention,
    highlightSelectedCategoryOnly,
    reducedMotion,
    selectedCompartmentId,
    onSelectCompartment: setSelectedCompartmentId,
  };

  return (
    <section aria-labelledby="nanocarrier-body-workspace-title" style={panelStyle}>
      <div style={panelHeaderStyle}>
        <div>
          <h3 id="nanocarrier-body-workspace-title" style={panelTitleStyle}>
            Nanocarrier Material-Fate Body View
          </h3>
          <p style={bodyTextStyle}>
            Qualitative planning map for {selectedMaterialLabel}. It does not
            calculate biodistribution, clearance, retention, or exposure.
          </p>
        </div>
        <span style={statusBadgeStyle}>planning only</span>
      </div>

      <section style={warningStyle}>
        <strong>{model.modelStatus}</strong>
        <p style={{ ...bodyTextStyle, marginTop: "6px" }}>{model.warning}</p>
      </section>

      <section aria-label="Parameter-pack readiness state" style={readinessPanelStyle}>
        <div style={smallLabelStyle}>Parameter-pack readiness state</div>
        <p style={modelStatusTextStyle}>{mathematicalReadinessState}</p>
        <p style={{ ...bodyTextStyle, marginTop: "6px" }}>
          Missing critical categories:{" "}
          {missingCriticalCategories.length === 0
            ? "None"
            : missingCriticalCategories.join("; ")}
        </p>
      </section>

      <QualitativeAnimationControls
        animateQualitativeAttention={animateQualitativeAttention}
        highlightSelectedCategoryOnly={highlightSelectedCategoryOnly}
        onAnimateQualitativeAttentionChange={setAnimateQualitativeAttention}
        onHighlightSelectedCategoryOnlyChange={setHighlightSelectedCategoryOnly}
        onReducedMotionChange={setReducedMotion}
        reducedMotion={reducedMotion}
      />

      <div style={bodyGridStyle}>
        <QualitativeAtlas
          animationOptions={animationOptions}
          modelCompartments={model.compartments}
          selectedCompartment={selectedCompartment}
        />
        <QualitativeThreeBody
          animationOptions={animationOptions}
          modelCompartments={model.compartments}
          selectedCompartment={selectedCompartment}
        />
      </div>

      <section aria-labelledby="fluxus-categories-title" style={subPanelStyle}>
        <h4 id="fluxus-categories-title" style={subheadingStyle}>
          Fluxus Clearance / Retention Categories
        </h4>
        <div style={categoryGridStyle}>
          {model.compartments.map((compartment) => (
            <FateCompartmentCard
              animationOptions={animationOptions}
              compartment={compartment}
              key={compartment.id}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="nanocarrier-evidence-gaps-title" style={subPanelStyle}>
        <h4 id="nanocarrier-evidence-gaps-title" style={subheadingStyle}>
          Evidence Gaps
        </h4>
        <ul style={listStyle}>
          {model.evidenceGapSummary.map((gap) => (
            <li key={gap}>{gap}</li>
          ))}
        </ul>
      </section>
    </section>
  );
}

interface QualitativeAnimationOptions {
  animateQualitativeAttention: boolean;
  highlightSelectedCategoryOnly: boolean;
  onSelectCompartment: (id: string) => void;
  reducedMotion: boolean;
  selectedCompartmentId: string;
}

function QualitativeAnimationControls({
  animateQualitativeAttention,
  highlightSelectedCategoryOnly,
  onAnimateQualitativeAttentionChange,
  onHighlightSelectedCategoryOnlyChange,
  onReducedMotionChange,
  reducedMotion,
}: {
  animateQualitativeAttention: boolean;
  highlightSelectedCategoryOnly: boolean;
  onAnimateQualitativeAttentionChange: (enabled: boolean) => void;
  onHighlightSelectedCategoryOnlyChange: (enabled: boolean) => void;
  onReducedMotionChange: (enabled: boolean) => void;
  reducedMotion: boolean;
}) {
  return (
    <section
      aria-labelledby="qualitative-animation-controls-title"
      style={animationControlPanelStyle}
    >
      <div>
        <h4
          id="qualitative-animation-controls-title"
          style={subheadingStyle}
        >
          Qualitative Animation Controls
        </h4>
        <p style={bodyTextStyle}>
          Animations indicate planning attention and evidence status only. They
          are not simulated nanocarrier movement, clearance, retention, or
          exposure.
        </p>
      </div>
      <div style={controlGridStyle}>
        <ToggleControl
          checked={animateQualitativeAttention}
          label="Animate qualitative attention"
          onChange={onAnimateQualitativeAttentionChange}
        />
        <ToggleControl
          checked={highlightSelectedCategoryOnly}
          label="Highlight selected category only"
          onChange={onHighlightSelectedCategoryOnlyChange}
        />
        <ToggleControl
          checked={reducedMotion}
          label="Reduced motion"
          onChange={onReducedMotionChange}
        />
      </div>
      <div aria-label="Qualitative animation legend" style={animationLegendGridStyle}>
        {qualitativeAnimationLegend.map((item) => (
          <div key={item.label} style={animationLegendItemStyle}>
            <span
              aria-hidden="true"
              className={`aurora-qf-legend-dot ${item.className}`}
              style={{ background: item.color }}
            />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function ToggleControl({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  const id = `qualitative-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <label htmlFor={id} style={toggleLabelStyle}>
      <input
        checked={checked}
        id={id}
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
      <span>{label}</span>
    </label>
  );
}

function QualitativeAtlas({
  animationOptions,
  modelCompartments,
  selectedCompartment,
}: {
  animationOptions: QualitativeAnimationOptions;
  modelCompartments: NanocarrierFateCompartment[];
  selectedCompartment: NanocarrierFateCompartment | null;
}) {
  return (
    <section aria-labelledby="qualitative-atlas-title" style={visualPanelStyle}>
      <h4 id="qualitative-atlas-title" style={subheadingStyle}>
        2D Synthetic Body Atlas
      </h4>
      <p style={bodyTextStyle}>
        Adapted for material-fate planning. Labels show evidence status, not
        simulated exposure values.
      </p>
      <svg
        aria-label="Qualitative nanocarrier material-fate body atlas"
        className={getVisualizationClassName(animationOptions)}
        role="img"
        style={svgStyle}
        viewBox="0 0 560 360"
      >
        <rect
          fill="#ffffff"
          height="344"
          rx="16"
          stroke="#e5eaf0"
          width="544"
          x="8"
          y="8"
        />
        <path
          d="M280 36 C348 46 398 111 398 184 C398 278 344 330 280 342 C216 330 162 278 162 184 C162 111 212 46 280 36 Z"
          fill="#f8fafc"
          stroke="#cbd5e1"
          strokeDasharray="5 6"
          strokeWidth="2"
        />
        <line
          stroke="#bfdbfe"
          strokeLinecap="round"
          strokeWidth="6"
          x1="280"
          x2="280"
          y1="76"
          y2="292"
        />
        {modelCompartments.map((compartment, index) => {
          const layout = qualitativeNodeLayout[index];
          const statusColor = getFateStatusColor(compartment.status);
          const selected = compartment.id === animationOptions.selectedCompartmentId;
          const active = shouldAnimateCompartment(compartment, animationOptions);

          return (
            <g
              aria-label={`Select ${compartment.label} qualitative fate category`}
              key={compartment.id}
              onClick={() => animationOptions.onSelectCompartment(compartment.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  animationOptions.onSelectCompartment(compartment.id);
                }
              }}
              role="button"
              tabIndex={0}
            >
              <line
                className={active ? "aurora-qf-pathway-active" : "aurora-qf-pathway"}
                stroke={active ? statusColor : "#dbeafe"}
                strokeDasharray="4 7"
                strokeLinecap="round"
                strokeWidth={active ? "3" : "2"}
                x1="280"
                x2={layout.x}
                y1={layout.y}
                y2={layout.y}
              />
              <circle
                className={active ? getStatusPulseClass(compartment.status) : undefined}
                cx={layout.x}
                cy={layout.y}
                fill={statusColor}
                opacity="0.18"
                r={selected ? "38" : "32"}
              />
              <circle
                className={selected ? "aurora-qf-selected-node" : undefined}
                cx={layout.x}
                cy={layout.y}
                fill={statusColor}
                opacity="0.82"
                r={selected ? "22" : "18"}
                stroke="#ffffff"
                strokeWidth="3"
              />
              {compartment.status === "User-supplied / unverified" ? (
                <circle
                  className={active ? "aurora-qf-user-supplied-ring" : undefined}
                  cx={layout.x}
                  cy={layout.y}
                  fill="none"
                  r={selected ? "30" : "26"}
                  stroke={statusColor}
                  strokeDasharray="5 5"
                  strokeWidth="2"
                />
              ) : null}
              <text
                fill="#1f2937"
                fontSize="12"
                fontWeight="800"
                textAnchor={layout.anchor}
                x={layout.labelX}
                y={layout.labelY}
              >
                {layout.labelLines.map((line, lineIndex) => (
                  <tspan
                    key={line}
                    dy={lineIndex === 0 ? 0 : 14}
                    x={layout.labelX}
                  >
                    {line}
                  </tspan>
                ))}
              </text>
              <text
                fill="#64748b"
                fontSize="11"
                fontWeight="700"
                textAnchor={layout.anchor}
                x={layout.labelX}
                y={layout.labelY + layout.labelLines.length * 14 + 4}
              >
                {compartment.status}
              </text>
            </g>
          );
        })}
      </svg>
      <p style={{ ...bodyTextStyle, marginTop: "10px" }}>
        Pulsing and dashed highlights indicate planning attention, not measured
        nanocarrier exposure or movement.
      </p>
      <SelectedCompartmentDetail compartment={selectedCompartment} />
    </section>
  );
}

function QualitativeThreeBody({
  animationOptions,
  modelCompartments,
  selectedCompartment,
}: {
  animationOptions: QualitativeAnimationOptions;
  modelCompartments: NanocarrierFateCompartment[];
  selectedCompartment: NanocarrierFateCompartment | null;
}) {
  return (
    <section aria-labelledby="qualitative-three-title" style={visualPanelStyle}>
      <h4 id="qualitative-three-title" style={subheadingStyle}>
        3D Synthetic Body Prototype
      </h4>
      <p style={bodyTextStyle}>
        Procedural schematic fallback for material-fate planning. No external
        model assets or quantitative exposure values are used.
      </p>
      <div
        className={getVisualizationClassName(animationOptions)}
        style={synthetic3dStyle}
      >
        <div
          aria-label="Qualitative procedural 3D material-fate shell"
          role="img"
          style={bodyShellStyle}
        >
          <div style={centralColumnStyle} />
          {modelCompartments.map((compartment, index) => {
            const point = qualitative3dLayout[index];
            const selected =
              compartment.id === animationOptions.selectedCompartmentId;
            const active = shouldAnimateCompartment(compartment, animationOptions);

            return (
              <button
                aria-label={`Select ${compartment.label} qualitative 3D category`}
                aria-pressed={selected}
                className={active ? getStatusPulseClass(compartment.status) : undefined}
                key={compartment.id}
                onClick={() => animationOptions.onSelectCompartment(compartment.id)}
                style={{
                  ...qualitative3dNodeStyle,
                  borderColor: selected ? "#1d4ed8" : "#ffffff",
                  background: getFateStatusColor(compartment.status),
                  boxShadow: selected
                    ? `0 0 0 4px rgba(37,99,235,0.16), 0 0 22px ${getFateStatusColor(compartment.status)}`
                    : `0 0 16px ${getFateStatusColor(compartment.status)}`,
                  left: point.left,
                  top: point.top,
                }}
                type="button"
              />
            );
          })}
        </div>
        <div style={qualitativeLegendStyle}>
          {modelCompartments.map((compartment) => (
            <div key={compartment.id} style={legendRowStyle}>
              <span
                aria-hidden="true"
                style={{
                  ...legendDotStyle,
                  background: getFateStatusColor(compartment.status),
                }}
              />
              <span>
                <strong>{compartment.label}</strong>: {compartment.status}
              </span>
            </div>
          ))}
        </div>
      </div>
      <p style={disclaimerStyle}>
        Schematic material-fate body view only. Not anatomical, not diagnostic,
        and not a validated biodistribution model.
      </p>
      <SelectedCompartmentDetail compartment={selectedCompartment} />
    </section>
  );
}

function FateCompartmentCard({
  animationOptions,
  compartment,
}: {
  animationOptions: QualitativeAnimationOptions;
  compartment: NanocarrierFateCompartment;
}) {
  const selected = compartment.id === animationOptions.selectedCompartmentId;

  return (
    <article
      style={{
        ...categoryCardStyle,
        borderColor: selected ? "#2563eb" : "#e5eaf0",
        boxShadow: selected ? "inset 4px 0 0 #2563eb" : "none",
      }}
    >
      <div style={categoryCardHeaderStyle}>
        <h5 style={categoryTitleStyle}>{compartment.label}</h5>
        <span
          style={{
            ...statusChipStyle,
            borderColor: getFateStatusColor(compartment.status),
            color: getFateStatusColor(compartment.status),
          }}
        >
          {compartment.status}
        </span>
      </div>
      <button
        aria-pressed={selected}
        onClick={() => animationOptions.onSelectCompartment(compartment.id)}
        style={categorySelectButtonStyle}
        type="button"
      >
        Select category for attention
      </button>
      <dl style={definitionListStyle}>
        <div>
          <dt style={definitionTermStyle}>Route category</dt>
          <dd style={definitionValueStyle}>{compartment.routeCategory}</dd>
        </div>
        <div>
          <dt style={definitionTermStyle}>Planning meaning</dt>
          <dd style={definitionValueStyle}>{compartment.planningMeaning}</dd>
        </div>
        <div>
          <dt style={definitionTermStyle}>Evidence required</dt>
          <dd style={definitionValueStyle}>{compartment.evidenceNeed}</dd>
        </div>
      </dl>
    </article>
  );
}

function SelectedCompartmentDetail({
  compartment,
}: {
  compartment: NanocarrierFateCompartment | null;
}) {
  if (compartment === null) {
    return null;
  }

  return (
    <section aria-label="Selected qualitative category detail" style={selectedDetailStyle}>
      <div style={smallLabelStyle}>Selected qualitative category</div>
      <p style={selectedDetailTitleStyle}>{compartment.label}</p>
      <p style={bodyTextStyle}>
        Status: {compartment.status}. {compartment.planningMeaning}
      </p>
      <p style={{ ...bodyTextStyle, marginTop: "6px" }}>
        Evidence need: {compartment.evidenceNeed}
      </p>
    </section>
  );
}

function getFateStatusColor(status: NanocarrierFateStatus): string {
  switch (status) {
    case "Boundary concern":
      return "#b45309";
    case "Evidence required":
      return "#2563eb";
    case "Not quantified":
      return "#64748b";
    case "Requires assay":
      return "#7c3aed";
    case "User-supplied / unverified":
      return "#0f766e";
  }
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getVisualizationClassName(
  options: QualitativeAnimationOptions,
): string {
  return [
    "aurora-qf-visualization",
    options.animateQualitativeAttention ? "aurora-qf-animate" : "",
    options.reducedMotion ? "aurora-qf-reduced-motion" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function shouldAnimateCompartment(
  compartment: NanocarrierFateCompartment,
  options: QualitativeAnimationOptions,
): boolean {
  return (
    options.animateQualitativeAttention &&
    !options.reducedMotion &&
    (!options.highlightSelectedCategoryOnly ||
      compartment.id === options.selectedCompartmentId)
  );
}

function getStatusPulseClass(status: NanocarrierFateStatus): string {
  switch (status) {
    case "Boundary concern":
      return "aurora-qf-pulse-boundary";
    case "Evidence required":
      return "aurora-qf-pulse-evidence";
    case "Not quantified":
      return "aurora-qf-pulse-neutral";
    case "Requires assay":
      return "aurora-qf-pulse-assay";
    case "User-supplied / unverified":
      return "aurora-qf-pulse-unverified";
  }
}

const qualitativeAnimationLegend = [
  {
    className: "aurora-qf-pulse-evidence",
    color: "#2563eb",
    label: "Evidence required: soft blue pulse",
  },
  {
    className: "aurora-qf-pulse-assay",
    color: "#7c3aed",
    label: "Requires assay: soft purple pulse",
  },
  {
    className: "aurora-qf-pulse-boundary",
    color: "#b45309",
    label: "Boundary concern: soft amber pulse",
  },
  {
    className: "aurora-qf-pulse-neutral",
    color: "#64748b",
    label: "Not quantified: neutral grey low pulse",
  },
  {
    className: "aurora-qf-pulse-unverified",
    color: "#0f766e",
    label: "User-supplied / unverified: dashed caution outline",
  },
];

const qualitativeNodeLayout = [
  {
    anchor: "start" as const,
    labelLines: ["Blood / central", "circulation"],
    labelX: 314,
    labelY: 78,
    x: 280,
    y: 82,
  },
  {
    anchor: "end" as const,
    labelLines: ["Liver / spleen /", "macrophage retention"],
    labelX: 244,
    labelY: 148,
    x: 250,
    y: 154,
  },
  {
    anchor: "start" as const,
    labelLines: ["Kidney / renal", "boundary"],
    labelX: 340,
    labelY: 214,
    x: 326,
    y: 220,
  },
  {
    anchor: "end" as const,
    labelLines: ["Fecal /", "hepatobiliary"],
    labelX: 226,
    labelY: 250,
    x: 238,
    y: 256,
  },
  {
    anchor: "start" as const,
    labelLines: ["Residual tissue", "burden"],
    labelX: 350,
    labelY: 304,
    x: 326,
    y: 306,
  },
  {
    anchor: "middle" as const,
    labelLines: ["Unaccounted", "material"],
    labelX: 280,
    labelY: 336,
    x: 280,
    y: 304,
  },
];

const qualitative3dLayout = [
  { left: "47%", top: "18%" },
  { left: "37%", top: "43%" },
  { left: "58%", top: "54%" },
  { left: "43%", top: "69%" },
  { left: "60%", top: "77%" },
  { left: "50%", top: "88%" },
];

const bodyGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))",
  gap: "14px",
  marginTop: "14px",
};

const animationControlPanelStyle: CSSProperties = {
  background: "#f8fafc",
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  display: "grid",
  gap: "12px",
  padding: "12px",
};

const animationLegendGridStyle: CSSProperties = {
  display: "grid",
  gap: "8px",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(230px, 100%), 1fr))",
};

const animationLegendItemStyle: CSSProperties = {
  alignItems: "center",
  background: "#ffffff",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  color: "#475569",
  display: "flex",
  fontSize: "13px",
  gap: "8px",
  lineHeight: 1.4,
  padding: "8px 10px",
};

const bodyShellStyle: CSSProperties = {
  position: "relative",
  width: "210px",
  height: "270px",
  border: "1px solid #bfdbfe",
  borderRadius: "46% 46% 40% 40%",
  background:
    "linear-gradient(180deg, rgba(239,246,255,0.96), rgba(191,219,254,0.28))",
  boxShadow: "inset 0 0 30px rgba(37,99,235,0.12)",
};

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const categoryCardHeaderStyle: CSSProperties = {
  alignItems: "flex-start",
  display: "flex",
  flexWrap: "wrap",
  gap: "8px",
  justifyContent: "space-between",
  marginBottom: "10px",
};

const categoryCardStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  padding: "12px",
};

const categorySelectButtonStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  color: "#334155",
  cursor: "pointer",
  fontSize: "12px",
  fontWeight: 850,
  margin: "0 0 10px",
  padding: "6px 8px",
};

const categoryGridStyle: CSSProperties = {
  display: "grid",
  gap: "10px",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))",
};

const categoryTitleStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "14px",
  lineHeight: 1.3,
  margin: 0,
};

const centralColumnStyle: CSSProperties = {
  position: "absolute",
  left: "50%",
  top: "16%",
  width: "8px",
  height: "72%",
  borderRadius: "999px",
  background: "#bfdbfe",
  transform: "translateX(-50%)",
};

const controlGridStyle: CSSProperties = {
  display: "grid",
  gap: "10px",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(230px, 100%), 1fr))",
};

const definitionListStyle: CSSProperties = {
  display: "grid",
  gap: "8px",
  margin: 0,
};

const definitionTermStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "12px",
  fontWeight: 800,
  lineHeight: 1.35,
  marginBottom: "2px",
};

const definitionValueStyle: CSSProperties = {
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
  margin: 0,
};

const disclaimerStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  color: "#92400e",
  fontSize: "13px",
  fontWeight: 750,
  lineHeight: 1.45,
  margin: "12px 0 0",
  padding: "10px",
};

const legendDotStyle: CSSProperties = {
  borderRadius: "999px",
  display: "inline-block",
  flex: "0 0 auto",
  height: "11px",
  width: "11px",
};

const legendRowStyle: CSSProperties = {
  alignItems: "center",
  color: "#475569",
  display: "flex",
  fontSize: "13px",
  gap: "8px",
  lineHeight: 1.4,
};

const listStyle: CSSProperties = {
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
  margin: 0,
  paddingLeft: "18px",
};

const modeBadgeStyle: CSSProperties = {
  alignItems: "center",
  background: "#eff6ff",
  border: "1px solid #bfdbfe",
  borderRadius: "999px",
  color: "#1d4ed8",
  display: "inline-flex",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.2,
  padding: "7px 10px",
};

const readinessPanelStyle: CSSProperties = {
  background: "#eff6ff",
  border: "1px solid #bfdbfe",
  borderRadius: "8px",
  padding: "12px",
};

const modelStatusStyle: CSSProperties = {
  background: "#f8fafc",
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  marginBottom: "16px",
  padding: "12px",
};

const modelStatusTextStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "15px",
  fontWeight: 850,
  lineHeight: 1.4,
  margin: 0,
};

const panelHeaderStyle: CSSProperties = {
  alignItems: "flex-start",
  display: "flex",
  flexWrap: "wrap",
  gap: "12px",
  justifyContent: "space-between",
  marginBottom: "12px",
};

const panelStyle: CSSProperties = {
  display: "grid",
  gap: "14px",
};

const panelTitleStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "17px",
  lineHeight: 1.3,
  margin: "0 0 6px",
};

const qualitative3dNodeStyle: CSSProperties = {
  appearance: "none",
  border: "2px solid #ffffff",
  borderRadius: "999px",
  cursor: "pointer",
  height: "24px",
  padding: 0,
  position: "absolute",
  transform: "translate(-50%, -50%)",
  width: "24px",
};

const qualitativeLegendStyle: CSSProperties = {
  display: "grid",
  gap: "8px",
  minWidth: "220px",
};

const smallLabelStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "11px",
  fontWeight: 850,
  lineHeight: 1.25,
  marginBottom: "4px",
  textTransform: "uppercase",
};

const selectedDetailStyle: CSSProperties = {
  background: "#f8fafc",
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  marginTop: "12px",
  padding: "10px",
};

const selectedDetailTitleStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "14px",
  fontWeight: 850,
  lineHeight: 1.35,
  margin: "0 0 6px",
};

const statusBadgeStyle: CSSProperties = {
  alignItems: "center",
  background: "#f8fafc",
  border: "1px solid #cbd5e1",
  borderRadius: "999px",
  color: "#475569",
  display: "inline-flex",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.2,
  padding: "6px 10px",
};

const statusChipStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid",
  borderRadius: "999px",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.2,
  padding: "5px 8px",
};

const subheadingStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
  margin: "0 0 8px",
};

const subPanelStyle: CSSProperties = {
  background: "#f8fafc",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  padding: "12px",
};

const svgStyle: CSSProperties = {
  display: "block",
  height: "auto",
  margin: "12px auto 0",
  maxWidth: "560px",
  minWidth: "420px",
  width: "100%",
};

const synthetic3dStyle: CSSProperties = {
  alignItems: "center",
  display: "flex",
  flexWrap: "wrap",
  gap: "16px",
  justifyContent: "center",
  marginTop: "12px",
};

const toggleLabelStyle: CSSProperties = {
  alignItems: "center",
  background: "#ffffff",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  color: "#334155",
  display: "flex",
  fontSize: "13px",
  fontWeight: 800,
  gap: "8px",
  lineHeight: 1.35,
  padding: "9px 10px",
};

const visualPanelStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  minWidth: 0,
  overflowX: "auto",
  padding: "14px",
};

const warningStyle: CSSProperties = {
  background: "#fffbeb",
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  color: "#92400e",
  fontSize: "14px",
  lineHeight: 1.55,
  padding: "12px",
};

const workspaceContentStyle: CSSProperties = {
  display: "grid",
  gap: "16px",
};

const workspaceHeaderStyle: CSSProperties = {
  alignItems: "flex-start",
  display: "flex",
  flexWrap: "wrap",
  gap: "14px",
  justifyContent: "space-between",
  marginBottom: "14px",
};

const workspaceStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  padding: "18px 20px",
};

const workspaceTitleStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "20px",
  lineHeight: 1.3,
  margin: "0 0 6px",
};
