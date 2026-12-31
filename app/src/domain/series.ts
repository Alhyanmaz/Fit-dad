import type { Exercice, Programme } from '../data/schema';
import { adapterLesValeurs, auHaut, nomDuNiveau, seriesFaites, type Cibles } from './progression';
import type { Jour, Saisie } from './seance';

/**
 * Valider chaque série séparément, à n'importe quel moment de la journée (docs/SPEC.md §3.3).
 * Une série est faite quand elle a une valeur ; un exercice est fait quand ses séries obligatoires
 * le sont. Une valeur réglée puis décochée attend dans `prevues`.
 */

const pleine = (v: number | null | undefined): v is number => v !== null && v !== undefined;

const parPied = (ex: Exercice, niveau: number): boolean => ex.niveaux?.[niveau]?.par_pied ?? false;

const longueur = (ex: Exercice, niveau: number): number =>
  (ex.series ?? 0) * (parPied(ex, niveau) ? 2 : 1);

const vide = (ex: Exercice, niveau: number): null[] =>
  Array.from({ length: longueur(ex, niveau) }, () => null);

/** Le nom de chaque série, quand le minuteur en donne un par série : « Pied gauche ». */
export const nomsDesSeries = (ex: Exercice): string[] | null => {
  const noms = ex.minuteur?.noms;
  return noms && noms.length === ex.series ? noms : null;
};

/** La saisie du jour, vide s'il n'y en a pas ; celles d'avant le 31/12/2026 sont mises en forme. */
export function saisieDuJour(ex: Exercice, niveau: number, saisie: Saisie | undefined): Saisie {
  if (!saisie)
    return {
      valeurs: vide(ex, niveau),
      fait: false,
      niveau,
      variante: nomDuNiveau(ex.niveaux?.[niveau]),
      qualite: null,
      tenue_s: null,
      nom: null,
    };
  // Une seule case pour tout l'exercice : cochée, toutes ses séries sont faites.
  if (saisie.fait && saisie.valeurs.length === 0)
    return { ...saisie, valeurs: vide(ex, niveau).map(() => 1) };
  // Exercice décoché, valeurs gardées : aucune série n'est faite.
  if (!saisie.fait && !saisie.prevues && seriesFaites(ex, niveau, saisie.valeurs))
    return { ...saisie, valeurs: vide(ex, niveau), prevues: saisie.valeurs };
  return saisie;
}

/**
 * Un exercice qui n'avait que des cases, et dont on note maintenant les répétitions : ses séries
 * cochées valent le dosage prévu, pas « 1 rep ». Ces saisies-là n'ont pas de variante.
 */
export function enReps(programme: Programme, jours: readonly Jour[]): Jour[] {
  const convertir = (id: string, s: Saisie): Saisie => {
    const ex = programme.exercices[id];
    const n = ex?.niveaux?.[s.niveau];
    if (!n || s.variante !== null) return s;
    const { valeurs } = saisieDuJour(ex, s.niveau, s);
    return {
      ...s,
      valeurs: valeurs.map((v) => (pleine(v) ? n.min : null)),
      variante: nomDuNiveau(n),
    };
  };
  return jours.map((j) => ({
    ...j,
    saisies: Object.fromEntries(
      Object.entries(j.saisies).map(([id, s]) => [id, convertir(id, s)] as const),
    ),
  }));
}

/** Le côté d'un rang : 0 à gauche, 1 à droite ; toujours 0 sans les deux pieds. */
const cote = (ex: Exercice, rang: number): number => Math.floor(rang / (ex.series ?? 1));

/** Les pieds déjà travaillés ce jour-là ; les deux tant que rien n'est noté. */
function cotesUtiles(ex: Exercice, s: Saisie): number[] {
  const tous = parPied(ex, s.niveau) ? [0, 1] : [0];
  const utiles = tous.filter((c) =>
    s.valeurs.some((v, i) => cote(ex, i) === c && (pleine(v) || pleine(s.prevues?.[i]))),
  );
  return utiles.length > 0 ? utiles : tous;
}

/** Les rangs que remplit la case d'une série. */
const rangsDe = (ex: Exercice, s: Saisie, serie: number): number[] =>
  cotesUtiles(ex, s).map((c) => c * (ex.series ?? 1) + serie);

