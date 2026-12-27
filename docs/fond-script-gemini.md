# Script Gemini : retoucher le fond, en deux étapes

**Fait le 27/12/2026.** Le fond de l'appli est la deuxième version de José, sans les gros tuyaux de droite : pour une nouvelle retouche, partir de `app/src/ui/cite.webp` et retirer du script ce qui parle du tuyau.

Le fond est dessiné par José avec Gemini. On garde le dessin actuel et on le retouche en deux fois : le haut, puis le bas. À chaque étape, joindre deux images, puis coller le texte.

| Étape | Image 1, à modifier | Image 2, le schéma |
|---|---|---|
| 1, le haut | le fond actuel (`app/src/ui/cite.webp`, ou l'original de José) | `docs/fond-schema-1-haut.png` |
| 2, le bas | l'image obtenue à l'étape 1 | `docs/fond-schema-2-bas.png` |

Cotes mesurées dans l'appli, pour des écrans de 412 points de large et de 840 à 917 de haut. Le fond finit juste au-dessus du menu : toute sa hauteur se voit. À droite de la colonne, on voit l'image de 66-69 à 100 % de sa largeur. La date et le niveau s'écrivent entre 1 et 14 % de la hauteur. À gauche, 6 à 15 % de l'image sort de l'écran.

Le portique prend 65 % de la largeur de l'écran (62 à 68 % selon sa hauteur). Son pilier gauche tombe sous les étiquettes ; le droit et la pointe droite de la poutre se voient. Le drapeau de guerre du samouraï porte 不屈 (« fukutsu ») : indomptable, qui ne plie pas. Le pilier droit porte 七転八起 (« shichiten hakki » ou « nanakorobi yaoki ») : tomber sept fois, se relever huit. Sens vérifiés dans deux dictionnaires, JMdict pour les mots et kanji-data pour chaque signe.

## Étape 1 : le haut

```
Modifie l'image 1. Ne la redessine pas.

IMAGES JOINTES
- Image 1 : le dessin à modifier.
- Image 2 : le même dessin, avec mes annotations. Les ronds bleus et la croix bleue sont des annotations : ne les dessine pas. Le soleil, les montagnes et les nuages y sont simplifiés : ils montrent la place, la taille et ce qui passe devant ou derrière. Dessine-les dans le style de l'image 1.

À GARDER EXACTEMENT, AU TRAIT PRÈS
L'arbre entier, ses branches et ses fleurs. Le gros tuyau coudé en haut à droite, à sa place. La pagode et sa flèche, les maisons, la passerelle, les lanternes, les pétales, la ville au crayon en bas à gauche. Le papier vide à gauche reste vide. Même cadrage, même format 9:16.

CE QUI CHANGE
1. Le soleil passe tout en haut à droite, DERRIÈRE le tuyau : un grand disque rouge, de 70 à 98 % de la largeur et de 1 à 17 % de la hauteur. Le tuyau garde sa couleur papier et ses traits, il se détache devant le rouge. Même rouge et même matière d'aquarelle que le soleil actuel.
2. À gauche du soleil, jusqu'au bord gauche, une chaîne de montagnes derrière des nuages, de 2 à 15 % de la hauteur.
   - Les montagnes : quatre sommets enneigés au moins, de hauteurs différentes, sur plusieurs plans. Contour au crayon léger, lavis gris très pâle, plus pâle encore au loin.
   - Les nuages passent DEVANT les montagnes : de longues bandes horizontales fines, aux bouts arrondis, à la japonaise. Ils partent du soleil et s'étirent vers la gauche jusqu'au bord.
   - Du texte sera écrit dessus, entre 5 et 70 % de la largeur : tout y reste très pâle, sans aucun trait sombre.
3. L'ancien soleil, à gauche de la pagode, disparaît. À sa place : le papier crème.
4. Tout le crayonnage léger derrière et autour du tuyau disparaît, du haut de l'image jusqu'à la branche en fleurs. À sa place : le papier crème uni. Seuls restent le tuyau, le soleil, la pagode et les fleurs.

STYLE
Le même que l'image 1 : papier crème, encre noire, un seul rouge. La plus haute résolution possible.

INTERDIT
Aucun bleu, aucun texte, aucun chiffre, aucun cadre, aucune croix, aucun personnage.
```

## Étape 2 : le bas

```
Modifie l'image 1. Ne la redessine pas.

IMAGES JOINTES
- Image 1 : le dessin à modifier.
- Image 2 : le même dessin, avec mes annotations. Les ronds bleus sont des annotations : ne les dessine pas. Le portique, le personnage, le drapeau et le sol y sont simplifiés : ils montrent la place, la taille et ce qui passe devant ou derrière. Dessine-les dans le style de l'image 1, avec beaucoup plus de détails. Le haut de l'image 2 n'est qu'une ébauche : garde celui de l'image 1. À droite du tronc, les maisons de l'image 2 sont floues et étirées : redessine-les nettes.

À GARDER EXACTEMENT, AU TRAIT PRÈS
Tout le haut de l'image : le soleil, les montagnes, les nuages, le tuyau, la pagode. Toutes les branches et toutes les fleurs de l'arbre, à leur place. Les maisons, les lanternes. Même cadrage, même format 9:16. Seul le bas du tronc bouge, voir le point 9.

CE QUI CHANGE
5. Un très grand portique japonais rouge (torii), DEVANT l'arbre et devant les maisons, haut et élancé. Il est visible en entier : les deux pointes relevées de sa poutre tiennent dans l'image, avec un peu de vide à droite. La poutre va de 40 à 98 % de la largeur, le portique de 63 à 99 % de la hauteur. Le haut de la poutre arrive un tout petit peu plus haut que la base de la deuxième branche. Deux piliers seulement : le gauche de 46 à 54 % de la largeur, le droit de 84 à 92 %, chacun en retrait du bout de la poutre. Bois laqué rouge, usé, trait à l'encre, pieds noirs.
   Sur le pilier droit seulement, une inscription gravée dans le bois, aux creux noirs : quatre signes japonais au pinceau, l'un sous l'autre, de haut en bas 七, 転, 八, 起. Ils occupent presque toute la largeur du pilier, entre la petite poutre et la crête du samouraï, de 74 à 85 % de la hauteur. Recopie-les exactement comme sur l'image 2. Rien d'autre n'est gravé : les poutres et le pilier gauche restent en bois uni.
6. Un samouraï punk dort au pied de l'arbre, de 70 à 90 % de la largeur et de 85 à 99 % de la hauteur. Il est DEVANT le pied du pilier droit. Il est assis par terre, adossé, les jambes allongées vers la gauche, les bras croisés. Son chapeau de paille conique est rabattu sur son visage : on ne voit pas ses yeux. Une crête rouge dépasse derrière le chapeau. Veste de cuir cloutée sur un kimono usé, grosses bottes. Son sabre dans son fourreau est posé contre son épaule. Les racines de l'arbre restent visibles autour de lui.
7. Son drapeau de guerre, planté dans la terre juste à côté de lui, à gauche, de 69 à 77 % de la largeur et de 84 à 98 % de la hauteur. C'est une bannière verticale de samouraï : une hampe noire, une petite barre en haut, une toile crème étroite, usée par les combats et déchirée en bas. Deux signes écrits au pinceau noir, l'un sous l'autre : 不 en haut, 屈 en dessous. Recopie-les exactement comme sur l'image 2. Le drapeau reste sous la branche basse, sans la cacher.
8. Un peu plus de sol : la terre au pied de l'arbre se prolonge vers la gauche, sous les deux piliers, jusqu'à 25 % de la largeur, en bande fine tout en bas, de 96 à 100 % de la hauteur. Mêmes hachures à l'encre que sous les racines. Elle s'amincit et se perd dans le papier.
9. Le bas du tronc, sous la poutre du portique, glisse vers la gauche de 8 % de la largeur, avec ses racines. On le voit en entier, juste à gauche du pilier droit, qui ne le cache pas. Même épaisseur, même écorce, mêmes nœuds. Il rejoint la fourche derrière la poutre : au-dessus, rien ne bouge. Les maisons se prolongent à droite du tronc, là où il était.

STYLE
Le même que l'image 1 : papier crème, encre noire, un seul rouge. La plus haute résolution possible.

INTERDIT
Aucun bleu, aucun des numéros 5 à 9 de l'image 2, aucun autre texte que les deux signes du drapeau et les quatre signes du pilier droit, aucun cadre, aucun autre personnage.
```

## Si Gemini change ce qu'il devait garder

Répondre dans la même conversation. À l'étape 1 :

```
Tu as modifié l'arbre ou le tuyau. Reprends l'image 1 : le tronc, les racines, les branches, les fleurs et le tuyau doivent être identiques. Applique seulement les quatre changements demandés.
```

À l'étape 2 :

```
Tu as modifié les branches, les fleurs ou le haut de l'image. Reprends l'image 1 : ils doivent être identiques. Seul le bas du tronc glisse vers la gauche. Applique seulement les cinq changements demandés.
```
