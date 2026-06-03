import type { ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  return <main className="aurora-app">{children}</main>;
}
