# Proposal

## Why

DICE encodes and decodes only text. Users with small binary secrets (backup codes as files, private keys, certificates) must base64-wrap by hand outside the app, which is error-prone and breaks the offline single-tool story.

## What Changes

- Encode view accepts a small binary file (picker + drag-drop) alongside the existing text input; file mode and text mode are mutually exclusive.
- Binary payload is wrapped in an explicit text envelope `b1:<mime>:<filename>:<base64>` before the existing AES-256-CBC/OpenSSL encryption path, so the crypto pipeline is untouched.
- Decode view auto-detects the `b1:` envelope after decryption: binary payloads render a Download button (original filename + MIME) instead of text.
- Payloads without the `b1:` prefix render as text exactly as today (backward compatible, no migration).
- Decode view shows a per-file OpenSSL CLI one-liner (`... > <filename>`) for binary payloads.
- Files over the QR capacity (~2 KB raw, warn; refuse over ~2.9 KB encrypted) are rejected with a clear size message.

## Capabilities

### New Capabilities

- `binary-encode`: file ingestion, size guard, envelope construction, encryption reuse for binary payloads.
- `binary-decode`: envelope detection, binary download rendering, CLI hint for binary payloads.

### Modified Capabilities

- None. Text encode/decode behavior is unchanged; the envelope is additive and undetectable on legacy `U2FsdGVk…` payloads.

## Impact

- `src/app/crypto.service.ts` (no crypto change; envelope is string-level in callers), `src/app/encode/*` (file input UI + store), `src/app/decode/*` (download UI + store detection).
- QR capacity unchanged (~3 KB); no new dependencies (File API + Blob download only).
- OpenSSL CLI interop preserved: same decrypt command, binary output redirected to file.
