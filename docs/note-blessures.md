# Note du 29/12/2026 : onglet « Blessures »

Demande de José, **à coder, rien n'est encore fait**. Elle réunit les trois notes du même jour ([pied et cheville](note-pied-cheville.md), [poignet](note-poignet.md), [cou et épaules](note-chin-tuck-doorway.md)) et prime sur elles en cas d'écart.

Coder à partir de `main`, pas de `v2` : `v2` contient des images que José ne veut pas encore en ligne.

## Décisions de José

| Point | Décision |
| --- | --- |
| Où cocher | Dans l'onglet « Blessures » seulement. La Séance ne reçoit aucun exercice de soin |
| Expérience | 0 XP pour tous les soins |
| Fin | Bouton « Guérie », touché par José. Aucune date de fin, et pas de ligne de bilan pour le pied |
| Vie privée | Dépôt public : le code et les notes ne citent que des zones. Nom, côté, date et avis reçu se tapent sur le téléphone |
| Pied | Deux exercices par jour, en alternance A et B |
| Exercices de pied à nommer (`pied_1`, `pied_2`) | Retirés du soir, remplacés par les quatre ci-dessous |
| Alternance | La même lettre que la Séance du jour |
| Bandes | Trois crans, que José renomme sur le téléphone |
| Matin | Aucun changement, corde et burpees compris |
| Autres blessures | José peut en ajouter une : zone, nom, deux exercices avec leur dosage, en cases à cocher |

## Fiches de départ

Noms vérifiés en ligne le 29/12/2026, à la demande de José : le nom français explicite, puis le nom anglais courant, en petit. Séries et reps toujours écrites en toutes lettres.

| Fiche | Exercice | Nom anglais | Dosage | Saisie |
| --- | --- | --- | --- | --- |
| Pied et cheville, jour A | Extension des mollets | calf raise | 3 séries × 8 à 15 reps, descente en 3 s ; série 2 genou fléchi | Reps par série ; par pied dès le niveau « un pied » |
| | Éversion de cheville à l'élastique | banded ankle eversion | 3 séries × 12 à 20 reps, retour en 3 s | Reps par série, pied gauche et pied droit |
| Pied et cheville, jour B | Adduction du pied à l'élastique | banded foot adduction | 3 séries × 12 à 20 reps, retour en 3 s | Pareil |
| | Relevé tibial | tibialis raise | 3 séries × 8 à 15 reps | Reps par série ; par pied au dernier niveau |
| Poignet | Extension du pouce, descente lente | eccentric thumb extension | 3 séries × 5 à 10 reps, tenue 2 à 3 s ; une série par passage : matin, midi, soir | Trois cases |
| | Extension isométrique du pouce, dès le premier jour | isometric thumb extension | 1 série × 5 reps de 20 s, 60 s de repos entre les reps | Case, avec minuteur |
| Cou et épaules | Rétraction cervicale | chin tuck | 2 séries × 10 reps, tenue de 5 s | Reps par série |
| | Étirement des pectoraux dans une porte | doorway stretch | 2 séries × 30 s | Secondes par série, avec minuteur |

- « Inversion », dans la demande de José, est ici l'adduction du pied : il a choisi le mouvement de la note (pied à plat, talon pivot), que les sources nomment ainsi.
- Consignes : celles des trois notes. Niveaux du mollet : ceux de la note.
- Niveaux du tibialis raise, repris d'octobre [Interprétation] : dos au mur ; pieds plus loin du mur ; descente en 3 s ; un pied à la fois.
- Progression : la règle de B1, pour le pied seulement, sur la plus petite valeur des deux pieds. Dosage fixe pour le poignet et le cou, sans « Haut du dernier niveau atteint. »
- L'équilibre du soir reste dans le Rituel du soir, avec la consigne « voûte tenue (short foot) ».

## Choix de Claude, à confirmer [Interprétation]

- Un petit chiffre sur l'onglet : les exercices de soin qui restent aujourd'hui. Pas de notification.
- « Guérie » range la fiche dans une liste repliée ; José peut la rouvrir. Les jours déjà notés restent.
- Les soins sont faisables tous les jours, jour off compris, et à n'importe quelle heure. La règle « pas de musculation le soir » reste donc inchangée.
- Ni score de douleur ni consigne d'arrêt (règle 6).

## Noms à corriger dans la Séance, à confirmer par José

| Nom actuel | Nom proposé | Raison |
| --- | --- | --- |
| Hang knee raise | Hanging knee raise | Nom courant |
| Hang (deux bras) | Dead hang | Nom courant de la suspension passive |
| Suitcase marche sur place | Suitcase march | Nom courant de la version sur place |
| Tuck hang L-sit | Tuck L-sit | Aux barres parallèles, c'est un appui, pas une suspension |

Seul le nom affiché change : ni l'identifiant, ni le dosage, ni les saisies.

## Points d'attention dans le code

- Les soins restent hors des quêtes : l'expérience ne les voit pas, même après un retrait.
- Nouvelle table pour les fiches (version 4 de la base), présente dans l'export et l'import. Une sauvegarde plus ancienne se relit sans erreur.
- Saisies déjà faites de `pied_1` et `pied_2` : gardées et exportées, plus affichées.
- Deux pieds : une saisie n'a aujourd'hui qu'une valeur par série.
- `exploits` lit toutes les saisies : ne pas y mêler les soins.

## Fini quand

- les trois fiches s'affichent les jours A, B et off, avec les bons exercices ;
- les deux exercices du poignet sont là dès le premier jour ;
- une hausse est proposée après 3 séances en haut de la fourchette, pas après 2 ;
- « Guérie », puis « Rouvrir », ne perdent aucune saisie ;
- l'expérience d'un jour est la même avec et sans soins ;
- export, import et ancienne sauvegarde sont vérifiés ;
- SPEC, décisions et reprise sont à jour, `npm run check` est vert, `v2/` est reconstruit. Fusion dans `main` seulement avec l'accord de José.
