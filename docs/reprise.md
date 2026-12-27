# Reprise de la session (27/12/2026)

## État

- **B1 et la refonte « La cour » sont fusionnés dans `main`** le 27/12, avec l'accord de José : programme A/B, progression à valider, minuteur, routine du réveil, sauvegarde, et maintenant six quêtes, avatar, expérience, forces et test de cycle, en deux onglets. Voir `docs/SPEC.md`.
- **Sur la branche `v2`, pas encore en ligne** : style « japonais moderne » avec le fond de José, Séance en une colonne à gauche pour voir ce fond, et correction de la case qui effaçait les répétitions.
- **Images** : l'hiver est complet, étapes 1 à 4, dans le style du fond. Les suivantes viennent de José, avec `docs/avatar-script-gemini.md`.
- **En ligne** (`main`) : la version « La cour » sous `/v2/`, et la v1 à la racine, intacte.
- **Vérifié** : 81 tests ; dans le navigateur, parcours complet du 31/12 au 08/02, jeu, minuteur, réveil, écran de 360 px, hors ligne, et remplacement de la version d'octobre et de la version en ligne, déjà installées, sans perte de leurs saisies.
- **Pas vérifié** : rien n'a encore tourné sur le Pixel (son du minuteur écran éteint, téléchargement du fichier, lisibilité en plein soleil).

## Prochaine étape

1. **Accord de José** pour fusionner `v2` dans `main`. **Du 27/12 au 03/01** : essai sur le Pixel, corrections.
2. **04/01/2027** : première séance, un jour A.
3. **18/01** : l'avatar passe à l'étape 2. **01/02** : premier test. **Avant le 15/03** : ajouter l'image 5, la première du printemps.
4. Ensuite : courbes par exercice, mesure hebdomadaire.

```
Pars de main. Lis CLAUDE.md et docs/reprise.md. Voici mes retours d'essai sur le Pixel : …
```

## Ajouter une image

1. Vérifier l'image : 1024 × 1024, même cadrage que l'image 1, corps différent de l'étape d'avant.
2. La convertir en webp (qualité 80), la nommer `app/src/ui/avatar/etape-05.webp`.
3. Repérer ses nouveautés : champ `vues` de l'étape dans `app/src/data/jeu.ts`.
4. Contrôles, build, accord de José.

## Questions ouvertes

1. Choix de Claude à confirmer : listes dans `docs/decisions.md`, 26/12 et 27/12/2026.

**À faire par José**

- Fond de page : le dessin de José du 27/12 est posé (`app/src/ui/cite.webp`, 756 × 1344). S'il a une version plus grande, la mettre à la place. Script et schémas : `docs/fond-script-gemini.md`.
- **Avant toute fusion** : reconstruire `v2/` (`npm run build`), qui contient encore les anciennes images 1 et 2, puis refaire les contrôles hors ligne et de mise à jour.
- Images du printemps avec Gemini, 5 à 10 : la 5 avant le 15/03, la 6 avant le 29/03. L'image 5 doit montrer un visage aminci : il a peu changé à l'étape 3.
- Retenter de passer la branche par défaut du dépôt de `Mainold` à `main` (refus de GitHub le 08/10, cause inconnue).
