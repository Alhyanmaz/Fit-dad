# Script Gemini : retoucher le fond

Le fond est dessiné par José avec Gemini. On garde le dessin actuel et on ne change que quatre choses. Joindre deux images, puis coller le texte.

1. Le fond actuel (`app/src/ui/cite.webp`, ou l'original de José) : l'image à modifier.
2. `docs/fond-schema.png` : le même dessin, annoté en bleu.

Cotes mesurées dans l'appli, pour des écrans de 412 points de large et de 840 à 917 de haut. Le fond finit juste au-dessus du menu : toute sa hauteur se voit. À droite de la colonne, on voit l'image de 66-69 à 100 % de sa largeur. La date et le niveau s'écrivent entre 1 et 14 % de la hauteur. À gauche, 6 à 15 % de l'image sort de l'écran.

```
Modifie l'image 1. Ne la redessine pas.

IMAGES JOINTES
- Image 1 : le dessin à modifier.
- Image 2 : le même dessin, avec mes annotations. Les ronds bleus et la croix bleue sont des annotations : ne les dessine pas. Le soleil, les montagnes, les nuages et le portique de l'image 2 montrent la place, la taille et ce qui passe devant ou derrière : dessine-les dans le style de l'image 1.

À GARDER EXACTEMENT, AU TRAIT PRÈS
L'arbre entier, du pied jusqu'aux fleurs : le tronc, les racines, toutes les branches. Le gros tuyau coudé en haut à droite, à sa place. La pagode et sa flèche, les maisons, la passerelle, les lanternes, les pétales, la ville au crayon en bas à gauche. Le papier vide à gauche reste vide. Même cadrage, même format 9:16.

CE QUI CHANGE
1. Le soleil passe tout en haut à droite, DERRIÈRE le tuyau : un grand disque rouge, de 70 à 98 % de la largeur et de 1 à 17 % de la hauteur. Le tuyau garde sa couleur papier et ses traits, il se détache devant le rouge. L'esquisse au crayon de cette zone se voit par-dessus le soleil. Même rouge et même matière d'aquarelle que le soleil actuel.
2. À gauche du soleil, jusqu'au bord gauche, une chaîne de montagnes derrière des nuages, de 2 à 15 % de la hauteur.
   - Les montagnes : quatre sommets enneigés au moins, de hauteurs différentes, sur plusieurs plans. Contour au crayon léger, lavis gris très pâle, plus pâle encore au loin.
   - Les nuages passent DEVANT les montagnes : de longues bandes horizontales fines, aux bouts arrondis, à la japonaise. Ils partent du soleil et s'étirent vers la gauche jusqu'au bord.
   - L'esquisse au crayon qui se trouve là aujourd'hui disparaît. La flèche de la pagode reste, devant les montagnes.
   - Du texte sera écrit dessus, entre 5 et 70 % de la largeur : tout y reste très pâle, sans aucun trait sombre.
3. L'ancien soleil, à gauche de la pagode, disparaît. À sa place : le papier crème.
4. Au pied de l'arbre, un grand portique japonais rouge (torii), de 65 à 100 % de la largeur et de 76 à 99 % de la hauteur. Il est DERRIÈRE l'arbre et DEVANT les maisons : le tronc, les racines, les branches et les fleurs passent devant lui et ne changent pas. Un poteau à gauche du tronc, un poteau à droite, la double poutre au-dessus. Bois laqué rouge, usé, trait à l'encre.

STYLE
Le même que l'image 1 : papier crème, encre noire, un seul rouge. La plus haute résolution possible.

INTERDIT
Aucun bleu, aucun texte, aucun chiffre, aucun kanji, aucun cadre, aucune croix, aucun personnage.
```

Si Gemini a changé l'arbre ou le tuyau, répondre dans la même conversation :

```
Tu as modifié l'arbre ou le tuyau. Reprends l'image 1 : le tronc, les racines, les branches, les fleurs et le tuyau doivent être identiques. Applique seulement les quatre changements demandés.
```
