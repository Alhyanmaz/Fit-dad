import { coutDuNiveau, ETAPES, FORCES, QUETES, XP_DE_RECORD, type Quete } from '../data/jeu';
import type { Categorie, Programme } from '../data/schema';
import { soinsDe } from './blessures';
import { ajouterJours, joursEntre, type DateIso } from './dates';
import type { EtatDeNiveau } from './progression';
import { categoriesDuJour, exercicesDe, memePeriode, type Jour, type Lettre } from './seance';

/**
 * Le jeu (docs/SPEC.md §5) : il se calcule à partir de ce que José note, et ne change jamais
 * l'entraînement. Rien ne se perd : ni étape, ni niveau, et une absence ne retire rien.
 */

/** Test de fin de cycle : la répétition max de chaque exercice. */
export interface TestDeCycle {
  cycle: number;
  maxis: Record<string, { valeur: number; variante: string | null }>;
  /** Jour où José a terminé son test ; null tant qu'il le remplit. */
  fini_le: DateIso | null;
}

export interface Position {
  /** Cycle en cours, à partir de 1 ; 0 pendant l'essai. */
  cycle: number;
  /** Semaine du cycle, à partir de 1 ; la dernière est celle du test. */
  semaine: number;
  /** Étape de l'avatar, de 1 à 20. */
  etape: number;
  /** Cycle dont le test est à faire, le plus ancien d'abord. */
  testDu: number | null;
  /** Prochaine évolution, ou semaine du test qui la donnera ; null si un test est à finir. */
  prochaine: { le: DateIso; apresTest: boolean } | null;
}

/**
 * Où en est l'avatar : une étape de plus au milieu du cycle, à sa date, et une autre à l'issue du
 * test. Un test en retard fait attendre l'avatar, qui rattrape le calendrier dès qu'il est fini.
 */
export function position(
  programme: Programme,
  tests: readonly TestDeCycle[],
  date: DateIso,
): Position {
  const { debut } = programme;
  const { semaines, milieu } = programme.cycle;
  const dansSemaines = (n: number) => ajouterJours(debut, 7 * n);
  if (date < debut)
    return {
      cycle: 0,
      semaine: 0,
      etape: 1,
      testDu: null,
      prochaine: { le: dansSemaines(milieu - 1), apresTest: false },
    };

  const ecoulees = Math.floor(joursEntre(debut, date) / 7);
  const cycle = Math.floor(ecoulees / semaines) + 1;
  const semaine = (ecoulees % semaines) + 1;
  const enTest = semaine === semaines;
  const fini = (n: number) => tests.some((t) => t.cycle === n && t.fini_le !== null);
  const testDu =
    Array.from({ length: enTest ? cycle : cycle - 1 }, (_, i) => i + 1).find((n) => !fini(n)) ??
    null;
  const debutDuCycle = (cycle - 1) * semaines;

  if (testDu !== null)
    return {
      cycle,
      semaine,
      etape: Math.min(ETAPES.length, 2 * testDu),
      testDu,
      prochaine: null,
    };
  const apresTest = !enTest && semaine >= milieu;
  const passees = enTest ? 2 : apresTest ? 1 : 0;
  return {
    cycle,
    semaine,
    etape: Math.min(ETAPES.length, 2 * cycle - 1 + passees),
    testDu,
    prochaine: {
      le: dansSemaines(
        debutDuCycle + (enTest ? semaines + milieu - 1 : apresTest ? semaines - 1 : milieu - 1),
      ),
      apresTest,
    },
  };
}

export interface QueteDuJour extends Omit<Quete, 'categories'> {
  categories: Categorie[];
  /** Exercices à faire ce jour-là. */
  ids: string[];
}

/** Les quêtes du jour ; un jour off, chacune vaut la part qui reste à faire. */
export function quetesDuJour(
  programme: Programme,
  date: DateIso,
  lettre: Lettre,
  off: boolean,
): QueteDuJour[] {
  return QUETES.flatMap((q) => {
    const reunies = (sansSeance: boolean) =>
      programme.moments
        .flatMap((m) => categoriesDuJour(m, date, sansSeance))
        .filter((c) => q.categories.includes(c.id));
    const nombre = (cs: Categorie[]) => cs.flatMap((c) => exercicesDe(c, lettre)).length;
    const categories = reunies(off);
    if (categories.length === 0) return [];
    return [
      {
        ...q,
        categories,
        ids: categories.flatMap((c) => exercicesDe(c, lettre)),
        xp: Math.round((q.xp * nombre(categories)) / nombre(reunies(false))),
      },
    ];
  });
}

