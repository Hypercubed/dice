# Design

## Context

See proposal.md (Why). Current pipeline: `EncodeStore` → `CryptoService.encode(text, password)` (TextEncoder → AES-CBC/PBKDF2 → base64 `U2FsdGVk…`) → QR. Decode reverses it with TextDecoder. Router uses hash strategy; crypto path needs zero change if the envelope stays a string.

## Goals / Non-Goals

- Goals: file-in/file-out with byte fidelity; legacy text path untouched; CLI round-trip via redirect.
- Non-Goals: multi-QR chunking, compression, MIME sniffing, password change, PWA/service-worker changes.

## Decisions

1. **Envelope at store level, not in CryptoService** — `encode()`/`decode()` keep `(string, password)` signatures; `EncodeStore` builds `b1:…` before calling, `DecodeStore` strips it after. Rationale: smallest blast radius, no subtle-crypto retest; alternative (byte-level `encodeBytes`) rejected as ~2x work for ~10% size gain (see explore).
2. **Format `b1:<mime>:<pct-encoded-filename>:<base64>`** — single split on `:` with cap of 4 parts. Rationale: unambiguous, human-debuggable; rejected binary magic header (invisible in logs).
3. **FileReader → dataURL → base64 split client-side; Blob + object URL for download** — no new deps. Filename from `File.name`, MIME from `File.type` fallback `application/octet-stream`.
4. **Size guard on raw bytes pre-encryption (~2 KB warn / ~2.9 KB refuse)** — measured against QR alphanumeric capacity after base64 + OpenSSL overhead; enforced in `EncodeStore`, surfaced in encode UI.
5. **CLI hint rendered per binary payload** — template string with `> <filename>` redirect; text payloads keep existing hint.

## Risks / Trade-offs

- [Envelope overhead ~10% shrinks max file] → size guard + warn threshold; chunking explicitly out of scope.
- [`:` or unicode in filename breaks parse] → percent-encode name on wrap, decode on unwrap.
- [Camera scan of dense QR fails on low-end devices] → warn band 2–2.9 KB advises smaller file.
- [Mobile share-sheet download varies] → Blob download + fallback "copy base64" path.

## Migration Plan

Additive only: no data migration, no route change. Rollback = revert stores + UI; legacy codes unaffected either direction.

## Open Questions

- None. Capacity numbers to confirm empirically during implementation spike.
