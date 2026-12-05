# binary-decode

## Purpose

Detect binary envelopes after decryption and return the original file without breaking legacy text payloads.

## Requirements

### Detection

- WHEN decrypted text starts with `b1:` followed by a valid envelope THEN the system SHALL treat it as binary and render a Download button (filename + MIME + size) instead of text.
- WHEN decrypted text lacks a valid `b1:` envelope THEN the system SHALL render it as text exactly as today.

### Download

- WHEN the user activates Download THEN the system SHALL save the exact original bytes with the original filename and MIME type.
- WHEN envelope parsing fails (truncated, bad base64) THEN the system SHALL fall back to text display with a "not a valid file payload" notice.

### CLI interop

- WHEN a binary payload is displayed THEN the system SHALL show the OpenSSL one-liner `echo <payload> | openssl enc -d -aes-256-cbc -A -base64 -pbkdf2 -md sha256 -iter 10000 > <filename>` so CLI users recover identical bytes.

## Scenarios

- Decode a legacy text QR → text shown, no Download button, zero behavior change.
- Decode a `b1:` QR → Download button yields byte-identical file.
- Decode with wrong password → same failure UX as today, no envelope attempted.
