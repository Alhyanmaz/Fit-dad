# Fit-dad v2, programme B1 : cahier des charges

26/12/2026, complété le 30/12/2026 (onglet « Blessures », §5.7 ; changements souhaités, §5.8) et le 31/12/2026 (une case par série, §3.3). Ce document décrit ce que fait l'appli. Le contenu de l'entraînement vient de la [note de cadrage B1](b1-note-de-cadrage.md) (elle prime), puis de la [séance A/B](b1-seance-ab.md). La SPEC et le programme d'octobre sont archivés dans `octobre/` : ils ne valent plus.

## 1. Objet

Carnet d'entraînement personnel de José : une appli installée sur son Pixel, qui marche hors ligne, sans compte ni serveur. Première séance : lundi 04/01/2027.

## 2. Règles de l'appli

1. La progression dépend de la performance. Deux exceptions datées, voulues par B1 : l'isométrie apparaît le 08/02/2027, et un niveau de swing dure au moins 4 semaines.
2. L'appli propose, José valide d'un geste. Aucun niveau ne change tout seul.
3. Le minuteur se lance à la main et ne coche rien. Pas de mode guidé.
4. Pas de version minimale, pas de jours tenus, pas d'alerte sur le bas de jambe.
5. Pas de musculation le soir.
6. Aucun critère de douleur, aucune consigne d'arrêt : José s'en charge.
7. Aucune donnée ne sort du téléphone, sauf par le fichier que José enregistre.

## 3. Séance du jour

### 3.1 Alternance

- Six séances par semaine, A et B en alternance. L'appli propose « la suivante » de la dernière séance faite ; un jour manqué ne décale rien.
- Une séance est faite dès qu'un exercice de force est entamé [Interprétation]. La corde, la marche ou le soir seuls ne comptent pas.
- « Passer en A / B » change la lettre du jour, tant que la force n'est pas commencée.

### 3.2 Jour off

- Le dimanche par défaut, déplaçable d'un appui. Un jour off pris dans la semaine rend sa séance au dimanche.
- Restent ce jour-là : la routine du réveil, l'équilibre, la marche et le soir.

### 3.3 Saisie

- Six quêtes pliables sur une page, sous Matin, Midi et Soir ; une seule ouverte à la fois. Au départ s'ouvre la quête entamée, sinon la première à faire du moment (matin avant 12h, midi jusqu'à 17h) ; ensuite, rien ne bouge tout seul. Une fleur dit où en est chaque quête : cercle vide, petite fleur dans le cercle, fleur ouverte et cochée. Fermée, une quête montre son nom, sa durée et son expérience ; ouverte, elle garde la même largeur.
- Une valeur par série, tapée au clavier ou réglée avec − et +. En gris : la valeur proposée, celle de la dernière séance au même niveau, sinon le bas de la fourchette. Une valeur grise n'est pas enregistrée.
- **Une case par série**, avec son numéro, à toute heure : José s'entraîne en micro-séances. Un appui valide la valeur affichée ; régler une valeur coche aussi sa série. Pied gauche et pied droit : une case pour les deux, ou pour le seul pied travaillé ce jour-là.
- La case de l'exercice valide les séries qui restent, sauf une série facultative sans valeur. Point rouge : commencé. Cochée : toutes les séries obligatoires sont faites ; l'expérience, la progression et la question « Propre » attendent ce moment.
- Un second appui retire la coche : les valeurs réglées par José restent, celles qui étaient proposées redeviennent grises.
- **« + 1 série »** (« + 1 tour », « + 1 minute ») apparaît quand toutes les séries prévues sont faites, facultative comprise. La série ajoutée est déjà cochée, à la valeur de la dernière ; un appui sur sa case la retire. Elle ne vaut que ce jour-là : ni progression, ni expérience, ni proposition pour la séance suivante. Pareil dans « Blessures » : deux valeurs quand l'exercice se note par pied, ou une pour le seul pied travaillé. Pas de bouton pour les exercices à case unique.
- Sans valeur à noter, mais une case par série : corde, crawl, burpees, équilibre (une par pied), extension isométrique du pouce. Une seule case : routine du réveil, rope flow, mobilité, marche, shadow, et les exercices ajoutés par José dans « Blessures ».
- Le niveau (charge ou variante) se change à la main à tout moment.
- « ‹ » et « › » : compléter un jour passé.

