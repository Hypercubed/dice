# Tasks

## 1. v2 crypto + tests

- [ ] 1.1 Add `encodeV2`/`decodeV2` (GCM, 96-bit IV, 16-byte salt, 600k iter, `v2:` prefix) + prefix dispatcher keeping `v1` byte-identical; verify with `nx test` (round-trip, tamper → auth-failure, all legacy vectors green).
- [ ] 1.2 Extend `scripts/salted.py` with `encrypt_v2`/`decrypt_v2` helpers and CLI-doc strings; verify with `python3 scripts/cli-test.sh`-equivalent round-trip.

## 2. UI wiring

- [ ] 2.1 Encode view: default `v2`, version badge, busy state during 600k KDF; verify manually: encode → `v2:` QR, legacy toggle still emits `U2FsdGVk…`.
- [ ] 2.2 Decode view: version badge (`v1 · legacy` / `v2`), explicit auth-failure message, per-version CLI hint; verify manually: tampered `v2` → failure UX, legacy code → unchanged text.

## 3. Integration

- [ ] 3.1 Combined check: `v2:b1:` binary-in-hardened round-trip + legacy regression suite; verify with `npm run build`, `nx lint`, full `nx test` green.