/** Toutes les séries du programme, facultatives comprises. */
export const toutesFaites = (ex: Exercice, s: Saisie): boolean =>
  Array.from({ length: ex.series ?? 0 }, (_, i) => serieFaite(ex, s, i)).every(Boolean);

export const serieFaite = (ex: Exercice, s: Saisie, serie: number): boolean =>
  rangsDe(ex, s, serie).every((r) => pleine(s.valeurs[r]));

/** Ce qui se garde de la saisie ; null quand il n'y a rien de plus que les valeurs proposées. */
function ranger(ex: Exercice, cibles: Cibles, s: Saisie): Saisie | null {
  const { prevues: avant, en_plus = [], ...reste } = s;
  // Un seul pied travaillé : à garder même aux valeurs proposées, pour ne pas remplir l'autre.
  const unPied = parPied(ex, s.niveau) && cotesUtiles(ex, s).length === 1;
  const prevues = s.valeurs.map((v, i) => {
    const prevue = avant?.[i] ?? null;
    return pleine(v) || (prevue === cibles.valeurs[i] && !unPied) ? null : prevue;
  });
  const fait = ex.series ? seriesFaites(ex, s.niveau, s.valeurs) : s.fait;
  const tenueReglee = pleine(s.tenue_s) && s.tenue_s !== cibles.tenue_s;
  const notee = [...s.valeurs, ...prevues, ...en_plus].some(pleine);
  if (!fait && !tenueReglee && !notee) return null;
  const complete: Saisie = { ...reste, fait, tenue_s: s.tenue_s ?? cibles.tenue_s };
  if (prevues.some(pleine)) complete.prevues = prevues;
  if (en_plus.length > 0) complete.en_plus = en_plus;
  return { ...complete, qualite: auHaut(ex, complete) ? s.qualite : null };
}

const remplacer = (valeurs: readonly (number | null)[], nouvelles: Map<number, number | null>) =>
  valeurs.map((v, i) => (nouvelles.has(i) ? (nouvelles.get(i) ?? null) : v));

/** Valider : la valeur affichée est notée, celle que José a réglée ou celle proposée. */
function cocher(ex: Exercice, cibles: Cibles, s: Saisie, rangs: number[]): Saisie | null {
  const faites = new Map(
    rangs
      .filter((r) => !pleine(s.valeurs[r]))
      .map((r) => [r, s.prevues?.[r] ?? cibles.valeurs[r] ?? cibles.valeurs[0] ?? null] as const),
  );
  return ranger(ex, cibles, { ...s, valeurs: remplacer(s.valeurs, faites) });
}

function decocher(ex: Exercice, cibles: Cibles, s: Saisie, rangs: number[]): Saisie | null {
  const retirees = rangs.filter((r) => pleine(s.valeurs[r]));
  return ranger(ex, cibles, {
    ...s,
    fait: false,
    valeurs: remplacer(s.valeurs, new Map(retirees.map((r) => [r, null]))),
    prevues: remplacer(
      s.prevues ?? vide(ex, s.niveau),
      new Map(retirees.map((r) => [r, s.valeurs[r] ?? null])),
    ),
  });
}

export const cocherSerie = (ex: Exercice, cibles: Cibles, s: Saisie, serie: number) =>
  cocher(ex, cibles, s, rangsDe(ex, s, serie));

export const decocherSerie = (ex: Exercice, cibles: Cibles, s: Saisie, serie: number) =>
  decocher(ex, cibles, s, rangsDe(ex, s, serie));

/** La case de l'exercice : valide ce qui reste, sauf les séries facultatives sans valeur. */
export function cocherExercice(ex: Exercice, cibles: Cibles, s: Saisie): Saisie | null {
  if (!ex.series) return ranger(ex, cibles, { ...s, fait: true });
  const cotes = cotesUtiles(ex, s);
  const rangs = s.valeurs.flatMap((_, r) =>
    cotes.includes(cote(ex, r)) && pleine(s.prevues?.[r] ?? cibles.valeurs[r]) ? [r] : [],
  );
  return cocher(ex, cibles, s, rangs);
}

export const decocherExercice = (ex: Exercice, cibles: Cibles, s: Saisie) =>
  decocher(
    ex,
    cibles,
    s,
    s.valeurs.map((_, r) => r),
  );

