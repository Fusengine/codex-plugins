# Prompts that make LLMs produce non-generic web design

Date read: 2026-12-06 (all URLs fetched that day). Scope: research only, no skill edits.
Case: designer output still reads AI-made after banning cluster #1 (cream + serif + terracotta): pale-blue block, giant tight heavy grotesk headline, generated cut-out photo, 50/50 split hero, one rectangular CTA, small bold eyebrow.

Core finding: the vendors converge on the same diagnosis (distributional convergence) and the same cure: ban lists alone fail, so every strong source pairs bans with a positive generative procedure (derive from the subject, retrieve real references, plan then self-critique against "would I produce this for any similar page", look at the rendered pixels).

## 1. Sources: technique, why it works, evidence quality

### 1.1 Anthropic `frontend-design` SKILL.md (current version)
- URL: https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md (license: Apache-2.0, https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/LICENSE.txt)
- Techniques:
  - Persona with a stake: "design lead at a design studio known for giving every client a distinct visual identity" and a client that "has already rejected proposals that felt cliché".
  - Ground in subject: "The subject's industry, subject matter, materials, and vernacular are where distinctive visual choices come from".
  - Hero = the most characteristic thing of the subject, not the default stat/gradient treatment.
  - Names the current clusters (cream+serif+terracotta, near-black+acid accent, broadsheet, SaaS-card kit, template chrome: ALL-CAPS eyebrow, middle dots, "→" on buttons).
  - Two-pass: write a compact token plan (4-6 named hex, type roles, layout in prose + ASCII wireframes, principles), then review it: "if any part ... reads like the generic default you would produce for any similar page ... revise".
  - Restraint: "Spend your boldness in one place."; "remove one accessory" (Chanel).
  - Typography bans: no single accented word in headline, no ALL CAPS labels, no unnecessary labels above content; numbering only if content is a sequence.
  - Motion: one orchestrated moment; fade-and-slide-up on every section "read as AI-generated".
- Why it works: it replaces "be creative" with a procedure that forces a counterfactual check against the model's own default.
- Evidence: vendor-authored, no published eval for this version. Strong on diagnosis; the cluster list is the most current public inventory.

### 1.2 Anthropic cookbook "Prompting for frontend aesthetics" + blog
- URLs: https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics ; https://claude.com/resources/articles/improving-frontend-design-through-skills (published 2025-11-12)
- Techniques: `<frontend_aesthetics>` block: "You tend to converge toward generic, 'on distribution' outputs"; per-dimension guidance (type, color, motion, background); second-order correction "You still tend to converge on common choices (Space Grotesk, for example)". Blog adds: "Use extremes: 100/200 weight vs 800/900, not 400 vs 600. Size jumps of 3x+, not 1.5x." and "prompting at the right altitude" (no hex codes, no vague slogans). Observation that a typography mandate "seems to encourage the model to improve other aspects" too.
- Why it works: naming the failure mode in the model's own vocabulary; paired do/don't; explicit second-order ban stops substitution (Inter -> Space Grotesk).
- Evidence: before/after screenshots on 3 prompts, vendor-run, no blind rating. Practitioner confirmation of the substitution effect: https://www.sachinadlakha.us/blog/prompt-engineering-ai-coding-agent (anecdote, 2026-02-20).
- Risk for us: this older block steers toward "bold display type + atmospheric backgrounds", which is itself an attractor (inference).

