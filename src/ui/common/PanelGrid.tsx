import type { ReactNode } from "react";

export function PanelGrid({ children }: { children: ReactNode }) {
  return <div className="aurora-panel-grid">{children}</div>;
}
