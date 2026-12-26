# Reprise de la session (26/12/2026)

## État

- **B1 est codé sur la branche `v2`**, pas encore fusionné : programme A/B, alternance, jour off, progression à valider, minuteur à intervalles et EMOM, progrès, export et import. Voir `docs/SPEC.md`.
- **En ligne** (`main`) : la v2 du 25/10 sous `/v2/`, et la v1 à la racine, intactes.
- **Vérifié** : 55 tests ; dans le navigateur, parcours complet du 31/12 au 08/02, minuteur, écran de 360 px, hors ligne, et remplacement de la version d'octobre déjà installée sans perte de ses saisies.
- **Pas vérifié** : rien n'a encore tourné sur le Pixel (son du minuteur écran éteint, téléchargement du fichier).

## Prochaine étape

1. **30/12** : demander l'accord de José, puis fusionner `v2` dans `main`. Sans cela, rien à tester sur le Pixel.
2. **31/12 au 03/01** : essai sur le Pixel, corrections.
3. **04/01/2027** : première séance, un jour A.
4. Ensuite : courbes par exercice, mesure hebdomadaire.

```
Pars de la branche v2. Lis CLAUDE.md et docs/reprise.md. Voici mes retours d'essai sur le Pixel : …
```

## Questions ouvertes

1. Refonte demandée le 26/12, avant la fusion : style arts martiaux orange et rouge (trois maquettes à arbitrer), avatar et expérience, moins d'onglets. En attente de l'arbitrage de José.
2. Choix de Claude à confirmer : liste dans `docs/decisions.md`, 26/12/2026.

**À faire par José**

- Retenter de passer la branche par défaut du dépôt de `Mainold` à `main` (refus de GitHub le 08/10, cause inconnue).