### 3.4 Minuteur

- Intervalles : préparation de 5 s [Interprétation], puis travail et repos, autant de tours que voulu. EMOM : une série au début de chaque minute.
- Travail, repos et tours sont réglables ; le réglage est gardé par exercice, et « Réglage d'origine » le ramène au programme. Pour une tenue, la durée suit la valeur affichée.
- Routine du réveil : six mouvements au lit, contracter 3 s, relâcher 2 s ; le minuteur nomme chaque contraction et vibre sans faire de son.
- Son et vibration : à chaque début de travail et de repos, dans les 3 dernières secondes, et à la fin. L'écran reste allumé.
- Le temps se déduit de l'heure : le minuteur reste juste après une mise en veille.

### 3.5 Essai

Avant le 04/01/2027, tout fonctionne et s'enregistre, mais rien ne compte ensuite dans l'alternance ni dans la progression. Les niveaux réglés pendant l'essai sont gardés.

## 4. Progression

| Décision | Critère |
| --- | --- |
| Monter | Toutes les séries en haut de la fourchette, 3 séances de suite, « Propre » |
| Maintenir | Haut atteint, mais « À l'échec ou dégradé » : le compte repart |
| Redescendre | Au moins une série sous le bas de la fourchette, 2 séances de suite |

- Les absences sont exclues du calcul. Les exercices en temps suivent la même règle, en secondes.
- « Propre, avec environ 2 reps en réserve ? » est demandé seulement en haut de la fourchette, s'il y a un niveau au-dessus. Sans réponse, la séance ne compte pas pour monter.
- Accepter : le niveau vaut à la séance suivante et repart du bas de la fourchette. Garder : il faut 3 nouvelles séances avant une autre proposition.
- Swing : 5 × 10 ; un niveau de plus = une série de plus au kettlebell du dessus ; 4 semaines au moins par niveau.
- Deux pieds (soins) : une valeur par série et par pied. Un des deux peut rester vide ; c'est la plus petite valeur qui décide.
- Dosage fixe (soins du poignet, du cou et des épaules) : aucune hausse ni baisse proposée.
- Deep squat : le contrepoids diminue (16 → 8 kg → poids du corps) quand les 2 × 2 min 30 sont tenues [Interprétation].

## 5. Écrans et jeu

Le jeu se calcule à partir de ce que José note. Il ne change jamais l'entraînement, et rien ne se perd : ni étape, ni niveau, ni expérience après une absence.

### 5.1 Écrans

- **Séance** : tout tient dans une colonne à gauche, large de 60 % de l'écran environ ; le fond se voit à droite. De haut en bas : l'enseigne, sans panneau (date et séance, niveau et expérience), la cour entière dans un cadre, puis six quêtes, du matin au soir (§3). Le compte des séances de la semaine est dans Héros.
- **Héros** : le guerrier en pied, le test de cycle quand il est à faire, « À décider », les forces, la semaine, l'année, les exploits, les tests, le détail par exercice, la sauvegarde (§6.3) et un lien vers la v1. Les courbes viendront après le 04/01.
- **Blessures** : les fiches de blessure et leurs soins du jour (§5.7).
- **Le crayon**, dans le menu du bas : noter un changement souhaité, par-dessus l'écran en cours (§5.8).
- **Nouvelle étape** : la nouvelle image, l'ancienne en petit, ce qui est nouveau dans la cour. José appuie sur « Continuer ».

### 5.2 Étapes de l'avatar

