import type { ComponentPropsWithoutRef, ReactNode } from "react";

export function Card({
  children,
  className = "",
  ...sectionProps
}: {
  children: ReactNode;
  className?: string;
} & ComponentPropsWithoutRef<"section">) {
  return (
    <section
      {...sectionProps}
      className={`aurora-card ${className}`.trim()}
    >
      {children}
    </section>
  );
}
