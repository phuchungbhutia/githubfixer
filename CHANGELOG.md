# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.0] - 2026-12-15

### Added
- **CHANGELOG.md update-log requirement** in the githubfixer workflow: Phase 5 (Repo hygiene) now mandates creating/maintaining a Keep-a-Changelog file at repo root, seeded from `git log` for existing repos and updated in the same commit as each user-facing change; Phase 9 (Final report) and the Pitfalls checklist carry matching items, and the skill description names the deliverable.
- Docs-contract lint now requires `CHANGELOG.md` with an `## [Unreleased]` heading plus at least one dated version section (`scripts/lint.mjs` check 5b).

## [1.0.0] - 2026-12-12

### Added
- Initial githubfixer skill playbook (2026-12-10): audit → fix buildability blockers → templated README → `troubleshoot.md` → repo hygiene → fresh-clone verification → publish & prove, proven on `phuchungbhutia/reel-project`.
- Comprehensive templated `README.md` and `troubleshoot.md` in the meta-prompt format (2026-12-12).
- Docs-contract lint (`scripts/lint.mjs`), `package.json` manifest, and GitHub Actions CI workflow (2026-12-12).
- MIT `LICENSE` and `.gitignore` repo hygiene (2026-12-12).

[Unreleased]: https://github.com/phuchungbhutia/githubfixer/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/phuchungbhutia/githubfixer/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/phuchungbhutia/githubfixer/releases/tag/v1.0.0
