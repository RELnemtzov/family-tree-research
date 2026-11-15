# Changes

## 16.11.2026
- Research now goes in rounds. Each round starts with `build_tree.py --plan`, which lists the weak links that hold back the most people and the frontier of ancestors whose parents are unknown; the round names the record that would settle each target, searches every source likely to hold it, and plans again.
- Climbing: each ancestor who reaches Strong or Confirmed becomes a new starting point. Leads get one confirming round before anything is built on them; branches stop when records run out, the evidence drops to Lead, or two rounds bring nothing new while every likely source has been searched or listed as blocked or to request.
- New rule: nobody is more certain than the weakest link between them and the starting person, and an unproven link holds everyone above it at Strong. `tree.json` keeps each person's own grade; `build_tree.py` shows anyone above a weaker link at that link's grade, adds a line saying why, and prints a `held` line per weak link. Existing trees build as before; some people may now show at a lower grade, and they rise again when the link below them is confirmed.
- Confirmed now also requires that conflicting records about the link are explained.
- A review before each version: a separate subagent tries to disprove every Confirmed and Strong person (reviewer brief and `review.json` in `references/agents.md`).
- "When the search is enough": the reasonably exhaustive search of the Genealogical Proof Standard (`references/evidence.md`, section 8).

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
