# Design

## Context

See proposal.md (Why). Single-project repo: `project.json` build target wraps `@angular-devkit/build-angular:browser` with `outputPath: dist/dice`; `package.json` scripts call `nx <target>`; Tauri + CI consume `npm run build` only.

## Goals / Non-Goals

- Goals: stock Angular CLI project, identical `dist/dice` output, green CI + Tauri on all 3 OSes.
- Non-Goals: Angular version bump, dependency upgrades beyond Nx removal, config refactors.

## Decisions

1. **Regenerate `angular.json` via `ng` rather than hand-translate `project.json`** — run `npx ng version`-era equivalent scaffold then copy target options verbatim. Rationale: guarantees schema-valid CLI config; rejected hand-write (silent option drift).
2. **Keep output/script contract frozen** — `outputPath: dist/dice`, `npm run build` → `ng build --configuration production`. Rationale: Tauri `frontendDist` + `beforeBuildCommand` + portable script depend on it.
3. **Delete Nx cache config, keep build caching off initially** — no `nxCloudAccessToken`, no remote cache. Rationale: one fewer secret; local `ng` cache suffices for single app; rejected keeping Nx Cloud (dead weight).
4. **Phase 2 sequenced after Phase 1 green CI** — Angular 17→20 only once `ng build/test/lint` pass without Nx. Rationale: failure attribution.

## Risks / Trade-offs

- [`ng test` Karma path differs from `nx test` executor flags] → Mitigation: mirror `project.json` test options into `angular.json`, verify `npm run test:unit` headless locally before push.
- [Slower CI without Nx cache on first runs] → Mitigation: accept; single-app build is ~1 min, cache regain via `actions/cache` on `~/.angular/cache` later if needed.

## Migration Plan

1. Land Phase 1, delete `nx.json`/`project.json`; rollback = revert single commit.
2. Phase 2 as separate change after 1 green main build.

## Open Questions

- None.
