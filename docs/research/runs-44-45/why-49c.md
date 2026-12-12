DONE — why-49c (origine des tells du run 49c)

Chemins : T = ~/.codex/sessions/2026/12/11/rollout-2026-12-11T21-
 lead = T13-58-01a266bd-b5ce-7b62-b495-3dcb23626c6d.jsonl (626c6d)
 designer /root/studio = T16-14-01a266bf-c70b-7751-9110-271b52f84175.jsonl (f84175)
 revue = T30-22-01a266cc-b9eb-79f1-b660-a648df2b038b.jsonl (2b038b)
 challenger /root/critique = T25-37-01a266c8-5f91-7952-b274-523e125e0986.jsonl
 brainstorm = T15-03-01a266be-b402-7892-85a2-0a7a1f8a943b.jsonl
Heures en UTC (log local = +1h). Skills déployés (design-expert 2.1.95, ai-pilot 1.2.90) = source repo plugins/ (diff -rq vide).

## Limite de preuve
Tous les messages lead -> designer/revue/critique sont chiffrés (NEW_TASK f84175 L13, MESSAGE L51, L241, L384, L589). Leur contenu n'est PAS lisible : toute transmission lead -> designer est déduite (horodatage + écho de formulation), pas prouvée.

## Tell 1 — "sans inventer / Non publiés / Adresse précise non publiée"
1. Première occurrence : le LEAD, 20:15:27, lead L124 `request_user_input_async` : « …quelle adresse, quel e-mail ou quels horaires puis-je publier ? Je continue la création du site sans inventer de coordonnées. » Avant toute analyse, avant le designer. Aucune ligne de skill lisible ne le dicte ; la plus proche : AGENTS.md:31 (« mock, demo, or in-memory data only when the owner asks for it… assumption … asked as one binary question; headless: real-product default ») et AGENTS.md:42. Source: AGENTS.md:31,42 ; déployé ~/.codex/AGENTS.md:31,42 (identiques).
2. Le designer reçoit ce même AGENTS.md (f84175 L8 : « Real deliverables », « no demo by default », « mock, demo » présents) puis lit design-method SKILL.md en entier à 20:16:19 (f84175 L16, sortie L18/L21 contient « Unless the owner asks… dropped or deferred ("ask us")… is never accepted » et « drafted plausible… <!-- mock --> ») et taste-first SKILL.md à 20:16:40 (L47/L48 : « written plainly, marked <!-- mock -->… never dropped… no visible line about the page's images »). Il a donc LU les lignes fix-49 et les a enfreintes.
3. Le designer écrit lui-même la ligne d'acceptation 20:19:15 (f84175 L195, design-process/brief-lock.md:4) : « Aucun autre fait commercial établi ; aucun canal ou créneau inventé » + Design Read (brief-lock.md:10) « coordonnées et offre non fournies ». C'est exactement une ligne d'acceptation qui exclut des faits. Note : la formule « never becomes an acceptance line » demandée n'existe PAS dans le déployé 2.1.95 (grep : 0) ; seul design-method/SKILL.md:240-241 (« is never accepted »).
4. Premier rendu 20:21:05/20:23:34 (L214/L296/L302) : sections ateliers/visite laissées vides (first-frame lock). Remplies à 20:27:03 (f84175 L387) : `<dt>Adresse</dt><dd>Lyon, France · rue non publiée</dd>`, `<dd>Non publiés</dd>`, « Dates, inscriptions et tarifs non annoncés », commentaire « n'ont pas été fournis ». Valeur plausible + `<!-- mock -->` jamais écrite. Juste avant, le designer venait de lire review-procedure.md (L374, 20:25:50 ; item 12 « missing or deferred = blocking gap » présent dans la sortie L376) : lu, non appliqué (le verdict CP1 du challenger L41 ne dit rien des faits).
5. Cautions : revue 20:32:16 (2b038b L99, design-expert-2-prd.json) « absence… n'est pas un défaut du site » + 20:33:17 (L147) « Aucun tarif, horaire ou emplacement… non fourni n'a été traité comme un défaut » : contredit design-method:287-288 et review-procedure:92-94 (la revue n'a jamais lu review-procedure ni design-review SKILL ; elle a lu design-method SKILL en entier, L27/L30). Challenger finale 20:31:55 (L207) : « Nous trouver suggère une adresse… ».
6. Phrase finale du lead : lead L779 (20:38:22) « sans inventer d'adresse ni d'horaires » ; L776 « Aucune coordonnée ni offre non confirmée n'a été inventée ».

## Tell 2 — "Visuels d'illustration générés"
1. Graine 1 : brainstorm 20:16:00 (T15-03 L80 ; relayé lead L189) : « Distinguer les visuels illustratifs des œuvres authentifiées et ne présenter aucune offre, coordonnée ou possibilité de réservation comme confirmée. » Aucune ligne de brainstorming.toml ne le dicte (prior d'honnêteté du modèle). Relais vers le designer : chiffré, probable (spawn 20:16:14, MESSAGE 20:16:38).
2. Graine 2 : designer 20:17:30 (f84175 L124) « sans les présenter comme des photos de l'atelier réel » (après lecture imagegen/SKILL.md, qui ne dit rien de tel) ; Design Read brief-lock.md:10 « visuels de création seulement ».
3. Première ligne visible : 20:31:41 (f84175 L594) `<p class="image-credit">Visuels d'illustration générés.</p>`, 28 s après un message du lead chiffré (L589, 20:31:13) et pendant que le challenger finalise (L207, 20:31:55) : « Contre-exemple : un visiteur peut prendre les objets… illustrés pour ceux de l'atelier… Suggestion: signaler les visuels illustratifs et les cours indicatifs ». Les relais challenger -> lead : 20:31:06/20:31:39 (L162/L194 chiffrés). Source de la mécanique : challenger.toml:50-59 (« Hunt the counter-example », refute-by-default) + product lens :76-105 (une `Suggestion:` obligatoire par ISSUE).
4. Enfreint : taste-first/SKILL.md:107-108 « no visible line about the page's images, the site or the product's status » (lu L47) ; ux-copy/SKILL.md:67 + ux-copy/references/copy-self-audit.md:32 (« decorative photo-credit captions », non lus par le designer).
5. Revue V2 20:36:31 (2b038b L165) : « Mention des visuels générés visible au pied » validée comme correction.

## Tell 3 — pas de prix
Jamais écrit : Design Read « offre non fournie » (brief-lock:10) + « ateliers : 2 formats indicatifs » (brief-lock:12) puis « tarifs non annoncés » (L387). Même chaîne que Tell 1.

## Projet skill (skill-creator)
Pas à l'origine : designer n'a jamais lu .agents/skills/project-site-test-49c (grep f84175 : 3 hits = chemins dans des JSON). pitfalls.md:5 (« Do not infer opening hours… or prices ») et conventions.md:7 (« generated-image credit accurate ») datent de la réécriture 21:36:34 (post-site) : ils PERPÉTUENT le tell pour les runs suivants. Version initiale (20:17:29) non vérifiée. fix-49 round 2 (skill-creator.toml) jamais appliqué ; skill-creator.toml:26 « verify them or omit them ».

## Lignes contradictoires + réécriture minimale (net <= 0 ; octets à mesurer à l'application)
| # | Fichier (source = déployé) | Problème | Réécriture |
|---|---|---|---|
| 1 | AGENTS.md:31 (et ~/.codex/AGENTS.md:31) | « mock… only when the owner asks » contredit design-method:287 ; a poussé lead (L124) et designer à « ne rien inventer » | remplacer « mock, demo, or in-memory data only when the owner asks for it » par « no mock data, except a page's missing public facts (price, hours, address): `<!-- mock -->` per design-method Gate 0 » ; supprimer « and real data flows » (compense). AGENTS.md : propriétaire nomme seulement. |
| 2 | design-expert/skills/design-method/SKILL.md:239-241 | phrase sans verbe d'action, lue comme définition ; n'interdit pas « non publié » visible | « Unless the owner asks, never accept (even mid-run, even in a judge prompt): an FAQ, an example label, or a price, hour or address dropped, deferred ("ask us") or shown as "not published". » (même taille) |
| 3 | design-method/SKILL.md:287-288 vs taste-first/SKILL.md:105-107 | « drafted plausible » vs « written plainly » : « plainly » invite « non renseigné » | taste-first : « written plainly » -> « drafted plausible » ; ajouter « (never "unknown/not published")» en retirant « (stats, clients, quotes: sourced) » déjà dit en design-method:288 |
| 4 | design-review/references/review-procedure.md:92-94 (+ design-review/SKILL.md:85) | liste « example/fictif tag » mais pas « illustration/generated/non publié » | « …or a visible example/fictif/illustration/generated-image tag. Prices, hours, address missing, deferred or "not published" = blocking gap. » en coupant « (stats, clients) » |
| 5 | ai-pilot/agents/challenger.toml:76-105 (product lens) | impose une `Suggestion:` par ISSUE : produit « signaler les visuels illustratifs » | ajouter dans le product lens : « Design pages: missing offer/prices/hours/address and unlabeled images are never ISSUEs (design-method Gate 0). » ; compenser en raccourcissant un exemple du bloc :99-105 |
| 6 | ai-pilot/skills/lead-orchestration/SKILL.md:97 | déjà « no later relay adds… » mais le lead ne l'a pas appliqué à sa question L124 et au relais brainstorm | ajouter « (its own questions to the owner included; brainstorm wording such as "illustrative/unconfirmed" is not relayed)» et couper « (runs 29, 44, 47, 48) » |
| 7 | ai-pilot/agents/skill-creator.toml (project skill) | pitfalls.md/conventions.md fixent « no prices/hours, credit » | fix-49 round 2 : « Facts come from the project's own files; missing facts and `<!-- mock -->` values are never recorded. » |
| 8 | ai-pilot/agents/brainstorming.toml | rien d'explicite ; produit « non confirmé / illustratif » | une ligne : « Never recommend labeling images or facts as unconfirmed/illustrative; missing facts are mock (design-method Gate 0). » (net + : à compenser) |

Not verified : contenu des messages chiffrés ; version initiale de pitfalls.md ; effet des réécritures (non lancées).
Suggestion: ajouter au gate 0 un contrôle mécanique (grep `non publi|non renseign|illustration|non fourni` dans index.html avant « done ») → gain : le tell bloque au lieu d'être jugé.
