# crypto-compat

## Purpose

Guarantee every code DICE ever produced stays decodable, with honest per-version CLI docs.

## Requirements

- WHEN decoding any payload without a `v2:` prefix THEN the system SHALL run the frozen `v1` path (CBC, 10k iter, `Salted__` header) byte-identical to today.
- WHEN docs show CLI recovery THEN the system SHALL show the `v1` `openssl enc -d … -iter 10000` one-liner for `v1` and the `salted.py v2` helper for `v2`, never implying cross-compatibility.
- WHEN combined with binary envelopes THEN the system SHALL parse version first (`v2:b1:…`), so binary + hardened payloads compose.

## Scenarios

- All existing `crypto.service.spec.ts` vectors decode unchanged.
- Decode UI on a `v1` code shows a `v1 · legacy` badge with the `v1` CLI line.
