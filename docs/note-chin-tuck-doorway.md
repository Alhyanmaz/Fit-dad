# Note du 29/12/2026 : deux exercices de plus le soir

> Complétée le 29/12/2026 par [l'onglet « Blessures »](note-blessures.md), qui prime en cas d'écart.

Demande de José, **à coder**. Elle complète la [note de cadrage B1](b1-note-de-cadrage.md) et prime sur elle pour ces deux exercices. Rien n'est encore fait dans l'appli.

Coder à partir de `main`, pas de `v2` : `v2` contient des images que José ne veut pas encore en ligne.

## À ajouter

Nouvelle catégorie à la fin du Soir, après le shadow, tous les soirs, jour off compris. Durée : 4 min [Interprétation].

| Exercice | Dosage | Saisie | Consigne à afficher |
| --- | --- | --- | --- |
| Chin tuck | 2 × 10, tenue de 5 s par répétition | Répétitions, par série | Regard à l'horizontale, recule la tête en double menton, sans la baisser ni la basculer en arrière. |
| Doorway stretch | 2 × 30 s | Secondes, par série | Avant-bras contre l'encadrement, coudes fléchis un peu sous les épaules, avance le buste sans cambrer. |

## Règles

- **Dosage fixe** [Interprétation] : aucune hausse ni baisse proposée. Le schéma le permet déjà : un seul niveau, avec `min` égal à `max` (10 répétitions ; 30 s).
- **Minuteur** : sur le doorway stretch, 2 tours de 30 s. Repos de 15 s entre les deux [Interprétation]. Il se lance à la main et ne coche rien.
- **Règle n° 5** (pas de musculation le soir) : respectée, ces deux exercices se font sans charge.
- **Rien d'autre ne change** : ni les autres exercices, ni leurs dosages, ni les règles de progression. Les ring rows restent au jour A, tels quels.

## Points d'attention dans le code

- `app/src/data/jeu.ts` : ajouter la catégorie à la quête « Rituel du soir ». L'expérience de la quête reste à 20 [Interprétation].
- Tests à adapter : la liste des catégories du jour off dans `app/src/domain/seance.test.ts`. Celui de `jeu.test.ts` échoue tant que la quête n'a pas la nouvelle catégorie.
- `app/src/ui/Proposition.tsx` : après 3 soirs, un dosage fixe afficherait « Haut du dernier niveau atteint. » Ne pas l'afficher pour ces deux exercices.
- La durée du Rituel du soir augmente de 4 min : de 18 à 22 min aujourd'hui, environ 28 min avec le bloc « Pied et cheville ».

## Lien avec les autres notes du 29/12

`note-pied-cheville.md` et `note-poignet.md` modifient aussi `data/programme.json` et les tests : coder les trois l'une après l'autre, pas en parallèle.

## Fini quand

- les deux exercices s'affichent les jours A, B et off ;
- la saisie est gardée après fermeture de l'appli, et présente dans l'export puis l'import ;
- une sauvegarde faite avant l'ajout se relit sans erreur ;
- `docs/SPEC.md` (§5.4), `docs/decisions.md` et `docs/reprise.md` sont à jour ;
- `npm run check` est vert et `v2/` est reconstruit. Fusion dans `main` seulement avec l'accord de José.
