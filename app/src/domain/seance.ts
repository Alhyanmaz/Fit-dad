import type { Categorie, Moment, Programme } from '../data/schema';
import { ajouterJours, jourDeLaSemaine, JOURS, joursEntre, type DateIso } from './dates';

/** Séance du jour : lettre A ou B, jour off, catégories à faire (docs/SPEC.md §3). */

export type Lettre = 'A' | 'B';
export type Qualite = 'propre' | 'echec';

/** Ce que José saisit pour un exercice, un jour donné. */
export interface Saisie {
  /**
   * Une valeur par série, en répétitions ou en secondes ; null tant qu'elle n'est pas saisie.
   * Niveau « par pied » : les séries du pied gauche, puis celles du pied droit.
   */
  valeurs: (number | null)[];
  fait: boolean;
  /** Niveau du jour : son rang dans le programme, et son nom tel qu'affiché ce jour-là. */
  niveau: number;
  variante: string | null;
  /** Demandée seulement en haut de la fourchette. */
  qualite: Qualite | null;
  tenue_s: number | null;
  /** Nom donné par José à un exercice de pied, jusqu'au 30/12/2026 ; plus utilisé depuis. */
  nom: string | null;
}

export interface Jour {
  date: DateIso;
  /** Jour off choisi (true) ou refusé (false) par José ; null : la règle par défaut. */
  off: boolean | null;
  /** Lettre choisie à la main ; null : « la suivante ». */
  lettre: Lettre | null;
  saisies: Record<string, Saisie>;
}

export const jourVide = (date: DateIso): Jour => ({ date, off: null, lettre: null, saisies: {} });

export const saisieEntamee = (s: Saisie | undefined): boolean =>
  s !== undefined && (s.fait || s.valeurs.some((v) => v !== null));

/**
 * Décocher n'efface pas ce que José a réglé lui-même : seule la coche disparaît. Une saisie restée
 * aux valeurs proposées s'en va ; elles se réaffichent en gris.
 */
export function decocher(
  saisie: Saisie,
  cibles: Pick<Saisie, 'valeurs' | 'tenue_s'>,
): Saisie | null {
  const reglee =
    saisie.tenue_s !== cibles.tenue_s ||
    saisie.valeurs.some((v, i) => v !== (cibles.valeurs[i] ?? null));
  return reglee ? { ...saisie, fait: false } : null;
}

/** Le jour avec cette saisie à la place de l'ancienne ; null la retire. */
export function avecSaisie(jour: Jour, exercice: string, saisie: Saisie | null): Jour {
  const autres = Object.entries(jour.saisies).filter(([autre]) => autre !== exercice);
  return {
    ...jour,
    saisies: Object.fromEntries(saisie ? [...autres, [exercice, saisie] as const] : autres),
  };
}

/** Un jour où José n'a rien noté ni choisi n'a pas à être gardé. */
export const estVide = (jour: Jour): boolean =>
  jour.off === null && jour.lettre === null && Object.keys(jour.saisies).length === 0;

/**
 * Les jours d'essai, avant le début du programme, ne comptent ni pour l'alternance ni pour la
 * progression des vraies séances ; ils comptent entre eux, pour essayer l'appli.
 */
export const memePeriode = (programme: Programme, a: DateIso, b: DateIso): boolean =>
  a >= programme.debut === b >= programme.debut;

export const exercicesDe = (
  { exercices }: Pick<Categorie, 'exercices'>,
  lettre: Lettre,
): string[] => (Array.isArray(exercices) ? exercices : exercices[lettre]);

/** La séance faite ce jour-là : au moins un exercice de force entamé. */
export function lettreFaite(programme: Programme, jour: Jour | undefined): Lettre | null {
  if (!jour) return null;
  const force = programme.moments.flatMap((m) => m.categories).find((c) => c.seance);
  return force ? lettreEntamee(force, jour) : null;
}

