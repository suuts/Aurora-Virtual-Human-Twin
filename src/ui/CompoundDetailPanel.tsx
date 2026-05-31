import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type {
  BenchmarkDefinition,
  BenchmarkRunResult,
  CompoundDefinition,
  ValidationStatus,
} from "../core/pbpkTypes";
import {
  formatRouteDose,
  getDetailMetricRows,
  getMetricGlossaryItems,
  getNotEvaluatedMetricRows,
  getParameterProvenanceLabels,
  getSelectedCompoundContext,
  getTeachingSummary,
  hasPartialBenchmarkCaution,
} from "./compoundDetailModel";
import { BodyAtlasPanel } from "./BodyAtlasPanel";
import { CompartmentMapPanel } from "./CompartmentMapPanel";
import { ConcentrationTimeChart } from "./ConcentrationTimeChart";
import { MassBalancePanel } from "./MassBalancePanel";
import { getPlaybackResetState, getPlaybackStep } from "./playbackModel";
import { ThreeSyntheticBodyPanel } from "./ThreeSyntheticBodyPanel";

export interface CompoundDetailPanelProps {
  benchmark: BenchmarkDefinition;
  compound: CompoundDefinition | undefined;
  datasetName: string;
  result: BenchmarkRunResult;
}

const STATUS_COLORS: Record<ValidationStatus, string> = {
  pass: "#166534",
  warn: "#92400e",
  fail: "#991b1b",
  "not-evaluated": "#475569",
};

function formatNumber(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return "Not evaluated";
  }

  return value < 0.01 && value > 0 ? value.toExponential(2) : value.toFixed(2);
}

function formatStatus(status: ValidationStatus): string {
  switch (status) {
    case "pass":
      return "Pass";
    case "warn":
      return "Warn";
    case "fail":
      return "Fail";
    case "not-evaluated":
      return "Not evaluated";
  }
}

