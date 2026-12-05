# Proposal

## Why

DICE encrypts with AES-256-CBC + PBKDF2-SHA256 at 10,000 iterations (OpenSSL default circa 2018). OWASP now recommends 600,000 iterations for PBKDF2-HMAC-SHA256, and CBC provides no authentication — a tampered QR decrypts to silent garbage instead of failing fast. A GPU attacker with a photographed QR gets ~60x more guesses than modern guidance allows.

## What Changes

- Add `v2` encrypt path: AES-256-GCM (authenticated) + PBKDF2-SHA256 at 600,000 iterations, envelope prefix `v2:` (same prefix convention as binary `b1:`).
- Keep `v1` (current CBC/10k `U2FsdGVk…`) as decode-forever legacy: auto-detect by prefix, zero migration, old codes + OpenSSL CLI one-liners keep working.
- Encode UI defaults to `v2` with a visible version badge; decode UI shows version + fails fast on tamper/wrong password for `v2`.
- Document `v2` OpenSSL CLI interop (or its absence) honestly: GCM tag handling outside `openssl enc` one-liner; ship Python `salted.py` `v2` helpers instead.

## Capabilities

### New Capabilities

- `crypto-v2`: GCM authenticated encrypt/decrypt, 600k-iteration KDF, version-prefix envelope, tamper failure UX.
- `crypto-compat`: legacy `v1` decode path preserved indefinitely, version auto-detect, CLI interop docs per version.

### Modified Capabilities

- None. `v1` behavior frozen; `v2` is additive.

## Impact

- `src/app/crypto.service.ts` (new `encodeV2`/`decodeV2` + dispatcher), encode/decode stores + UI (version badge, fail-fast message), `scripts/salted.py` (`v2` helpers), `crypto.service.spec.ts` (GCM vectors, tamper tests, legacy regression).
- QR capacity: GCM tag adds 16 bytes overhead — negligible vs 2.9 KB ceiling; binary `b1:` envelopes compose inside `v2:` (`v2:b1:…`) with parse order version-first.
- No PWA/Tauri/portable changes; WebCrypto GCM is universally available in target browsers + WebViews.
