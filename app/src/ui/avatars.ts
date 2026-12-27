/**
 * Images de l'avatar, une par étape : `avatar/etape-01.webp`, `etape-02.webp`… Une image ajoutée
 * dans ce dossier est prise en compte au build suivant.
 */
const fichiers = import.meta.glob<string>('./avatar/etape-*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

const IMAGES = new Map(
  Object.entries(fichiers).map(([chemin, url]) => [Number(/(\d+)\.webp$/.exec(chemin)?.[1]), url]),
);

export const imageDe = (etape: number): string => IMAGES.get(etape) ?? '';

/** La dernière étape qui a son image, sans dépasser celle que José a atteinte. */
export const etapeIllustree = (etape: number): number =>
  Math.max(1, ...[...IMAGES.keys()].filter((n) => n <= etape));
