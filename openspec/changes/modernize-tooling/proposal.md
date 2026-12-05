# Proposal

## Why

The app runs Angular 17 with an Nx wrapper around a single project: no `apps/`/`libs/`, zero `@nx` imports in `src`, and every `nx` invocation just forwards to the Angular CLI. The wrapper adds install weight, lockfile churn (see the `@zkochan/js-yaml` CI break), and upgrade friction with no monorepo benefit.

## What Changes

- Phase 1 (this change): remove Nx (`nx.json`, `project.json`, `@nx/*` deps, `ng` alias), restore stock `angular.json` + `ng` scripts; `npm run build` output path and Tauri/CI contracts unchanged.
- Phase 2 (explicit follow-up, not this change): evaluate Angular 17 → 20 (standalone components, esbuild, Material 3, `angular-password-strength-meter` replacement).
- No UI, routing, crypto, PWA, Tauri, or portable-launcher behavior changes in either phase.

## Capabilities

No new or modified capabilities: behavior is unchanged (pure tooling change).

## Impact

- Deletes: `nx.json`, `project.json`, `@nx/angular`, `@nx/workspace` (+ transitive lockfile weight).
- Edits: `package.json` scripts (`nx …` → `ng …`), CI workflows (drop `nxCloudAccessToken` caching if present), `src-tauri/tauri.conf.json` `beforeBuildCommand` only if it names `nx` (it uses `npm run build`, no change).
- Phase 2 follow-up touches every component + Material theme; blocked on Phase 1 to keep failure attribution clean.
