# GPT-6.2 Astra vs GPT-6.2 Sol for web design, and reasoning effort

Date: 2026-12-06. Mode: read-only research. No model change proposed without the owner's go (`docs/decisions.md`, 2026-12-06 entry).
Recorded decisions respected, not re-debated: 2026-11-18 (Sol 6.2 fleet, `max` retired) and 2026-11-19 (`design-expert` = `gpt-6.2-sol` / `max`, owner's own side-by-side test).

## Verdict

- Model: keep **GPT-6.2 Sol**. No source found where Astra beats Sol on design. Sol is equal or ahead on the human-vote arenas and on the creativity benchmark, at about one-fifth of the cost.
- Effort: **no evidence that `max` improves visual quality**. Best-supported range is `medium` to `high`. The only source favouring `max` for design is the owner's own test (2026-11-19), which is a recorded decision.
- Evidence strength: model choice = medium (several independent arenas agree, but 6.2 Sol is marked "Preliminary" on Design Arena and the CIs overlap). Effort = low to medium (no 6.2-specific controlled effort comparison found; evidence comes from GPT-5.x/6.x neighbours and one practitioner bench).
- The "AI slop" cause is mostly not the model or effort. See "What moves the needle".

## Model: Astra vs Sol

| Source | Result | Date |
|---|---|---|
| Design Arena, Overall HTML (human votes) https://www.designarena.ai/leaderboard?section=non-agentic-web-dev | Sol 6.2 = 1459 (2,335 battles, "Preliminary") vs Astra 6.2 = 1440 (3,601 battles) | 2026-12-06 |
| Design Arena, Website https://www.designarena.ai/leaderboard?section=website | Sol 6.2 = 1348 (rank 4) vs Astra 6.2 = 1325 (rank 14) | 2026-12-06 |
| Phaseo mirror of Design Arena Website https://phaseo.app/benchmarks/design-arena-website | Sol 6.2 = 1408 (CI 1384-1432, $0.19, 3.8 min) vs Astra 6.2 = 1386 (CI 1367-1405, $0.90, 5.8 min). Effort column "—" for both | 2026-12-04 |
| Design Creativity Bench (live board) https://kombai.com/benchmark/ ; paper https://arxiv.org/abs/2610.11539 | Creativity score Astra 70.4 vs Sol 70.0 (a tie). Originality 0.666 vs 0.667. Creative range 0.514 vs 0.513. Human reference 92.3. Median cost $1.75 vs $0.39 | live page read 2026-12-06 |
| OpenAI launch post https://openai.com/index/introducing-gpt-6-2-astra-sol/ | Frontend and visual-reasoning claims are made for Astra ("websites, gaming, and 3D design"); AA-3D: Astra 1,318, Fable 5.2 1,271, Sol 1,259. Cognition FrontierCode 2.0: Sol within 0.5 points of Astra at about one-fifth the cost (both at max) | 2026-11-17 |
| Codex Design, 3 prompts, medium effort, 1 run each https://codexdesign.io/guides/gpt-6-2-astra-vs-sol-ui-design | Astra faster (1:49-2:20) with more character but its headings rendered at body size in all 3 screens (own CSS then Tailwind CDN reset) and it never checked the page; Sol slower (3:34-4:44), rendered as intended, but kept the GPT-6.1 look (sage green, DM Sans/Manrope). Author: "a small test, not a benchmark" | 2026-11-18 |

Reading: the vendor claims Astra is the better frontend model; independent human-vote data says Sol is equal or better, within noise on Design Arena (overlapping CIs) and tied on the creativity benchmark. The Codex Design heading bug is a verification failure of Astra, not a taste failure.

## Reasoning effort

Levels in Codex for both models: low, medium, high, xhigh, max, ultra (ultra = max reasoning plus automatic subagent delegation). Source: `docs/reports/model-fleet-6.2-research.md` section 2; Codex docs https://learn.chatgpt.com/docs/models.md; ultra definition https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra.md. API docs: start at `medium`; `none` is rejected for 6.2 (https://developers.openai.com/api/docs/guides/latest-model/gpt-6.2-astra).

Evidence on effort and visual quality:

- OpenAI, GPT-5.4 frontend guide (older model, same doctrine): "Select low reasoning level to begin with"; "more reasoning is not always better. In practice, low and medium reasoning levels often lead to stronger front-end results ... less prone to overthinking". https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4 (date not shown on page). No equivalent statement found in the GPT-6.2 docs.
- OpenAI, GPT-6.2 prompting guide: higher effort helps "persist through the final checks" on long tasks; it says nothing about visual quality. Suggested effort: Medium for a survey, High to trace a cause, Extra High when causes interact. https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra.md
- Milkbench (GPT-5.6 Luna/Terra/Sol at every effort, one prompt, 17 sites): "Turning the reasoning up is not a quality slider"; higher efforts reduce catastrophic failures and unlock animation, but "the peak taste is often around the mid-high levels, not at the absolute top"; "the best premium taste is Sol, especially once you break into Sol High"; Sol Ultra was best overall but worst value (1.33M tokens, 70 min). Single author, n=1 per cell. https://tylermayberry.dev/notes/milkbench (2026-07-21)
- Recipe Scaler Bench (GPT-6.2, Codex): Sol max and Sol xhigh both judged weak by the author; "I even tried max ... It did not help"; Astra ultra "did not help ... if it improved, it was only by a couple of percent". Subjective, n=1. https://mikeozornin.ru/recipe-scaler-bench/en/ (2026-11-17)
- Testing Models arena has GPT-6.2 Astra and Sol at low/medium/high/xhigh/max with blind voting, but I read only the methodology page, not the vote results. https://testingmodels.com/news/gpt-6-2-astra-sol-coding-results (2026-11-18)
- Design Arena entries for GPT-6.2 Sol and Astra show effort "—" (not specified), so no per-effort Elo for 6.2. For GPT-6 Astra the board lists xhigh (1450) and max as separate rows; for GPT 5.6 Sol "Extra high" appears as its best configuration.
- Owner's own test (decisions 2026-11-19): same black-hole HTML prompt, Sol max faster than high, "high c'est horrible" -> max kept for `design-expert`. This is a direct observation on this account and stays in force.

Net: nothing found says `max` is worse for design than `high`; nothing found says it is better except the owner's test. Public evidence says effort is a weak, noisy lever for taste and mostly buys fewer catastrophic failures.

## What moves the needle (evidence for the "AI slop" problem)

- Spec and references beat effort. OpenAI says to describe imagery and typography, and ships a frontend prompt block for 6.2 (prefer realistic images from ImageGen or image search, remove filler text/badges/redundant headings). https://developers.openai.com/api/docs/guides/latest-model/gpt-6.2-astra
- Visual reference plus render-and-refine loop: "ask the model to build the asset, render it, and refine it against the reference"; review "at the size people will actually see it". https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra.md
- GPT-5.4 guide: design system and constraints upfront, mood board or screenshot, narrative per section, Playwright to inspect rendered pages and viewports; hard rules such as one composition, brand as hero-level signal, expressive fonts not Inter/Roboto/Arial, no cards in hero. https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4
- Design Creativity Bench: all models are repetitive versus humans (cross-model originality 0.592 vs 0.764 with human; creative range 0.581 vs 0.902). Defaults converge; a model swap will not fix sameness. https://arxiv.org/abs/2610.11539 (v2 2026-10-14)
- Codex Design: both 6.2 models still converge on dark screen + lavender accent (mobile) and Sol on sage + DM Sans (landing); heading-size and not-checking-the-page failures are verification issues. https://codexdesign.io/guides/gpt-6-2-astra-vs-sol-ui-design

## Not verified / not found

- No controlled GPT-6.2 effort ladder for web design with human votes was read (Testing Models vote results not opened).
- Design Arena per-effort rows for 6.2 Sol/Astra: not found; effort shown as "—".
- Design Arena Sol 6.2 is marked "Preliminary | Official Results Coming Soon"; Astra vs Sol Elo gap is inside the confidence intervals on the Phaseo mirror.
- "Design Creativity Bench" effort setting per model not stated on the page.
- The GPT-5.4 effort advice is for GPT-5.4; applicability to 6.2 is inferred.
- Chromium for fuse-browser SERP was not installed; discovery used Exa, pages read with the fuse-browser HTTP fast path. Context7 not used (no library API involved).
