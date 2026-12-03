# English: AI-writing tells and rewrite moves

## Common “AI voice” tells

- Over-signposting: “Firstly/Secondly/Lastly”, “In conclusion”, “Overall”, repeated mini-summaries
- Stock transitions: “Moreover”, “Additionally”, “Furthermore”, “It is important to note that…”
- Generic confidence: polished, upbeat, safe, but low on concrete constraints, numbers, or lived specifics
- Hedging-by-default: “It depends…”, “There are pros and cons…” without choosing a stance or boundary
- Corporate filler: “leverage”, “robust”, “comprehensive”, “optimize”, “synergy” with no operational detail
- Over-helpful tone: “I hope this helps”, tutorial voice in contexts that should be direct
- Formatting “LLM fingerprints”: bold-everywhere, list-only answers, headings that read like a slide deck
- Preamble and restating closer: “Here is a breakdown of…”, “Based on your question…”, a final sentence that repeats the heading

## “AI Flavor” Patterns (High-Signal Clusters)

These are not “banned words”. The signal is clusters: multiple patterns showing up repeatedly in a short span, with nothing specific to the writer in between.

- **Inflated significance**: making everything sound historically/culturally pivotal without evidence
  - “a testament to…”, “plays a vital role…”, “underscores the importance…”, “watershed moment…”, “plays a crucial/critical role in shaping…”
- **Promotional / brochure tone**: reads like marketing or tourism copy rather than a neutral explanation
  - “breathtaking”, “must-see”, “captivating”, “rich cultural heritage”, “nestled in the heart of…”, “renowned”, “scenic”
- **Present-participle “pseudo-analysis” (-ing tails)**: extra commentary that adds vibe, not mechanism
  - A factual clause + “..., improving/ensuring/highlighting/reflecting …” with no causal chain
  - Padding verbs: ensuring, highlights, supports, reflects, underscores — replace with what the thing actually does
- **Weasel attribution**: vague authorities to create borrowed certainty
  - “experts say”, “industry reports suggest”, “observers note”, “studies show” (no source)
- **Defensive writing / hedge stacking**: every claim coated in ungrounded qualifiers; supported claims weakened, scoped, or retracted; preemptive concessions to objections no one raised
  - Softeners: “It is worth noting that”, “It is important to consider”, “One could argue that”, “To some extent”, “Generally speaking”, “In many cases”, “In a sense”, “Some might say”, “There are those who argue”, “could potentially”, “may or may not”, “tends to”, “typically/often/sometimes”
  - Retreat phrases: “While we do not claim…”, “This does not imply…”, “It cannot be concluded that…”
  - Context-mismatched safety disclaimers on low-stakes picks: “consult a professional”, “do your own research”, “this is not legal/medical/financial advice”
  - Non-answer answers: every option's pros and cons laid out, closed with “the best approach depends on your goals”, no default recommendation
  - Calibration: keep qualifiers the evidence actually supports (academic/legal/medical norms); remove only what the material cannot back. Do not inflate a guess into “proves/always”.
- **Negated contrast / rhetorical contrast overuse**:
  - “It’s not X, it’s Y.” / “Not only…, but also…”; two-part hooks: “Most people think X. The reality is Y.”
- **Rule-of-three habit**: triplets for adjectives/benefits/takeaways even when the list isn’t naturally three items
- **Over-structured formatting**: too many headings, horizontal rules, bold “key terms”, short bullet-only sections; bold-term-plus-colon bullets that just restate the term; Title Case headings; emoji markers
- **Flat register and uniform rhythm**: every sentence 15–25 words, every paragraph 3–4 sentences; or the reverse over-correction — many one- or two-sentence fragments plus bullet spam; uniform emotional distance with no excitement, friction, or skepticism
- **Notability inflation**: stacking marginal media outlets and their tier (“independent coverage”, “trade publications”, “regional press”), “maintains an active social media presence”
- **Residue**: `contentReference[oaicite:0]`, `turn0search0`, `[cite: 1]`, `[URL of reliable source]`, placeholders, salutations/valedictions left from the prompt turn, speculative “this information is not publicly available” passages

## Vocabulary list status (living document)

Word lists go stale as models are updated; treat them as leads, not verdicts.

- Older favorites already trained out of newer models: delve, tapestry, myriad, vibrant
- Still over-selected in 2026 drafts: realm, harness, unlock, showcase, crucial, pivotal, meticulous, unparalleled, underscore, leverage, synergy, paradigm, testament, groundbreaking, foster, enhance, holistic, garner, unleash, transformative, seamless, robust, empower, streamline, elevate, navigate, landscape, embark, illuminate, boast, ever-evolving, supercharge, captivate
- Replace bloated verbs with plain ones: prefer “is/has/uses/gives/shows” over “serves as / stands as / represents a / boasts a / plays a role in”

