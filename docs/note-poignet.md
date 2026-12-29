# Note pour Claude Code — bloc « Poignet » temporaire (29/12/2026)

> Complétée le 29/12/2026 par [l'onglet « Blessures »](note-blessures.md), qui prime en cas d'écart.

Demande de José. À coder dans une session dédiée. Partir de `main`, pas de `v2` : `v2` contient des images que José ne veut pas encore en ligne.

## Objectif

Ajouter une quête temporaire « Poignet », au midi, visible tous les jours, jour off compris. Rien d'autre ne change au programme.

## 1. `data/programme.json`, moment « midi », après « marche »

```json
{
  "id": "poignet",
  "nom": "Poignet",
  "duree_min": 3,
  "consigne": "Trois passages dans la journée, espacés. Geste lent.",
  "jour_off": true,
  "exercices": ["pouce_1", "pouce_2", "pouce_3"]
},
{
  "id": "poignet_iso",
  "nom": "Poignet, tenue",
  "duree_min": 6,
  "jour_off": true,
  "des": "2027-01-11",
  "exercices": ["pouce_iso"]
}
```

## 2. `data/programme.json`, « exercices »

```json
"pouce_1": {
  "nom": "Pouce écarté, passage 1",
  "saisie": "fait",
  "detail": "5 à 10 reps, tenue 2 à 3 s",
  "note": "Main sur la tranche, pouce en haut. L'autre main accompagne la montée, puis descente lente."
},
"pouce_2": { "nom": "Pouce écarté, passage 2", "saisie": "fait", "detail": "5 à 10 reps, tenue 2 à 3 s" },
"pouce_3": { "nom": "Pouce écarté, passage 3", "saisie": "fait", "detail": "5 à 10 reps, tenue 2 à 3 s" },
"pouce_iso": {
  "nom": "Pouce contre index",
  "saisie": "fait",
  "detail": "5 × 20 s / 60 s",
  "note": "L'index de l'autre main bloque la première phalange du pouce. Pousser vers le haut à environ 25 % de la force, sans bouger.",
  "minuteur": { "travail_s": 20, "repos_s": 60, "tours": 5 }
}
```

## 3. `app/src/data/jeu.ts`, `QUETES`, après « marche »

```ts
{
  id: 'poignet',
  nom: 'Poignet',
  moment: 'midi',
  categories: ['poignet', 'poignet_iso'],
  xp: 0,
},
```

0 XP exprès : le retrait futur ne changera pas l'expérience déjà gagnée. Ne pas afficher « +0 XP » (`Seance.tsx`, texte et `aria-label`).

## 4. Tests

Essai du 29/12 sur une copie de `v2` : programme accepté, 79 tests sur 81 passent. Les deux autres sont à mettre à jour :

- `jeu.test.ts` : sept quêtes un jour de séance, cinq un jour off.
- `seance.test.ts` : « poignet » reste le jour off.

À ajouter : « poignet_iso » absent le 10/01/2027, présent le 11/01/2027.

## 5. Documents

- « Six quêtes » devient « sept » dans `docs/SPEC.md` et `app/src/data/jeu.ts`.
- Décision datée dans `docs/decisions.md`, état dans `docs/reprise.md`.

## Lien avec `note-pied-cheville.md`

Les deux notes modifient `data/programme.json` et les tests : les coder l'une après l'autre, pas en parallèle. Si une date de fin est ajoutée au schéma pour le bloc « Pied et cheville », la réutiliser pour le retrait de ce bloc ; José donnera la date.

## À respecter

- Pas de niveaux ni de progression sur ces exercices.
- Règles du programme de `CLAUDE.md` inchangées.
- Dans les commits et la PR, écrire seulement « bloc poignet temporaire ».
- Retrait plus tard, à la demande de José : vérifier que les jours déjà notés s'ouvrent et s'exportent toujours.

## Fin de session

`npm run check`, build, commit « build v2 » à part, PR vers `main`. Ne pas fusionner sans l'accord de José.
