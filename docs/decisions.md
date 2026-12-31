# Décisions — Fit-dad v2

Registre des décisions. Une entrée datée par série de décisions ; on ne rouvre une décision qu'avec une raison nouvelle, et on note ici le changement.

## 06/10/2026 — décisions de José (conversation de refonte du programme)

- **Historique de la v1** : on repart de zéro (Q10 = b). Pas de migration ; les charges de départ sont reprises à la main. La v1 reste ouvrable pour exporter son historique et le garder en archive. **→ 07/10 : pas d'export ; au J6, copie consultable dans `legacy/v1.html`.**
- **Signes d'arrêt et douleur** : écartés (Q7 = a), ni dans le programme ni dans l'appli. José s'en charge.
- **« Lever tôt »** : intégré dans l'appli v2.
- **Semaines de tests** : comme dans l'appli actuelle, José règle lui-même le cycle suivant d'après ses résultats.
- **Export des données** : oui, sauvegarde complète dans un fichier et réimport.
- **Matin** : palier 1 = reverse table top, bear walk, puis 1 exercice de musculation ; palier 2 = 2 exercices, pris sur le café ; la séance complète à partir du palier 3.
- **Boxe en club** : un soir de semaine, jour variable ; pas de sparring pour l'instant.
- **Phase 4 (document de passation)** : Claude Code, dépôt GitHub, structure en plusieurs fichiers, PWA installable, zoom corrigé, progression pilotée par les critères plutôt que par la semaine.
- **Calendrier** : Claude Code démarre le 07/10/2026, sans attendre la fin de l'essai à blanc. Le document de passation l'autorise (phase 4 « peut démarrer en parallèle de la phase 3 »). Les durées seront revues après l'essai.

## 06/10/2026 — choix de Claude, à valider par José

