# Script Gemini : retoucher le haut du fond

Le fond est dessiné par José avec Gemini. On garde le dessin actuel et on ne change que le ciel. Joindre deux images, puis coller le texte.

1. Le fond actuel (`app/src/ui/cite.webp`, ou l'original de José) : l'image à modifier.
2. `docs/fond-schema.png` : le même dessin, annoté en bleu.

Cotes mesurées dans l'appli, pour des écrans de 412 points de large et de 840 à 917 de haut. À droite de la colonne, on voit l'image de 69-71 à 100 % de sa largeur. La date et le niveau s'écrivent entre 1 et 13 % de la hauteur. Le menu commence à 93 %. À gauche, 13 à 20 % de l'image sort de l'écran.

```
Modifie l'image 1. Ne la redessine pas.

IMAGES JOINTES
- Image 1 : le dessin à modifier.
- Image 2 : le même dessin, avec mes annotations. Tout ce qui est bleu est une annotation : ne la dessine pas. Les nuages et le soleil de l'image 2 montrent seulement la place et la taille.

À GARDER EXACTEMENT, AU TRAIT PRÈS
L'arbre, toutes ses branches et toutes ses fleurs, la pagode et sa flèche, les maisons, la passerelle, les lanternes, les pétales, la ville au crayon en bas à gauche. Même place, même taille, mêmes couleurs, même cadrage, même format 9:16.

CE QUI CHANGE
1. Le soleil passe tout en haut à droite : un disque rouge entier, de 73 à 98 % de la largeur et de 1 à 16 % de la hauteur. Même rouge et même matière d'aquarelle que le soleil actuel.
2. Des nuages japonais partent du soleil et s'étirent vers la gauche, jusqu'au bord : de longues bandes horizontales fines, aux bouts arrondis. Quelques-unes passent devant le soleil. Trait d'encre très dilué, remplissage couleur papier. Plus on va vers la gauche, plus ils sont pâles : du texte sera écrit dessus, entre 15 et 71 % de la largeur. Aucun trait sombre à cet endroit.
3. L'ancien soleil, à gauche de la pagode, disparaît. À sa place : le papier crème.
4. Le gros tuyau coudé et l'esquisse, tout en haut à droite, disparaissent pour laisser la place au ciel. La branche en fleurs qui passe devant reste intacte.
5. À gauche, dans les deux cadres en pointillés, prolonge la ville au crayon qui existe déjà en bas : toits et pagodes au loin, très pâles, comme dans la brume. Sans toucher aux branches.

STYLE
Le même que l'image 1 : papier crème, encre noire, un seul rouge. La plus haute résolution possible.

INTERDIT
Aucun bleu, aucun texte, aucun chiffre, aucun pointillé, aucun cadre, aucune croix, aucun personnage.
```

Si Gemini a changé l'arbre, répondre dans la même conversation :

```
Tu as modifié l'arbre. Reprends l'image 1 : l'arbre, les branches et les fleurs doivent être identiques. Change seulement le ciel : le soleil en haut à droite et les nuages vers la gauche.
```