### 1.3 OpenAI: GPT-5 guide, GPT-5.4 frontend blog, `frontend-skill`
- URLs: https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide (GPT-5 stack defaults: Inter, Geist etc., i.e. it recommends defaults, no anti-slop content); https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4 (markdown twin: append `.md`).
- This is the only OpenAI source with design-quality substance, and it targets the model family our Codex agent runs on. Techniques:
  - Quickstart: low/medium reasoning, define design system and constraints upfront, give a visual reference or mood board, define narrative/content strategy upfront.
  - Hard rules: "One composition", "Brand test: If the first viewport could belong to another brand after removing the nav, the branding is too weak."; full-bleed hero only (no inset, side-panel or rounded media cards); hero budget (brand, one headline, one short sentence, one CTA group, one image; no stats/metadata rows); "Cards: Default: no cards"; "One job per section"; "Real visual anchor"; no hero overlays/badges.
  - Constraint example: one H1, max six sections, two typefaces, one accent, one primary CTA.
  - Image tools: have the model generate a mood board or several options before picking final assets; verify with Playwright screenshots (inspect, multiple viewports).
  - `frontend-skill` working model: before building write a visual thesis (mood, material, energy), a content plan (hero, support, detail, final CTA) and an interaction thesis (2-3 motions). Rejects: "Generic SaaS card grid as the first impression", "No split-screen hero unless text sits on a calm, unified side", "Do not generate images with built-in UI frames, splits, cards, or panels", "Prefer in-situ photography over abstract gradients or fake 3D objects", "If the first viewport still works after removing the image, the image is too weak."
- Why it works: concrete, testable constraints with litmus tests; targets the exact GPT failure (generic structure, weak hierarchy).
- Evidence: vendor guidance with launch examples; no ablation. License of `frontend-skill` not verified (my fetches of `openai/skills/.../frontend-skill` returned 404; text is published in the blog above). Treat as "text in an official blog, reuse needs owner/legal check".

### 1.4 Google Gemini `gemini-frontend-design` skill
- URL: https://raw.githubusercontent.com/google-gemini/demolab/main/skills/gemini-frontend-design/SKILL.md (frontmatter `license: Apache-2.0`; repo LICENSE exists: https://github.com/google-gemini/demolab/blob/main/LICENSE). Official Google, in a demo-lab repo.
- Closest match to our symptoms; it lists most of them as banned:
  - Beyond beige: models reach for "warm beige or cream paired with rust/terracotta" or "dark slate with neon purple glow"; explore chromatic color-blocking, deep roast/forest/ink/marine darks, cool stone, sunlit pastels, crisp gallery light.
  - "abandon the 50/50 split template": do not trap the H1 in a half-width column next to a media box; let headline and lead visual command full width/center/depth. Four sample hero spatial directions (centered monumental headline + wide interactive stage; full-bleed photo/canvas takeover; layered depth with display type behind a cutout subject; poster/color-block choreography), "adapt, combine, or invent freely - never assign mechanically".
  - "No pre-heading eyebrows, decorative chips/badges", no hero stat strips, max one primary CTA, no card-in-card, no decorative 01/02 numbering, no em-dashes, headlines "whole without italic splits".
  - Skip the hero when immediacy matters (blogs, docs, dashboards, news).
  - Max 2 font families, at most 3 body sizes, sentence-case labels, tight display tracking.
  - Imagery: one unique custom visual per item, consistent lighting/palette, clean negative space for text.
  - Pre-delivery checklist plus full-page screenshot critique (desktop opening + below-the-fold, 390x844 mobile).
- Why it works: specific, falsifiable negatives paired with positive composition families.
- Evidence: official but unpublished eval. Caveat (inference): its hero recipe ("oversized display type clamp(3.5rem, 7.5vw, 8rem), tight 0.9-1.0 line-height", tight tracking) is almost exactly our "giant tight heavy grotesk headline", so adopting it verbatim can reproduce that symptom. Take its constraints and hero families, rethink the type-scale recipe.

### 1.5 v0 / Lovable / Bolt
- v0 system prompt (LEAK, unofficial, may be stale): https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools/blob/main/v0%20Prompts%20and%20Tools/Prompt.txt . Design rules: "ALWAYS use exactly 3-5 colors total", "NEVER use purple or violet prominently", avoid gradients, max 2 font families, mobile-first, `text-balance`; closes with "Ship something interesting rather than boring, but never ugly. Utilize the GenerateDesignInspiration tool before any design work." Useful idea: an inspiration-retrieval tool step before design. The colour/font rules are limits, not distinctiveness; weakest source here.
- Lovable (OFFICIAL docs): https://docs.lovable.dev/prompting/prompting-one . "Use buzzwords to dial in aesthetic" ("bold, saturated colors" beats "colorful"); style-direction vocabulary. Low value for us: adjective steering, no anti-convergence procedure.
- Bolt: not found with substantive design guidance in this pass (not verified).

