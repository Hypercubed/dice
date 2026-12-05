# Tasks

## 1. Remove Nx (Phase 1)

- [ ] 1.1 Generate stock `angular.json` from `project.json` targets (build/serve/test/lint/deploy options verbatim, `outputPath: dist/dice`); verify `npx ng build --configuration production` emits identical `dist/dice` file set.
- [ ] 1.2 Rewrite `package.json` scripts (`nx …` → `ng …`, drop `ng: nx` alias, uninstall `@nx/angular` + `@nx/workspace`) and delete `nx.json` + `project.json`; verify `npm run build && npm run test:unit && npm run lint` green locally.
- [ ] 1.3 Update CI workflows (Tauri + test_and_deploy) to remove Nx cache/token references; verify both workflows green on a branch push.

## 2. Evaluate Angular 20 (Phase 2, separate change)

- [ ] 2.1 Spike: `npx ng update @angular/core@20 @angular/cli@20` on a scratch branch, note `angular-password-strength-meter@11` + Material breakages; verify with build log posted, no fix committed.
- [ ] 2.2 Decision task: keep Angular 17 or commit to v20 upgrade change based on spike; verify with explicit user sign-off.
