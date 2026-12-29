# Note du 29/12/2026 : onglet « Blessures »

Demande de José, **à coder, rien n'est encore fait**. Elle réunit les trois notes du même jour ([pied et cheville](note-pied-cheville.md), [poignet](note-poignet.md), [cou et épaules](note-chin-tuck-doorway.md)) et prime sur elles en cas d'écart.

Coder à partir de `main`, pas de `v2` : `v2` contient des images que José ne veut pas encore en ligne.

## Décisions de José

| Point | Décision |
| --- | --- |
| Où cocher | Dans l'onglet « Blessures » seulement. La Séance ne reçoit aucun exercice de soin |
| Expérience | 0 XP pour tous les soins |
| Fin | Bouton « Guérie », touché par José. Le 14/02/2027 (pied) devient une date de bilan, sans effet automatique |
| Vie privée | Dépôt public : le code et les notes ne citent que des zones. Nom, côté, date et avis reçu se tapent sur le téléphone |
| Pied | Deux exercices par jour, en alternance A et B |
| Exercices de pied à nommer (`pied_1`, `pied_2`) | Retirés du soir, remplacés par les quatre ci-dessous |
| Alternance | La même lettre que la Séance du jour |
| Bandes | Trois crans, que José renomme sur le téléphone |
| Matin | Aucun changement, corde et burpees compris |
| Autres blessures | José peut en ajouter une : zone, nom, deux exercices avec leur dosage, en cases à cocher |

## Fiches de départ

| Fiche | Exercice | Dosage | Saisie |
| --- | --- | --- | --- |
| Pied et cheville, jour A | Extension de mollet | 3 × 8-15, descente en 3 s ; série 2 genou fléchi | Reps par série, pied gauche et pied droit |
| | Éversion à l'élastique | 3 × 12-20, retour en 3 s | Pareil |
| Pied et cheville, jour B | Inversion à l'élastique : le mouvement « adduction du pied » de la note | 3 × 12-20, retour en 3 s | Pareil |
| | Tibialis raise | 3 × 8-15 | Reps par série ; par pied au dernier niveau |
| Poignet | Pouce écarté | 5 à 10 reps, tenue 2 à 3 s, trois passages par jour | Trois cases |
| | Pouce contre index, dès le 11/01/2027 | 5 × 20 s / 60 s | Case, avec minuteur |
| Cou et épaules | Chin tuck | 2 × 10, tenue de 5 s | Reps par série |
| | Doorway stretch | 2 × 30 s | Secondes par série, avec minuteur |

- Consignes : celles des trois notes. Niveaux du mollet : ceux de la note.
- Niveaux du tibialis raise, repris d'octobre [Interprétation] : dos au mur ; pieds plus loin du mur ; descente en 3 s ; un pied à la fois.
- Progression : la règle de B1, pour le pied seulement, sur la plus petite valeur des deux pieds. Dosage fixe pour le poignet et le cou, sans « Haut du dernier niveau atteint. »
- L'équilibre du soir reste dans le Rituel du soir, avec la consigne « voûte tenue (short foot) ».

## Choix de Claude, à confirmer [Interprétation]

- Un petit chiffre sur l'onglet : les exercices de soin qui restent aujourd'hui. Pas de notification.
- « Guérie » range la fiche dans une liste repliée ; José peut la rouvrir. Les jours déjà notés restent.
- Les soins sont faisables tous les jours, jour off compris, et à n'importe quelle heure. La règle « pas de musculation le soir » reste donc inchangée.
- Le bilan du 14/02 est une ligne de texte dans la fiche, pas une alerte.
- Ni score de douleur ni consigne d'arrêt (règle 6).

## Points d'attention dans le code

- Les soins restent hors des quêtes : l'expérience ne les voit pas, même après un retrait.
- Nouvelle table pour les fiches (version 4 de la base), présente dans l'export et l'import. Une sauvegarde plus ancienne se relit sans erreur.
- Saisies déjà faites de `pied_1` et `pied_2` : gardées et exportées, plus affichées.
- Deux pieds : une saisie n'a aujourd'hui qu'une valeur par série.
- `exploits` lit toutes les saisies : ne pas y mêler les soins.

## Fini quand

- les trois fiches s'affichent les jours A, B et off, avec les bons exercices ;
- « Pouce contre index » est absent le 10/01/2027 et présent le 11/01/2027 ;
- une hausse est proposée après 3 séances en haut de la fourchette, pas après 2 ;
- « Guérie », puis « Rouvrir », ne perdent aucune saisie ;
- l'expérience d'un jour est la même avec et sans soins ;
- export, import et ancienne sauvegarde sont vérifiés ;
- SPEC, décisions et reprise sont à jour, `npm run check` est vert, `v2/` est reconstruit. Fusion dans `main` seulement avec l'accord de José.
