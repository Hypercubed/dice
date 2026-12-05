# crypto-v2

## Purpose

Provide an authenticated, modern-cost encryption path for new codes without breaking legacy decode.

## Requirements

- WHEN encoding with no version pinned THEN the system SHALL produce a `v2:` payload using AES-256-GCM with a 96-bit random IV and PBKDF2-HMAC-SHA256 at 600,000 iterations.
- WHEN decrypting THEN the system SHALL route on prefix: `v2:` → GCM path, otherwise → legacy `v1` CBC path unchanged.
- WHEN a `v2` payload is tampered with or the password is wrong THEN the system SHALL fail closed with an explicit authentication-failure message, never silent garbage.
- WHEN interoperating via CLI THEN the system SHALL document the exact `salted.py v2` helper invocation (no `openssl enc` one-liner claim for GCM).

## Scenarios

- Encode new text → payload starts `v2:`, decodes back exactly.
- Flip one char in a `v2:` payload → explicit auth-failure UX.
- Decode legacy `U2FsdGVk…` code → identical output to today.
