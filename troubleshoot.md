# Troubleshooting — githubfixer

Every problem hit while building/running [githubfixer](README.md), with cause and the fix that shipped.
Read this before debugging — most traps are environment-specific and repeat.

Proven-run entries (§2.1, §3.1, §5.1, §6.1) come from `phuchungbhutia/reel-project` (2026-12-10), documented in [`SKILL.md`](SKILL.md). Entries from this repo's own hardening pass are dated 2026-12-12.

---

## 1. Setup & environment

### 1.1 PowerShell has no `&&` chaining
- **Problem:** `cd C:\... && git status -sb` fails with `The token '&&' is not a valid statement separator in this version.` / `FullyQualifiedErrorId : InvalidEndOfLine`.
- **Cause:** Windows PowerShell 5.1 does not support `&&` (added in PowerShell 7). Copy-pasted Bash/CI one-liners break immediately.
- **Fix:** Chain with `;` — `cd <path>; git status -sb` — or run commands on separate lines. Never write `&&` in `.ps1` snippets meant for 5.1.

### 1.2 Paths with spaces break clones and tooling
- **Problem:** Fresh-clone verification or builds fail intermittently when the clone lives under a path containing spaces (e.g. `C:\Users\<name>\My Projects\...`).
- **Cause:** Several tools (bundled compositor binaries, some render/QA scripts) tokenize paths naively and split on spaces.
- **Fix:** Clone test copies to a spaceless path: `git clone <url> $env:TEMP\githubfixer-fresh`, then run install/lint inside that clone. Delete the test clone when done.

### 1.3 Reserved PowerShell variables and stderr-as-error
- **Problem:** Scripts using `$Input` misbehave; `gh`/`git` appear to fail (exit 1, `NativeCommandError`) even on success because their progress output goes to stderr.
- **Cause:** `$Input` is an automatic variable in PowerShell; `$ErrorActionPreference = "Stop"` aborts on any stderr text, and PowerShell surfaces native-command stderr as errors.
- **Fix:** Use `$InFile` for file-path variables. Never wrap `ffmpeg`/`gh` calls in `$ErrorActionPreference="Stop"` blocks; judge success by output text (e.g. `[new branch]`, `RUN_PASS`) or `--exit-status`, not `$LASTEXITCODE` alone. Keep `.ps1` files ASCII-only.

## 2. Dependencies

### 2.1 Missing dependency manifest — "works on my machine" (proven run)
- **Problem:** Fresh clone cannot install/run: Python imports (`edge_tts`, `faster_whisper`, `numpy`, `scipy`, `PIL`) have no `requirements.txt`; docs also missed `scipy`.
- **Cause:** Dependencies were installed ad-hoc on the author machine and never declared.
- **Fix:** Create `requirements.txt` with sane version floors for every imported package; commit the lockfile (`package-lock.json` for npm) so CI can run `npm ci`. Regenerate lockfiles with the package manager — never hand-edit.

### 2.2 Lockfile required by `npm ci` in CI
- **Problem:** A CI step running `npm ci` fails on a fresh checkout with a missing/invalid lockfile error.
- **Cause:** `npm ci` deletes `node_modules` and installs exactly from `package-lock.json`; without a committed lockfile there is nothing to install from (and local `node_modules` masks the gap).
- **Fix:** Commit `package-lock.json` (generate via `npm install --package-lock-only`). This repo's lint has zero dependencies, so CI simply runs `npm run lint` — but the lockfile is still committed for reproducibility.

## 3. Build & typecheck

### 3.1 Type-checker scope leak from vendored templates (proven run)
- **Problem:** Fresh-clone `tsc` fails on vendored skill templates/examples under `skills/` importing packages the project never installs (`three`, `@remotion/google-fonts/...`). CI went red on the skills commit specifically.
- **Cause:** Default tsconfigs with no `include` type-check *everything* in the tree, including documentation templates that are not project code.
- **Fix:** Exclude them in `tsconfig.json`: `"exclude": ["node_modules", "skills", ...]`. Verify with `npm run lint` locally *and* in the fresh clone. (Not applicable to this docs-only repo — no tsconfig — but mandatory whenever skills are vendored into a code repo, per `SKILL.md` Phase 6.)

### 3.2 Scratch files inside compiled directories
- **Problem:** A scratch `.ts` file left in `out/` breaks `tsc` compilation of the real project.
- **Cause:** Build output directories are still inside the typecheck scope.
- **Fix:** Name scratch/notes files `.txt` (or keep them outside compiled dirs); never commit build outputs (`out/`, `dist/`).

## 4. Runtime

### 4.1 PowerShell surfaces native stderr as failure (see §1.3)
- **Problem:** `gh`/`git`/`ffmpeg` commands "fail" with exit code 1 despite succeeding; wrapper scripts abort on first stderr line.
- **Fix:** As §1.3 — judge by output text / `--exit-status`; don't set `$ErrorActionPreference="Stop"` around such commands.

