DONE — fix-50 (tells 49c : faits « non publiés », « visuels d'illustration », pas de prix)

Source : why-49c.md réécritures 2-8 + backstop grep. Direction design 49c intacte : aucune règle layout/typo/couleur touchée. Aucun harness, AGENTS.md, ~/.codex touché.

## Edits appliqués (octets avant → après)
| Fichier (plugins/…) | Changement | avant | après | Δ |
|---|---|---|---|---|
| design-expert/skills/design-method/SKILL.md:239-242 | « Unless the owner asks, never accept (even mid-run or in a judge prompt) an FAQ, an example label, or prices, hours, address dropped, deferred ("ask us") or shown as "not published". » | 31969 | 31990 | +21 |
| design-expert/skills/taste-first/SKILL.md:105-107 | « written plainly … never dropped (stats, clients, quotes: sourced) » → « drafted plausible … never dropped nor shown as unknown » | | | |
| design-expert/skills/taste-first/SKILL.md:134 (Promotion Checkpoint 2) | backstop, voir plus bas | 9859 | 10218 | +359 |
| design-expert/skills/design-review/references/review-procedure.md:92-94 (item 12) | « visible example/fictif/illustration tag. Prices, hours, address missing, deferred ("ask us") or "not published" = blocking gap. » | 21761 | 21759 | -2 |
| design-expert/skills/design-review/SKILL.md:85 | résumé de l'item 12 remplacé par un pointeur « integrity (item 12) » (DRY) | 12719 | 12650 | -69 |
| ai-pilot/skills/lead-orchestration/SKILL.md:97 | « no later relay (brainstorm wording, the lead's own owner questions) adds an unasked FAQ or example/illustrative label or drops, defers or says "without inventing" offer, prices, hours or address — missing facts are the designer's `<!-- mock -->` (`design-method` Gate 0). » ; supprimé « (runs 29, 44, 47, 48) » | 37155 | 37222 | +67 |
| design-expert/skills/design-web/references/photos-images.md:77-78 | crédit photo : « credit the photographer in an HTML comment and the report, never as a visible line » (contredisait :30) | — | — | -79 |
| design-expert/skills/ux-copy/references/copy-self-audit.md:32 | « Credit only real, permissioned photos » → « credits and image origin go in an HTML comment » | — | — | +9 |
| **Sous-total md** | | | | **+306** |
| ai-pilot/agents/challenger.toml (proposé A) | | | | -279 (mesure du challenger) |
| ai-pilot/agents/brainstorming.toml (proposé B) | | | | -81 |
| ai-pilot/agents/skill-creator.toml (proposé C) | | | | +2 |
| **Net** | | | | **-52** (une fois les toml appliqués ; +306 tant qu'ils ne le sont pas) |

Versions : design-expert 2.1.95→2.1.96, ai-pilot 1.2.90→1.2.91 (plugin.json + .agents/plugins/marketplace.json).

## Backstop (taste-first Promotion Checkpoint 2, check existant que Sol lance avant « done »)
```
- `perl -0pe 's/<!--.*?-->|<[^>]*>/\n/gs' $(find . -name '*.html' -not -path '*/node_modules/*') /dev/null | grep -iE "non (publi|renseign|fourni|annonc)|d.illustration|illustrati(f|ve)|exemple|fictif|à personnaliser|à confirmer|sur demande|générée?s?|not published" | grep -viE 'par exemple'`
  on the build (else each route's served HTML): any line is a `BLOCK`;
```
Écarts par rapport au motif du brief, imposés par le challenger :
- Le texte est extrait d'abord : balises et commentaires sont retirés, y compris sur plusieurs lignes. Le grep brut bloquait `linear-recode` (classes `hero__illustration`) et `reve-recode` (« Graphics & Illustration »), ainsi que `<!-- mock : tarif fictif -->`.
- « par exemple » est exclu.
- Ajouts : `illustratif`, `générée?s?`, `sur demande`, `à confirmer`, `not published`, l'apostrophe courbe.
- `/dev/null` est ajouté pour qu'un dossier sans HTML ne fasse pas attendre sur stdin.

Mesures : 0 ligne sur les 15 pages refs-design. Attrape « rue non publiée », « Non publiés », « tarifs non annoncés », « Visuels d’illustration », « Visuel généré », « sur demande ». Ignore les classes CSS, les mock multi-lignes et « par exemple ».

## Toml (bloqués pour design-expert ; à appliquer par un autre agent, ancien → nouveau)
**A. ai-pilot/agents/challenger.toml**
1. :76, ajouter à la fin : ` On a design page, a missing price/hour/address is fixed by a drafted \`<!-- mock -->\` value, never a visible label; image origin is never an ISSUE (\`design-method\` Gate 0).`
2. :100, :102, :104 : supprimer les 3 lignes `     Suggestion: <idea> → gain: <benefit>   (on ISSUE)`. La ligne :76 les impose déjà.
3. Forbidden, supprimer les doublons suivants :
   - :121 `- Never accept the author's reasoning as part of the intake — claim + evidence ONLY` (doublon de Step 0, :45)
   - :123 `- Never Edit or Write anything — read-only, always` (doublon de :122 et de la règle 6, :39)
   - :124 `- Never refute or confirm "from memory" without citing a checked source` (doublon de la règle 3, :36)
   - :127 `- Never act as veto — this is consultative, the lead/owner decides` (doublon de la règle 6, :39)

**B. ai-pilot/agents/brainstorming.toml**
1. Critical Rules, ajouter après la 6 : `7. **Design facts** — never advise labeling images or facts illustrative/unconfirmed; missing facts are \`<!-- mock -->\` (\`design-method\` Gate 0).`
2. :32 : `Never ask a series of questions one by one, never wait idle` → `Never wait idle` (déjà couvert par Forbidden :66).
3. Forbidden, supprimer les doublons suivants :
   - `- Asking anything when the owner's mandate already settled the design.` (:32)
   - `- Launching any agent type other than the three helpers above.` (:23)
   - `- Writing code, editing project files, committing.` (règle 1)

**C. ai-pilot/agents/skill-creator.toml:32.** La version fix-49 round 2 est déjà sur disque. Ajustement :
- ancien : `Facts come from the project's own files, never invented; missing facts and \`<!-- mock -->\` values are never recorded.`
- nouveau : `Facts come from the project's own files; missing facts, \`<!-- mock -->\` values and rules about them are never recorded.`

Effet visé : pitfalls.md n'enregistre plus « do not infer hours/prices » ni « credit generated images ».

## Proposition AGENTS.md:31 (le propriétaire doit nommer le fichier)
- Remplacer `and real data flows; mock, demo, or in-memory data only when the owner asks for it.`
- par `; no mock data, except a page's missing public facts (price, hours, address): \`<!-- mock -->\` per design-method Gate 0.`
- Raison : AGENTS.md:8 prime sur les skills, et cette ligne a été la première source du « sans inventer » chez le lead (why-49c, Tell 1.1).
- À répercuter dans ~/.codex/AGENTS.md seulement si le propriétaire le demande.

## Preuve
- `bun test --path-ignore-patterns 'docs/research/**'` : 371 pass, 2 skip, 0 fail. Sans exclusion, 1 échec dans docs/research/runs-44-45/run48/site-test-48c/tests/site.test.mjs (ECONNREFUSED, test d'un artefact de run qui attend un serveur ; hors périmètre).
- `bunx tsc --noEmit` : exit 0.
- grep de « written plainly », « is never accepted. », « example/fictif tag », « Credit only real », « costs one » : 0 hit dans les fichiers modifiés.

## Challenger
- Round 1 : REFUTED.
  - Le grep donnait des faux positifs (2 refs, mock comment) et des faux négatifs (illustratifs, générés).
  - A contredisait l'item 12.
  - AGENTS.md:31 n'était pas traité.
  - Des lignes de crédit photo restaient visibles.
- Tout a été corrigé : grep sur le texte extrait, A reformulé, crédits renvoyés en commentaire HTML, AGENTS.md escaladé.
- Round 2 : CONFIRMED, pour les lignes skill/agent des plugins. Ses 4 points mineurs (apostrophe courbe, singulier et « sur demande », commentaire multi-lignes, `/dev/null`) sont appliqués et testés.

## Non vérifié
- Effet sur un vrai run (aucun run lancé).
- Toml A/B/C pas encore appliqués : le net ≤ 0 en dépend.
- Pexels photos-images.md:135 (« prominent link to Pexels ») laissé tel quel : c'est une obligation des conditions de l'API, pas une règle de design.
- Le grep peut bloquer un usage légitime (« Exemple » comme titre, « revenus générés ») : à arbitrer au cas par cas par le propriétaire.
- Page TanStack sans HTML statique : « each route's served HTML » est écrit, mais pas testé.
