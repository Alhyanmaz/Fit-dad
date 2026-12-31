import type { Exercice, ReglageDeMinuteur } from '../data/schema';
import { versUtc, type DateIso } from '../domain/dates';
import { remarquesACopier, type Remarque } from '../domain/remarques';
import type { Saisie } from '../domain/seance';

/** Libellés affichés à l'écran (sans règle métier). */

const enTexte = (date: DateIso, format: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat('fr-FR', { ...format, timeZone: 'UTC' })
    .format(new Date(versUtc(date)))
    .replace(/(?<!\d)1 /, '1er ');

const majuscule = (texte: string): string => texte.charAt(0).toUpperCase() + texte.slice(1);

/** « Lundi 4 janvier ». */
export const dateLongue = (date: DateIso): string =>
  majuscule(enTexte(date, { weekday: 'long', day: 'numeric', month: 'long' }));

/** « 4 janvier ». */
export const dateCourte = (date: DateIso): string =>
  enTexte(date, { day: 'numeric', month: 'long' });

/** Les changements souhaités, prêts à coller : une ligne numérotée par remarque. */
export const texteDesRemarques = (remarques: readonly Remarque[]): string =>
  [
    'Changements souhaités dans Fit-dad :\n',
    ...remarquesACopier(remarques).map(
      (r, i) => `${i + 1}. ${r.ecran}, ${dateCourte(r.le)} : ${r.texte}`,
    ),
  ].join('\n');

/** « 1 séance », « 3 séances ». */
export const pluriel = (n: number, mot: string): string => `${n} ${mot}${n > 1 ? 's' : ''}`;

/** « 2 min 30 », « 5 min », « 45 s ». */
export function dureeTexte(secondes: number): string {
  const min = Math.floor(secondes / 60);
  const s = secondes % 60;
  if (min === 0) return `${s} s`;
  return s === 0 ? `${min} min` : `${min} min ${String(s).padStart(2, '0')}`;
}

/** Affichage du minuteur : « 0:45 », « 4:05 ». */
export const chrono = (secondes: number): string =>
  `${Math.floor(secondes / 60)}:${String(secondes % 60).padStart(2, '0')}`;

export interface Intervalle {
  travail_s: number;
  repos_s: number;
  tours: number;
}

/** « 5 × 45 s, repos 15 s », « 2 min 30 ». */
export function intervalleTexte({ travail_s, repos_s, tours }: Intervalle): string {
  const travail = tours > 1 ? `${tours} × ${dureeTexte(travail_s)}` : dureeTexte(travail_s);
  return repos_s > 0 && tours > 1 ? `${travail}, repos ${dureeTexte(repos_s)}` : travail;
}

/** Ce que demande un exercice à un niveau : « 10 à 20 reps par jambe », « 2 min 30 », « 1 min ». */
export function dosage(ex: Exercice, niveau: number): string {
  const n = ex.niveaux?.[niveau];
  if (!n) return ex.detail ?? '';
  if (ex.saisie === 'secondes')
    return n.min === n.max ? dureeTexte(n.max) : `${n.min} à ${n.max} s`;
  if (ex.serie === 'Minute') return `${ex.series ?? 1} × ${n.max} reps, une série par minute`;
  const reps = n.min === n.max ? `${n.max} reps` : `${n.min} à ${n.max} reps`;
  const cote = ex.cote ?? (n.par_pied ? 'par pied' : null);
  return cote ? `${reps} ${cote}` : reps;
}

/** Le même, avec les séries, sauf s'il est déjà écrit en toutes lettres : « 3 séries × 8 à 15 reps par pied ». */
export function dosageDuSoin(ex: Exercice, niveau: number): string {
  const texte = dosage(ex, niveau);
  return ex.series && ex.niveaux ? `${pluriel(ex.series, 'série')} × ${texte}` : texte;
}

/** « 12 · 11 », « 10 · 10, tenue 15 s », « gauche 12 · 12 · 12, droit 12 · 11 · 11 ». */
export function valeursTexte(
  ex: Exercice,
  s: Pick<Saisie, 'valeurs' | 'tenue_s' | 'niveau' | 'en_plus'>,
): string {
  const liste = (valeurs: (number | null)[]) => valeurs.filter((v) => v !== null).join(' · ');
  const parPied = ex.niveaux?.[s.niveau]?.par_pied ?? false;
  const pieds = (gauche: (number | null)[], droit: (number | null)[]) =>
    [
      { nom: 'gauche', valeurs: liste(gauche) },
      { nom: 'droit', valeurs: liste(droit) },
    ]
      .filter((p) => p.valeurs)
      .map((p) => `${p.nom} ${p.valeurs}`)
      .join(', ');
  const valeurs = parPied
    ? pieds(s.valeurs.slice(0, ex.series), s.valeurs.slice(ex.series))
    : liste(s.valeurs);
  const unite = ex.saisie === 'secondes' ? ' s' : '';
  const tenue = s.tenue_s !== null ? `, tenue ${s.tenue_s} s` : '';
  const plus = s.en_plus ?? [];
  const enPlus = parPied
    ? pieds(
        plus.filter((_, i) => i % 2 === 0),
        plus.filter((_, i) => i % 2 === 1),
      )
    : liste(plus);
  return `${valeurs}${unite}${tenue}${enPlus && `, en plus ${enPlus}${unite}`}`;
}

type Etapes = NonNullable<Exercice['etapes']>;

/** « 5 × (3 s / 2 s) », ou « 5 reps » pour un mouvement libre. */
export const etapeTexte = (e: Etapes[number], m: ReglageDeMinuteur | undefined): string =>
  e.libre || !m ? `${e.fois} reps` : `${e.fois} × (${m.travail_s} s / ${m.repos_s} s)`;

/** Un nom par contraction : « Dos cambré, 2 sur 5 ». */
export const nomsDesEtapes = (etapes: Etapes): string[] =>
  etapes
    .filter((e) => !e.libre)
    .flatMap((e) => Array.from({ length: e.fois }, (_, i) => `${e.nom}, ${i + 1} sur ${e.fois}`));

/** Réglage de départ d'un minuteur : celui du programme, avec la tenue visée s'il la suit. */
export const reglageDOrigine = (m: ReglageDeMinuteur, cible_s: number): Intervalle => ({
  travail_s: m.travail_s === 'cible' ? cible_s : m.travail_s,
  repos_s: m.repos_s,
  tours: m.tours,
});

/** Un « ; » ou un « : » ne passe jamais seul à la ligne. */
export const insecable = (texte: string): string => texte.replace(/ (?=[;:!?])/g, '\u00a0');
