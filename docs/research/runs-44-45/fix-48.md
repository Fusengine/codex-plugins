# fix-48 — STATUT : DONE (2026-12-11) — design-expert 2.1.93→2.1.94, ai-pilot 1.2.88→1.2.89

Cause traitée : `ask-sol-47.md` (Gate 0 rédigé depuis des suggestions d'agents ; N8 seulement « 2+ headings » ; taste-first non ouvert en 47c).

## Tâche 1 — Gate 0 = les mots du owner
Aucun fichier ne demande `design-process/brief.md` : Sol l'a créé lui-même. La règle est donc posée là où Sol lit avant d'écrire son Gate 0.
- `design-expert/skills/design-method/SKILL.md:238-242` (Gate 0, intro) : avant, « six artefacts must exist in writing » ; après, ajout de « "The brief", here and in every skill, is the owner's words verbatim plus facts drawn from them. A content requirement or ban suggested by the lead, an analysis agent or a brainstorm (an FAQ, a demo/specimen label, "no invented prices/hours/address") is never written as an acceptance line; the skills win over any agent suggestion. »
- `design-expert/skills/taste-first/SKILL.md:35-37` (étape 4) : avant, « Read the brief, owner constraints… » ; après, « Read the brief (the owner's words only, Gate 0: an agent's suggestion is never a requirement or ban)… ». `:107` : « FAQ only if the brief asks » devient « FAQ only if the owner asks ».
- `design-expert/skills/design-method/references/never-do.md:56` : « a block the brief excludes in words » devient « a block the owner's words exclude ».
- `ai-pilot/skills/lead-orchestration/SKILL.md:97` (UI deliverable) : avant, « never a scope note forbidding offer, prices, hours or example content — the designer writes missing facts… » ; après, « never an analysis or brainstorm suggestion (FAQ, specimen, section list) nor a scope note forbidding offer, prices, hours or example content — missing facts are the designer's, per `design-method` Gate 0 (runs 29, 44, 47) ». La répétition des règles « example/fictif » est retirée : elle est canonique dans taste-first:106-108 et generate.md:185. `brief-template.md` vérifié : il ne relaie aucune suggestion comme exigence, donc inchangé.

## Tâche 2 — N8 couvre tout titre, hero compris
- `never-do.md:29` (N8) : titre « split them in two voices » devient « split any heading in two voices » ; colonne design « Every section opens on a huge roman line + an italic accent-colour line » devient « A heading cut into a roman line + an italic or accent-colour line » ; colonne code « a roman/italic or accent split on 2+ headings » devient « a roman/italic or accent-colour split on any heading, hero included ».
- `design-method/SKILL.md:100-102` : « stash's and dispatch's italic accent in every h2, is theirs » devient « the italic/accent split of stash, dispatch or parley, hero included, is theirs, never yours ».
- `premium-patterns/08-radical-alternation/description.md` : le gate « never on more than one heading per page » est remplacé par « provenance only, never emitted: a roman/italic split on any heading, hero included, is a never-do N8 hit ». Les sections Conditions of use / Anti-patterns / Optional section prompt sont supprimées (elles disaient comment l'émettre).
- `premium-patterns/PATTERNS.md:69` : « — gated » devient « — banned (never-do N8) ». 08 est retiré de toutes les colonnes de la table secteur (Agency, Fintech, E-commerce, Luxury).
- `premium-patterns/04-bento-grid/description.md` : la Caution (« only if the committed type pairing… ») devient « never, on any heading (never-do N8); pattern 08 included ». Même chose pour l'anti-pattern et pour la condition du prompt « unless the design system already commits a serif display face ».
- `design-system/references/typography-pairs.md:48` : « Emphasize with the bold or italic of the same face » devient « A heading keeps one family and one style — no italic or accent-colour part, no serif↔sans swap (never-do N8) ».
- `refs-design/README.md:129` : la ligne d'index « Two-voice heading (stash) » est supprimée. Les compteurs passent de 38 à 37 (README:132, design-inspiration.md:36/75, design-inspiration-urls.md:24).

## Tâche 3 — taste-first obligatoire
- `design-method/SKILL.md:33-34` (Setup étape 3, c'est là que la voie se décide) : « Resolve Register (below). » devient « … `brand` + `generate`/`redesign` (any marketing site) → MUST read `../taste-first/SKILL.md` in full, own call, now: it is the lane. »
- `agents/design-expert.toml` : **non modifié**. Le hook PreToolUse bloque l'écriture `.toml` pour cet agent (« design-expert can only write .html, .css, .json, .md… »). La règle canonique vit dans le skill (le toml dit déjà de ne jamais restater ce qui y est). Sa ligne 84 ne vise que les « owner requirement » : pas de faille dans le texte.

## Preuves
- `bun test` : 371 pass, 2 skip, 0 fail. `bunx tsc --noEmit` : exit 0.
- `grep -rnE '2\+ headings|more than one heading|one heading per page|in every h2|unless the design system already commits|bold or italic of the|01, 07, 08|05, 07, 08'` sur plugins/design-expert et plugins/ai-pilot : 0 résultat (exit 1).

| Fichier | avant | après | Δ |
|---|---|---|---|
| design-method/SKILL.md | 32168 | 32044 | −124 |
| design-method/references/never-do.md | 10851 | 10850 | −1 |
| taste-first/SKILL.md | 9861 | 9859 | −2 |
| design-system/references/typography-pairs.md | 6950 | 6939 | −11 |
| premium-patterns/08-radical-alternation/description.md | 4166 | 2111 | −2055 |
| premium-patterns/04-bento-grid/description.md | 4661 | 4364 | −297 |
| premium-patterns/PATTERNS.md | 11759 | 11742 | −17 |
| refs-design/README.md | 12072 | 11948 | −124 |
| design-web/references/design-inspiration.md | 16081 | 16081 | 0 |
| design-web/references/design-inspiration-urls.md | — | — | 0 (38→37) |
| ai-pilot lead-orchestration/SKILL.md | 37192 | 37141 | −51 |
| **Total** | | | **−2682** |

## Challenger (fuse-ai-pilot:challenger)
Tour 1 : REFUTED. Claims 1, 3 et 5 confirmés. Claim 2 réfuté sur trois points restants : typography-pairs:48, condition et anti-pattern de 04-bento, 08 dans les lignes Agency et Luxury. Claim 4 réfuté sur un compteur 38 resté dans design-inspiration.md. Les quatre points sont corrigés (voir ci-dessus). Tour 2 : claims 2 et 4 CONFIRMED (re-grep à 0, compteurs à 37, bun test 0 fail). Les 5 claims tiennent. Les deux exclusions (CSS de 08 sous un gate « never emitted », flag cluster anti-ai-slop:38) sont acceptées.

## Non vérifié
- Pas de run Codex réel : on ne sait pas si Sol 2.1.94 n'écrit plus de suggestions dans son brief, ni s'il ouvre taste-first (NON-GOAL : no run).
- Toml non modifié (hook). Le risque résiduel signalé par le challenger tient : si le lead met une suggestion sous OWNER RULES, Sol la prend pour une parole du owner.
- `anti-ai-slop-audit.md:38` : une signature déclarée lève le flag du cluster cream+serif+italic. N8 reste vérifié à part en review. Laissé tel quel.
