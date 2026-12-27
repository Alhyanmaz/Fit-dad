# B1 – Carnet d’entraînement v2

25 déc. 2026

## Objectif

B1 réunit la séance A/B du 19/12 et son suivi dans une seule appli installable, avec une saisie directe des répétitions.

**Les séances démarrent en janvier 2027.**

## Ce qui existe déjà

B1 continue la v2 commencée en octobre dans Fit-dad (branche main), avec le programme du 19/12. État relevé le 25/12/2026 :

| Appli | État | Ce qu’on garde |
| --- | --- | --- |
| Carnet Matin Midi Soir (`b1-programme-carnet.json`) | Artefact. Niveau 0 jusqu’au 03/01, niveau 1 « à définir » | Programme séparé du code, calcul de progression, jour off, onglet Progrès |
| [Fit-dad](https://github.com/Alhyanmaz/Fit-dad) | v1 à la racine, v2 inachevée du 25/10 sous /v2/ : onglets Matin, Midi, Soir, compteurs de répétitions, hors ligne. Ni minuteur, ni export. Programme d’octobre | v2 : écrans, compteurs, enregistrement sur le téléphone. v1 : minuteur et sauvegarde, à reprendre |
| Suivi entrainement | Artefact d’origine de Fit-dad | Rien |
| Lever tôt | Artefact, et onglet déjà présent dans la v2 d’octobre | À confirmer |
| Routine du réveil | Page à part | Un lien depuis l’onglet Matin |

## Contenu de la v2

Six séances par semaine, trois A et trois B, un jour off. Les dosages viennent du document [Séance A/B](b1-seance-ab.md), qui reste la référence.

| Bloc | Jour A | Jour B | À gérer dans l’appli |
| --- | --- | --- | --- |
| Athlétisme, 10 min | Corde, 5 × (45 s / 15 s), puis flow rope, 5 min | Crawl, 5 × 1 min, puis burpees, 5 reps par minute pendant 5 min | Minuteur à intervalles réglables |
| Mobilité, 3 min | 90/90, world’s greatest stretch, shoulder dislocate, 1 min chacun | Identique | Minuteur à intervalles réglables |
| Force, 10 min, 2 tours | Ring rows 10–20, push-up 10–20, goblet squat 15–25 à 20 kg, suitcase marche sur place 10–20 par jambe à 24 kg | Pull-up 4–10, KB press 6–12 par bras à 16 kg, cossack squat 8–15 par côté à 5 kg, hang knee raise 8–20 | Circuit de 2 tours |
| Isométrie, à partir du 08/02/2027 | Tuck hang L-sit, 10 à 24 s | Horse stance, 30 à 65 s | Bloc activable à une date |
| Power, 5 min | KB swing, 5 × 10 à 20 kg | KB swing, 5 × 10 à 20 kg | Minuteur EMOM |

**Durée du matin :** environ 30 min avec l’équilibre, sur 40 disponibles.

**Suitcase marche sur place :** 10 à 20 montées de genou par jambe avec la charge dans une main, puis autant dans l’autre. À un pas par seconde, cela fait 20 à 40 s par main, proche des 30 à 45 s prévues le 19/12 (D : extrapolation).

**Marche :** 30 min par jour, à la place du cardio du midi.

**Équilibre unipodal :** matin et soir, 1 min par pied.

**Soir, environ 20 min (estimation) :**

- Deep squat, 2 × 2,5 min
- Hang, 1–2 × 60 s
- Reverse table top, 2 × 5 reps avec 10 s de tenue à la fin
- Deux exercices de pied
- Équilibre unipodal
- Shadow sans sauts, 3 min

**Saisie attendue**

- L’appli s’ouvre sur la séance du jour, avec un onglet par catégorie de travail.
- Les répétitions se saisissent directement, exercice par exercice.
- Le minuteur se lance à la main. Pas de mode guidé, pas d’exercice coché automatiquement.

La v2 d’octobre a déjà les onglets et la saisie des répétitions. Le minuteur est à ajouter.

## Règles de progression

L’appli applique la règle ci-dessous et propose chaque changement, que l’utilisateur valide d’un geste.

| Décision | Critère | Preuve |
| --- | --- | --- |
| Monter | Haut de la fourchette atteint sur 3 séances consécutives, technique propre, environ 2 reps en réserve | B pour l’auto-ajustement, C pour les seuils |
| Maintenir | Haut de la fourchette atteint, mais à l’échec ou technique dégradée | C |
| Redescendre d’un cran | Bas de la fourchette manqué sur 2 séances consécutives | C |

- **Calcul :** les absences en sont exclues.
- **Rythme :** chaque exercice de force revient 3 fois par semaine, donc une hausse par semaine au plus.
- **Swing :** 5 × 10, une série à la fois passe au kettlebell du dessus, 4 semaines minimum par palier (C).
- **Bas de jambe :** aucune alerte dans l’appli.
- **Exercices en temps :** même logique, avec les secondes.

## Ce que B1 remplace dans la v2 d’octobre

Ces choix priment sur les règles et décisions d’octobre du dépôt.

| Dans la v2 d’octobre | Avec B1 |
| --- | --- |
| Séances A et B le week-end, un exercice par matin en semaine | Séance A/B complète, six jours sur sept |
| Couches minimum, principale et bonus | Supprimées : pas de version minimale |
| Passage de niveau après 12 jours tenus sur 14 | Hausse par exercice, après 3 séances consécutives en haut de la fourchette |
| Corde ou marche le midi | Marche, 30 min par jour |
| Une seule hausse par semaine sur le bas de jambe | Aucune alerte dans l’appli |
| Ancrage, paliers de lever et onglet « Lever tôt » | Retrait à confirmer avant de coder |

## Base technique et données

Le développement se fait avec Claude Code dans le dépôt Fit-dad, à partir de main, sur une branche `v2`. L’appli en ligne ne change pas avant validation.

- **Programme :** un fichier `programme.json` séparé, celui du dossier data, dont le schéma est à adapter au nouveau programme. Celui du Carnet sert seulement de référence.
- **Journal :** enregistré sur le téléphone, avec sauvegarde et restauration par fichier. Effacer les données du navigateur efface le journal, d’où un rappel de sauvegarde hebdomadaire.
- **Suivi par Claude :** le journal du Carnet est lisible directement par Claude. Avec une appli installée, il faudra joindre le fichier de sauvegarde.
- **Confidentialité :** le dépôt est public, donc le code et le programme sont visibles de tous. Le journal reste sur le téléphone.

## Étapes

1. **Avant le 31/12 :** programme de B1, minuteur, export et import, sur la branche `v2` de Fit-dad.
2. **Du 31/12 au 03/01 :** essai sur le Pixel, puis corrections.
3. **04/01/2027 :** mise en ligne et première séance, un jour A.
4. **08/02/2027 :** ajout de l’isométrie et premier bilan, après 5 semaines.
5. **Ensuite :** courbes par exercice et mesure hebdomadaire prévue par les règles du projet.

**Solution de secours :** si la v2 n’est pas prête le 03/01, mettre à jour le programme du Carnet actuel pour démarrer à la date prévue.

## Décisions du 25/12/2026

Tout doit être prêt pour le 04/01/2027. Il reste à nommer les deux exercices de pied du soir.

| Point | Décision |
| --- | --- |
| Appli | v2 directement dans Fit-dad, sans passer par le Carnet |
| Montée du swing | 5 × 10, une série à la fois passe au kettlebell du dessus, 4 semaines par palier |
| Règle de progression | 3 séances consécutives en haut de la fourchette pour monter |
| Version minimale | Aucune |
| Mobilité du matin | 3 exercices, 3 min, avant la force |
| Isométrie | Après les 5 premières semaines |
| Jour A | 5 min de corde, puis 5 min de flow rope |
| Midi | 30 min de marche par jour |
| Soir | Trois exercices du 19/12, deux exercices de pied, équilibre, shadow |
| Lever tôt | À confirmer : l’onglet existe déjà dans la v2 d’octobre |
