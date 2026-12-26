# Fit-dad v2, programme B1 : cahier des charges

26/12/2026. Ce document décrit ce que fait l'appli. Le contenu de l'entraînement vient de la [note de cadrage B1](b1-note-de-cadrage.md) (elle prime), puis de la [séance A/B](b1-seance-ab.md). La SPEC et le programme d'octobre sont archivés dans `octobre/` : ils ne valent plus.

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

- Trois moments (Matin, Midi, Soir), puis un onglet par catégorie. L'écran s'ouvre sur le moment de l'heure (matin avant 12h, midi jusqu'à 17h) et sur la première catégorie à faire ; ensuite, rien ne bouge tout seul. Un point dit où en est chaque onglet : vide, à moitié, plein.
- Une valeur par série, tapée au clavier ou réglée avec − et +. En gris : la valeur proposée, celle de la dernière séance au même niveau, sinon le bas de la fourchette. Une valeur grise n'est pas enregistrée.
- La case valide les valeurs affichées ; un second appui annule la saisie. Un exercice est fait quand toutes ses séries obligatoires ont une valeur.
- Le niveau (charge ou variante) se change à la main à tout moment.
- « ‹ » et « › » : compléter un jour passé.
- Les deux exercices de pied portent le nom que José leur donne.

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
- Deep squat : le contrepoids diminue (16 → 8 kg → poids du corps) quand les 2 × 2 min 30 sont tenues [Interprétation].

## 5. Écrans

- **Aujourd'hui** : la séance (§3), les propositions, le rappel de sauvegarde.
- **Progrès** : la semaine (A, B, off), « À décider », et pour chaque exercice son niveau et ses 3 dernières séances. Les courbes viendront après le 04/01.
- **Sauvegarde** : §6.3, et un lien vers la v1.
- Thème noir et orange, vert pour ce qui est fait. Téléphone d'abord, de 360 à 430 px ; textes de saisie à 16 px au moins, zones à toucher de 44 px (36 px de large pour les réglages du minuteur).

## 6. Données

### 6.1 Programme

`data/programme.json`, validé au chargement par `app/src/data/schema.ts` : objets stricts et contrôles croisés. En cas d'erreur, l'appli affiche « Programme illisible » et la liste des erreurs.

### 6.2 Stockage

- IndexedDB (Dexie), base `fit-dad-v2`, version 2 : `jours`, `niveaux`, `options`, `instantanes`.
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

Les règles des §3, §4 et §6 sont couvertes par `app/src/**/*.test.ts`. Écrire le test avec la règle.

## 10. Étapes

1. Avant le 31/12 : programme, minuteur, export et import. **Fait le 26/12.**
2. Du 31/12 au 03/01 : essai sur le Pixel, corrections.
3. 04/01/2027 : première séance.
4. 08/02/2027 : isométrie et premier bilan.
5. Ensuite : courbes par exercice, mesure hebdomadaire.
