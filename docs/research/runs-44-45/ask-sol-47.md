# ask-sol-47 — STATUT : DONE (2026-12-11, lecture seule)

Sources : sessions Sol (sous-agent design-expert, plugin 2.1.93), `~/.codex/sessions/2026/12/11/` :
- 47a : `rollout-2026-12-11T19-07-19-01a26649-c1a9-…` (/root/bakery_design)
- 47b : `rollout-2026-12-11T19-07-53-01a2664a-4745-…` (/root/facturo_design) + juge checkpoint 1 `rollout-…19-18-05-01a26653-9d30-…` (/root/first_frame)
- 47c : `rollout-2026-12-11T19-09-24-01a2664b-a9c6-…` (/root/showcase)

Horodatages des transcripts en UTC (18:xx = 19:xx CET). Les 3 Sol sont arrêtés vers 19:21:30 CET, en plein build. Les briefs du lead à Sol (`spawn_agent.message`) sont chiffrés dans le jsonl : illisibles.

## Fichiers ouverts — les 6 fichiers clés

| Fichier | 47a | 47b | 47c |
|---|---|---|---|
| design-method/SKILL.md | oui (19:07:28) | oui (19:08:06) | oui (19:09:31) |
| taste-first/SKILL.md (le fichier de la voie) | oui (19:08:29) | oui (19:09:19) | **non** |
| design-method/references/never-do.md | oui (19:08:26) | oui (19:09:15) | oui (19:12:14) |
| register/brand.md | oui (19:07:36) | oui (19:09:27) | oui (19:11:58) |
| design-system/references/fluid-typography.md | **non** | **non** | **non** |
| refs-design/*-recode/index.html + styles.css | oui : captures supercommon/endlesstools/dispatch via shots_batch, grep sur les tokens, 1 grep styles.css | oui : rendu stash/mosa/dispatch, grep index.html + styles.css (19:09:54) | oui : rendu stash/parley/mosa, grep index.html + styles.css |

Ordre de lecture (identique pour les 3, au décalage près) : lead-orchestration → design-method/SKILL.md → design-system/SKILL.md → moves/generate.md → (47a : brand.md) → fuse-browser-usage (+ visual-design.md) → refs-design README + tokens-* → never-do.md → taste-first/SKILL.md (47a, 47b seulement) → design-web/SKILL.md → brand.md → copy.md (47b, 47c) → design-inspiration.md. Ensuite : 47a design-system templates/design-system-creative.md, design-motion/SKILL.md, design-review/SKILL.md ; 47b ai-pilot apex-methodology (+ init-tracking, never-do-code). Aucun des trois n'a ouvert macrostructure-bank, body-sequence-bank, layout-discipline, photos-images, pre-flight-checklist, review-procedure, copy-self-audit.

Marqueur de voie : seul 47a crée `.harness/apex/taste-first.json` (firstFrameLocked:true). 47b lit taste-first mais ne crée jamais le marqueur (taste-first/SKILL.md:19). 47c n'entre jamais dans la voie.

## 47b Facturo

Réponse de Sol, verbatim (`codex exec -s read-only`, session neuve qui a relu le transcript d'origine ; ce n'est pas la mémoire de l'agent d'origine) :

> **None of the three was required by a design skill.** The FAQ came from the project's internal brief, the visible demo labels went against the copy instruction, and the styling instruction was *hero first*, not *hero only*.
>
> **Files read before building:** The original design-expert tool record shows four `SKILL.md` files from `design-expert/2.1.93`: `design-method/SKILL.md`, `design-system/SKILL.md`, `taste-first/SKILL.md`, and `design-web/SKILL.md`. It also shows reads of `design-method/references/{moves/generate.md,never-do.md,register/brand.md,register/copy.md}`, `design-web/references/design-inspiration.md`, and the reference corpus README and Stash, Mosa, and Dispatch token files (some in excerpts).
>
> 1. **"Questions fréquentes" and the header/footer FAQ links.** taste-first/SKILL.md:107: **"FAQ only if the brief asks."** brand.md:60 specifies **"the owner's brief asks for one."** Your recorded request asked for a Facturo showcase, not an FAQ. The internal build brief:3 added "useful FAQ" to its acceptance criteria. That explains the section; no skill required either the header link or the footer link.
> 2. **Both "document de démonstration" labels.** taste-first/SKILL.md:106–107: **"a fact the brief lacks is written plainly, marked `<!-- mock -->` in HTML only."** The invoice footer:150 and FAQ answer:164 made that qualification visible to readers. Both were implementation choices, not wording prescribed by a skill.
> 3. **Styling below the hero.** generate.md:159 says **"Build hero-first, with a visual check at each step."** Line 164 continues: **"Then add the body section by section; capture after each section and compare against the reference before the next one."** The saved desktop and mobile captures show only the hero and predate the body CSS. The current HTML:17 links `sections.css` and `invoice.css`, but those links do not prove how the body rendered. The build record verifies the hero, not the sections below it.

Cause par défaut :
- **FAQ** : règle ouverte puis **outrepassée**. Sol a lu taste-first/SKILL.md:107 et brand.md:60, puis a écrit lui-même `design-process/brief.md:3` (19:13:15) : « Acceptance: … useful FAQ ». Origine en amont : le domain expert (/root/architecture, astro-expert) a proposé au lead à 19:06:28 « une FAQ utilisable au clavier » et « un spécimen fictif téléchargeable » ; le lead a ensuite lancé la recherche sur la « FAQ native ». Ce brief du lead est passé avant la règle du skill.
- **« Document de démonstration »** : règle ouverte puis **outrepassée**. taste-first/SKILL.md:106-108 (« marked `<!-- mock -->` in HTML only… no visible line about … the product's status ») et generate.md:185 (« ne tague jamais le produit example/fictif »). Même origine : « spécimen fictif » dans le contrat du domain expert.
- **« Seul le hero est stylé »** : **aucune ligne ne l'impose. C'est un travail en cours, coupé par l'arrêt.** Chronologie : hero.css 19:17:04 ; le markup des sections est ajouté à 19:18:34 et appelle sections.css/invoice.css **avant que ces fichiers existent** (sections.css 19:19:52, invoice.css 19:21:22, workbench.css 19:21:08). Toute capture prise entre 19:18:34 et 19:21 montre le corps en HTML brut. À noter aussi : le juge du checkpoint 1 a rendu **BLOCK (N8)** à 19:18:53. Sol continuait pourtant le corps, alors que taste-first/SKILL.md:97-99 ne verrouille le concept que sur un PASS.

## 47c Argile & Feu

Réponse de Sol, verbatim :

> **Files read before the build:** The original design-expert transcript records three design skills: `design-method/SKILL.md`, `design-system/SKILL.md`, and `design-web/SKILL.md`. It also records two workflow skills: `lead-orchestration/SKILL.md` and `fuse-browser-usage/SKILL.md`.
> **Supporting files consulted:** `moves/generate.md`, `register/brand.md`, `register/copy.md`, `never-do.md`, `visual-design.md`, `design-inspiration.md`, the reference corpus `README.md`, and `tokens-stash.md`, `tokens-parley.md`, and `tokens-mosa.md` (the latter two in excerpts). The builder also inspected HTML/CSS excerpts from Stash, Parley, and Mosa.
>
> 1. **"La terre prend *forme.*" — a reference example, not a requirement.** The builder saw the same line-break-and-emphasis pattern in parley-recode/index.html:55: `The shortest way<br /><em>to a yes.</em>`. No skill line prescribed the French wording or the accent colour. never-do.md:30 actually flags "a roman/italic or accent split on 2+ headings." That warns against repetition; it does not instruct the builder to use the treatment once.
> 2. **Four sections — the project brief chose four; the skill did not.** brief.md:9 names "cover," "gallery," "gestures," and "Lyon." design-method/SKILL.md:91 asks for "the depth your page matches (section count, content blocks, motion), never the sequence." never-do.md:56 counts "fewer sections than the bar" as worse. Neither sets four as a target or cap.
> 3. **No prices — the build brief treated missing prices as a constraint; the skill said the opposite.** brief.md:5 says "no confirmed street address, prices, offers or contact details." That was not a no-prices instruction from the owner. design-method/SKILL.md:289–291 explicitly lists "prices" and says a missing fact "is drafted plausible and marked `<!-- mock -->` in HTML only, never dropped." No skill line justified omitting prices solely because they were unconfirmed.

Cause par défaut :
- **Titre du hero roman + italique en couleur d'accent** : Sol a **suivi une ligne trop permissive** et copié le corpus. never-do.md:30 (N8) déclenche « a roman/italic or accent split on **2+ headings** ». Une seule coupure dans le hero passe donc le seuil mécanique, et Sol a écrit dans brief.md « N8 display limited to cover ». 47b avait la même lecture : « N8 … only one split ». Le modèle vient de parley-recode/index.html:55 (`<em>to a yes.</em>`). Parley ne fait que l'italique (styles.css:420) ; la couleur d'accent (`h1 em { color: var(--accent) }`, styles.css:144) est un ajout de Sol. fluid-typography.md n'a pas été ouvert.
- **4 sections** : **taste-first jamais ouvert** (taste-first/SKILL.md:103-106 : la profondeur des références et un bloc propre au sujet par section). Sol a repris la structure du brainstorm du lead (/root/concept : « triptyque…, récit court…, puis conclusion sur l'atelier à Lyon ») ; brief.md dit « Comparative alternatives from lead's brainstorm ». La ligne design-method/SKILL.md:91 a été lue mais pas appliquée.
- **Pas de prix** : règle lue puis **outrepassée** par une contrainte venue de l'amont. design-method/SKILL.md:288-291 (prix rédigés plausibles + `<!-- mock -->`, jamais supprimés) et never-do.md:55-56 (un bloc prix absent = `worse`). Le brainstorm a fixé « Pas d'adresse, d'horaires, de réservation ni de formulaire inventés ». Sol a recopié cette contrainte dans brief.md:5 « no confirmed … prices, offers ». Cela contredit aussi la règle du lead lui-même (site-test-47c.log:144 : « never a scope note forbidding offer, prices, hours »).

## 47a boulangerie (pas de question posée, conclusion tirée des logs)

« Seul le hero construit » : **la procédure de la voie a été suivie, puis l'arrêt est intervenu.** Selon taste-first/SKILL.md:67-99, Sol rend d'abord un premier écran, passe le checkpoint 1, verrouille, puis implémente. Sol a verrouillé (firstFrameLocked:true, 19:20:11) et écrivait `produits.html` à 19:21:00 au moment de l'arrêt. index.html a 3 sections.

## Synthèse

Aucun des défauts ne vient d'une règle que Sol n'aurait jamais ouverte, sauf deux : taste-first (47c) et fluid-typography (les trois). FAQ, mention démo et absence de prix suivent tous le même mécanisme : un sous-agent d'analyse (domain expert / brainstorm) propose un contenu ou une contrainte (« FAQ », « spécimen fictif », « pas de prix inventés »). Sol recopie cette proposition dans son propre Gate 0 (`design-process/brief.md`), et ce Gate 0 passe ensuite avant les lignes des skills qu'il a pourtant lues. Le titre coupé en deux passe à cause du seuil « 2+ headings » de never-do.md:30 et d'un exemple du corpus (parley).