export function CompoundDetailPanel({
  benchmark,
  compound,
  datasetName,
  result,
}: CompoundDetailPanelProps) {
  const metricRows = getDetailMetricRows(result, benchmark);
  const metricGlossaryItems = getMetricGlossaryItems();
  const notEvaluatedMetrics = getNotEvaluatedMetricRows(result, benchmark);
  const provenanceLabels = getParameterProvenanceLabels(
    result,
    benchmark,
    compound,
  );
  const showPartialBenchmarkCaution = hasPartialBenchmarkCaution(result, benchmark);
  const simulationDurationH = useMemo(
    () =>
      Math.max(
        benchmark.simulationSettings.durationH,
        result.curve?.points.at(-1)?.timeH ?? 0,
        0,
      ),
    [benchmark.simulationSettings.durationH, result.curve],
  );
  const [selectedTimeH, setSelectedTimeH] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const animationFrameRef = useRef<number | null>(null);
  const selectedContext = getSelectedCompoundContext(
    result,
    datasetName,
    selectedTimeH,
  );
  const playDisabled = isPlaying || simulationDurationH <= 0;
  const pauseDisabled = !isPlaying;

  useEffect(() => {
    const resetState = getPlaybackResetState();
    setSelectedTimeH(resetState.selectedTimeH);
    setIsPlaying(resetState.isPlaying);
  }, [result.benchmarkId]);

  useEffect(() => {
    if (!isPlaying) {
      return undefined;
    }

    let previousTimestampMs: number | null = null;

    const tick = (timestampMs: number) => {
      if (previousTimestampMs === null) {
        previousTimestampMs = timestampMs;
      }

      const deltaSeconds = (timestampMs - previousTimestampMs) / 1000;
      previousTimestampMs = timestampMs;

      setSelectedTimeH((currentTimeH) => {
        const step = getPlaybackStep(currentTimeH, deltaSeconds, simulationDurationH);

        if (step.isComplete) {
          setIsPlaying(false);
        }

        return step.nextTimeH;
      });

      animationFrameRef.current = window.requestAnimationFrame(tick);
    };

    animationFrameRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, simulationDurationH]);

  function resetPlayback() {
    const resetState = getPlaybackResetState();
    setSelectedTimeH(resetState.selectedTimeH);
    setIsPlaying(resetState.isPlaying);
  }

  return (
    <section
      aria-labelledby="compound-detail-title"
      style={{
        background: "#ffffff",
        border: "1px solid #d8dee6",
        borderRadius: "8px",
        boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
        padding: "18px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "16px",
          flexWrap: "wrap",
          marginBottom: "18px",
        }}
      >
        <div>
          <h2
            id="compound-detail-title"
            style={{ margin: "0 0 6px", fontSize: "22px", lineHeight: 1.25 }}
          >
            {result.compoundName}
          </h2>
          <p style={{ margin: 0, color: "#64748b", fontSize: "14px", lineHeight: 1.5 }}>
            {formatRouteDose(result)}
          </p>
        </div>
        <p
          style={{
            maxWidth: "440px",
            margin: 0,
            color: "#475569",
            fontSize: "14px",
            lineHeight: 1.55,
          }}
        >
          {result.contextOfUse}
        </p>
      </div>

      <aside aria-label="Selected Simulation Context" style={selectedContextStyle}>
        <strong style={selectedContextTitleStyle}>Selected Simulation Context</strong>
        <span>
          <strong>Dataset:</strong> {selectedContext.datasetName}
        </span>
        <span>
          <strong>Compound:</strong> {selectedContext.compoundName}
        </span>
        <span>
          <strong>Route and dose:</strong> {selectedContext.routeDoseLabel}
        </span>
        <span>
          <strong>Selected simulation time:</strong> {selectedContext.selectedTimeLabel}
        </span>
      </aside>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "16px",
          marginBottom: "18px",
        }}
      >
        <section style={detailSectionStyle}>
          <h3 style={detailHeadingStyle}>Teaching Use</h3>
          <p style={detailTextStyle}>{getTeachingSummary(compound)}</p>
        </section>

        <section style={detailSectionStyle}>
          <h3 style={detailHeadingStyle}>Mechanisms Tested</h3>
          <ul style={listStyle}>
            {result.mechanismsTested.map((mechanism) => (
              <li key={mechanism}>{mechanism}</li>
            ))}
          </ul>
        </section>
      </div>

      <section style={{ marginBottom: "18px" }}>
        <h3 style={detailHeadingStyle}>Parameter Provenance</h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: "10px",
          }}
        >
          {provenanceLabels.map((provenance) => (
            <div
              key={provenance.label}
              style={{
                border: "1px solid #e5eaf0",
                borderRadius: "8px",
                padding: "10px 12px",
                background: "#f8fafc",
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  marginBottom: "6px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "999px",
                  padding: "3px 8px",
                  background: "#ffffff",
                  color: "#334155",
                  fontSize: "12px",
                  fontWeight: 750,
                  lineHeight: 1.2,
                }}
              >
                {provenance.label}
              </span>
              <p style={{ ...detailTextStyle, fontSize: "13px" }}>
                {provenance.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-label="Simulation playback controls"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          flexWrap: "wrap",
          border: "1px solid #e5eaf0",
          borderRadius: "8px",
          background: "#f8fafc",
          marginBottom: "18px",
          padding: "12px 14px",
        }}
      >
        <div>
          <h3 style={{ ...detailHeadingStyle, marginBottom: "4px" }}>
            Synchronized Simulation Time
          </h3>
          <p style={detailTextStyle}>
            Current selected time: {selectedTimeH.toFixed(2)} h
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            aria-label="Play synchronized simulation time"
            disabled={playDisabled}
            onClick={() => setIsPlaying(true)}
            style={getPlaybackButtonStyle(playDisabled)}
            type="button"
          >
            Play
          </button>
          <button
            aria-label="Pause synchronized simulation time"
            disabled={pauseDisabled}
            onClick={() => setIsPlaying(false)}
            style={getPlaybackButtonStyle(pauseDisabled)}
            type="button"
          >
            Pause
          </button>
          <button
            aria-label="Reset synchronized simulation time to 0 hours"
            onClick={resetPlayback}
            style={getPlaybackButtonStyle(false)}
            type="button"
          >
            Reset to 0 h
          </button>
        </div>
      </section>

      <ConcentrationTimeChart
        compoundName={result.compoundName}
        curve={result.curve}
        selectedTimeH={selectedTimeH}
      />

      <BodyAtlasPanel
        compoundName={result.compoundName}
        curve={result.curve}
        selectedTimeH={selectedTimeH}
      />

      <ThreeSyntheticBodyPanel
        compoundName={result.compoundName}
        curve={result.curve}
        selectedTimeH={selectedTimeH}
      />

      <CompartmentMapPanel
        compoundName={result.compoundName}
        curve={result.curve}
        onSelectedTimeChange={(timeH) => {
          setIsPlaying(false);
          setSelectedTimeH(timeH);
        }}
        selectedTimeH={selectedTimeH}
        simulationDurationH={benchmark.simulationSettings.durationH}
      />

      <MassBalancePanel result={result} selectedTimeH={selectedTimeH} />

      <section
        aria-labelledby="metric-helper-title"
        style={{ ...detailSectionStyle, marginBottom: "18px" }}
      >
        <h3 id="metric-helper-title" style={detailHeadingStyle}>
          PK Metric Helper
        </h3>
        <dl
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: "10px",
            margin: 0,
          }}
        >
          {metricGlossaryItems.map((item) => (
            <div key={item.term} style={metricHelperItemStyle}>
              <dt
                style={{
                  color: "#1f2937",
                  fontSize: "13px",
                  fontWeight: 800,
                  lineHeight: 1.35,
                  marginBottom: "4px",
                }}
              >
                {item.term}
              </dt>
              <dd style={{ ...detailTextStyle, fontSize: "13px", margin: 0 }}>
                {item.description}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section style={{ marginBottom: "18px" }}>
        <h3 style={detailHeadingStyle}>Target Metrics</h3>
        {showPartialBenchmarkCaution ? (
          <p
            style={{
              margin: "0 0 10px",
              border: "1px solid #fcd34d",
              borderRadius: "8px",
              background: "#fffbeb",
              color: "#92400e",
              fontSize: "14px",
              fontWeight: 700,
              lineHeight: 1.45,
              padding: "10px 12px",
            }}
          >
            This benchmark is partial. Some endpoints are intentionally not
            evaluated.
          </p>
        ) : null}
        <div style={{ display: "grid", gap: "10px" }}>
          {metricRows.map((metric) => (
            <div
              key={metric.label}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "12px",
                alignItems: "start",
                border: "1px solid #e5eaf0",
                borderRadius: "8px",
                padding: "12px",
              }}
            >
              <strong style={{ color: "#1f2937", fontSize: "14px" }}>
                {metric.label}
              </strong>
              <span
                style={{
                  color: STATUS_COLORS[metric.status],
                  fontSize: "14px",
                  fontWeight: 750,
                  lineHeight: 1.45,
                }}
              >
                {formatStatus(metric.status)}: {formatNumber(metric.predicted)}{" "}
                {metric.unit}
              </span>
              <span style={{ color: "#64748b", fontSize: "13px", lineHeight: 1.45 }}>
                Target: {formatNumber(metric.observed)} {metric.unit}.{" "}
                {metric.targetNote}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: "18px" }}>
        <h3 style={detailHeadingStyle}>Not Evaluated</h3>
        {notEvaluatedMetrics.length > 0 ? (
          <ul style={listStyle}>
            {notEvaluatedMetrics.map((metric) => (
              <li key={metric.label}>
                <strong>{metric.label}:</strong> {metric.targetNote} {metric.message}
              </li>
            ))}
          </ul>
        ) : (
          <p style={detailTextStyle}>
            All target metrics in this benchmark have broad educational
            comparison values.
          </p>
        )}
      </section>

      <section>
        <h3 style={detailHeadingStyle}>Model Limitations</h3>
        <p style={detailTextStyle}>
          This simplified PBPK model uses educational 70 kg adult defaults,
          five coarse compartments, first-order absorption, simple tissue
          partitioning, and fixed-step RK4 integration. It is not medical advice,
          not dosing guidance, not clinically validated, and not a clinical or
          regulatory decision tool.
        </p>
      </section>
    </section>
  );
}

const detailSectionStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  padding: "14px",
  background: "#f8fafc",
};

const selectedContextStyle: CSSProperties = {
  position: "sticky",
  top: 0,
  zIndex: 1,
  display: "flex",
  alignItems: "center",
  gap: "10px",
  flexWrap: "wrap",
  border: "1px solid #bfdbfe",
  borderRadius: "8px",
  background: "#eff6ff",
  color: "#1e3a8a",
  fontSize: "13px",
  lineHeight: 1.4,
  marginBottom: "18px",
  padding: "10px 12px",
};

const selectedContextTitleStyle: CSSProperties = {
  color: "#1e3a8a",
  fontSize: "13px",
  fontWeight: 850,
  lineHeight: 1.4,
  marginRight: "4px",
};

const detailHeadingStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const detailTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const listStyle: CSSProperties = {
  margin: 0,
  paddingLeft: "18px",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const metricHelperItemStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "10px 12px",
};

const playbackButtonStyleBase: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  background: "#ffffff",
  color: "#1f2937",
  fontSize: "14px",
  fontWeight: 750,
  padding: "8px 12px",
};

function getPlaybackButtonStyle(disabled: boolean): CSSProperties {
  return {
    ...playbackButtonStyleBase,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.58 : 1,
  };
}
