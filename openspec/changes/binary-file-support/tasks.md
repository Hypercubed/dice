# Tasks

## 1. Envelope helpers + unit tests

- [ ] 1.1 Add `wrapBinary(mime, filename, bytes): string` / `parseEnvelope(text)` helpers (pure TS, pct-encode filename); verify with `nx test` covering round-trip, `:` in name, and malformed-input fallback to text.
- [ ] 1.2 Add size-guard constants (warn ~2 KB raw, refuse ~2.9 KB encrypted estimate) with unit test on boundary values.

## 2. Encode file input

- [ ] 2.1 Add file picker + drag-drop to encode view (mutually exclusive with text input, shows name/size/MIME); verify manually: select 1 KB file → file mode active, text cleared.
- [ ] 2.2 Wire `EncodeStore`: read file as base64, build envelope, pass through existing `crypto.encode`; verify with `nx test` encode store spec (envelope prefix present, legacy text path prefix-free).

## 3. Decode download

- [ ] 3.1 Wire `DecodeStore` envelope detection post-decrypt (valid `b1:` → binary state, else text state unchanged); verify with `nx test` decode store spec (legacy payload → text, envelope → binary).
- [ ] 3.2 Add Download button (Blob + object URL, original filename/MIME) plus `... > <filename>` OpenSSL hint for binary payloads; verify manually: decode file QR → byte-identical download.
- [ ] 3.3 Add round-trip e2e/manual check (encode 1 KB file → QR → decode → diff bytes) and legacy regression (old text QR still renders text); verify with passing specs + manual diff.

## 4. Integration

- [ ] 4.1 Run `npm run build`, `nx lint`, full `nx test` green; verify CI-equivalent gates pass locally.
