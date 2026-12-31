import type { Exercice, NiveauDExercice, Programme } from '../data/schema';
import { ajouterJours, joursEntre, type DateIso } from './dates';
import { memePeriode, type Jour, type Saisie } from './seance';

/**
 * Progression (docs/SPEC.md §4) : l'appli propose, José valide d'un geste.
 * Monter : haut de la fourchette sur 3 séances de suite, propre, environ 2 répétitions en réserve.
 * Maintenir : haut atteint, mais à l'échec. Redescendre : bas manqué sur 2 séances de suite.
 * Les absences ne comptent pas : seules les séances où l'exercice est fait sont regardées.
 */

export interface EtatDeNiveau {
  exercice: string;
  /** Rang du niveau dans le programme. */
  niveau: number;
  /** Jour où ce niveau a commencé. */
  depuis: DateIso;
  /** Les séances se comptent à partir de ce jour (repoussé quand José garde son niveau). */
  compte_depuis: DateIso;
}

export const niveauDeDepart = (programme: Programme, exercice: string): EtatDeNiveau => ({
  exercice,
  niveau: 0,
  depuis: programme.debut,
  compte_depuis: programme.debut,
});

/** « 20 kg », « Pieds au sol », « 3 × 20 kg, 2 × 24 kg ». */
export function nomDuNiveau(niveau: NiveauDExercice | undefined): string | null {
  if (!niveau) return null;
  if (niveau.charges_kg) {
    const parCharge = new Map<number, number>();
    for (const kg of niveau.charges_kg) parCharge.set(kg, (parCharge.get(kg) ?? 0) + 1);
    return [...parCharge].map(([kg, n]) => `${n} × ${kg} kg`).join(', ');
  }
  const charge = niveau.charge_kg ? `${niveau.charge_kg} kg` : null;
  return [niveau.nom, charge].filter(Boolean).join(', ') || null;
}

const saisies = (s: Saisie): number[] => s.valeurs.filter((v): v is number => v !== null);

/** Un seul niveau et une seule valeur visée : rien à monter ni à descendre. */
const dosageFixe = ({ niveaux }: Exercice): boolean =>
  niveaux?.length === 1 && niveaux[0]?.min === niveaux[0]?.max;

/**
 * Toutes les séries obligatoires ont une valeur. Deux pieds : un des deux peut rester vide, mais
 * pas à moitié.
 */
export function seriesFaites(
  ex: Exercice,
  niveau: number,
  valeurs: readonly (number | null)[],
): boolean {
  const obligatoires = ex.series_min ?? ex.series ?? 0;
  const parPied = ex.niveaux?.[niveau]?.par_pied ?? false;
  const cotes = parPied
    ? [valeurs.slice(0, ex.series), valeurs.slice(ex.series)]
    : [valeurs.slice()];
  const remplies = cotes.map((c) => c.filter((v) => v !== null).length);
  return (
    remplies.some((n) => n >= obligatoires) && remplies.every((n) => n === 0 || n >= obligatoires)
  );
}

/** Les mêmes valeurs quand le niveau passe d'un pied à deux, ou l'inverse (le plus faible reste). */
export function adapterLesValeurs(
  ex: Exercice,
  valeurs: (number | null)[],
  de: number,
  vers: number,
): (number | null)[] {
  const avant = ex.niveaux?.[de]?.par_pied ?? false;
  const apres = ex.niveaux?.[vers]?.par_pied ?? false;
  if (avant === apres) return valeurs;
  if (apres) return [...valeurs, ...valeurs];
  const gauche = valeurs.slice(0, ex.series);
  return gauche.map((g, i) => {
    const d = valeurs[gauche.length + i] ?? null;
    return g === null ? d : d === null ? g : Math.min(g, d);
  });
}

/**
 * Toutes les séries demandées en haut de la fourchette, pour les deux pieds s'il y a lieu (et la
 * tenue au plus long, s'il y en a une).
 */
export function auHaut(ex: Exercice, s: Saisie): boolean {
  const n = ex.niveaux?.[s.niveau];
  if (!n || !s.fait) return false;
  const valeurs = saisies(s);
  return (
    valeurs.length >= (ex.series_min ?? ex.series ?? 1) &&
    valeurs.every((v) => v >= n.max) &&
    (!ex.tenue_s || (s.tenue_s ?? 0) >= ex.tenue_s.max)
  );
}

/** Au moins une série sous le bas de la fourchette. */
export function basManque(ex: Exercice, s: Saisie): boolean {
  const n = ex.niveaux?.[s.niveau];
  return Boolean(n && s.fait && saisies(s).some((v) => v < n.min));
}