- Un cycle dure 5 semaines : 4 d'entraînement, 1 de test. L'avatar change au début de la 3e semaine, puis à l'issue du test. Vingt étapes en dix cycles ; calendrier dans `avatar-script-gemini.md`.
- La saison change au test le plus proche de sa vraie date : 15/03, 28/06 et 06/09/2027.
- La première moitié du cycle avance à la date ; la seconde attend le test. Un test en retard fait attendre l'avatar, qui rattrape ensuite le calendrier.
- Images dans `app/src/ui/avatar/etape-NN.webp`, 1024 × 1024. Une étape sans image garde la dernière image et le signale.

### 5.3 Test de cycle

- La 5e semaine, José fait ses séances et note sa répétition max sur les huit exercices de force [Interprétation]. « Terminer le test » suffit pour changer d'étape, quel que soit le résultat.
- Un test terminé se corrige jusqu'à la fin de la semaine de test.

### 5.4 Expérience et niveau

| Quête | Contenu | XP |
| --- | --- | --- |
| Réveil | Routine au lit | 10 |
| Échauffement | Équilibre, athlétisme, mobilité | 20 |
| Force | Circuit, et isométrie dès le 08/02 | 40 |
| Power | Swing | 20 |
| Marche | 30 min le midi | 10 |
| Rituel du soir | Mobilité, équilibre, shadow | 20 |

- Chaque exercice fait rapporte sa part de la quête. Battre sa dernière séance au même niveau, sur un exercice de force : 5 de plus.
- Passer un niveau coûte 250 XP, puis 50 de plus à chaque fois, jusqu'à 750.
- Les soins ne rapportent rien : ni expérience, ni exploit.
- L'essai a son propre compte : tout repart de zéro le 04/01/2027.

### 5.5 Forces

Pousser, Tirer, Jambes, Gainage, Explosivité : un point par niveau gagné dans le programme, 25 au total.

### 5.6 Style « japonais moderne »

- Le fond est un dessin de José, fait avec Gemini : la cité aux érables, avec le portique et le samouraï endormi (`cite.webp`), qui reste en place quand on défile et finit juste au-dessus du menu. Script et schéma : `docs/fond-script-gemini.md`. La cour reste l'image du guerrier.
- Papier crème, encre bleu nuit, un seul rouge : il se touche, ou dit ce qui est fait. Rien ne s'écrit sur le dessin, sauf la date, la séance et le niveau, tout en haut, devant les montagnes, avec un halo couleur papier.
- Panneaux opaques à double filet, comme un cartouche de plan.
- Sceaux 朝, 昼 et 夜 devant Matin, Midi et Soir.
- La couleur de la page ne suit plus la saison ; l'image du guerrier la montre.
- Minuteur : rouge au travail, bleu nuit au repos, vert à la fin.
- Polices Zen Antique, Zen Kaku Gothic New et Yuji Boku (trois kanji), licence libre OFL, intégrées à l'appli.
- Téléphone d'abord, de 360 à 430 px ; textes de saisie à 16 px au moins, zones à toucher de 44 px (34 px de large pour les réglages du minuteur). Contraste de 4,5:1 au moins.

### 5.7 Blessures

Dosages et consignes dans la [note du 29/12](note-blessures.md).

- Une fiche par zone, deux exercices par jour. Trois fiches de départ : « Pied et cheville », « Poignet », « Cou et épaules ». Le pied alterne ses deux paires d'exercices chaque jour, dimanche compris, sans suivre la lettre de la séance : la paire du jour est l'autre que la dernière faite, donc un jour sans soin ne décale rien. Le poignet et le cou reviennent chaque jour.
- Les soins se cochent ici seulement, à toute heure. Même saisie, même minuteur et même progression que la séance (§3.3, §3.4, §4) ; la hausse se valide dans la fiche, pas dans Héros.
- Le chiffre du menu : les soins qui restent aujourd'hui. Pas de notification.
- « Ma fiche » : nom, côté, date, avis reçu, et les noms des trois bandes élastiques. Ces notes restent sur le téléphone ; le programme, qui est public, ne cite que des zones.
- « Guérie » range la fiche dans une liste repliée, « Rouvrir » la ramène ; les jours notés restent.
- José peut ajouter une blessure : zone, nom, deux exercices avec leur dosage, en cases à cocher. Elle se supprime tant qu'aucun soin n'y est noté.
- Ni score de douleur, ni consigne d'arrêt (§2, règle 6).

