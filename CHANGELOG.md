# Changes

## 12.11.2026
- Shorter description (under 200 characters), so the skill can be uploaded to claude.ai.
- New optional last step: find relatives who share an ancestor. `scripts/make_share.py` writes `share.json` (great-grandparents and earlier who have died: names, years, places, record links) and shows who is in it; once the user agrees, it sends the file to a small matching service. Email addresses are exchanged only after both sides say yes.
- Without network access, the user can send `share.json` themselves from the upload page.
- People born less than 100 years ago with no death year are held back; the skill asks the user which of them have died and includes only those (`--died`).
- `--lang he` (when the conversation is in Hebrew) makes the matching service's emails and pages Hebrew; the upload page has an English / Hebrew switch.

## 28.10.2026
- New sources: IGRA's All Israel Database; kibbutz and moshav archives; Tel Aviv burial society; JDC Archives names index; Genealogy Indexer; Yad Vashem deportations database.
- Germany expanded: address books, residence registers, restitution and currency-office files (Arcinsys, Archivportal-D), Mapping the Lives, Compact Memory, the 1938 Polenaktion. Austria: IKG Wien and Lehmann's address books.
- How to write archive requests (`references/sources.md`, section 9).
- "Blocked" is no longer counted as "not found": blocked searches go on the user's list to run by hand.
- A log of every source tried; reports list relevant sources not yet tried.
- New common questions: citizenship by descent, and "which sources did we use?".

## First shared version
- Workflow, evidence grades, sources by country, page template and scripts.