### 4.2 Multi-account `gh` — wrong active account
- **Problem:** `gh repo create` publishes under an unexpected owner when several GitHub accounts are signed in.
- **Cause:** Only one account is *active*; the others are inactive fallbacks. Nothing warns you at create time.
- **Fix:** Always run `gh auth status` before creating/pushing and confirm `Active account: true` is the intended owner (this repo: `phuchungbhutia`). Switch with `gh auth switch` if needed.

### 4.3 `$Input` is reserved in PowerShell
- **Problem:** A script variable named `$Input` shadows the automatic enumerator and behaves unpredictably.
- **Fix:** Name path variables `$InFile` (or similar); avoid all automatic-variable names (`$HOME`, `$PID`, `$Error`...). Related trap: use `${Var}:` before a colon in double-quoted strings, e.g. `"${HOME}: done"`.

## 5. Media / data pipeline

### 5.1 Hardcoded QA expectations fail alternate-quality runs (proven run)
- **Problem:** A QA check asserting `width == 1440` fails CI renders done at lower quality/dry-run settings, even though the render is correct.
- **Cause:** One machine's production expectation was hardcoded into a shared script.
- **Fix:** Parameterize via env var with the production value as default: `EXPECTED_SIZE=1440x2560` (same pattern for ports, frame counts, loudness bands). CI render workflows set the env explicitly per quality selector.

### 5.2 Sample peak ≠ true peak (mastering overshoot)
- **Problem:** Audio passes a sample-peak check but exceeds the true-peak ceiling after encoding/mastering.
- **Cause:** Inter-sample peaks are invisible to sample-peak metering; lossy encoding can push peaks higher.
- **Fix:** Measure true peak, search for a ceiling that keeps true peak within target, and keep loudness bands env-tunable (default = production band) so alternate encodes don't false-fail QA.

## 6. QA & finishing

### 6.1 Missing probe/check tools (proven run pattern)
- **Problem:** A QA step needs frame/size data but the usual probe tool isn't available in the environment (stripped bundled toolchain).
- **Cause:** Minimal images/environments ship without optional binaries.
- **Fix:** Resolve tools portably — system `PATH` (`shutil.which`) first, then bundled/vendor paths per-OS, then bare name (resolver pattern in `SKILL.md` Phase 2.2) — or reimplement the probe (seek-and-probe) so QA doesn't depend on a missing binary.

### 6.2 Badges and links that 404
- **Problem:** README badge/links point at a CI workflow, repo, or feature (e.g. Discussions) that doesn't exist yet — classic case: CI badge added before `.github/workflows/lint.yml` is committed, shields added before `gh repo create` runs.
- **Cause:** Documentation written aspirationally instead of from the committed tree ("verify, don't assume").
- **Fix:** Add a badge only when its backing workflow/repo exists in the committed tree; check feature flags (`gh repo view --json hasDiscussionsEnabled`) before linking features. This repo's lint (`scripts/lint.mjs`) enforces resolvable local links and required README sections so drift fails CI.

## 7. Publishing & repo

### 7.1 LICENSE typo shipped (`PROVDID`) — found 2026-12-12
- **Problem:** `LICENSE` read `THE SOFTWARE IS PROVDID "AS IS"` — a nonstandard MIT text that tooling/license scanners may not recognize.
- **Cause:** Hand-typed license text, never diffed against the canonical MIT wording.
- **Fix:** Correct to `PROVIDED` and use the standard MIT text verbatim; `scripts/lint.mjs` now checks for `PROVIDED "AS IS"`. Default for new repos: MIT, © year + owner from `gh auth status`.

### 7.2 `.gitignore` gaps leak caches and secrets
- **Problem:** Initial `.gitignore` missed `.env`, `__pycache__/`, `*.pyc`, `.remotion-tmp/` — files that then get committed by a broad `git add -A`.
- **Cause:** Hygiene step skipped or copied from a minimal template.
- **Fix:** Standard set — `node_modules/`, `dist/`, `out/`, `.remotion-tmp/`, `__pycache__/`, `*.pyc`, `*.log`, `.env` (+ `.env.*` except `.env.example`), `.DS_Store`, `.idea/`, `.vscode/`. Audit staged sizes before committing (`git diff --cached --name-only` + lengths); never commit secrets or >25 MB binaries without asking.

### 7.3 README claims drift from the committed tree
- **Problem:** README describes files/scripts/commands that don't exist (or omits ones that do) after refactors.
- **Cause:** Docs edited from memory; no mechanical check ties README to tree.
- **Fix:** Phase 7 fresh-clone test plus a contract lint: this repo's `scripts/lint.mjs` verifies required files, `SKILL.md` frontmatter, every required README section, and relative-link resolution. Commands in the README are copied from `package.json`/scripts, never invented.

---
*Last updated 2026-12-12 alongside README/troubleshoot/CI hardening. Add an entry whenever a problem costs more than 15 minutes to diagnose.*