### 5.8 Changements souhaités

- Le crayon ouvre un panneau en haut de l'écran, au-dessus du clavier. Le texte s'enregistre au fil de la frappe, avec l'écran affiché et la date. Un texte vide n'est pas gardé.
- La liste « Déjà notés » se corrige sur place ; « Supprimer » et « Tout supprimer » demandent deux appuis.
- « Copier pour Claude » met tout dans le presse-papiers, numéroté, sans rien d'autre du carnet. C'est José qui colle : l'appli n'envoie rien (§2, règle 7).

## 6. Données

### 6.1 Programme

`data/programme.json`, validé au chargement par `app/src/data/schema.ts` : objets stricts et contrôles croisés. En cas d'erreur, l'appli affiche « Programme illisible » et la liste des erreurs.

### 6.2 Stockage

- IndexedDB (Dexie), base `fit-dad-v2`, version 4 : `jours` (soins compris), `niveaux`, `tests` (répétitions max par cycle), `blessures` (fiches), `remarques` (changements souhaités), `options`, `instantanes`.
- Les anciennes saisies des deux exercices de pied à nommer sont gardées et exportées, plus affichées.
- `journal` et `reglages` : les saisies de la v2 d'octobre, gardées et exportées, plus affichées.
- La v1 garde ses données dans le `localStorage`, clés `suivi_app_` : la v2 ne les lit pas, ne les écrit pas, ne les efface pas.

### 6.3 Sauvegarde

- Export : `fit-dad-sauvegarde-AAAA-MM-JJ.json`, contenant `{ app, version_format, exporte_le, donnees }`.
- Import : fichier vérifié en entier, aperçu, confirmation, puis remplacement. L'état d'avant est gardé et l'import s'annule.
- Rappel quand la dernière sauvegarde (ou le premier jour noté) a 7 jours ou plus.
- Jamais de fichier de données dans le dépôt : il est public.

## 7. Exigences techniques

- Vite, React, TypeScript strict, `vite-plugin-pwa`, Dexie, zod, Vitest, ESLint, Prettier ; versions figées.
- `app/src` : `domain` (règles, sans React), `data`, `storage`, `ui`.
- Aucune requête réseau à l'exécution. Interface en français.

## 8. Publication

- GitHub Pages publie `main`, sans GitHub Actions : le build est commité dans `v2/` et servi sous https://alhyanmaz.github.io/Fit-dad/v2/.
- Rien n'est fusionné dans `main` sans l'accord de José.
- Une nouvelle version s'annonce par un bandeau « Recharger ».

### 8.1 Service workers et remplacement de la v1

Le service worker de la v2 est limité à `/Fit-dad/v2/`. Ne pas toucher à celui de la v1 (`sw.js`, à la racine). La liste de contrôle pour que la v2 remplace un jour la v1 est dans `octobre/SPEC.md`, §8.1.

## 9. Tests

Les règles des §3 à §6 sont couvertes par `app/src/**/*.test.ts`. Écrire le test avec la règle.

## 10. Étapes

1. Avant le 31/12 : programme, minuteur, export et import. **Fait le 26/12.** Refonte « La cour ». **Faite le 27/12.**
2. Du 31/12 au 03/01 : essai sur le Pixel, corrections.
3. 04/01/2027 : première séance.
4. 18/01/2027 : l'avatar passe à l'étape 2.
5. Du 01/02 au 07/02/2027 : premier test. L'image 3 doit être dans l'appli.
6. 08/02/2027 : isométrie et premier bilan.
7. Ensuite : courbes par exercice, mesure hebdomadaire.