/** La liste, A ou B, dont un exercice au moins est entamé ce jour-là. */
export const lettreEntamee = (liste: Pick<Categorie, 'exercices'>, jour: Jour): Lettre | null =>
  (['A', 'B'] as const).find((lettre) =>
    exercicesDe(liste, lettre).some((id) => saisieEntamee(jour.saisies[id])),
  ) ?? null;

const autre = (lettre: Lettre): Lettre => (lettre === 'A' ? 'B' : 'A');

/** « La suivante » : l'autre lettre que la dernière fois. Un jour manqué ne décale rien. */
export function lettreSuivante(
  programme: Programme,
  jours: readonly Jour[],
  date: DateIso,
  faite: (jour: Jour) => Lettre | null,
): Lettre {
  let derniere: { date: DateIso; lettre: Lettre } | null = null;
  for (const j of jours) {
    if (j.date >= date || !memePeriode(programme, j.date, date)) continue;
    if (derniere && j.date < derniere.date) continue;
    const lettre = faite(j);
    if (lettre) derniere = { date: j.date, lettre };
  }
  return derniere ? autre(derniere.lettre) : programme.premiere_lettre;
}

/**
 * La lettre du jour : celle déjà commencée, sinon celle choisie par José, sinon « la suivante »
 * de la dernière séance faite.
 */
export function lettreDuJour(programme: Programme, jours: readonly Jour[], date: DateIso): Lettre {
  const jour = jours.find((j) => j.date === date);
  const commencee = lettreFaite(programme, jour) ?? jour?.lettre;
  return commencee ?? lettreSuivante(programme, jours, date, (j) => lettreFaite(programme, j));
}

const lundiDe = (date: DateIso): DateIso =>
  ajouterJours(date, -JOURS.indexOf(jourDeLaSemaine(date)));

/**
 * Jour off : le dimanche par défaut, déplaçable d'un appui. Un jour off déjà pris dans la semaine
 * rend sa séance au dimanche ; une séance commencée l'emporte sur tout.
 */
export function estJourOff(programme: Programme, jours: readonly Jour[], date: DateIso): boolean {
  const jour = jours.find((j) => j.date === date);
  if (lettreFaite(programme, jour)) return false;
  if (jour && jour.off !== null) return jour.off;
  if (jourDeLaSemaine(date) !== programme.jour_off) return false;
  const lundi = lundiDe(date);
  return !jours.some((j) => j.off === true && j.date >= lundi && j.date < date);
}

/** Les catégories du jour : sans l'isométrie avant sa date, sans la séance le jour off. */
export const categoriesDuJour = (moment: Moment, date: DateIso, off: boolean): Categorie[] =>
  moment.categories.filter((c) => (!c.des || date >= c.des) && (!off || c.jour_off === true));

export type Etat = 'rien' | 'entame' | 'fait';

/** Où en sont des exercices : rien, entamé, ou tout fait. */
export function etatDe(ids: readonly string[], saisies: Jour['saisies']): Etat {
  if (ids.length > 0 && ids.every((id) => saisies[id]?.fait)) return 'fait';
  return ids.some((id) => saisieEntamee(saisies[id])) ? 'entame' : 'rien';
}

/** Séances faites dans la semaine de `date`, du lundi au dimanche. */
export function seancesDeLaSemaine(
  programme: Programme,
  jours: readonly Jour[],
  date: DateIso,
): number {
  const lundi = lundiDe(date);
  const dimanche = ajouterJours(lundi, 6);
  return jours.filter(
    (j) =>
      j.date >= lundi &&
      j.date <= dimanche &&
      memePeriode(programme, j.date, date) &&
      lettreFaite(programme, j) !== null,
  ).length;
}

/** Semaine du programme : 1 à partir du premier jour ; 0 ou moins pendant l'essai. */
export const semaineDuProgramme = (programme: Programme, date: DateIso): number =>
  Math.floor(joursEntre(programme.debut, date) / 7) + 1;
