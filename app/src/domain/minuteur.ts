/**
 * Minuteur à intervalles (docs/SPEC.md §3.4) : préparation, puis `tours` fois travail et repos.
 * L'EMOM est le même calcul, avec une minute de travail sans repos. Tout se déduit du temps écoulé :
 * le minuteur reste juste si le téléphone met l'appli en pause.
 */

export interface Intervalles {
  preparation_s: number;
  travail_s: number;
  repos_s: number;
  tours: number;
  /** Nom de chaque tour ; la liste reprend au début si elle est plus courte. */
  noms: readonly string[];
}

export type Phase = 'preparation' | 'travail' | 'repos' | 'fini';

export interface EtatDuMinuteur {
  phase: Phase;
  /** Tour en cours, de 1 à `tours`. */
  tour: number;
  nom: string | null;
  /** Secondes restantes dans la phase, arrondies au-dessus. */
  reste_s: number;
  /** Part de la phase déjà écoulée, de 0 à 1. */
  avance: number;
}

/** Le dernier repos ne sert à rien : le minuteur s'arrête avec le dernier travail. */
export const dureeTotale = (m: Intervalles): number =>
  m.preparation_s + m.tours * m.travail_s + (m.tours - 1) * m.repos_s;

const nomDuTour = (m: Intervalles, tour: number): string | null =>
  m.noms.length > 0 ? (m.noms[(tour - 1) % m.noms.length] ?? null) : null;

export function etatDuMinuteur(m: Intervalles, ecoule_ms: number): EtatDuMinuteur {
  const t = Math.max(0, ecoule_ms) / 1000;
  const phase = (nom: Phase, tour: number, debut: number, duree: number): EtatDuMinuteur => ({
    phase: nom,
    tour,
    nom: nomDuTour(m, nom === 'repos' ? tour + 1 : tour),
    reste_s: Math.ceil(debut + duree - t),
    avance: (t - debut) / duree,
  });
  if (t < m.preparation_s) return phase('preparation', 1, 0, m.preparation_s);
  if (t >= dureeTotale(m))
    return { phase: 'fini', tour: m.tours, nom: null, reste_s: 0, avance: 1 };
  const cycle = m.travail_s + m.repos_s;
  const tour = Math.floor((t - m.preparation_s) / cycle) + 1;
  const debut = m.preparation_s + (tour - 1) * cycle;
  return t < debut + m.travail_s
    ? phase('travail', tour, debut, m.travail_s)
    : phase('repos', tour, debut + m.travail_s, m.repos_s);
}

/** Bip grave dans les 3 dernières secondes, aigu à chaque travail, long à la fin, doux au repos. */
export type Signal = 'decompte' | 'travail' | 'repos' | 'fin';

/** En dessous, un décompte couvrirait toute la phase (contracter 3 s, relâcher 2 s). */
const DUREE_A_DECOMPTER_S = 5;

/**
 * Le signal à jouer entre deux lectures du minuteur. Un seul : après une pause du téléphone, on ne
 * rejoue pas ceux qui ont été manqués.
 */
export function signalEntre(m: Intervalles, avant_ms: number, apres_ms: number): Signal | null {
  if (apres_ms <= avant_ms) return null;
  const avant = etatDuMinuteur(m, avant_ms);
  const apres = etatDuMinuteur(m, apres_ms);
  if (avant.phase !== apres.phase || avant.tour !== apres.tour) {
    if (avant.phase === 'fini') return null;
    if (apres.phase === 'fini') return 'fin';
    return apres.phase === 'repos' ? 'repos' : 'travail';
  }
  const duree_s = { preparation: m.preparation_s, travail: m.travail_s, repos: m.repos_s, fini: 0 };
  return duree_s[apres.phase] >= DUREE_A_DECOMPTER_S &&
    apres.reste_s <= 3 &&
    apres.reste_s < avant.reste_s
    ? 'decompte'
    : null;
}