If you want a compact “sign → action” mapping, use `references/signs-of-ai-writing.md`.

## Rewrite moves (in priority order)

- Make the text falsifiable: add numbers, constraints, examples, edge cases, and what would change your mind
- Replace stock transitions with semantic ones: prefer “but/so/that said” and clean paragraph breaks over “Moreover/Additionally”
- Trade neutrality for decision + scope: “I’d do X for Y; I wouldn’t do it when Z”
- Strip ungrounded defense: stack one qualifier where the evidence supports it; restore claim strength the material carries; delete preemptive self-defense and out-of-context disclaimers; answer the direct question with a default recommendation + boundary + cost
- Add voice without cosplay: use mild contractions, natural phrasing, and one personal anchor (experience, preference, small admission) sourced from real material — do not invent one
- Kill corporate filler: if a word doesn’t change a decision (“robust”, “comprehensive”), delete it or specify the mechanism
- Fix formatting: lists only for genuinely discrete items, each bullet at least one full sentence; explain the “why” in sentences; bold only 1–3 true landmarks per section; sentence-case headings
- Remove high-frequency “AI closings” by default: avoid “I hope this helps” unless the user explicitly wants a friendly chat tone; prefer a concrete closer: next step, decision, checklist, or one clarifying question
- Check rhythm aloud: mix a four-word sentence with a winding one; let one paragraph run long when the argument needs it; don’t fragment everything into short paragraphs

## Citation / Evidence Discipline (Anti-Hallucination)

In English drafts, fake-looking citations are a major “AI flavor” tell and a content risk.

- No-source claims: if you can’t provide a link/DOI/identifier, rewrite as an observation and add conditions
- Citation sanity check (fast):
  - Search the exact title (in quotes) and the first author name
  - If a DOI is present, resolve it via `https://doi.org/<doi>` and confirm title/authors match
  - If you can’t find it quickly, treat it as unverified: remove the citation and downgrade certainty

For a more complete workflow, see `references/citation-verification.md` and the Hallucination Gate in `references/principles.md`.

## “Signs → Minimal Before/After Pairs”

1) Compulsive summaries / repeated closings
- Before: `Overall, this approach improves efficiency. In conclusion, it’s a strong option.`
- After: `Next step: run it on last week’s data and compare error rate and cycle time.`

2) Transitional signpost overload
- Before: `Moreover, we should update the process. Additionally, communication matters.`
- After: `The process is fine. The real bottleneck is handoffs—assign an owner and a deadline.`

3) Rule of three
- Before: `It’s fast, flexible, and scalable.`
- After: `It’s fast where it matters: it cuts the weekly report from 60 minutes to 15.`

4) “Sounds analytical” but no mechanism (often -ing chains)
- Before: `This improves alignment, ensuring consistency, enabling better outcomes.`
- After: `It enforces one definition of “active user” at query time, so metrics stop drifting.`

5) Rhetoric without new information
- Before: `It’s not just a change—it’s a transformation.`
- After: `We removed one duplicate review step; throughput increased ~30% with no quality change.`

6) Formatting toolkit fingerprints
- Before: `## Key Takeaways\n- **Core**: efficiency\n---\nIn summary...`
- After: `Conclusion: remove the duplicate review step first. Then re-measure throughput.`

7) Negated contrast / two-part hook
- Before: `It isn’t a hiring problem. It’s a standards problem. Most teams think they need more people; they actually need a rubric.`
- After: `Write the review rubric into the ticket template first. Hold hiring for two weeks and see where the gap actually is.`

8) Inflated significance
- Before: `The summit stands as a testament to cross-sector collaboration, underscoring the field’s enduring relevance.`
- After: `At the summit, three vendors agreed to one shared API definition; the first mapping table is due next week.`

9) Defensive hedge stacking / non-answer
- Before: `It is worth noting that, to some extent, remote work may tend to improve retention, though this does not imply it always does; some might argue that the picture varies. Ultimately, the best approach depends on your goals.`
- After: `Retention improved 11% in the two teams that kept async handoffs; the practice fell apart in the team that still relied on daily standups. If your work depends on live pairing, skip it.`

## When to ask for more info (don’t just “polish”)

- Missing goal/audience/channel
- No specifics (numbers, example, constraint, timeline, policy)
- Claims without sources (“studies show…”) or unverifiable references
- No author anchor: nothing in the draft that only this writer could have written

Tip: use `references/signs-of-ai-writing.md` as a checklist of signs → moves, not a word blacklist.
