// Docs-contract lint for the githubfixer skill repo (zero dependencies).
// Verifies: required files, SKILL.md frontmatter, README required sections,
// resolvable local Markdown links, standard MIT LICENSE text, troubleshoot
// footer, and no machine-specific absolute paths in README/SKILL.
// Run: npm run lint  (exits 1 listing every failure, 0 when clean)
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const read = (rel) => readFileSync(path.join(root, rel), "utf8");

// 1. Required files
const requiredFiles = [
  "SKILL.md",
  "README.md",
  "LICENSE",
  "troubleshoot.md",
  "CHANGELOG.md",
  "package.json",
  "scripts/lint.mjs",
  ".github/workflows/lint.yml",
  "references/README-TEMPLATE.md",
  "references/TROUBLESHOOT-TEMPLATE.md",
];
for (const rel of requiredFiles) {
  check(existsSync(path.join(root, rel)), `missing required file: ${rel}`);
}

// 2. SKILL.md frontmatter
const skill = read("SKILL.md");
check(skill.startsWith("---"), "SKILL.md: missing YAML frontmatter");
check(/^name:\s*githubfixer\s*$/m.test(skill), "SKILL.md: frontmatter name must be githubfixer");
check(/^description:\s*\S/m.test(skill), "SKILL.md: frontmatter description missing");

// 3. README required sections (comprehensive meta-prompt format, in order)
const readme = read("README.md");
const requiredSections = [
  "# githubfixer",
  "## Table of Contents",
  "## Overview",
  "## Features",
  "## Tech Stack",
  "## Project File Structure",
  "## Prerequisites",
  "## Quick Start",
  "## Deployment Workflow",
  "## Scripts Reference",
  "## Git Commit Commands",
  "## Tutorials & Use Cases",
  "## Resources",
  "## GitHub Stats",
  "## Contributing",
  "## License",
  "## Contact & Support",
  "## Acknowledgments",
  "<details>",
];
let lastIndex = -1;
for (const heading of requiredSections) {
  const idx = readme.indexOf(heading);
  check(idx !== -1, `README.md: missing section "${heading}"`);
  check(idx > lastIndex, `README.md: section "${heading}" out of order`);
  lastIndex = idx;
}

// 4. Local relative Markdown links resolve (README, SKILL, troubleshoot)
const linkRe = /\[[^\]]*\]\(([^)\s]+)\)/g;
for (const rel of ["README.md", "SKILL.md", "troubleshoot.md"]) {
  const text = read(rel);
  for (const match of text.matchAll(linkRe)) {
    const target = match[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const clean = target.split("#")[0];
    if (!clean) continue;
    const resolved = path.resolve(root, path.dirname(rel), clean);
    check(existsSync(resolved), `${rel}: broken local link "${target}"`);
  }
}

// 5. LICENSE is the standard MIT text
const license = read("LICENSE");
check(license.startsWith("MIT License"), "LICENSE: must start with 'MIT License'");
check(license.includes('PROVIDED "AS IS"'), 'LICENSE: missing standard PROVIDED "AS IS" clause');
check(!license.includes("PROVDID"), "LICENSE: contains typo PROVDID");

// 5b. CHANGELOG.md update-log convention (Keep a Changelog, Unreleased on top)
const changelog = read("CHANGELOG.md");
check(changelog.includes("## [Unreleased]"), "CHANGELOG.md: missing '## [Unreleased]' heading");
check(/## \[\d+\.\d+\.\d+\]/.test(changelog), "CHANGELOG.md: missing any dated version section");

// 6. troubleshoot.md footer convention
const trouble = read("troubleshoot.md");
check(trouble.includes("Last updated"), "troubleshoot.md: missing Last updated footer");
check(
  trouble.includes("Add an entry whenever"),
  "troubleshoot.md: missing 'Add an entry whenever' footer guidance"
);

// 7. No machine-specific absolute paths (generic <name> placeholder allowed)
const absPathRe = /C:\\Users\\(?!<)/;
check(!absPathRe.test(readme), "README.md: contains a machine-specific absolute path");
check(!absPathRe.test(skill), "SKILL.md: contains a machine-specific absolute path");

if (failures.length > 0) {
  console.error(`lint: ${failures.length} check(s) failed:`);
  for (const f of failures) console.error(`  FAIL ${f}`);
  process.exit(1);
}
console.log("lint: all checks passed");
