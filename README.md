# githubfixer

**Agent skill: audit, repair, document, and publish any code repository end-to-end — fresh-clone-verified.**

`githubfixer` takes a project that "works on my machine" and turns it into a publishable GitHub repo: it diagnoses why a fresh clone doesn't build, fixes the blockers, writes a comprehensive templated `README.md` and a `troubleshoot.md` problem log, adds repo hygiene (LICENSE, `.gitignore`, CI), optionally vendors agent skills, proves the build from a real fresh clone, and publishes via `gh` with CI/artifacts verified. It is built for developers and agent-harness users who inherit a working-but-unpublishable project and need it professionalized without breaking what already works. The workflow was proven on `phuchungbhutia/reel-project` (2026-12-10), where the fresh-clone test caught two real blockers — a vendored-skills typecheck leak and a hardcoded QA size expectation — before anything was claimed as done.

[![Lint](https://github.com/phuchungbhutia/githubfixer/actions/workflows/lint.yml/badge.svg)](https://github.com/phuchungbhutia/githubfixer/actions/workflows/lint.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node-%3E%3D18-green)](https://nodejs.org/)
[![Stars](https://img.shields.io/github/stars/phuchungbhutia/githubfixer?style=social)](https://github.com/phuchungbhutia/githubfixer/stargazers)

> No hosted demo or GitHub Pages site — this is an agent skill; install it locally (see [Quick Start](#quick-start)) and invoke it from your harness.
> Repository: <https://github.com/phuchungbhutia/githubfixer>

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project File Structure](#project-file-structure)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Deployment Workflow](#deployment-workflow)
- [Scripts Reference](#scripts-reference)
- [Git Commit Commands](#git-commit-commands)
- [Tutorials & Use Cases](#tutorials--use-cases)
- [Resources](#resources)
- [GitHub Stats](#github-stats)
- [Contributing](#contributing)
- [License](#license)
- [Contact & Support](#contact--support)
- [Acknowledgments](#acknowledgments)

## Overview

Most broken repos fail the same way: they run on the author's machine but not from a fresh clone — undeclared dependencies, hardcoded paths and sizes, placeholder metadata, and a default README that claims things the tree can't back up. `githubfixer` fixes that in a fixed 9-phase order (intake → audit → fix blockers → README → troubleshoot → hygiene → vendored skills → fresh-clone verify → publish & prove), defined in [`SKILL.md`](SKILL.md). The core rule is *verify, don't assume*: every README claim must be true of the committed tree, and the mandatory fresh-clone test (Phase 7) is what catches the blockers local runs hide. Deliverables this repo ships:

| Deliverable | What it is |
|---|---|
| [`SKILL.md`](SKILL.md) | The skill itself: rules, 9 phases, worked example, pitfalls checklist |
| [`references/README-TEMPLATE.md`](references/README-TEMPLATE.md) | Fill-in README skeleton in the comprehensive meta-prompt format |
| [`references/TROUBLESHOOT-TEMPLATE.md`](references/TROUBLESHOOT-TEMPLATE.md) | `troubleshoot.md` skeleton: Problem → Cause → Fix, grouped by area |
| [`troubleshoot.md`](troubleshoot.md) | This repo's own problem log, seeded from the proven run and this hardening pass |

## Features

- **End-to-end repo fixing** — [`SKILL.md`](SKILL.md) Phases 0–9: intake from manifests, audit (tree, largest files, absolute-path/hardcode greps, placeholder metadata), ordered blocker fixes, docs, hygiene, publish.
- **Buildability fixes first** — dependency manifests (Phase 2.1), portable tool resolution via `shutil.which` resolver (Phase 2.2), tsconfig scope-leak exclusions (Phase 2.3), env-parameterized QA expectations such as `EXPECTED_SIZE` (Phase 2.4).
- **Comprehensive README generation** — [`references/README-TEMPLATE.md`](references/README-TEMPLATE.md): badges that resolve, TOC, features naming the implementing files, real tree, deployment steps, scripts table, tutorials, stats, contributing, self-assessment.
- **Problem log discipline** — [`references/TROUBLESHOOT-TEMPLATE.md`](references/TROUBLESHOOT-TEMPLATE.md) plus this repo's [`troubleshoot.md`](troubleshoot.md): every problem costing >15 minutes to diagnose gets a Problem → Cause → Fix entry.
- **Repo hygiene** — `LICENSE` (MIT), `.gitignore`, manifest metadata, and a CI lint workflow (`.github/workflows/lint.yml`) so the README badge is real.
- **Optional skill vendoring** — Phase 6 in [`SKILL.md`](SKILL.md): copy text-only skills into `skills/`, index them in `skills/README.md`, exclude them from typechecking.
- **Fresh-clone verification** — Phase 7 in [`SKILL.md`](SKILL.md): clone to a spaceless temp dir, clean install, lint must be 0 errors, eyeball one output; untested paths are labeled untested.
- **Docs-contract lint** — [`scripts/lint.mjs`](scripts/lint.mjs) via `npm run lint`: required files, SKILL frontmatter, README sections, resolvable local links, LICENSE text. Runs in CI on every push.

## Tech Stack

| Layer | Technology |
|---|---|
| Skill definition | Markdown (`SKILL.md` with YAML frontmatter) |
| Templates | Markdown (`references/README-TEMPLATE.md`, `references/TROUBLESHOOT-TEMPLATE.md`) |
| Lint (local + CI) | Node.js >= 18, zero dependencies (`scripts/lint.mjs`, `package.json`) |
| CI | GitHub Actions (`actions/checkout`, `actions/setup-node`) |
| Publish flow (user projects) | GitHub CLI (`gh`), Git |

## Project File Structure

```text
githubfixer/
├── .github/
│   └── workflows/
│       └── lint.yml               # CI lint workflow (npm run lint)
├── references/
│   ├── README-TEMPLATE.md         # Comprehensive README skeleton (meta-prompt format)
│   └── TROUBLESHOOT-TEMPLATE.md   # troubleshoot.md skeleton
├── scripts/
│   └── lint.mjs                   # Docs-contract lint — no dependencies
├── .gitignore
├── LICENSE                        # MIT
├── package-lock.json              # Generated by npm — do not hand-edit
├── package.json                   # Manifest: name, license, lint script
├── README.md                      # This file
├── SKILL.md                       # The skill: 9-phase workflow
└── troubleshoot.md                # Problems & fixes log
```

## Prerequisites

- **Git** — to clone and commit.
- **Node.js >= 18 with npm** — only for `npm run lint` (the skill content itself is plain Markdown; see `engines` in [`package.json`](package.json)).
- **GitHub CLI (`gh`)** — only when following Phase 8 publish steps on your own projects; check `gh auth status` first (multi-account machines trap — see [`troubleshoot.md`](troubleshoot.md) §4.2).
- **Windows / PowerShell notes:** chain commands with `;` (PowerShell 5.1 has no `&&`), avoid `$Input` (reserved — use `$InFile`), clone test copies to a spaceless path such as `$env:TEMP\githubfixer-fresh`, and keep `.ps1` examples ASCII-only. Full traps are logged in [`troubleshoot.md`](troubleshoot.md).

If quality checks misbehave, read [`troubleshoot.md`](troubleshoot.md) before debugging — most traps there are environment-specific and repeat.

## Quick Start

```console
git clone https://github.com/phuchungbhutia/githubfixer.git
cd githubfixer
npm run lint
```

`npm run lint` is the cheapest smoke test: it verifies the docs contract (required files, frontmatter, README sections, local links, LICENSE) and must exit 0. Then install the skill so any agent session can invoke it:

```powershell
Copy-Item . "$HOME\.agents\skills\githubfixer\" -Recurse -Force
```

(Or the equivalent `~/.config/opencode/skills/` / project `.agents/skills/` path for your harness.) Invoke by name or intent: “Use **githubfixer** on this repo”, “Fix my repo / it won't build from a fresh clone”, “Make a GitHub repo for this project”, or paste the README meta-prompt template with your project facts.

## Deployment Workflow

Publishing a change to this skill repo, in order:

1. Edit `SKILL.md` and/or the files under `references/` (keep the templates' section order and accuracy rules).
2. Run the quality gate: `npm run lint` — must exit 0 before committing.
3. Stage with a size/secret check, then commit (see [Git Commit Commands](#git-commit-commands)).
4. Push and watch the Lint workflow go green: `gh run list --limit 3` (or the Actions tab). CI runs the same `npm run lint` on `ubuntu-latest` with Node 20.
5. For build-affecting changes (none in a docs-only change), do the Phase 7 fresh-clone test: `git clone https://github.com/phuchungbhutia/githubfixer.git $env:TEMP\githubfixer-fresh`, then `npm run lint` inside the clone.

No environment variables are required for this repo. (Variables such as `EXPECTED_SIZE` belong to the *user projects* the skill fixes — Phase 2.4 of [`SKILL.md`](SKILL.md) — not to this skill repo.)

### Render on demand — GitHub Actions

This repo has no `workflow_dispatch` workflow: there is nothing expensive to render. The skill *teaches* adding one to user projects (Phase 5 in [`SKILL.md`](SKILL.md)): a dispatch workflow that renders artifacts, uploads reports even on QA failure (`if-no-files-found: warn` + `always()`), and is proven by downloading and probing real artifacts (Phase 8).

## Scripts Reference

| Script | What it does |
|---|---|
| `npm run lint` (`scripts/lint.mjs`) | Docs-contract check over the repo tree: required files exist; `SKILL.md` frontmatter has `name`/`description`; `README.md` has every required section; relative Markdown links resolve; `LICENSE` is the standard MIT text; `troubleshoot.md` footer present. Inputs: repo tree → outputs: exit 0, or exit 1 listing each failure. Zero dependencies. |

## Git Commit Commands

```console
git status
git add -A
git commit -m "docs: expand README to comprehensive format"
git log --oneline -10
git push
```

Convention: [Conventional Commits](https://www.conventionalcommits.org/) — `feat:`, `fix:`, `docs:`, `chore:` — imperative subject, ≤72 chars, one logical change per commit, push after each meaningful unit. On PowerShell, chain with `;` instead of `&&`, e.g. `git add -A; git commit -m "fix: ..."; git push`.

## Tutorials & Use Cases

1. **Fix a repo that won't build from a fresh clone** — install the skill, point it at the repo, and let Phases 0–2 run: audit finds undeclared deps/hardcoded paths, fixes land as small commits (manifest, tool resolver, tsconfig exclusions, env-parameterized expectations), then Phase 7 proves a real fresh clone builds before Phase 8 publishes.
2. **Professionalize a working-but-undocumented project** — ask for the comprehensive README format: the agent fills [`references/README-TEMPLATE.md`](references/README-TEMPLATE.md) from your manifests/scripts (never invented commands), writes `troubleshoot.md` from your history, and adds LICENSE/`.gitignore`/CI hygiene so every badge resolves.
3. **Vendor agent skills into a project repo** — follow Phase 6 of [`SKILL.md`](SKILL.md): copy text-only skills into `skills/<id>/` (excluding binaries, `node_modules/`, >1 MB files), index them in `skills/README.md`, and exclude `skills/` from tsconfig so template code can't break your build — the exact leak the proven run hit.

## Resources

- This repo: [`SKILL.md`](SKILL.md) (workflow), [`references/README-TEMPLATE.md`](references/README-TEMPLATE.md), [`references/TROUBLESHOOT-TEMPLATE.md`](references/TROUBLESHOOT-TEMPLATE.md), [`troubleshoot.md`](troubleshoot.md)
- [GitHub CLI manual](https://cli.github.com/manual/) — `gh repo create`, `gh run list`, `gh api` used in Phase 8
- [GitHub Actions docs](https://docs.github.com/en/actions) — workflow syntax, badges, artifacts
- [Conventional Commits](https://www.conventionalcommits.org/) — commit convention used here
- [MIT License](https://opensource.org/license/mit) — text in [`LICENSE`](LICENSE)
- Proven run: `phuchungbhutia/reel-project` (2026-12-10) — templated README + `troubleshoot.md`, CI green, fresh-clone verified, 9 skills vendored, cloud renders proven live with downloaded artifacts

## GitHub Stats

[![Stars](https://img.shields.io/github/stars/phuchungbhutia/githubfixer?style=social)](https://github.com/phuchungbhutia/githubfixer/stargazers)
[![Forks](https://img.shields.io/github/forks/phuchungbhutia/githubfixer?style=social)](https://github.com/phuchungbhutia/githubfixer/network/members)
[![Issues](https://img.shields.io/github/issues/phuchungbhutia/githubfixer)](https://github.com/phuchungbhutia/githubfixer/issues)

Live charts: [commit activity](https://github.com/phuchungbhutia/githubfixer/graphs/commit-activity) · [contributors](https://github.com/phuchungbhutia/githubfixer/graphs/contributors) · [pulse](https://github.com/phuchungbhutia/githubfixer/pulse)

## Contributing

1. Fork the repo and branch (`feat/...`, `fix/...`, `docs/...`); keep changes small and focused.
2. Style: Markdown only for skill/template prose; Conventional Commits, imperative subject ≤72 chars; keep `.ps1` examples ASCII-only and PowerShell-safe (`;` chaining, no `&&`).
3. Quality gate: `npm run lint` must pass locally **and** in CI (the Lint workflow) before merge. If you change required sections, update `scripts/lint.mjs` in the same PR.
4. Generated files: `package-lock.json` is generated by npm — regenerate with `npm install --package-lock-only`, never hand-edit. `node_modules/` and build outputs stay git-ignored.
5. Issues: check [`troubleshoot.md`](troubleshoot.md) first — most environment traps are already logged; include the exact error text, OS/shell, and `git log --oneline -5` output.
6. PR rules: small diffs, CI green, update `troubleshoot.md` when your change fixes a >15-minute debugging trap.

## License

MIT — see [`LICENSE`](LICENSE). The skill text itself is free to copy, adapt, and redistribute with attribution. No third-party assets are bundled in this repo.

## Contact & Support

- Maintainer: [@phuchungbhutia](https://github.com/phuchungbhutia)
- Bugs & feature requests: [Issues](https://github.com/phuchungbhutia/githubfixer/issues)
- Discussions are not enabled on this repo — please use Issues.

## Acknowledgments

- `phuchungbhutia/reel-project` (2026-12-10) — the proven production run this skill was distilled from.
- The comprehensive README meta-prompt format — structural source of [`references/README-TEMPLATE.md`](references/README-TEMPLATE.md).
- GitHub CLI and GitHub Actions — publish/prove tooling used in Phases 5 and 8.

---
<details>
<summary>README self-assessment (meta-prompt QA)</summary>

- [x] All 21 meta-prompt sections present, in order (title/tagline → badges → repo URL → TOC → overview → features → tech stack → tree → prerequisites → quick start → deployment → scripts → commits → tutorials → resources → stats → contributing → license → contact → acknowledgments → this note). The template's conditional *Agent Skills* section is omitted: this repo *is* a skill and vendors no `skills/` directory.
- [x] Commands copied from real sources: `npm run lint` from `package.json`, clone URL and install command from the pre-existing README, `gh` commands from `SKILL.md` Phase 8.
- [x] Badges resolve: Lint badge backed by `.github/workflows/lint.yml`; Stars/Forks/Issues shields target this existing repo.
- [x] File tree matches the committed tree (including generated `package-lock.json`, marked as such).
- [x] Assumptions/defaults made explicit: MIT + public (skill defaults), no GitHub Pages/demo, Discussions disabled (Issues only), Node >= 18 for lint only, Windows/PowerShell examples alongside cross-platform commands, no env vars required in this repo.
</details>
