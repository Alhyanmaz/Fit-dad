# Note pour Claude Code : bloc « Pied et cheville » du soir

> Complétée le 29/12/2026 par [l'onglet « Blessures »](note-blessures.md), qui prime en cas d'écart.

29/12/2026, demande de José. **À coder, rien n'est encore fait.** Cette note remplace la ligne « Deux exercices de pied » de la [note B1](b1-note-de-cadrage.md) et prime sur elle pour ce seul point.

## Période et fréquence

- Du 04/01/2027 au 14/02/2027 (6 semaines). Dates modifiables dans `data/programme.json`. La suite se décide au bilan.
- Affiché tous les soirs, cible 3 à 4 soirs par semaine. Les soirs sans saisie sont exclus du calcul.

## Exercices

| Exercice | Dosage | Consigne | Niveaux |
| --- | --- | --- | --- |
| Éversion à l'élastique | 3 × 12-20 reps, retour en 3 s | Assis, élastique ancré côté intérieur, pousser le pied vers l'extérieur | Bande de plus en plus forte |
| Extension de mollet | 3 × 8-15 reps, descente en 3 s | Série 2 genou fléchi | Deux pieds ; montée à deux, descente sur un pied ; un pied ; un pied + 5 kg ; + 10 kg ; + 16 kg |
| Adduction du pied à l'élastique | 3 × 12-20 reps, retour en 3 s | Assis, pied à plat, élastique ancré côté extérieur, glisser l'avant-pied vers l'intérieur, talon pivot, genou immobile | Bande de plus en plus forte |

Équilibre unipodal : durée inchangée, ajouter la consigne « voûte tenue (short foot) ».

## Saisie

- Répétitions saisies directement, par série.
- Pied gauche et pied droit séparés ; un des deux peut rester vide.
- Bande utilisée : texte libre.

## Progression (règle de B1)

- Calcul sur la plus petite valeur saisie des deux pieds.
- Monter : haut de la fourchette sur 3 séances de suite. Le niveau suivant repart du bas.
- Redescendre : bas de la fourchette manqué sur 2 séances de suite.
- L'appli propose, José valide. Aucune alerte sur le bas de jambe.

## Écarts avec le dépôt, à régler avant de coder

Relevés le 29/12/2026 sur la branche `v2`, par lecture du code.

1. **Date de fin** : le schéma ne connaît que `des` (date de début, isométrie). Rien ne fait disparaître un bloc.
2. **Deux pieds** : une saisie n'a qu'une valeur par série ; `cote` n'est qu'un libellé.
3. **Bande en texte libre** : ce champ n'existe pas. Il faut au moins deux niveaux nommés pour que l'appli propose une hausse. Demander à José le nom de ses bandes, de la plus souple à la plus forte.
4. **`pied_1` et `pied_2`** : cases à cocher renommables, déjà en ligne. Les remplacer sans perdre les saisies de l'essai.
5. **Expérience** : un soir sans ces trois exercices, la quête « Rituel du soir » reste incomplète. À trancher avec José.
6. **Durée** : la catégorie « Pied » passe d'environ 6 à 12 min (estimation), le soir d'environ 18 à 24 min.
7. **« Pas de musculation le soir »** (SPEC §2) : l'extension de mollet lestée est rangée ici avec le travail du pied [Interprétation].

## Ne pas faire

- Ne pas modifier la corde ni les burpees sans confirmation de José.
- Ne pas toucher aux autres blocs.
- Dépôt public : aucune donnée personnelle dans le code, le programme, les commentaires ou les commits.

## Vérification

- Avant le 04/01, le bloc est visible en essai et rien ne compte (SPEC §3.5). Il est visible le 04/01 et le 14/02, absent le 15/02.
- Hausse proposée après 3 séances en haut de la fourchette, pas après 2.
- Export puis import : les saisies du bloc sont conservées.