/** Expérience d'un jour : une part de chaque quête par exercice fait. */
function xpDuJour(programme: Programme, jour: Jour): number {
  const pour = (lettre: Lettre) =>
    quetesDuJour(programme, jour.date, lettre, false).reduce((somme, q) => {
      const faits = q.ids.filter((id) => jour.saisies[id]?.fait).length;
      return somme + Math.round((q.xp * faits) / q.ids.length);
    }, 0);
  // Les exercices faits disent la lettre du jour : c'est celle qui rapporte le plus.
  return Math.max(pour('A'), pour('B'));
}

export interface BilanDXp {
  total: number;
  /** Exercices de force où la dernière séance est battue, par jour. */
  records: Record<DateIso, string[]>;
}

/** Toute l'expérience gagnée ; l'essai et le programme se comptent à part. */
export function bilanDXp(programme: Programme, jours: readonly Jour[], date: DateIso): BilanDXp {
  const force = programme.moments.flatMap((m) => m.categories).find((c) => c.seance);
  const suivis = force ? [...exercicesDe(force, 'A'), ...exercicesDe(force, 'B')] : [];
  const dernieres = new Map<string, number>();
  const bilan: BilanDXp = { total: 0, records: {} };
  const periode = jours
    .filter((j) => memePeriode(programme, j.date, date))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const j of periode) {
    bilan.total += xpDuJour(programme, j);
    const battus = suivis.filter((id) => {
      const s = j.saisies[id];
      if (!s?.fait) return false;
      const cle = `${id}:${s.niveau}`;
      const somme = s.valeurs.reduce<number>((n, v) => n + (v ?? 0), 0);
      const avant = dernieres.get(cle);
      dernieres.set(cle, somme);
      return avant !== undefined && somme > avant;
    });
    if (battus.length > 0) bilan.records[j.date] = battus;
    bilan.total += XP_DE_RECORD * battus.length;
  }
  return bilan;
}

export interface NiveauDeJeu {
  niveau: number;
  /** Expérience acquise dans ce niveau, sur `cout`. */
  acquis: number;
  cout: number;
}

export function niveauDuTotal(total: number): NiveauDeJeu {
  let niveau = 1;
  let acquis = total;
  while (acquis >= coutDuNiveau(niveau)) {
    acquis -= coutDuNiveau(niveau);
    niveau++;
  }
  return { niveau, acquis, cout: coutDuNiveau(niveau) };
}

/** Les cinq forces : niveaux gagnés dans le programme, sur le total possible. */
export const forces = (
  programme: Programme,
  niveau: (exercice: string) => EtatDeNiveau,
): { nom: string; acquis: number; total: number }[] =>
  FORCES.map((f) => ({
    nom: f.nom,
    acquis: f.exercices.reduce((n, id) => n + niveau(id).niveau, 0),
    total: f.exercices.reduce(
      (n, id) => n + (programme.exercices[id]?.niveaux?.length ?? 1) - 1,
      0,
    ),
  }));

export interface Exploit {
  date: DateIso;
  exercice: string;
  niveau: number;
}

/**
 * La première séance faite à chaque niveau gagné, de la plus récente à la plus ancienne. Les soins
 * n'en sont pas.
 */
export function exploits(programme: Programme, jours: readonly Jour[], date: DateIso): Exploit[] {
  const vus = new Map<string, Exploit>();
  const soins = soinsDe(programme);
  const periode = jours
    .filter((j) => memePeriode(programme, j.date, date))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const j of periode)
    for (const [exercice, s] of Object.entries(j.saisies)) {
      const cle = `${exercice}:${s.niveau}`;
      if (s.fait && s.niveau > 0 && !soins.has(exercice) && !vus.has(cle))
        vus.set(cle, { date: j.date, exercice, niveau: s.niveau });
    }
  return [...vus.values()].reverse();
}
