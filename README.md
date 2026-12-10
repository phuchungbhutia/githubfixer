# githubfixer

**Agent skill: audit, repair, document, and publish any code repository end-to-end — fresh-clone-verified.**

`githubfixer` takes a project that "works on my machine" and turns it into a publishable GitHub repo: it diagnoses why a fresh clone doesn't build, fixes the blockers, writes a comprehensive templated `README.md` and a `troubleshoot.md` problem log, adds repo hygiene (LICENSE, `.gitignore`, CI), optionally vendors agent skills, proves the build from a real fresh clone, and publishes via `gh` with CI/artifacts verified.

## Contents

| File | Purpose |
|---|---|
| [`SKILL.md`](SKILL.md) | The skill itself: 9-phase workflow (intake → audit → fix → README → troubleshoot → hygiene → skills → fresh-clone verify → publish & prove), rules, worked example, pitfalls checklist |
| [`references/README-TEMPLATE.md`](references/README-TEMPLATE.md) | Fill-in README skeleton in the comprehensive meta-prompt format (badges, TOC, features, tree, deployment, scripts, commits, tutorials, resources, stats, contributing, license, contact, acknowledgments, self-assessment) |
| [`references/TROUBLESHOOT-TEMPLATE.md`](references/TROUBLESHOOT-TEMPLATE.md) | `troubleshoot.md` skeleton: Problem → Cause → Fix entries grouped by area |

## Install

Copy this folder into your agent skills root so any session can invoke it:

```powershell
Copy-Item . "$HOME\.agents\skills\githubfixer\" -Recurse -Force
```

(or the equivalent `~/.config/opencode/skills/` / project `.agents/skills/` path for your harness.)

## Use

Invoke by name or by intent:

- “Use **githubfixer** on this repo”
- “Fix my repo / it won't build from a fresh clone”
- “Make a GitHub repo for this project”
- “Write the README in the comprehensive meta-prompt format”
- Paste the README meta-prompt template with your project facts

## Proven on

`phuchungbhutia/reel-project` (2026-12-10) — fresh-clone test caught a vendored-skills `tsc` leak and a hardcoded QA size expectation; both fixed, CI green, cloud render workflows proven live with downloaded artifacts.

## License

MIT — see the `LICENSE` file if present; the skill text itself is free to copy, adapt, and redistribute with attribution.
