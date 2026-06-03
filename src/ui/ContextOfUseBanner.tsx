import { auroraTokens } from "./common/VisualTokens";

export function ContextOfUseBanner() {
  return (
    <section
      aria-label="Context of use"
      className="aurora-context-banner"
      style={{
        padding: "12px 16px",
        borderBottom: `1px solid ${auroraTokens.border}`,
        background: "#f8fafc",
        color: auroraTokens.textPrimary,
        fontFamily:
          "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
        fontSize: "14px",
        fontWeight: 750,
        lineHeight: 1.45,
        position: "sticky",
        top: 0,
        zIndex: 20,
      }}
    >
      Educational simulation only. Not medical advice. Not dosing guidance. Not a
      clinical or regulatory decision tool.
    </section>
  );
}
