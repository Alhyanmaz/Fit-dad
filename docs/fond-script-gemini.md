# Script Gemini : retoucher le fond

Le fond est dessiné par José avec Gemini. On garde le dessin actuel et on ne change que six choses. Joindre deux images, puis coller le texte.

1. Le fond actuel (`app/src/ui/cite.webp`, ou l'original de José) : l'image à modifier.
2. `docs/fond-schema.png` : le même dessin, annoté en bleu.

Cotes mesurées dans l'appli, pour des écrans de 412 points de large et de 840 à 917 de haut. Le fond finit juste au-dessus du menu : toute sa hauteur se voit. À droite de la colonne, on voit l'image de 66-69 à 100 % de sa largeur. La date et le niveau s'écrivent entre 1 et 14 % de la hauteur. À gauche, 6 à 15 % de l'image sort de l'écran.

```
Modifie l'image 1. Ne la redessine pas.

IMAGES JOINTES
- Image 1 : le dessin à modifier.
- Image 2 : le même dessin, avec mes annotations. Tout ce qui est bleu est une annotation : ne la dessine pas. Le soleil, la montagne, les nuages, le tuyau et le portique de l'image 2 montrent seulement la place et la taille : dessine-les dans le style de l'image 1.

À GARDER EXACTEMENT, AU TRAIT PRÈS
L'arbre entier, du pied jusqu'aux fleurs : le tronc, les racines, toutes les branches. La pagode et sa flèche, les maisons, la passerelle, les lanternes, les pétales, la ville au crayon en bas à gauche. Même place, même taille, mêmes couleurs, même cadrage, même format 9:16.

CE QUI CHANGE
1. Le soleil passe tout en haut à droite : un disque rouge entier, de 74 à 97 % de la largeur et de 1 à 14 % de la hauteur. Même rouge et même matière d'aquarelle que le soleil actuel.
2. À gauche du soleil, une montagne et des nuages.
   - La montagne : un grand volcan enneigé au loin, de 14 à 67 % de la largeur, sommet vers 4 % de la hauteur, base vers 15 %. Contour au crayon léger, lavis gris très pâle.
   - Les nuages : de longues bandes horizontales fines, aux bouts arrondis, à la japonaise. Ils partent du soleil et s'étirent vers la gauche jusqu'au bord. Quelques-uns passent devant le soleil et devant la montagne.
   - Du texte sera écrit dessus, entre 10 et 70 % de la largeur : la montagne et les nuages y restent très pâles, sans aucun trait sombre.
3. L'ancien soleil, à gauche de la pagode, disparaît. À sa place : le papier crème.
4. Le gros tuyau coudé en haut à droite reste, mais il descend sous le soleil : son coude se place entre 16 et 22 % de la hauteur, contre le bord droit. Il passe derrière la branche en fleurs. L'esquisse au crayon au-dessus de lui disparaît pour laisser le ciel.
5. À gauche, dans les deux cadres en pointillés, prolonge la ville au crayon qui existe déjà en bas : toits et pagodes au loin, très pâles, comme dans la brume. Sans toucher aux branches.
6. Au pied de l'arbre, à gauche du tronc, ajoute un portique japonais rouge (torii), de 68 à 86 % de la largeur et de 88 à 98 % de la hauteur. Bois laqué rouge, usé, trait à l'encre. Il est posé au sol, devant les maisons. Le tronc et les racines restent bien visibles, à droite et entre ses poteaux.

STYLE
Le même que l'image 1 : papier crème, encre noire, un seul rouge. La plus haute résolution possible.

INTERDIT
Aucun bleu, aucun texte, aucun chiffre, aucun kanji, aucun pointillé, aucun cadre, aucune croix, aucun personnage.
```

Si Gemini a changé l'arbre, répondre dans la même conversation :

```
Tu as modifié l'arbre. Reprends l'image 1 : le tronc, les racines, les branches et les fleurs doivent être identiques. Applique seulement les six changements demandés.
```