- **Dépôt** : Fit-dad, déjà en ligne sur GitHub Pages. Même adresse, même installation sur le téléphone. Le dépôt doit rester public : avec l'offre gratuite de GitHub, Pages ne fonctionne que sur les dépôts publics ([doc GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)). Le code et la documentation sont donc lisibles par tous ; les données restent sur le téléphone. **→ 07/10 : validé ; profil familial retiré de la copie `docs/PROGRAMME.md`.**
- **Publication** : pas de GitHub Actions, parce que les sessions Claude Code dans le cloud ne peuvent pas pousser de fichiers sous `.github/workflows/` ([ticket ouvert](https://github.com/anthropics/claude-code/issues/61189)). Pages reste en « Deploy from a branch », `main`, racine. Le code de la v2 vit dans `app/`, son build est commité dans `v2/` et servi sous `/Fit-dad/v2/`. Aucun réglage à changer sur GitHub. Si le ticket est corrigé, on pourra ajouter une intégration continue. **→ 07/10 : validé.**
- **Cohabitation v1 / v2** : v1 intacte à la racine jusqu'à la bascule (J6), puis rangée dans `v1/` selon la liste de contrôle de `docs/SPEC.md` §8.1. **→ 07/10 : modifié : au J6, la v2 remplace la v1 à la racine, sans dossier `v1/`.**
- **Outils** : Vite, React et TypeScript (React comme la v1, outillage courant et bien maîtrisé par Claude Code) ; Dexie sur IndexedDB (plus robuste que `localStorage` pour des années d'historique) ; zod pour valider le programme et les imports ; Vitest pour les règles métier ; `vite-plugin-pwa` pour l'installation et le hors-ligne. **→ 07/10 : validé ; versions figées, TypeScript 6.0.**
- **Palier 2** : le binôme 1 de la séance du jour (push + squat) ; tirage et hinge arrivent au palier 3. Alternative écartée pour l'instant : faire tourner les binômes. **→ 07/10 : remplacé : les 4 patrons sur deux matins.**
- **Pas entre deux niveaux** : 2 répétitions, comme la v1 (voir la question ouverte sur les petites fourchettes). **→ 07/10 : validé, plafonné au haut de la fourchette.**
- **Séries mixtes** : une série de plus à la nouvelle charge à chaque montée ; appliqué aussi aux passages bidon → kettlebell. **→ 07/10 : annulé : aucun changement de charge automatique.**
- **Bas de jambe** : une « hausse » est un changement d'échelon, +2 min de corde ou du sac en plus ; les +2 répétitions dans un échelon ne comptent pas. La hausse de la semaine va à l'élément éligible le plus proche dans la rotation corde → mollets → tibialis → sac. **→ 07/10 : modifié : sac hors de la règle, report au lundi.**
- **Absence** : jugée sur l'ensemble du journal (7 jours sans musculation, ou absence déclarée), pas exercice par exercice. **→ 07/10 : annulé : José gère avec « Ajuster ».**
- **Midis** : corde proposée les 3 premiers midis éligibles ; José peut échanger. **→ 07/10 : validé et précisé : objectif de 3 corde, marche toujours valable.**

## 07/10/2026 — décisions de José (revue du kit, session du jalon J0)

Revue des 10 choix « à valider » du 06/10 et des 10 questions ouvertes de `docs/SPEC.md` §11. Documents mis à jour en conséquence : `docs/PROGRAMME.md`, `docs/SPEC.md`, `data/programme.json`, `docs/MIGRATION.md`, `docs/DEMARRAGE.md`, `CLAUDE.md`.

**Technique**

- **Dépôt public** : validé. Le profil familial est retiré de la copie `docs/PROGRAMME.md` ; il reste dans l'historique Git (réécrire l'historique n'a pas été demandé).
- **Publication** : validée telle quelle (build commité dans `v2/`, pas de GitHub Actions).
- **Remplacement de la v1 au J6** : la v2 prend la racine et remplace la v1 ; pas de dossier `v1/`. Une copie de la v1 reste consultable dans `legacy/v1.html`. José n'a pas besoin d'exporter l'historique de la v1. Liste de contrôle : `docs/SPEC.md` §8.1.
- **Outils** : validés ; Claude choisit les versions qui fonctionnent ensemble et les fige (`package-lock.json`). TypeScript 6.0, car `typescript-eslint` 8 n'accepte pas TypeScript 7 (vérifié sur le registre npm le 07/10/2026). Dexie et `vite-plugin-pwa` arrivent au J3.

**Programme**

- **Matin, palier 1** : 1 série de KT press le matin A, de rings row le matin B (les pompes ne sont plus au matin).
- **Matin, palier 2** : les 4 patrons sur deux matins, un exercice du haut et un du bas : matin A = 1 série de KT press + 2 séries de 10 swings ; matin B = 1 série de rings row + 1 série de goblet squat.
- **Progression dans un échelon** : l'appli propose +2 répétitions (dernier pas plafonné au haut de la fourchette : pistol 5 → 7 → 8), +5 s pour les tenues (carry et one arm hang compris), +2 s pour le L-sit, +2 knee raises. Reverse table top : seules les répétitions sont proposées.
- **Changements de charge ou de variante** : jamais proposés. José les fait avec « Ajuster » ou en semaine de test. Plus de séries mixtes automatiques.
- **« Ajuster »** : bouton sur chaque exercice ; répétitions ou secondes, charge, série par série en option ; effet dès la séance suivante, sans validation, noté dans l'historique.
- **Absence** : pas de règle automatique ; José gère avec « Ajuster ».
- **Bas de jambe** : corde, mollets, tibialis. La marche ne compte pas ; le sac est hors de la règle. Règle stricte : une hausse demandée quand celle de la semaine est prise est reportée au lundi suivant ; après les tests, les hausses s'étalent, une par semaine, dans l'ordre corde → mollets → tibialis.
- **Corde du midi** : la durée (+2 min) se règle par José avec un bouton, jamais proposée. Les 3 séances de corde sont un objectif ; la marche est toujours valable ; bouton « Corde ↔ Marche » pour le jour même.
- **Lever tôt** : au palier 1, le lever seul valide le matin. Passage de palier : 5 matins réussis sur 7, **dont le samedi et le dimanche** (en semaine, le travail impose déjà le lever). (**→ 18/10 : 12 matins sur 14, dont les deux week-ends**)
- **Boxe le vendredi** : pas de jour de récupération ; musculation complète samedi et dimanche ; bloc boxe le dimanche seulement (exception à la règle « lendemain de boxe = récupération »).
- **Nom** : Fit-dad.

**Gardé par défaut, à confirmer quand on y sera (J5)**

- La proposition « redescendre d'un cran » (−2 répétitions après une cible manquée 2 séances de suite) reste dans le programme : José ne l'a pas annulée explicitement.

## 13/10/2026 — décisions de José (cycles d'ancrage)

Le 12/10, José a du mal à tenir le programme et demande une version minimale pour ancrer l'habitude. Il propose le squelette du cycle 1 ; Claude l'étoffe à partir du programme ; José valide le 13/10. Détail : `docs/PROGRAMME.md`, section « Cycles d'ancrage ».

- **Cycles d'ancrage** : avant le programme complet, 2 cycles de 5 semaines au minimum, avec un socle réduit : matin ≈ 10 min, soir ≈ 10 min, midi libre, week-end au minimum comme un matin de semaine ; au mieux, séance complète en 3 séries et boxe en 3 rounds.
- **Sortie** : pas de date de fin (règle n° 1). Après 10 semaines, quand le socle tient 5 jours sur les 7 derniers, samedi et dimanche compris, l'appli propose de sortir ; José valide. Puis tests et réglage de la suite.
- **Jour tenu** : matin et soir faits, au moins en version minimum (matin : un mouvement de mobilité ; soir : suspension et deep squat). Midi et « au mieux » du week-end : bonus.
- **Swing** : 1 série de 10 pendant l'ancrage ; les 2 séries du palier 2 (décision du 07/10) reprennent après.
- **Single leg balance** : gardé, au brossage des dents (absent du squelette, gardé par défaut).
- **« Lever tôt »** : continue (heures, passage de palier) ; le contenu du matin reste celui de l'ancrage, et le plancher devient le matin d'ancrage.
- **Cycles** : pas de décharge pendant l'ancrage ; les cycles d'ancrage ne comptent pas dans la numérotation des cycles (étirements du pied à 1 série) ; tests à la sortie.
- **Report** : `data/programme.json` (clé `ancrage`), son schéma et `docs/SPEC.md` (§6.11, scénarios 15 à 17), par Claude le 13/10, dans la PR du J1.


**→ 14/10 : matin d'ancrage unique, sortie et « Lever tôt » remplacés par l'entrée suivante.**

## 14/10/2026 — décisions de José (ancrage en deux niveaux, quatre paliers)

Retour de José du 13/10 sur les paliers et les phases (document Word, lecture de Claude confirmée le 13/10), puis précisions des 13 et 14/10. Détail : `docs/PROGRAMME.md`, sections « Cycles d'ancrage », « Le matin par paliers » et « Week-end ».

- **Structure** : les anciens paliers 1 et 2 deviennent les deux niveaux de l'ancrage, N1 puis N2 (un par cycle de 5 semaines) ; le programme complet compte ensuite 4 paliers, par pas de 10 min. Anciens paliers 3, 4 et 5 = nouveaux paliers 1, 2 et 3 ; le palier 4 est nouveau.

| Niveau ou palier | Lever / coucher | Travail du matin |
| --- | --- | --- |
| N1 | 6h50 / 22h50 | 1 mouvement de mobilité, 1 série d'un exercice |
| N2 | 6h40 / 22h40 | 10 min de marge, puis un créneau de 10 min |
| Palier 1 | 6h30 / 22h30 | 20 min |
| Palier 2 | 6h20 / 22h20 | 30 min |
| Palier 3 | 6h10 / 22h10 | 40 min |
| Palier 4 | 6h00 / 22h00 | 50 min |

- **Couchers de N1 et N2** : 8 h avant le lever (proposition de Claude, non contestée).
- **N1** : matin A, reverse table top puis 1 série de rings row ; matin B, cossack squat puis 1 série de goblet squat. À N1, le lever seul valide le matin de « Lever tôt » (comme l'ancien palier 1, décision du 07/10).
- **N2** : matin A, bear walk (« bear crawl ») et hip hinge au bâton, puis 1 série de KT press et 1 × 10 swings, puis 1 étirement ; matin B, reverse table top et cossack squat, puis 1 série de rings row et de goblet squat, puis l'autre étirement. Le SL good morning, d'abord proposé par José, est remplacé par le hip hinge au bâton.
- **Étirements de l'ancrage** : couch stretch et pancake, à tour de rôle ; le pigeon sort de l'ancrage et reste dans le programme complet.
- **Cossack et reverse table top dans l'ancrage** : 1 série à la cible du moment (proposition de Claude, non contestée).
- **Passages** : N2 au plus tôt en semaine 6, palier 1 au plus tôt en semaine 11. L'appli ne propose le passage que si les 7 derniers jours ont tenu 5 jours, samedi et dimanche compris ; sinon, elle le propose de nouveau la semaine suivante ; José valide. José proposait des dates fixes ; il a retenu la proposition de Claude, qui garde la règle n° 1.
- **Soir** : ancrage ≈ 10 min (1 série du bloc pied, 1 série du bloc clé) ; paliers 1 et 2, 15 min ; paliers 3 et 4, 20 min.
- **Week-end de l'ancrage** : base ≈ 20 min : 2 mouvements d'échauffement, 3 séries des 4 exercices (KT press, swing, rings row, goblet squat), 1 étirement ; au mieux ≈ 45 min, sans changement.
- **Provisoire**, accepté par José le 14/10, à confirmer avant la semaine 11 :
  - contenus des paliers 1 à 3 = ceux des anciens paliers 3 à 5 ; palier 4 = ancien palier 5, plus 10 min à définir ; respiration et café des anciens paliers 3 à 5 ;
  - soir à 15 min : bloc clé complet et routine pied à 1 série par exercice ; à 20 min : soir complet (proposition de Claude) ;
  - week-end : base + boxe en 3 rounds au palier 1 (≈ 30 min) ; séance complète en 3 séries, mobilité complète, étirements de hanche et boxe en 3 rounds au palier 2 (≈ 45 min) ; boxe en 5 rounds au palier 3 (≈ 60 min) ; journée type et bloc boxe au palier 4 (≈ 75 min) (proposition de Claude) ;
  - passage entre les paliers 1 à 4 : 5 matins réussis sur 7, samedi et dimanche compris, au moins 7 jours au palier (**→ 17/10 : un palier par cycle ; → 18/10 : 12 matins sur 14, dont les deux week-ends**) ;
  - version courte et décharge : règles actuelles (**→ 17/10 : version courte avec 1 série d'étirements**).
- **Q1 à Q4 du J1** : toujours ouvertes, avec les nouveaux numéros (ancien palier 3 = palier 1, ancien 4 = palier 2, ancien 5 = palier 3). Le J1 se termine avec ces points provisoires (accord de José du 14/10).

## 14/10/2026 — réponses de José aux interprétations du moteur (J2)

Réponses de José, le 14/10, à la liste de la PR #3. Détail : `docs/PROGRAMME.md` (« Cycles d'ancrage », « Bloc clé du soir ») et `docs/SPEC.md` (§6.1, §6.5, §6.11).

- **Acceptés** :
  - lettre du week-end : A le samedi, B le dimanche, à tous les niveaux ; elle choisit aussi l'échauffement de la base et la journée type du palier 4 ;
  - week-end des paliers 2 et 3 : la routine de mobilité garde le temps du palier (30 s au palier 2, 60 s au palier 3) ;
  - soir de récupération aux paliers : 2 séries de suspension passive et 2 de deep squat.
- **Pas de jour de récupération pendant l'ancrage** : le lendemain d'une boxe en club suit le schéma des autres jours, matin et soir.
- **Pas de version courte pendant l'ancrage** : version normale ou version minimum.
- **Soir de boxe** : suspension seule, sans knee raises ; le one arm hang s'y ajoute une fois que José l'a débloqué (suspension à 80 s).
- **Déductions de Claude, à valider** (**→ 17/10 : acceptées, avec 1 min de suspension et 2 min de deep squat**) :
  - la version minimum du soir de l'ancrage, qui est aussi son soir de boxe, suit la même règle : suspension seule ;
  - le soir normal de l'ancrage prend le one arm hang une fois ajouté, comme le soir de boxe (« 1 série du bloc clé », entrée précédente).
- **En attente** : José a demandé des explications sur deux points ; les choix de Claude restent en place d'ici là (**→ 17/10 : pigeon ajouté au « au mieux » ; alternance acceptée**) :
  - « au mieux » du week-end : cossack squat et reverse table top en 1 série à la cible, étirements de hanche sans le pigeon ;
  - étirements du pied au cycle 2 du programme : 1 série, puis 2, d'une routine pied à l'autre.

## 17/10/2026 — décision de José (une appli, deux tranches)

- **Une seule appli, livrée en deux tranches** (proposition de Claude ; José demandait d'abord deux applis séparées) : même adresse, mêmes données ; la tranche 2 arrive comme une mise à jour.
- **Tranche 1** : les deux cycles d'ancrage (N1, N2), puis le premier cycle du palier 1 (« niveau 1 », lu par Claude comme le palier 1). **Tranche 2** : la suite du programme.
- **Ordre de livraison de la tranche 1** (proposition de Claude, non contestée) : pour le jour 1 de l'ancrage, l'écran du jour, la saisie avec « Ajuster », le jour tenu, « Lever tôt » et l'export ; dans les premières semaines, les propositions de progression ; avant la semaine 6, le passage à N2 ; avant la semaine 11, le palier 1, ses tests et sa décharge.

## 17/10/2026 — réponses de José aux 22 questions ouvertes

Liste numérotée de `docs/reprise.md` (version du 17/10). José a répondu aux questions 3, 4, 6, 7, 16 et 17, et accepté les choix par défaut pour les autres (« par défaut pose les autres questions », lu par Claude comme : appliquer les défauts). Il a ensuite demandé la fusion des PR #2 et #3.

- **Réponses de José** :
  - **3, historique de « Lever tôt »** : pas d'import (« historique supprimé ») ; la v2 commence avec un journal vide. L'artefact reste dans claude.ai ; la v2 ne le lit pas et ne l'efface pas.
  - **4, palier 2 dans la tranche 1** : oui. Sans objet avec la réponse 16 : le palier 2 arrive au plus tôt en semaine 16, en tranche 2.
  - **6, « au mieux » du week-end** : les 3 étirements de hanche (couch stretch, pigeon, pancake), 2 × 30 s.
  - **7, version minimum du soir de l'ancrage**, qui est aussi son soir de boxe : 1 min de suspension, 2 min de deep squat. Claude l'applique aussi au soir de boxe des paliers, qui avait le même contenu [Interprétation].
  - **16, passage entre paliers** : un palier par cycle de 5 semaines, comme pendant l'ancrage. Le passage se propose au plus tôt au début du cycle suivant ; le critère des 5 matins réussis sur 7, samedi et dimanche compris, est gardé [Interprétation] (**→ 18/10 : 12 matins sur 14, dont les deux week-ends**).
  - **17, version courte** : une série d'étirements gardée, soit 1 série de chaque étirement du palier [Interprétation] ; décharge : règles actuelles.
- **Défauts acceptés** :
  - **1** : l'ancrage commence le lundi qui suit la livraison du jour 1, soit la fin du J4.
  - **2** : pendant la tranche 1, la v2 a sa propre icône et la v1 reste en place ; la bascule vient en tranche 2, sous réserve d'un test de cohabitation hors ligne.
  - **5** : cossack squat et reverse table top, toujours 1 série à la cible, à tous les niveaux, week-end compris.
  - **8** : one arm hang, 1 tenue par bras une fois ajouté, tous les soirs sauf le jour de récupération.
  - **9** : la base du week-end compte pour sa lettre (dimanche fait → lundi A ; seul le samedi fait → lundi B).
  - **10** : « Alléger » propose la version minimum pendant l'ancrage (**→ 18/10 : rien n'est proposé pendant l'ancrage**).
  - **11** : « redescendre d'un cran » (−2 répétitions après 2 séances manquées) est gardé.
  - **12, 14, 15** : palier 1 confirmé : matin (ancien palier 3), soir à 15 min, week-end à 30 min.
  - **13** : swing en EMOM de 6 min à partir du palier 1, week-end compris ; 3 min en version courte et en décharge.
  - **18** : étirements du pied au cycle 2, 1 puis 2 séries, d'une routine pied à l'autre.
  - **19** : horse stance, carry, Copenhagen et tuck hang L-sit gardent leurs séries fixes, week-end compris ; 1 série en décharge.
  - **20** : week-end des paliers 2 à 4 à 45, 60 et 75 min.
  - **21** : palier 4, contenu du palier 3 avec les 10 min signalées, en attendant José.
  - **22** : le document Claude Docs du programme est abandonné ; `docs/PROGRAMME.md` fait foi.

## 18/10/2026 — décisions de José (début de l'ancrage, thème de l'appli)

- **Début de l'ancrage : lundi 19/10/2026**, sans attendre l'appli (remplace le défaut de la question 1 du 17/10). Passages au plus tôt : N2 le lundi 23/11, palier 1 le lundi 28/12, palier 2 le lundi 01/02/2027 ; ce sont les dates des scénarios 8 et 17. Les premiers jours sans appli ne changent rien aux passages : seuls les 7 derniers jours comptent.
- **Thème de l'appli** : fond noir, accent orange, d'après un exemple d'infographie d'appli fitness envoyé par José (Shutterstock, avec filigrane). Claude reprend le style (cartes arrondies, jauge circulaire, barre du bas), pas l'image, qui n'entre pas dans le dépôt.
- **Validations de l'écran Aujourd'hui** (José, 18/10, sur la première capture) : le midi se valide en « Corde » ou « Marche » ; le soir se valide en deux, le bloc clé et la routine pied ; le single leg balance se valide aussi. Claude en déduit, à valider :
  - le single leg balance a deux validations, matin et soir, comme le programme le prévoit ;
  - le soir compte pour le jour tenu dès que le bloc clé est fait (seul, c'est la version minimum) ; la routine pied seule ne suffit pas. **→ confirmé par José le 18/10.**
- **Répétitions** (José, 18/10) : chaque exercice qui se compte en répétitions se saisit, série par série, et sert à l'historique. Choix de Claude, à valider :
  - le compteur part du bas de la fourchette tant que l'historique est vide, puis de la dernière valeur ;
  - pour un exercice « chaque côté » (bras, jambe), il vaut pour un côté ;
  - les knee raises de la suspension ont leur compteur ; les tenues en secondes viendront avec le minuteur.
- **Week-end** : la base et le « au mieux » (bonus) se valident chacun de leur côté, comme le soir (choix de Claude, à valider).

## 18/10/2026 — décisions de José (« Lever tôt », code couleur, cossack)

Réponses de José à l'explication de l'onglet « Lever tôt » et à la question 27 de `docs/reprise.md`.

- **Tolérance du lever : 5 min** (au lieu de 10). À N2 (6h40), lever à 6h45 : tenu ; à 6h46 : manqué.
- **Pas de proposition de version minimum** : pendant l'ancrage, « Alléger » ne propose rien ; José choisit lui-même la version minimum, avec le bouton « Minimum ». Aux paliers, Claude garde la version courte proposée après 2 nuits difficiles de suite [Interprétation, question 30].
- **Réveil** : « Premier réveil » ou « Snooze », dans le journal du matin. Noté pour l'historique, sans effet sur le verdict [Interprétation, question 31].
- **Passage au palier suivant** : 12 matins réussis sur les 14 derniers jours, dont les deux week-ends (les deux samedis et les deux dimanches), au lieu de 5 sur 7 dont le samedi et le dimanche ; toujours un palier par cycle (décision du 17/10). Claude l'applique entre les paliers seulement : les passages de l'ancrage (vers N2, puis vers le palier 1) restent sur les jours tenus, 5 sur 7 [Interprétation, question 29]. (**→ 18/10, plus tard : 12 jours tenus sur 14, pour tous les passages**)
- **Cossack squat** : pas de compteur de répétitions ; l'appli affiche la cible (« 1 série · cible 8 à 14 rép. par côté »). (**→ 18/10, plus tard : légende « 8-14 rep / side », aucun compteur en mobilité**)
- **Code couleur des versions, sans rien masquer** : minimum en vert, normale en orange, « au mieux » en rouge. Chaque version garde son étiquette écrite (choix de Claude) : la couleur n'est jamais le seul repère, car environ 1 homme sur 12 voit mal les couleurs, surtout le rouge et le vert ([Colour Blind Awareness](https://www.colourblindawareness.org/colour-blindness/)). (**→ 18/10, plus tard : couches qui s'additionnent ; puis pastilles retirées, couleur sur le nom de chaque exercice et légende**)
- **Saisie du matin dans l'onglet « Lever tôt »** (question 27) : coucher, lever, réveil, nuit, lumière, note. Claude a lu « Ok pour la saisie des horaires de lever dans l'onglet lever tôt » comme le refus de son défaut, qui mettait cette saisie dans la carte du matin [Interprétation].

## 18/10/2026 — décisions de José (couches, deep squat, passages)

Réponses de José aux captures du soir et à la question 29 de `docs/reprise.md`.

- **Couches** (« Tu n'as pas compris l'idée des couleurs ») : le minimum (vert) s'ajoute à la principale (orange), qui s'ajoute au bonus (rouge) ; ensemble, ils forment la séance complète. Même gestion dans toute l'appli. Chaque exercice n'apparaît plus qu'une fois, dans la première couche qui le demande ; chaque bloc se valide par la couche atteinte. Lecture de Claude pour chaque bloc (`docs/SPEC.md` §5.1) :
  - matin : minimum, le premier mouvement de mobilité et le deep squat ; principale, le reste ;
  - week-end : minimum, le premier mouvement d'échauffement et le deep squat ; principale, la base ; bonus, ce que le « au mieux » ajoute à la base [Interprétation]. Le week-end complet additionne donc la base et le « au mieux » : le samedi, le swing et le goblet squat de la base restent, le pistol et le KT single leg deadlift s'ajoutent ;
  - midi : bonus ; bloc clé : minimum, 1 min de suspension seule et 2 min de deep squat, principale, les knee raises ; routine pied et single leg balance : principale ; étirements après la boxe : bonus [Interprétation].
- **« Normal » devient « principale »** : José proposait « principale » ou « courante » et demandait un meilleur nom. Claude garde « Principale », « courante » pouvant se lire « en cours ».
- **Deep squat dans le minimum de tous les matins** : 2 min, ancrage, paliers et week-end compris ; il fait donc partie de toutes les versions du matin. N1 passe de ≈ 3 à ≈ 5 min, la base du week-end de ≈ 20 à ≈ 22 min.
- **Passages** (question 29, « Non, tous les passages après 12 jours tenus ») : vers N2, vers le palier 1, puis d'un palier au suivant, la même règle, 12 jours tenus sur les 14 derniers. Elle remplace les 5 jours tenus sur 7 de l'ancrage et les 12 matins réussis sur 14 des paliers. Lecture de Claude [Interprétation] :
  - « sur 14 » et « dont les deux week-ends » sont repris de la règle du matin donnée le même jour ;
  - aux paliers, le jour tenu garde la définition de l'ancrage ;
  - le verdict de « Lever tôt » n'entre plus dans les passages (question 33) (**→ 18/10, plus tard : le lever à l'heure entre dans le jour tenu**) ;
  - le moment ne change pas : un niveau par cycle, N2 au plus tôt le lundi 23/11.
- **Forcer le passage** : un bouton, à tout moment, avec confirmation. Le cycle du nouveau niveau commence le jour du passage [Interprétation].
- **Aucun compteur dans les échauffements du matin** (**→ 18/10, plus tard : compteurs rétablis pour tous les mouvements à répétitions**) : aucun mouvement de mobilité n'a de compteur. Conséquence, signalée par Claude avant de coder : l'appli ne propose plus +2 répétitions au reverse table top ni au cossack squat ; José les règle avec « Ajuster ».
- **Légende du cossack squat et des mouvements du même type** : « 8-14 rep / side » ; pour le reverse table top, « 5-10 rep + tenue 10-30 s ». José a écrit « 8-10 rep / side » ; Claude garde la fourchette du programme, 8 à 14 [Interprétation, question 32].

## 18/10/2026 — décisions de José (lever dans le jour tenu, présentation par type)

- **Question 33, « Oui »** : le lever à l'heure, à 5 min près, entre dans le jour tenu, donc dans tous les passages. Un jour est tenu quand José s'est levé à l'heure et que le matin et le soir sont faits, au moins en minimum. Sans heure de lever saisie, le jour n'est pas tenu (lecture de Claude) ; le résumé du jour le dit, avec un lien vers « Lever tôt ».
- **Présentation** (« Je n'aime pas encore la mise en page ») : chaque bloc dit d'abord ce qu'il est (mobilité, musculation, étirements, cardio…), puis viennent les couches. Les grosses pastilles disparaissent ; la couleur du nom de chaque exercice donne sa couche, avec une légende. Choix de Claude :
  - les groupes : respiration et café, mobilité, musculation, étirements, boxe, cardio (midi), renforcement du pied, équilibre ; le bloc clé est classé en mobilité, comme dans le programme (« des positions de mobilité ») [Interprétation] ;
  - dans chaque groupe, le minimum d'abord, puis la principale, puis le bonus, avec un peu d'espace entre deux couches ;
  - la légende en tête d'écran, et un point de couleur sur chaque bouton de validation ;
  - le rouge passe de #DC2626 à #F43F5E pour rester lisible en texte (5,0:1 sur la carte au lieu de 3,8:1). L'écart rouge-orange reste sous le seuil de l'outil de contrôle des palettes en vision normale (14 pour 15) : l'ordre des couches et l'espace entre elles servent de second repère.

## 18/10/2026 — décisions de José (validation par mouvement, durées, types visibles)

- **Types plus visibles** : chaque type (mobilité, musculation…) est un bandeau sur toute la largeur de la carte, en blanc.
- **Valider chaque mouvement**, au cas où José ne fait pas toute une routine : une case à cocher par mouvement. La couche atteinte du bloc s'en déduit : la plus haute dont tous les mouvements sont cochés, avec ceux des couches d'avant. Les boutons de couche deviennent des raccourcis : un bouton rempli est la couche atteinte (réponse à la question de José) ; un appui coche tout jusqu'à cette couche ; un second appui revient à la couche d'avant (choix de Claude). Le café ne se coche pas [Interprétation].
- **Compteurs pour tous les mouvements à répétitions** : échauffements compris, ce qui annule la décision prise plus tôt le même jour (Claude l'a signalé avant de coder). Le reverse table top et le cossack squat retrouvent leur compteur, et donc les propositions de +2 répétitions.
- **Durées réglables** pour les mouvements au temps : pas de 5 s, de 15 s à partir de 2 min, de 1 min à partir de 5 min [Interprétation]. Les étirements restent à 30 s au plus (règle n° 2 du programme), signalé par Claude avant de coder.
- **Single leg balance du soir** : un bonus ; celui du matin reste dans la principale.
- **En attente** : la structure du week-end (« un mouvement d'échauffement pour un exo de musculation, muscle concerné » ; pourquoi 6 exercices) et la respiration à N1 (questions 35 et 36 de `docs/reprise.md`).

## 18/10/2026 — décision de José (principale du week-end)

- **Question 35, « Non, la principale du week-end doit être + 3 exo musculation + 3 exo mobilité »** : un échauffement par exercice, pour le muscle concerné. Le minimum est une paire, l'exercice en 1 série, avec les 2 min de deep squat ; la principale ajoute les 3 autres paires, la fin des séries de l'exercice du minimum et l'étirement de la base.
- **Paires** (choix de Claude) : hip hinge au bâton pour le swing, le programme disant que le hip hinge prépare le swing ; shoulder dislocate pour le KT press et scapula pull-up pour le rings row, le programme disant que ces deux mouvements préparent la poussée et le tirage ; cossack squat pour le goblet squat [Interprétation, question 37]. La paire du minimum : le swing le samedi, le goblet squat le dimanche.
- **Gardé de la proposition de Claude**, sans objection de José [Interprétation] : le minimum en 1 série ; le bonus sans exercice de musculation en plus (le reste de la routine de mobilité, les étirements de hanche, la boxe). Le week-end complet compte donc 4 exercices de musculation, et non plus 6.

## 25/10/2026 — corrections de José sur l'ancrage (fichier « état de l'ancrage »)

- **Calendrier** : démarrage le lundi 09/11/2026 (au lieu du 19/10) ; N2 semaines 6 à 10, palier 1 semaines 11 à 15. Lecture de Claude, signalée à José : des dates au plus tôt, chaque passage reste soumis aux 12 jours tenus sur 14 (règle n° 1, la performance, jamais la date).
- **Respiration dès N1** (question 36 : oui) : 10 respirations, à N1 et à N2. Pas de minuteur, ni pour la respiration ni pour les tenues.
- **Café** : une marge, pris après la séance ; l'appli l'affiche en dernier, à tous les niveaux [Interprétation pour les paliers].
- **Étirement dès N1** : couch stretch ou pancake, à tour de rôle. À N2, deux par matin, à tour de rôle : couch stretch et prayer stretch, ou pancake et stick shoulder extension. Le prayer stretch et la stick shoulder extension reviennent au programme, qui les avait retirés (« les blocs ciblés sont réservés aux hanches ») ; Claude l'a signalé avant de coder.
- **Matins** : N1 A, downward dog to cobra et shoulder dislocate, rings row ; N1 B, scapula pull-up et reverse table top, pompes. N2 A, downward dog to cobra, shoulder dislocate, hip hinge au bâton, rings row, swing en EMOM de 3 min ; N2 B, scapula pull-up, reverse table top, cossack squat, pompes, goblet squat. N1 travaille donc le tirage et la poussée ; le KT press quitte la semaine.
- **Durée et lever de N1** (« temps à réestimer, adapter le lever ») : N1 ≈ 8 min au lieu de 5, lever à 6h45 et coucher à 22h45 (proposition de Claude, sans objection de José). N2 : créneau de 12 min, marge de 8 min, lever inchangé à 6h40 [Interprétation pour les durées].
- **Version minimum du matin** pendant l'ancrage : les deux premiers mouvements de mobilité du jour, puis 2 min de deep squat. Aux paliers : un mouvement, inchangé.
- **Downward dog to cobra** dans les deux routines Mob. matin, en tête [Interprétation pour la place].
- **Cossack squat** (question 32) : 8 à 12 répétitions par côté.
- **Week-end** (question 38 : oui, modifiée) : séance A le samedi, B le dimanche. Samedi : cossack squat → pistol box-assisté et scapula pull-up → rings row au minimum ; shoulder dislocate → KT press et hip hinge au bâton → KT single leg deadlift à la principale (le hip hinge revient le samedi pour équilibrer les bonus, à la demande de José). Dimanche : shoulder dislocate → pompes et reverse table top → swing au minimum ; duck walk → goblet squat et scapula pull-up → traction assistée à la principale. Tous les exercices en 3 séries, minimum compris ; 2 min de deep squat au minimum. Étirements à 2 × 30 s : samedi pigeon et stick shoulder extension au minimum, pancake et couch stretch à la principale ; dimanche pancake et prayer stretch au minimum, pigeon et couch stretch à la principale. Bonus : le reste de la routine Mob. du jour (4 mouvements chaque jour) et la boxe en 3 rounds. Le minimum passe à environ 15 min ; il compte pour le jour tenu (signalé par Claude).
- **Autres réponses** : 23 non (une suspension à durée fixe ne compte pas pour la progression) ; 24 oui ; 26 oui ; 28 oui ; 30 non (aux paliers, l'appli ne propose pas d'alléger : José choisit lui-même la version minimum) ; 31 oui.
- **À développer** : « Ajuster », propositions de progression, export et import ; pas de minuteur.

## 25/10/2026 — décisions de José (cycle N0, moments, compteurs repliés)

- **Cycle N0**, du lundi 26/10 au dimanche 08/11/2026, identique à N1, pour se familiariser avec l'appli et le programme ; José ne pense pas tenir tout le programme avant une quinzaine de jours. N1 commence toujours le lundi 09/11. N0 ne compte pas dans les cycles. Lecture de Claude, signalée à José : le passage à N1 est proposé le 09/11 sans critère de jours tenus, José confirme (règle n° 4) ; c'est un passage à la date, assumé pour une période de familiarisation, et non une progression (règle n° 1). L'appli n'ajoute ni critère de douleur ni consigne d'arrêt (règle n° 6).
- **Moments** : sélecteur Matin, Midi, Soir en haut de l'écran Aujourd'hui (le week-end : Week-end, Soir), avec un point de la couleur de la couche atteinte ; ouverture sur le moment de l'heure (proposition de Claude, acceptée : « Oui »).
- **Compteurs repliés** : les exercices à plusieurs séries tiennent sur une ligne, dépliée d'un appui (« code aussi les sélecteurs dépliés »). La page du samedi passe d'environ 4 700 à 3 000 pixels CSS.

## 25/10/2026 — enregistrement, hors ligne et mise en ligne (« Ensuite enregistrement et mise en ligne »)

- **Week-end en onglets** Routine, Boxe et Soir (demande de José) ; l'onglet Boxe n'apparaît que les jours de bloc boxe.
- **Enregistrement** : Dexie 4.4.6, base `fit-dad-v2`, magasins `journal` et `reglages` (docs/SPEC.md §7.2). Les alternances (« la suivante »), la rotation des étirements, les cordes de la semaine et les jours tenus viennent du journal. Persistance demandée au navigateur au lancement.
- **Hors ligne** : vite-plugin-pwa 2.0.0, service worker limité à `/Fit-dad/v2/`, icône « Fit-dad v2 » (les icônes de la v1, copiées dans `app/public/icons/`) ; bandeau « Recharger » quand une nouvelle version est prête. La v1 et son `sw.js` ne sont pas touchés.
- **Versions** : choisies parmi celles publiées depuis au moins deux semaines (sauf vite-plugin-pwa 2.0.0, publiée le 03/10/2026, la première qui accepte Vite 8 sans réserve) ; fake-indexeddb 6.2.5 pour les tests. Aucune version déjà figée n'a changé.
- **À noter** : `npm audit` signale une faille de zod 4.6.5 (mémoire épuisée sur des collections géantes) ; ici, zod ne lit que `data/programme.json`, et plus tard les fichiers importés par José. Montée de version à faire dans une session dédiée, avant l'import (règle du dépôt).

## 26/12/2026 — B1 remplace le programme d'octobre (« Default »)

La [note B1](b1-note-de-cadrage.md) du 25/12 prime sur toutes les décisions d'octobre. Réponses de José aux cinq questions du plan, toutes par défaut :

- **Retrait** de l'ancrage, des paliers de lever et de l'onglet « Lever tôt ». Les saisies d'octobre restent sur le téléphone et entrent dans l'export.
- **Test du 31/12** : Claude demande l'accord de José le 30/12 pour fusionner dans `main`. Seule l'adresse `/v2/` change.
- **Jour off** : le dimanche, déplaçable d'un appui ; l'équilibre, la marche et le soir restent ; l'alternance reprend à la dernière séance faite.
- **« Propre, 2 reps en réserve »** : demandé seulement en haut de la fourchette.
- **Exercices de pied** : deux lignes que José nomme lui-même.

Écarts entre la note B1 et la séance A/B : la note l'emporte (3 séances pour monter, swing à 10 reps, 10 min d'athlétisme, 3 min de mobilité).

Choix de Claude [Interprétation], à corriger si besoin :

- une séance compte dès qu'un exercice de force est entamé ;
- équilibre placé en premier le matin ; repos de 30 s entre les deux deep squats ;
- bandes du pull-up : verte, bleue, noire, puis strict (reprises du Carnet) ;
- hanging leg raise : même fourchette que le knee raise, 8 à 20 ;
- deep squat : contrepoids plus léger proposé après 3 séances à 2 × 2 min 30 ;
- avant le 04/01, tout s'enregistre mais rien ne compte.

Technique : base Dexie en version 2 ; zod 4.6.7 (la faille de la 4.6.5 est corrigée, et `npm audit` ne trouve plus rien dans ce qui part sur le téléphone). Restent des alertes dans les outils de fabrication (vite, eslint, workbox) : à traiter dans une session dédiée.

## 26/12/2026 — routine du réveil dans l'appli (demande de José)

- La note B1 prévoyait un lien vers la page « Routine du réveil » ; José veut la routine dans l'appli, avant la fusion.
- Contenu repris de sa page : étirement complet 5, dos cambré 5, jambes tendues 12, abdos contractés 10 (contracter 3 s, relâcher 2 s), puis sit-up aux orteils 5 et relevés de jambes fléchies 5. Une seule case, chaque matin, jour off compris.
- Minuteur muet, par vibration : la routine se fait au lit [Interprétation].
- L'historique de la page (jours cochés) n'est pas repris.

## 27/12/2026 — refonte « La cour » : jeu, avatar, deux onglets (décisions de José)

Demande du 26/12 : « style art martiaux », avatar qui évolue, barre d'expérience, moins d'onglets.

- **Style** : « La cour », choisi parmi trois maquettes faites à partir des images de José. Il remplace le thème noir et orange du 18/10.
- **Images** : José les crée avec Gemini, à partir du script `avatar-script-gemini.md`. Claude ne dessine pas l'avatar. José accepte que les images soient publiques dans le dépôt.
- **Évolution** : un cycle = 4 semaines d'entraînement + 1 de test. L'avatar change au début de la 3e semaine, puis à l'issue du test.
- **Saisons** : José demandait un changement toutes les 15 semaines « pour coller au rythme réel des saisons ». Quatre fois 15 semaines font 60 semaines, donc un décalage croissant. Accord (« Ok ») : la saison change au test le plus proche de sa vraie date. 20 images au lieu de 24.
- **Deux onglets**, Séance et Héros, au lieu de 12 boutons. Cela annule « un onglet par catégorie de travail » de la note B1.

Choix de Claude [Interprétation], à corriger si besoin :

- le test : séances normales et répétition max notée sur les huit exercices de force ; le terminer suffit, quel que soit le résultat ;
- un test en retard fait attendre l'avatar ; la mi-cycle avance à la date, même sans séance ;
- le barème d'expérience et le coût des niveaux (SPEC §5.4) ; rien ne se perd ;
- poutre, haltères en pierre et tambour : la poutre seule est gardée dans la version à 20 images.

Technique : base Dexie en version 3 (`tests`, étape vue) ; les sauvegardes faites avant se lisent toujours. Polices Gowun (licence OFL) et images intégrées au build : environ 800 Ko à télécharger, puis tout marche hors ligne. Aucune dépendance ajoutée.

Fusion : José donne son accord le 27/12 (« Oui, fusionne v2 dans main »), au lieu du 30/12 prévu.

## 27/12/2026 — enseigne en haut de la Séance (décision de José)

- L'enseigne passe au-dessus de l'image, en version compacte sur deux lignes, et la cour se voit en entier. Choisi sur essai visuel, contre l'enseigne complète : les quêtes restent plus proches.
- « Semaine 1, 0 séance sur 6 » quitte la Séance ; l'information reste dans Héros.

## 27/12/2026 — style « japonais moderne » (décision de José)

- José voulait remplacer le marron par du rouge, « plus proche d'une esthétique japonisante ». Essais montrés : Torii, Laque et or, Vagues, deux versions « dark japan » d'après une référence, puis « japonais moderne ». José a fourni une référence, puis les deux dessins faits avec Gemini : le fond et le bandeau.
- Ce style remplace « La cour » : bois, tuiles et corde disparaissent. L'image du guerrier dans la cour ne change pas.
- La couleur de page par saison est abandonnée : le dessin couvre la page. Possible plus tard : un fond par saison.
- Les références (image de banque, dessin mural d'une artiste) ne sont pas dans le dépôt, qui est public. Seuls les dessins de José y sont.
- **Correction** : décocher un exercice effaçait les répétitions saisies. Désormais, seule la coche disparaît.

Choix de Claude [Interprétation], à corriger si besoin : fleur pour l'état des quêtes, sceaux en kanji, polices, espaces au-dessus de Midi et Soir.

## 27/12/2026 — voir le fond le plus possible (décisions de José)

- Séance passe en une colonne à gauche ; la cour devient un tableau encadré, toujours entière mais plus petite. Choisi sur essai, contre une version qui gardait la cour en pleine largeur.
- La quête ouverte garde la largeur des autres. En conséquence, il y a une série par ligne et les quêtes ouvertes sont plus hautes.
- Le bandeau dessiné, posé le même jour, est retiré. La date, la séance et le niveau s'écrivent directement sur le fond, sans panneau.
- José retouche le fond avec Gemini, à partir d'un schéma coté sur l'appli (`docs/fond-script-gemini.md`) : soleil en haut à droite, derrière le tuyau ; chaîne de montagnes derrière des nuages, à gauche ; plus de crayonnage derrière le tuyau ; grand portique japonais devant l'arbre, large de 65 % de l'écran, avec une inscription noire gravée sur le seul pilier droit (七転八起, « tomber sept fois, se relever huit ») : pilier gauche sous les étiquettes, pilier droit et pointe droite de la poutre visibles ; samouraï punk endormi au pied de l'arbre, son drapeau de guerre planté à côté de lui ; sol prolongé vers la gauche. Le bas du tronc glisse vers la gauche, comme le pilier droit ; les branches, les fleurs et le tuyau ne bougent pas.
- Nouveau fond reçu de José le même jour et posé dans l'appli, sans retouche. Par rapport au script : érables au lieu de cerisiers, portique en bois brun au lieu de rouge, montagnes plus marquées. Les six signes japonais sont justes (comparés au schéma).
- Deuxième version envoyée dans la foulée, qui remplace la première : les gros tuyaux de droite ont disparu, l'arbre monte en entier jusqu'au soleil. C'est celle de l'appli. Le script Gemini décrit encore le tuyau : il ne vaut plus sur ce point.
- José a retravaillé l'image 1 du guerrier dans le style du fond : encre, papier crème, un seul rouge, cheveux brun foncé, lanternes et feuilles d'érable. Elle remplace l'ancienne et devient la référence.
- Images 2, 3 et 4 faites par José dans ce style, le même jour. La 3 a été refaite : dans la première version, le ventre n'avait presque pas bougé après le test.
- Script du printemps, choix de Claude [Interprétation] : l'arbre de la cour est un érable, dont les fleurs sont minuscules ; les fleurs roses des étapes 7 et 8 passent donc sur des cerisiers, derrière le mur.
- Image 5 de José, obtenue avec une maquette de travail préparée par Claude : une copie de son image au torse resserré, que Gemini a redessinée au propre. L'image posée dans l'appli est celle de Gemini, sans retouche.
- Le pied de l'arbre doit se voir : le fond finit au-dessus du menu, au lieu de passer dessous.

Choix de Claude [Interprétation] : Héros garde l'image et les panneaux en pleine largeur.

## 28/12/2026 — équipements des étapes 8, 10, 11 et 16 (décisions de José)

- **Étape 8** : râtelier de kettlebells, au lieu du makiwara. Le programme B1 utilise quatre poids (16, 20, 24 et 32 kg) et ne contient aucune frappe sur cible. Le râtelier, prévu à l'étape 16, est avancé.
- **Étape 10** : barres parallèles à hauteur de poitrine (environ 1,20 m), à la place des petites barres posées au sol. Elles prolongent le portique, dans son alignement, et son poteau droit porte un bout de la barre avant. Barres en fer, au même niveau ; poteaux du même bois que ceux du portique. Le râtelier change de place pour leur laisser le mur de droite : il passe sous les anneaux. Seule exception à la règle « un équipement garde sa place ».
- **Cour élargie à partir de l'été** : le cadre s'agrandit d'un quart, l'homme est dessiné à 80 % de sa taille, même perspective. Les barres et le cercle de corde sont visibles en entier, et il y a de la place pour la deuxième kettlebell et le sandbag.
- **Étape 11, début de l'été** : deux kettlebells, une dans chaque main, au lieu d'une plus grosse. Aucun exercice du programme B1 ne se fait à deux kettlebells : cela ne concerne que l'avatar.
- **Étape 16** : sandbag. Il n'est dans aucun exercice du programme B1 : c'est un objet du décor, le programme ne change pas.

Choix de Claude [Interprétation] : trois kettlebells sur le râtelier et une place vide, celle de la kettlebell que l'homme tient en main ; la deuxième kettlebell est identique à la première, et les deux grossissent ensemble aux étapes 13, 17 et 19 ; le sandbag est couché au sol, à droite dans le cercle.

## 29 et 30/12/2026 — onglet « Blessures » et noms des exercices (décisions de José)

Détail dans `note-blessures.md`, qui réunit les trois notes du 29/12.

- **Troisième onglet**, « Blessures ». Les soins se cochent là seulement et ne rapportent pas d'expérience. « Guérie » clôt une fiche : ni date de fin, ni bilan prévu.
- **Vie privée** : le dépôt est public, il ne cite que des zones. Le nom, le côté, la date et l'avis reçu se tapent sur le téléphone.
- **Pied** : deux exercices par jour, en alternance parfaite (« pas de jour off », le 30/12) : une paire un jour, l'autre le lendemain, dimanche compris. Ils ne suivent plus la lettre de la séance. Ils remplacent les deux exercices de pied à nommer du soir. L'équilibre du soir reste, « voûte tenue (short foot) ».
- **Poignet**, corrigé par José le 30/12 : extension isométrique du pouce et « Relevé de poignet » (nom choisi par José ; le geste est l'inclinaison radiale), une fois par jour chacune, dès le premier jour.
- **Bandes** : trois crans, que José renomme sur le téléphone.
- **Noms** : José a arbitré chaque nom. Un seul nom affiché, sans traduction dessous. Huit exercices de la séance changent de nom ; ni leur dosage ni leurs saisies ne changent.
- **Fusion** dans `main` et mise en ligne le 30/12, avec l'accord de José.
- **Matin** : rien ne change, corde et burpees compris.
- **Changements souhaités** (30/12) : José les note dans l'appli.

Choix de Claude [Interprétation], à corriger si besoin :

- le chiffre dans le menu, la liste repliée des blessures guéries, la suppression d'une fiche ajoutée tant qu'aucun soin n'y est noté ;
- la catégorie « Pied » du soir, réduite à l'équilibre, s'appelle « Équilibre » et passe de 6 à 2 min ;
- les quatre niveaux du relevé tibial, repris d'octobre ; repos de 15 s entre les deux étirements des pectoraux ;
- un jour sans soin du pied ne décale pas l'alternance : la paire du jour est toujours l'autre que la dernière faite ;
- les changements se notent par un crayon dans le menu, sur tous les écrans, et partent par copier-coller : l'appli n'envoie rien (règle 7) ;
- « Sans sauts » passe du nom du shadow à sa consigne.

Technique : base Dexie en version 4 (`blessures`, `remarques`) ; les soins se notent dans le jour, avec le reste. Les sauvegardes faites avant se lisent toujours. L'expérience du Rituel du soir se partage entre cinq exercices au lieu de sept : seuls les jours d'essai déjà notés sont recalculés. Aucune dépendance ajoutée.

## 31/12/2026 — une case par série (demande de José)

José ne fait pas tous ses exercices d'une traite : il s'entraîne en micro-séances dans la journée. Chaque série se valide séparément (`SPEC.md` §3.3).

- **Le programme ne change pas** : la note B1 garde la force en circuit, 60 s de repos au plus entre les deux tours. L'appli ne vérifie pas l'heure des séries.
- **Conséquence signalée à José** : des tours espacés de plusieurs heures sont plus faciles que deux tours enchaînés [Interprétation]. Le haut de la fourchette, donc la proposition de monter, peut arriver plus tôt. La progression n'est pas modifiée ; José répond « Propre » ou non.
- Choix de Claude [Interprétation] : un rond numéroté par série ; un point rouge sur un exercice commencé ; corde, crawl et burpees découpés aussi, sans changer leur dosage ; la routine du réveil garde sa case unique (décision du 26/12).

Technique : `app/src/domain/series.ts`. Une série faite est une valeur dans `valeurs` ; une valeur réglée puis décochée attend dans `prevues`, facultatif. Pas de nouvelle version de la base ; les saisies d'avant se lisent toujours.

**Le même jour, deux demandes de plus.**

- **« + 1 série »** : proposé par Claude, accepté par José. Le nombre de séries du programme ne change pas ; une série ajoutée se note sans compter dans la progression ni dans l'expérience (`SPEC.md` §3.3). Choix de Claude [Interprétation] : le bouton n'apparaît qu'une fois les séries prévues faites ; dix ajouts au plus par jour ; pas de bouton dans « Blessures », où les dosages sont fixes (**changé le même jour, voir plus bas**). Remplacer un exercice par un autre n'est pas possible.
- **« Blessures »** : l'extension isométrique du pouce a une case par série (5), le relevé de poignet se note en reps (2 × 10, fixe). Dosage total inchangé. Une coche d'avant se lit comme le dosage prévu.

Technique : `en_plus`, facultatif, dans la saisie ; `enReps` relit les anciennes coches à l'affichage, sans réécrire la base.
- **« + 1 série » aussi dans « Blessures »** (demande de José, le même jour, après la mise en ligne) : tous les soins du programme l'ont, dosages fixes compris. Le dosage prévu et la progression du pied ne changent pas. Par pied, une série ajoutée a deux valeurs, ou une seule si un seul pied a travaillé. Les exercices que José ajoute lui-même gardent leur case unique.
- **Relevé de poignet** : la variante sans bouger, 5 × 20 s, reste dans la consigne (José, 31/12). La saisie reste en reps ; José choisit lui-même quand s'en servir (règle 6).
