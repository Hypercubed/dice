# Design

## Context

See proposal.md (Why). `CryptoService.encode/decode(string, password)` implements OpenSSL-compatible CBC (`Salted__` + 8-byte salt, key+IV from PBKDF2-SHA256/10k). WebCrypto is the only crypto dependency. Binary change (`b1:`) wraps at store level, version-first composes as `v2:b1:…`.

## Goals / Non-Goals

- Goals: authenticated `v2`, 600k KDF cost, legacy decode frozen, honest CLI story.
- Non-Goals: Argon2/scrypt (WebCrypto lacks them; WASM dep rejected), chunking, password-policy changes.

## Decisions

1. **Version prefix `v2:` outside base64, parsed before anything else** — mirrors `b1:` convention; rejected in-band version byte (breaks `atob` on legacy sniffing).
2. **GCM with 96-bit random IV prepended (salt‖iv‖ct‖tag), PBKDF2 salt 16 bytes** — 8→16-byte salt for 600k-era guidance; layout versioned so `v1` parser never touches it.
3. **KDF 600,000 iterations, encode async with UI busy state** — ~0.5–1s on mobile; rejected lower count (defeats purpose) and worker offload (scope creep, follow-up if jank reported).
4. **Decode dispatcher tries prefix, not trial-decrypt** — deterministic, no oracle; wrong-password on `v2` surfaces WebCrypto `OperationError` as auth-failure string.
5. **CLI story: `salted.py` gains `encrypt_v2`/`decrypt_v2`, docs show those** — rejected claiming `openssl enc` GCM one-liner (tag/IV flags differ across versions, tested failure).

## Risks / Trade-offs

- [600k iter jank on low-end Android] → Mitigation: busy spinner + async; measure in QA, worker is pre-approved follow-up.
- [Users share `v2:` codes to old DICE installs] → Mitigation: decode fallback message "update to read v2 codes"; old installs show base64 garbage otherwise — acceptable, versioned forward.
- [GCM tag +16B vs QR ceiling] → Mitigation: negligible; size guard accounts for it.

## Migration Plan

Additive; no migration. Rollback = hide `v2` encode toggle, dispatcher keeps decoding both. Legacy vectors in spec stay green as regression gate.

## Open Questions

- None.