### 1.6 Practitioner write-ups
- Adrian Krebs, "Scoring Show HN submissions for AI design patterns" (2026-04-20): https://www.adriankrebs.ch/blog/design-slop/ . 16 deterministic CSS/DOM patterns across 1,590 pages: 22% high (4+ patterns), 32% medium. Patterns include Inter everywhere, Space Grotesk / Instrument Serif / Geist combos, "Serif italic for one accent word", badge above hero H1, colored card borders, identical icon feature cards, numbered 1-2-3 steps, stat banners, all-caps labels, glassmorphism, shadcn/ui. Tool: https://slopcop.adriankrebs.ch/ , code https://github.com/AdrianKrebs/design-slop-cop (license not checked). Evidence: strongest measurement of what slop IS (n=1,590, 5-10% false positives per author); says nothing on what fixes it. Use it as a checker and as a ban-list source, not as a method. Note it also flags shadcn/ui itself.
- Justin Wetch, "Teaching Claude to Design Better" (2026-01-05): https://www.justinwetch.com/blog/improvingclaudefrontend/ . Rewrote Anthropic's older skill: remove contradictions ("pick an extreme" vs "intentionality, not intensity"), imperative voice, widen the aesthetic territory list for permission to explore, pair every NEVER with an INSTEAD, typography as concrete instructions instead of adjectives. Evidence: qualitative, single author.
- Shimin Zhang, "Inhabited Design" (2026-06-21): https://shimin.io/journal/inhabited-design/ . Techniques: inhabit a specific named designer plus references (not "world-class designer"); sample the inputs with a script (LLM lists 20 candidates across 10 factors, a Python script draws one uniformly; same for frame, constraint, typography, inspiration), because repeated runs of the same prompt draw from the same small pool; self-refine loop against a hyper-specific ICP persona, multimodal critique of screenshots, quantitative LLM-judge axes (originality, personality, "wow"). Evidence: one worked case (VANTA), cites persona/verbalized-sampling literature; no controlled comparison.
- regards-skill (fork of taste-skill): https://github.com/filipwojda/regards-skill , MIT (https://github.com/filipwojda/regards-skill/blob/main/LICENSE). Step "Research the direction": search for what the subject's inventory names ("a price list set like a printed label", materials, measurements), not the category ("law firm website returns the category, which is the thing you are trying to leave"); keep 5-8 reference sections, never two from one site, each as a specimen line naming the one thing taken and `becomes:` for this subject, "If you cannot fill `becomes:` ... drop it"; lint script for banned patterns and stock phrases; real-browser inspector at 1440/768/390; look-and-fix loop, max 3 rounds; "If a problem is visible in a screenshot, it is real, whatever the code says." Parent: https://github.com/Leonxlnx/taste-skill (MIT) which "deals" a palette, font pairing and hero layout (split, centred, product, photo, place, collage, editorial, word, film, statement, triptych) by script. Evidence: README-level claims; no eval. Its dependency on regards.design search is an external service (not verified here).

## 2. Ranked techniques for our case (most likely to fix it first)

Our symptoms map: pale-blue block + giant tight grotesk + split hero = convergence on a template composition; generated cut-out bread photo = AI image tell; eyebrow + single rectangular CTA = template chrome.