/** Les séances de l'exercice jusqu'à `date`, de la plus récente à la plus ancienne. */
function seancesDe(
  programme: Programme,
  id: string,
  jours: readonly Jour[],
  date: DateIso,
): { date: DateIso; saisie: Saisie }[] {
  return jours
    .filter((j) => j.date <= date && memePeriode(programme, j.date, date))
    .flatMap((j) => {
      const saisie = j.saisies[id];
      return saisie?.fait ? [{ date: j.date, saisie }] : [];
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export interface Analyse {
  /** Séances de suite en haut de la fourchette, propres. */
  hauts: number;
  requis: number;
  /** Ce que l'appli propose, avec le rang du niveau visé. */
  proposition: { sens: 'monter' | 'descendre'; vers: number } | null;
  /** Haut atteint au dernier niveau : il n'y a plus de cran au-dessus. */
  plafond: boolean;
  /** Assez de séances, mais la durée minimale du niveau n'est pas écoulée (swing). */
  pas_avant: DateIso | null;
}

export function analyser(
  programme: Programme,
  etat: EtatDeNiveau,
  jours: readonly Jour[],
  date: DateIso,
): Analyse {
  const { seances_pour_monter: requis, seances_pour_descendre } = programme.progression;
  const rien: Analyse = { hauts: 0, requis, proposition: null, plafond: false, pas_avant: null };
  const ex = programme.exercices[etat.exercice];
  if (!ex?.niveaux || dosageFixe(ex)) return rien;

  const recentes = seancesDe(programme, etat.exercice, jours, date).filter(
    (s) => s.saisie.niveau === etat.niveau && s.date >= compteDepuis(programme, etat, date),
  );
  const dernier = etat.niveau >= ex.niveaux.length - 1;
  // Au dernier niveau, rien à proposer au-dessus : la qualité n'est pas demandée.
  const compte = (s: Saisie) => auHaut(ex, s) && (dernier || s.qualite === 'propre');
  const premierNon = recentes.findIndex((s) => !compte(s.saisie));
  const hauts = premierNon === -1 ? recentes.length : premierNon;

  if (hauts >= requis) {
    if (dernier) return { ...rien, hauts, plafond: true };
    const pas_avant = finDuMinimum(programme, ex, etat, date);
    if (pas_avant && date < pas_avant) return { ...rien, hauts, pas_avant };
    return { ...rien, hauts, proposition: { sens: 'monter', vers: etat.niveau + 1 } };
  }
  const manques = recentes.slice(0, seances_pour_descendre);
  if (
    etat.niveau > 0 &&
    manques.length === seances_pour_descendre &&
    manques.every((s) => basManque(ex, s.saisie))
  )
    return { ...rien, hauts, proposition: { sens: 'descendre', vers: etat.niveau - 1 } };
  return { ...rien, hauts };
}

/** Après l'essai, un niveau réglé pendant l'essai commence au premier jour du programme. */
const depuisLe = (programme: Programme, jour: DateIso, date: DateIso): DateIso =>
  date >= programme.debut && jour < programme.debut ? programme.debut : jour;

/** Pendant l'essai, le niveau de départ est daté du début : toutes les séances d'essai comptent. */
const compteDepuis = (programme: Programme, etat: EtatDeNiveau, date: DateIso): DateIso =>
  date < programme.debut && etat.compte_depuis === programme.debut
    ? ''
    : depuisLe(programme, etat.compte_depuis, date);

function finDuMinimum(
  programme: Programme,
  ex: Exercice,
  etat: EtatDeNiveau,
  date: DateIso,
): DateIso | null {
  if (!ex.semaines_min) return null;
  return ajouterJours(depuisLe(programme, etat.depuis, date), 7 * ex.semaines_min);
}

/**
 * Faut-il demander « propre, avec 2 répétitions en réserve ? » : seulement en haut de la
 * fourchette, s'il y a un niveau au-dessus, et, pour le swing, dans la dernière semaine de son
 * niveau (avant, la réponse ne changerait rien).
 */
export function demanderLaQualite(
  programme: Programme,
  etat: EtatDeNiveau,
  saisie: Saisie,
  date: DateIso,
): boolean {
  const ex = programme.exercices[etat.exercice];
  if (!ex?.niveaux || saisie.niveau >= ex.niveaux.length - 1 || !auHaut(ex, saisie)) return false;
  const fin = finDuMinimum(programme, ex, etat, date);
  return fin === null || joursEntre(date, fin) <= 7;
}

export interface Cibles {
  /** Une valeur proposée par série, et par pied s'il y a lieu ; null pour une série facultative. */
  valeurs: (number | null)[];
  tenue_s: number | null;
  /** Date de la dernière séance au même niveau, d'où viennent ces valeurs. */
  derniere: DateIso | null;
}

/** Les valeurs proposées : celles de la dernière séance au même niveau, sinon le départ. */
export function ciblesDuJour(
  programme: Programme,
  id: string,
  niveau: number,
  jours: readonly Jour[],
  date: DateIso,
): Cibles {
  const ex = programme.exercices[id];
  const n = ex?.niveaux?.[niveau];
  if (!ex || !n)
    return { valeurs: Array<number>(ex?.series ?? 0).fill(1), tenue_s: null, derniere: null };
  const depart = niveau === 0 && ex.depart ? ex.depart : n.min;
  const series = ex.series ?? 1;
  const obligatoires = ex.series_min ?? series;
  let derniere: { date: DateIso; saisie: Saisie } | null = null;
  for (const j of jours) {
    const saisie = j.saisies[id];
    if (j.date >= date || !saisie?.fait || saisie.niveau !== niveau) continue;
    if (!derniere || j.date > derniere.date) derniere = { date: j.date, saisie };
  }
  return {
    valeurs: Array.from(
      { length: n.par_pied ? 2 * series : series },
      (_, i) => derniere?.saisie.valeurs[i] ?? (i % series < obligatoires ? depart : null),
    ),
    tenue_s: ex.tenue_s ? (derniere?.saisie.tenue_s ?? ex.tenue_s.depart) : null,
    derniere: derniere?.date ?? null,
  };
}

/** José accepte la proposition : le nouveau niveau vaut dès la séance suivante. */
export const changerDeNiveau = (
  etat: EtatDeNiveau,
  niveau: number,
  date: DateIso,
): EtatDeNiveau => ({
  ...etat,
  niveau,
  depuis: date,
  compte_depuis: date,
});

/** José garde son niveau : il faut de nouveau 3 séances pour une autre proposition. */
export const garderLeNiveau = (etat: EtatDeNiveau, date: DateIso): EtatDeNiveau => ({
  ...etat,
  compte_depuis: ajouterJours(date, 1),
});
