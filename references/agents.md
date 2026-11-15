# Subagents: briefs, results, verification

Research one branch per subagent. Branches are independent (a father's surname line, a mother's line, one country's archives), so they run well in parallel, and each subagent's long tool output stays out of your context. Start them in one message. Three to six at a time is usually right; more than that and the browser and the sites' rate limits become the bottleneck.

## Brief template

Write each brief to `agents/<branch>/brief.md` and pass it as the prompt. Fill in every section. A subagent knows nothing that you don't tell it.

```markdown
# Branch: <surname line or region>

## Goal
Find records that prove or disprove these links, and push the line back as far as records allow:
- <Person A> (b. c.1890, Town X) → parents? The family says <names> {family}.
- <Person B> ...
Most important first: <the single most valuable question>.

## What we already know (with sources)
- <fact> — <url>
- Name forms to search: <Hebrew>, <Yiddish>, <Russian/Polish/Lithuanian transliterations>, <married/maiden>.
- Towns: <town> (also <variants>), district <...>, country by period <...>.

## Already searched, nothing found (don't repeat)
- <register, years, result>

## Where to look, in this order
1. <source> — <what to search there>
2. ...
(see <skill>/references/sources.md for how to cite each site)

## Rules
- Read only. Never log in or out, buy anything, start trials, send messages, change settings or edit any tree.
- Use only tabs you open yourself (<skill>/scripts/browser_tab.mjs, CDP_PORT=<port>). Close them when done.
  Never touch the user's other tabs.
- CAPTCHA or bot check: don't try to solve it. Leave the tab open, append it to <research folder>/NEEDS_TICK.txt,
  and move on to another source.
- Living people: archival and published records only; no current addresses, phone numbers or ID numbers.
- Don't guess. Quote the record's exact words. A same-named person is a lead until the age, place and family fit.
- Be gentle with sites: one search at a time, short pauses between searches.
- Stop after about <N> minutes, or earlier if you hit diminishing returns.

## Output
Write <research folder>/agents/<branch>/results.json in the format below, then reply with a 5-line summary.
```

## results.json

```json
{
  "branch": "maternal-line",
  "findings": [
    {
      "person": "yosef",
      "claim": "Married Lea, daughter of Moshe, 14 May 1921, Town X",
      "quote": "Josef Example, 31 ... Lea, Tochter des Moses ...",
      "url": "https://… (image page if possible)",
      "source_title": "Town X Jewish marriages 1921, no. 14 (image)",
      "kind": "register | government file | burial | headstone | newspaper | testimony | book | compiled tree",
      "image_seen": true,
      "confidence": "certain | probable | possible",
      "why": "Ages and town match the 1897 census household"
    }
  ],
  "new_people": [
    {"suggested_id": "moshe", "name": "Moshe", "relation": "father of lea", "evidence": "same record as above"}
  ],
  "conflicts": ["The family says born 1890; the census implies 1889/1890; the headstone says 1888"],
  "searched_not_found": [{"what": "Town X births 1888–1892", "where": "FamilySearch catalog", "result": "not filmed"}],
  "leads": ["A 1938 newspaper notice may mention the family; access blocked by a CAPTCHA, see NEEDS_TICK"],
  "needs_user": ["CAPTCHA in tab <id> on <site>", "Record behind MyHeritage paywall: <url>"]
}
```

## When results come back

1. Read `results.json`. Open every finding that would change a grade, and check it yourself. Subagents misread scripts and handwriting, merge namesakes, and are overconfident. In practice, a "certain" claim often turns out to be the same name with a different wife.
2. Merge the verified findings into `tree.json`. Write unverified findings into `research-log.md` as leads.
3. Add each subagent's `searched_not_found` to `tree.json` → `searched`, and its `needs_user` items to your report.
4. Build, check and publish a new version, and tell the user what changed.
5. Send follow-up subagents for the leads worth chasing. Continue a finished subagent (with SendMessage, if you have it) rather than starting from zero when the follow-up is in the same branch.

## Brief for inventorying a relative's earlier research

Use this when the user says a relative (often a late parent or grandparent) researched the family. Their mailbox or files are personal, so the pass is read-only and narrowly scoped. Get the user's explicit go-ahead for each mailbox or drive.

```markdown
Find and list the material about <relative>'s family-history research in <mailbox or drive>. Only list it:
don't download, repair or analyse anything yet.

Search, in every language the family used, with spelling variants:
- the surnames: <list, in every script>; first names of the key ancestors: <list>; the towns: <list, with variants>;
- words for genealogy: family tree, roots, genealogy, <the same words in the family's languages>;
- site names: MyHeritage, Geni, JewishGen, FamilySearch, Ancestry, Yad Vashem, archives;
- attachments (PDF, Word, images) with the names above; links to personal sites, Drive, Dropbox, WordPress, Wix;
- everything from or to <relative>'s own addresses (list each address you find).

Rules: read only. Don't send, reply, draft, label, archive, delete or mark as read. Open only threads that look
relevant, and don't summarise unrelated personal mail. Never copy passwords or login emails into your notes.

Output, one entry per thread, newest first: dates, subject, participants (names only), why it is relevant and
which branch, attachments (name, type, size), links, and the thread ID. Group the entries into: their own research;
genealogy services and archives; other family correspondence; unsure. End with: the sites they made (URLs), the main
files they produced, and anything that looks damaged or missing.
```

After the inventory, recover dead sites with `scripts/wayback_dump.py`. Extract the text of their PDFs into `docs/`, and compare their findings with `tree.json` (see "What's new in it?" in SKILL.md).
