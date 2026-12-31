# CINdesk

Check batches of Indian company CINs and LLPINs locally in a browser. No backend, API keys, analytics, storage or build dependencies.

## Run

From this folder run `python -m http.server 8000 --directory dist` and open http://localhost:8000. Use HTTP because browsers restrict JavaScript modules opened from disk. Run `node --test checker.test.mjs` with Node 20+.

## Trace a row

1. The textarea in dist/index.html passes the full text to dist/app.mjs on Check or Ctrl/Cmd + Enter.
2. batch in dist/checker.mjs keeps one row per nonblank line, including duplicates and original line numbers. It calculates the current year in India once per batch.
3. check trims the ends and uppercases ASCII letters. L17110MH1973PLC019786 splits into L (listed), 17110 (industry), MH (Maharashtra), 1973 (incorporation), PLC (public limited) and 019786 (registration). The last field stays text to preserve leading zeros. Replacing MH with ZZ flags positions 7–8. A malformed length cannot be sliced reliably, so the length error comes first.
4. The UI inserts text into DOM nodes, shows 25 rows per page, and exports all rows of the current filter as CSV. Edits clear old results. CSV escapes quotes and prefixes formula starters with an apostrophe.
5. For AAA-1234 only the entity and format can be inferred. A hyphen is required. The checker never invents state, year or listing.

## Scope and evidence

- [FIU-IND reporting manual](https://fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf) gives CIN field widths and listing markers.
- [Annual Survey of Industries manual, section 3.3.3.1](https://mahaces.maharashtra.gov.in/files/survey/ASI%20Manual%202024-25.pdf) gives ownership codes. FLC follows this table where the manuals differ.
- [State codes and CIN format guide](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/) covers state codes and LLPIN structure. The local mapping accepts some regional aliases such as TG/TS, CT/CG and OR/OD. It is deliberately permissive and may miss historical codes.
- 1850 through the current year is a plausibility rule. Numeric fields are checked for width, not registry allocation. No cross-check of listing versus ownership or year versus state history. A passing result cannot establish existence, active status or current listing. Check MCA master data separately.
- Limits are 10,000 nonblank entries and 1,000,000 UTF-16 code units. Long invalid identifiers are shortened in the display only.

## Release checklist

Test at phone and desktop widths. Try empty input, sample data, filters, CSV, keyboard navigation, and a list longer than 25 lines. Confirm edits invalidate previous results.

Publish only dist as the web root on a static host, with no build command and JavaScript MIME support for .mjs. For the separate public GitHub repository, include this whole source folder, tests and genuine unedited Markdown chat exports inside ai-chats/. Check the exports for personal information before deciding to publish. Check every submission link in a signed-out window.