/** Régler une valeur, c'est noter une série faite ; l'effacer ramène la valeur proposée. */
export const noterSerie = (
  ex: Exercice,
  cibles: Cibles,
  s: Saisie,
  rang: number,
  valeur: number | null,
) =>
  ranger(ex, cibles, {
    ...s,
    valeurs: remplacer(s.valeurs, new Map([[rang, valeur]])),
    prevues: remplacer(s.prevues ?? vide(ex, s.niveau), new Map([[rang, null]])),
  });

/** Valeurs par série en plus : une, ou deux à la suite, gauche puis droite. */
const largeur = (ex: Exercice, niveau: number): number => (parPied(ex, niveau) ? 2 : 1);

/** Les séries en plus du jour, avec la valeur de chaque pied s'il y a lieu. */
export function seriesEnPlus(ex: Exercice, s: Saisie): (number | null)[][] {
  const enPlus = s.en_plus ?? [];
  const n = largeur(ex, s.niveau);
  return Array.from({ length: Math.ceil(enPlus.length / n) }, (_, i) =>
    enPlus.slice(i * n, (i + 1) * n),
  );
}

/** Ce que propose une série en plus : la valeur de la dernière prévue, pour les pieds travaillés. */
export function proposeesEnPlus(ex: Exercice, cibles: Cibles, s: Saisie): (number | null)[] {
  const utiles = cotesUtiles(ex, s);
  return Array.from({ length: largeur(ex, s.niveau) }, (_, c) => {
    const r = (c + 1) * (ex.series ?? 1) - 1;
    return utiles.includes(c)
      ? (s.valeurs[r] ?? s.prevues?.[r] ?? cibles.valeurs[r] ?? cibles.valeurs[0] ?? null)
      : null;
  });
}

const avecEnPlus = (ex: Exercice, cibles: Cibles, s: Saisie, series: (number | null)[][]) =>
  ranger(ex, cibles, { ...s, en_plus: series.flat() });

/** Une série de plus que prévu, déjà faite. */
export const ajouterSerie = (ex: Exercice, cibles: Cibles, s: Saisie) =>
  avecEnPlus(ex, cibles, s, [...seriesEnPlus(ex, s), proposeesEnPlus(ex, cibles, s)]);

/** Une série en plus effacée au clavier : la remettre à la valeur proposée. */
export const cocherEnPlus = (ex: Exercice, cibles: Cibles, s: Saisie, serie: number) =>
  avecEnPlus(
    ex,
    cibles,
    s,
    seriesEnPlus(ex, s).map((v, i) => (i === serie ? proposeesEnPlus(ex, cibles, s) : v)),
  );

export const noterEnPlus = (
  ex: Exercice,
  cibles: Cibles,
  s: Saisie,
  rang: number,
  valeur: number | null,
) => ranger(ex, cibles, { ...s, en_plus: remplacer(s.en_plus ?? [], new Map([[rang, valeur]])) });

export const retirerEnPlus = (ex: Exercice, cibles: Cibles, s: Saisie, serie: number) =>
  avecEnPlus(
    ex,
    cibles,
    s,
    seriesEnPlus(ex, s).filter((_, i) => i !== serie),
  );

export const noterTenue = (ex: Exercice, cibles: Cibles, s: Saisie, tenue_s: number | null) =>
  ranger(ex, cibles, { ...s, tenue_s });

/** La même saisie à un autre niveau : les séries faites le restent. */
export function autreNiveau(ex: Exercice, s: Saisie, niveau: number): Saisie {
  const { prevues, en_plus, ...reste } = s;
  const uneSerie = { ...ex, series: 1 };
  return {
    ...reste,
    valeurs: adapterLesValeurs(ex, s.valeurs, s.niveau, niveau),
    ...(prevues && { prevues: adapterLesValeurs(ex, prevues, s.niveau, niveau) }),
    ...(en_plus && {
      en_plus: seriesEnPlus(ex, s).flatMap((v) => adapterLesValeurs(uneSerie, v, s.niveau, niveau)),
    }),
    niveau,
    variante: nomDuNiveau(ex.niveaux?.[niveau]),
    qualite: null,
  };
}
