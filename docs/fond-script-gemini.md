# Script Gemini : le fond de l'appli

Le fond est dessiné par José avec Gemini. Joindre deux images, puis coller le texte.

1. Le fond actuel (`app/src/ui/cite.webp`, ou l'original de José) : pour le style.
2. `docs/fond-schema.png` : pour la place de chaque chose.

Les cotes viennent de l'appli, mesurées pour des écrans de 412 points de large et de 840 à 917 de haut : la colonne de l'appli s'arrête entre 69 et 71 % de la largeur de l'image, le menu commence à 93 % de la hauteur, et 13 à 20 % de la gauche de l'image sort de l'écran.

```
Crée le fond d'écran vertical d'une application de téléphone.

IMAGES JOINTES
- Image 1 : mon fond actuel. Garde son style : papier crème, architecture à l'encre noire, hachures d'architecte, rouge en aquarelle.
- Image 2 : un schéma de mise en page. Il sert seulement à placer les éléments. Ne reproduis pas ses lettres, ses chiffres, ses pointillés, ses aplats gris ni son trait simplifié.

FORMAT
Portrait 9:16, un seul dessin continu, la plus haute résolution possible.

TROIS ZONES (voir image 2)
- Zone A, à gauche, 71 % de la largeur : elle sera recouverte par l'application. Papier crème presque vide, clair et uni. Seulement quelques lignes de construction au crayon, très pâles, et deux ou trois pétales. Aucun bâtiment, aucune branche, aucun trait noir.
- Zone de droite, 29 % de la largeur : la seule vraiment visible. Tout le dessin est là, de haut en bas, comme un rouleau japonais vertical. Il est dense et détaillé, sans trou.
- Zone C, les 7 % du bas : cachée par le menu. Prolonge seulement le sol et les racines.
Entre la zone A et la zone de droite, le passage est progressif : l'encre devient crayon, puis le crayon s'efface dans le papier. Pas de ligne droite, pas de bord net.

LA ZONE DE DROITE, DE HAUT EN BAS (numéros de l'image 2)
1. De 0 à 10 % de la hauteur : la ville en esquisse, au crayon, très légère.
2. De 11 à 23 % : un soleil rouge plein, entier, jamais coupé par le bord.
3. De 16 à 45 % : une pagode haute et étroite, à l'encre, sa flèche devant le soleil.
4. De 44 à 50 % : une branche de cerisier en fleurs rouges, qui vient du bord droit.
5. De 47 à 69 % : des maisons japonaises sur pilotis, une passerelle, des escaliers, des tuyaux, deux ou trois lanternes rouges.
6. De 63 à 93 % : le tronc du cerisier contre le bord droit, racines en bas.
7. De 76 à 90 % : une petite cour d'entraînement : un portique en bois, un cercle de corde au sol, une kettlebell noire au centre.

COULEURS
Papier crème #F4E8D8, encre noir bleuté #14212E, un seul rouge #BD3024. Du brun pour le tronc et le bois. Rien d'autre.

INTERDIT
Aucun texte, aucun chiffre, aucune lettre, aucun kanji, aucune signature, aucun personnage, aucun cadre, aucun téléphone, aucun élément d'interface.
```

Si le dessin déborde à gauche, répondre dans la même conversation :

```
Garde exactement ce dessin. Efface tout ce qui se trouve dans les 71 % de gauche et remplace-le par du papier crème presque vide. Le dessin reste serré contre le bord droit. Aucun autre changement.
```