| # | Technique | Source | Instruction to add to the designer skill |
|---|---|---|---|
| 1 | Replace the default hero composition with a chosen one: forbid the split hero and pick from non-split composition families by a recorded draw | Gemini s2; OpenAI frontend-skill; Shimin (script draw) | "Before layout, list five hero compositions that are not a left-text/right-image split (full-bleed photo, type-as-image poster, layered type behind subject, object-on-colour-field, live interactive stage), pick one by a script random draw or by lowest similarity to the last page, and record why it fits this subject." |
| 2 | Retrieve real references and extract one named thing each, with a "becomes" line | regards-skill / taste-skill | "Collect 5-8 real specimens of the subject's own printed or physical world (labels, menus, packaging, signage, price lists), never two from one site, and for each write the single thing taken and what it becomes here; drop any reference you cannot fill." |
| 3 | Derive identity from subject vernacular and materials, not the category | Anthropic s1; Gemini s1 | "Write the subject's materials, tools, vocabulary and the objects its audience handles, and derive palette, type and imagery from those; a choice that would fit any other business in the category is rejected." |
| 4 | Plan with ASCII wireframes, then a counterfactual self-review | Anthropic s3 | "Draft the design plan (4-6 named hex colours, type roles, three ASCII layout options), then answer what you would have produced for any similar brief and revise every part that matches it, stating what changed." |
| 5 | Imagery must be in-situ and narrative; ban generated cut-outs and fake 3D | OpenAI (imagery, brand test); Gemini s3 | "Use real or real-looking in-situ photography with a calm tonal area for text, one image per idea; never a generated isolated cut-out on a flat panel, and if the first viewport still works with the image removed, the image is too weak." |
| 6 | Positive structural constraints replacing chrome: no eyebrow, no chips, one CTA group, cardless by default, one accent | Gemini s4; OpenAI hard rules; Krebs list | "Start every section directly with its heading, add no eyebrow, badge, chip or numbering unless the content is a real sequence, use cards only where they contain an interaction, and set one accent colour." |
| 7 | Name second-order convergence and require a deliberate range jump | Anthropic cookbook; Sachin; blog ("Use extremes") | "After choosing type, colour and layout, state which common default each is nearest to (e.g. Space Grotesk, pale-blue block, giant tight headline), and change at least two axes by an extreme step (weight 200 vs 900, size 3x+) with a reason from the subject." |
| 8 | Close the loop on rendered pixels with a deterministic slop lint and a persona critique | Krebs slopcop; Shimin ICP; regards inspector; Gemini s5 | "Render at 1440 and 390 px, run a pattern lint (eyebrow, colour-stripe cards, icon-card grid, stat strip, italic accent word, single-hue pale block), and critique screenshots as the audience persona; fix and re-render up to three rounds." |

Note for techniques 1 and 7: our designer's "giant tight heavy grotesk" matches the type recipe inside Gemini s2 and Anthropic's older block, so those sources can feed the next default. The draw in technique 1 and the extremes/nearest-default check in 7 are what stop the shift to the next cluster (consistent with Shimin's finding that repeated identical prompts sample the same small pool).

## 3. Full prompts worth adopting near-verbatim

1. Gemini `gemini-frontend-design` SKILL.md, whole file (about 16 KB, 5 sections plus checklist). URL: https://raw.githubusercontent.com/google-gemini/demolab/main/skills/gemini-frontend-design/SKILL.md . License: Apache-2.0 (frontmatter and repo LICENSE); keep attribution and NOTICE-style credit. Best fit: names the split hero, eyebrows, chips, stat strips, single CTA. Adapt: drop `generate_image` tool references we may not have and soften the oversized tight display type recipe (see 1.4 caveat).
2. Anthropic `frontend-design` SKILL.md. URL: https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md . License: Apache-2.0 (LICENSE.txt in the same folder). Best fit: the two-pass plan-and-review procedure and the cluster inventory (the section "Process: plan, review against the brief, build, critique" can be lifted whole).
3. OpenAI GPT-5.4 "Frontend tasks" hard-rules block plus `frontend-skill` (visual thesis, content plan, interaction thesis, litmus checks, imagery rules). URL: https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4.md . License: not verified (blog text; repo `openai/skills` curated path not confirmed). Best fit for Codex since it is tuned for the GPT-5.4 family. Reuse of verbatim text needs a license check; paraphrasing the rules is safe.

Optional behaviour to borrow rather than text: regards-skill specimen procedure (MIT) and Shimin's scripted draw (blog, no license stated; reimplement, do not copy).

## 4. Not verified / gaps
- No source here measures whether any prompt reduces slop in a controlled or blind test; all evidence is vendor before/after or single-author. Krebs measures slop prevalence only.
- `openai/skills` frontend-skill repo location and licence; Bolt design prompt; Gemini API-side docs beyond the demolab skill; license of design-slop-cop; regards.design availability and terms.
- GPT-5 cookbook guide recommends Inter/Geist-type defaults and has no anti-slop content, so do not use it as design guidance.
- The v0 text is a third-party leak snapshot (x1xhlol repo, dated unknown).
