# Reprise de la session (31/12/2026)

## État

- **« + 1 série » dans « Blessures »** : codé le 31/12 sur la branche `ccr-5400ddd2-jcuhr3`, à partir de `main`. **Pas encore en ligne** : la fusion attend l'accord de José. Règles : `docs/SPEC.md` §3.3.
- **« + 1 série » et nouvelle saisie de deux exercices de « Blessures »** : codés et fusionnés dans `main` le 31/12, avec l'accord de José. Règles : `docs/SPEC.md` §3.3.
- **Une case par série** : codée et fusionnée dans `main` le 31/12, avec l'accord de José. Règles : `docs/SPEC.md` §3.3 ; décision : 31/12/2026.
- **Onglet « Blessures », nouveaux noms des exercices et crayon « Changements souhaités » : codés et fusionnés dans `main` le 30/12**, avec l'accord de José. Règles : `docs/SPEC.md` §5.7 et §5.8 ; décisions : 29 et 30/12/2026.
- La branche `v2` n'a pas ce code, et `main` n'a pas les images du printemps : ramener `main` dans `v2` avant d'y travailler.
- **B1 et la refonte « La cour » sont fusionnés dans `main`** le 27/12, avec l'accord de José : programme A/B, progression à valider, minuteur, routine du réveil, sauvegarde, et maintenant six quêtes, avatar, expérience, forces et test de cycle, en deux onglets. Voir `docs/SPEC.md`.
- **Deuxième fusion le 27/12**, avec l'accord de José : style « japonais moderne » avec le fond de José, Séance en une colonne à gauche pour voir ce fond, les quatre images d'hiver, et deux corrections (la case qui effaçait les répétitions ; la tête coupée sur l'écran « Nouvelle étape » après un test).
- **Images** : étapes 1 à 4 en ligne. **Étapes 5 à 10, tout le printemps, sur la branche `v2`, pas encore en ligne** (José a dit non le 28/12 : il voulait d'abord d'autres barres parallèles sur l'image 10) : la 5 sert dès la fin du deuxième test, donc à partir du 08/03/2027 ; `v2/` n'est pas reconstruit. Les suivantes viennent de José, avec `docs/avatar-script-gemini.md`.
- **En ligne** (`main`) : cette version sous `/v2/`, et la v1 à la racine, intacte. La branche `v2` a en plus les images 5 à 10, et le fond jusqu'en bas sur l'écran « Nouvelle étape ».
- **Vérifié** : 144 tests ; dans le navigateur, parcours complet du 31/12 au 08/02, jeu, minuteur, réveil, écran de 360 px, hors ligne, et remplacement de la version d'octobre et de la version en ligne, déjà installées, sans perte de leurs saisies ; onglet « Blessures » et alternance du pied sur quatorze jours ; notes des changements ; export et import compris.
- **Pas vérifié** : rien n'a encore tourné sur le Pixel (copie vers Claude Code, son du minuteur écran éteint, téléchargement du fichier, lisibilité en plein soleil).

## Prochaine étape

1. **Accord de José, puis fusion** dans `main` de « + 1 série » dans « Blessures ».
2. **Du 27/12 au 03/01** : essai sur le Pixel, corrections. José voit le bandeau « Nouvelle version prête » et touche « Recharger ». Il note ses remarques avec le crayon, puis « Copier pour Claude ».
3. **04/01/2027** : première séance, un jour A.
4. **18/01** : l'avatar passe à l'étape 2. **01/02** : premier test. **Avant le 08/03**, semaine du deuxième test : mettre en ligne les images du printemps (build, tous les contrôles, accord de José).
5. Ensuite : courbes par exercice, mesure hebdomadaire.

```
Pars de main. Lis CLAUDE.md et docs/reprise.md. Voici mes retours d'essai sur le Pixel : …
```

## Ajouter une image

1. Vérifier l'image : 1024 × 1024, même cadrage que l'image 1, corps différent de l'étape d'avant.
2. La convertir en webp (qualité 80), la nommer `app/src/ui/avatar/etape-11.webp`.
3. Repérer ses nouveautés : champ `vues` de l'étape dans `app/src/data/jeu.ts`.
4. Contrôles, build, accord de José.

## Questions ouvertes

1. Choix de Claude à confirmer : listes dans `docs/decisions.md`, 26/12 et 27/12/2026.
2. Relevé tibial : aucune consigne dans les notes, seulement ses niveaux.

**À faire par José**

- Fond de page : le dessin de José du 27/12 est posé (`app/src/ui/cite.webp`, 756 × 1344). S'il a une version plus grande, la mettre à la place. Script et schémas : `docs/fond-script-gemini.md`.
- Cour élargie pour l'été : croquis envoyé le 28/12, message dans `docs/avatar-script-gemini.md`. L'image obtenue sert de départ à l'étape 11. **À l'intégration de l'image 11**, deux cadrages fixes de l'appli sont à adapter à partir de cette étape : le visage (`VISAGE` dans `Heros.tsx`, environ x 396, y 122, largeur 188) et la photo « avant » (`NouvelleEtape.tsx`, environ x 344, y 115, largeur 336).
- Images de l'été avec Gemini, 11 à 14 : la 11 avant le 21/06 (semaine du cinquième test). Claude détaille d'abord le script étape par étape, comme pour le printemps, et prépare la maquette de la 11 : deuxième kettlebell dans l'autre main, taille plus fine.
- Retenter de passer la branche par défaut du dépôt de `Mainold` à `main` (refus de GitHub le 08/10, cause inconnue).
