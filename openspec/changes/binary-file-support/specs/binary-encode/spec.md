# binary-encode

## Purpose

Accept a small binary file as encode input and produce a QR payload decryptable by DICE and OpenSSL.

## Requirements

### File ingestion

- WHEN the user selects a file via picker or drag-drop THEN the system SHALL read it as bytes and switch to file mode, clearing any text input.
- WHEN in file mode and the user clears the file THEN the system SHALL return to text mode.

### Size guard

- WHEN the raw file exceeds ~2.9 KB encrypted capacity THEN the system SHALL refuse with a size message stating the limit.
- WHEN the raw file is between ~2 KB and the hard limit THEN the system SHALL warn that scanning may be unreliable.

### Envelope

- WHEN encrypting a file THEN the system SHALL construct `b1:<mime>:<filename>:<base64>` where base64 is the raw file bytes, and pass that string through the existing text encryption path unchanged.
- WHEN the filename contains `:` THEN the system SHALL percent-encode it so envelope parsing stays unambiguous.

## Scenarios

- Encode a 1 KB `.key` file → QR scans and DICE decode offers it back as a download with the original name.
- Encode a 5 KB file → refused with size message, no QR produced.
- Legacy text input with no file → identical output to today, no `b1:` prefix added.
