import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function readRepoFile(path: string): string {
  return readFileSync(resolve(process.cwd(), path), "utf8");
}

describe("repository governance documentation", () => {
  it("README links to AGENTS and contributor quickstart", () => {
    const readme = readRepoFile("README.md");

    expect(readme).toContain("[AI coding agent instructions](./AGENTS.md)");
    expect(readme).toContain(
      "[Contributor quickstart](./docs/CONTRIBUTOR_QUICKSTART.md)",
    );
    expect(readme).toContain("[Disclaimer](./DISCLAIMER.md)");
    expect(readme).toContain("[Contributing](./CONTRIBUTING.md)");
    expect(readme).toContain("[Security and sensitive data policy](./SECURITY.md)");
    expect(readme).toContain("[Documentation folder](./docs)");
  });

  it("AGENTS documents commands, core boundary, and safety rules", () => {
    const agents = readRepoFile("AGENTS.md");

    expect(agents).toContain("npm.cmd install");
    expect(agents).toContain("npm.cmd run dev");
    expect(agents).toContain("npm.cmd test");
    expect(agents).toContain("npm.cmd run build");
    expect(agents).toContain("src/core");
    expect(agents).toContain("must not import React, Three.js, DOM APIs, CSS");
    expect(agents).toContain("imported evidence remains user-supplied / unverified");
    expect(agents).toContain("evidence does not automatically validate gates");
  });

  it("contributor quickstart names safe and unsafe contribution boundaries", () => {
    const quickstart = readRepoFile("docs/CONTRIBUTOR_QUICKSTART.md");

    expect(quickstart).toContain("Small Molecule PBPK");
    expect(quickstart).toContain("Materials Atlas / Nanocarrier Prototype");
    expect(quickstart).toContain("accessibility improvements");
    expect(quickstart).toContain("evidence schema validation");
    expect(quickstart).toContain("dosing guidance");
    expect(quickstart).toContain("fake references");
    expect(quickstart).toContain("unsupported nanomedicine claims");
  });

  it("governance docs do not include invented citation patterns or validation claims", () => {
    const combined = [
      readRepoFile("README.md"),
      readRepoFile("AGENTS.md"),
      readRepoFile("docs/CONTRIBUTOR_QUICKSTART.md"),
    ].join("\n").toLowerCase();

    expect(combined).not.toMatch(/\b10\.\d{4,9}\//);
    expect(combined).not.toContain("doi.org/");
    expect(combined).not.toContain("pmid");
    expect(combined).not.toContain("clinically validated");
    expect(combined).not.toContain("validated for clinical");
  });
});

