/// <reference types="vite/client" />

import { describe, expect, it } from "vitest";

const coreSources = import.meta.glob("../core/**/*.{ts,tsx}", {
  eager: true,
  import: "default",
  query: "?raw",
}) as Record<string, string>;

const FORBIDDEN_CORE_PATTERNS = [
  /\bfrom\s+["']react["']/i,
  /\bfrom\s+["']three["']/i,
  /\bfrom\s+["']@react-three\/fiber["']/i,
  /\bfrom\s+["']@react-three\/drei["']/i,
  /\bdocument\./i,
  /\bwindow\./i,
  /\bHTMLElement\b/i,
  /\bCSSStyleDeclaration\b/i,
];

describe("scientific core boundaries", () => {
  it("keeps src/core free of UI, Three.js, DOM, and browser-only imports", () => {
    const violations = Object.entries(coreSources).flatMap(([fileName, source]) =>
      FORBIDDEN_CORE_PATTERNS.filter((pattern) => pattern.test(source)).map(
        (pattern) => `${fileName}: ${pattern.source}`,
      ),
    );

    expect(violations).toEqual([]);
  });
});
