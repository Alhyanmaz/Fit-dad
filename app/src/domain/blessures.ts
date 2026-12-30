import type { Exercice, Programme, Soin } from '../data/schema';
import type { DateIso } from './dates';
import { exercicesDe, lettreEntamee, lettreSuivante, type Jour, type Lettre } from './seance';

/**
 * Onglet « Blessures » (docs/note-blessures.md) : une fiche par zone, deux exercices par jour. Les
 * soins se notent dans le jour, comme le reste, mais ne comptent ni dans la séance ni dans le jeu.
 */

export const COTES = ['gauche', 'droit', 'les deux'] as const;

export interface ExerciceAjoute {
  nom: string;
  dosage: string;
}

/** Ce que José écrit sur une blessure. Il reste sur le téléphone : le programme ne cite que la zone. */
export interface Fiche {
  /** Celui du soin dans le programme, ou « perso_1 », « perso_2 »… */
  id: string;
  nom: string;
  cote: (typeof COTES)[number] | null;
  depuis: DateIso | null;
  /** Avis reçu d'un professionnel. */
  avis: string;
  guerie_le: DateIso | null;
  /** Blessure ajoutée par José : sa zone et ses exercices, en cases à cocher. */
  ajout: { zone: string; exercices: ExerciceAjoute[] } | null;
}

export const ficheVide = (id: string): Fiche => ({
  id,
  nom: '',
  cote: null,
  depuis: null,
  avis: '',
  guerie_le: null,
  ajout: null,
});

const PERSO = /^perso_(\d+)$/;

/** Une blessure ajoutée par José, sous un numéro jamais pris par les autres fiches. */
export function nouvelleFiche(
  fiches: readonly Fiche[],
  { zone, nom, exercices }: { zone: string; nom: string; exercices: ExerciceAjoute[] },
): Fiche {
  const dernier = Math.max(0, ...fiches.map((f) => Number(PERSO.exec(f.id)?.[1] ?? 0)));
  return { ...ficheVide(`perso_${dernier + 1}`), nom, ajout: { zone, exercices } };
}

/** Les exercices d'une blessure ajoutée ; le rang fait l'identifiant, un nom vide n'existe pas. */
const exercicesAjoutes = (fiche: Fiche): (ExerciceAjoute & { id: string })[] =>
  (fiche.ajout?.exercices ?? [])
    .map((e, i) => ({ ...e, id: `${fiche.id}_${i + 1}` }))
    .filter((e) => e.nom.trim() !== '');

export interface FicheDuJour {
  id: string;
  zone: string;
  consigne: string | null;
  fiche: Fiche;
  /** Exercices à faire ce jour-là. */
  exercices: string[];
}

/**
 * Un soin en deux listes alterne chaque jour, jour off compris, sans suivre la séance : la liste
 * commencée aujourd'hui, sinon l'autre que la dernière fois.
 */
function lettreDuSoin(
  programme: Programme,
  soin: Soin,
  jours: readonly Jour[],
  date: DateIso,
): Lettre {
  const jour = jours.find((j) => j.date === date);
  const commencee = jour && lettreEntamee(soin, jour);
  return commencee ?? lettreSuivante(programme, jours, date, (j) => lettreEntamee(soin, j));
}

/** Les fiches à suivre, puis les guéries ; celles du programme d'abord, puis les ajouts de José. */
export function fichesDuJour(
  programme: Programme,
  fiches: readonly Fiche[],
  jours: readonly Jour[],
  date: DateIso,
): { actives: FicheDuJour[]; gueries: FicheDuJour[] } {
  const duProgramme = programme.soins.map((soin) => ({
    id: soin.id,
    zone: soin.zone,
    consigne: soin.consigne ?? null,
    fiche: fiches.find((f) => f.id === soin.id) ?? ficheVide(soin.id),
    exercices: exercicesDe(soin, lettreDuSoin(programme, soin, jours, date)),
  }));
  const numero = (f: Fiche) => Number(PERSO.exec(f.id)?.[1] ?? 0);
  const ajoutees = fiches
    .filter((f) => f.ajout)
    .sort((a, b) => numero(a) - numero(b))
    .map((fiche) => ({
      id: fiche.id,
      zone: fiche.ajout?.zone ?? '',
      consigne: null,
      fiche,
      exercices: exercicesAjoutes(fiche).map((e) => e.id),
    }));
  const toutes = [...duProgramme, ...ajoutees];
  return {
    actives: toutes.filter((f) => f.fiche.guerie_le === null),
    gueries: toutes.filter((f) => f.fiche.guerie_le !== null),
  };
}

/** Les exercices de soin du programme, jours A et B réunis. */
export const soinsDe = (programme: Programme): Set<string> =>
  new Set(programme.soins.flatMap((s) => [...exercicesDe(s, 'A'), ...exercicesDe(s, 'B')]));

/** Les noms de niveau que José change lui-même pour cette fiche : ses bandes élastiques. */
export function nomsAChanger(programme: Programme, id: string): { cle: string; nom: string }[] {
  const soin = programme.soins.find((s) => s.id === id);
  if (!soin) return [];
  const noms = new Map(
    [...exercicesDe(soin, 'A'), ...exercicesDe(soin, 'B')]
      .flatMap((exercice) => programme.exercices[exercice]?.niveaux ?? [])
      .flatMap((n) => (n.cle ? [[n.cle, n.nom ?? n.cle] as const] : [])),
  );
  return [...noms].map(([cle, nom]) => ({ cle, nom }));
}

/** Le programme, avec les exercices ajoutés par José et les noms qu'il donne à ses bandes. */
export function programmeDesSoins(
  programme: Programme,
  fiches: readonly Fiche[],
  noms: Record<string, string>,
): Programme {
  const renomme = ([id, ex]: [string, Exercice]): [string, Exercice] => [
    id,
    ex.niveaux?.some((n) => n.cle)
      ? {
          ...ex,
          niveaux: ex.niveaux.map((n) => ({ ...n, nom: (n.cle && noms[n.cle]?.trim()) || n.nom })),
        }
      : ex,
  ];
  const ajoutes = fiches
    .flatMap(exercicesAjoutes)
    .map(({ id, nom, dosage }): [string, Exercice] => [
      id,
      { nom, saisie: 'fait', ...(dosage ? { detail: dosage } : {}) },
    ]);
  return {
    ...programme,
    exercices: Object.fromEntries([
      ...Object.entries(programme.exercices).map(renomme),
      ...ajoutes,
    ]),
  };
}

/** Le chiffre de l'onglet : les soins qui restent à faire ce jour-là. */
export const resteAFaire = (actives: readonly FicheDuJour[], jour: Jour): number =>
  actives.flatMap((f) => f.exercices).filter((id) => !jour.saisies[id]?.fait).length;

/** Une blessure ajoutée par erreur s'efface tant qu'aucun soin n'y est noté ; ensuite, « Guérie ». */
export const estSupprimable = (fiche: Fiche, jours: readonly Jour[]): boolean =>
  fiche.ajout !== null &&
  !jours.some((j) => Object.keys(j.saisies).some((id) => id.startsWith(`${fiche.id}_`)));
