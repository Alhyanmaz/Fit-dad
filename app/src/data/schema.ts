import { z } from 'zod';
import { fr } from 'zod/locales';
import { JOURS } from '../domain/dates';

/**
 * Schéma de data/programme.json (docs/SPEC.md §6.1), programme B1 du 25/12/2026.
 *
 * Objets stricts : une clé inconnue (faute de frappe, champ oublié lors d'une modification)
 * est une erreur. Les contrôles croisés (exercices cités, séries, minuteurs) sont en fin de fichier.
 */

// Messages d'erreur en français ; seule cette langue est intégrée à l'appli.
z.config(fr());

// ---------- Briques ----------

const texte = z.string().min(1);
const entierPositif = z.number().int().positive();
const entierPositifOuNul = z.number().int().nonnegative();
const drapeau = z.boolean().optional();
const dateIso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date attendue au format AAAA-MM-JJ');
const identifiant = z
  .string()
  .regex(/^[a-z0-9_]+$/, 'identifiant attendu en minuscules, chiffres et _');

const LETTRES = ['A', 'B'] as const;

// ---------- Minuteur ----------

/** Intervalles : `tours` fois travail puis repos. EMOM : une série au début de chaque tour. */
const minuteur = z.strictObject({
  /** « cible » : la tenue visée de l'exercice. */
  travail_s: z.union([entierPositif, z.literal('cible')]),
  repos_s: entierPositifOuNul,
  tours: entierPositif,
  emom: drapeau,
  /** Ce qui s'affiche à chaque tour ; la liste reprend au début si elle est plus courte. */
  noms: z.array(texte).min(1).optional(),
  /** Vibrations seules : la routine du réveil se fait au lit. */
  muet: drapeau,
  interpretation: drapeau,
});

// ---------- Exercices ----------

const niveau = z
  .strictObject({
    nom: texte.optional(),
    charge_kg: entierPositif.optional(),
    /** Une charge par série (swing). */
    charges_kg: z.array(entierPositif).min(1).optional(),
    /** Une valeur par série et par pied. */
    par_pied: drapeau,
    /** Le nom de ce niveau se change sur le téléphone, sous cette clé (bandes élastiques). */
    cle: identifiant.optional(),
    min: entierPositif,
    max: entierPositif,
    interpretation: drapeau,
  })
  .refine((n) => n.min <= n.max, { message: 'fourchette inversée : min dépasse max' })
  .refine((n) => Boolean(n.nom ?? n.charge_kg ?? n.charges_kg), {
    message: 'niveau sans nom ni charge',
  });

const exercice = z
  .strictObject({
    nom: texte,
    /** « fait » : une case à cocher ; « reps » et « secondes » : une valeur par série. */
    saisie: z.enum(['fait', 'reps', 'secondes']),
    cote: z.enum(['par bras', 'par jambe', 'par côté', 'par pied']).optional(),
    series: entierPositif.optional(),
    /** Séries obligatoires ; toutes par défaut. */
    series_min: entierPositif.optional(),
    serie: z.enum(['Tour', 'Série', 'Minute', 'Tenue']).optional(),
    pas: entierPositif.optional(),
    /** Première valeur proposée au premier niveau ; le bas de la fourchette par défaut. */
    depart: entierPositif.optional(),
    niveaux: z.array(niveau).min(1).optional(),
    /** Semaines au moins sur un niveau avant de proposer le suivant (swing). */
    semaines_min: entierPositif.optional(),
    /** Tenue à la fin de chaque série, en plus des répétitions. */
    tenue_s: z
      .strictObject({ depart: entierPositif, max: entierPositif, pas: entierPositif })
      .optional(),
    detail: texte.optional(),
    note: texte.optional(),
    /** Mouvements d'une routine, dans l'ordre ; « libre » : en répétitions, sans minuteur. */
    etapes: z
      .array(z.strictObject({ nom: texte, fois: entierPositif, libre: drapeau }))
      .min(1)
      .optional(),
    minuteur: minuteur.optional(),
  })
  .superRefine((ex, ctx) => {
    const signaler = (champ: string, message: string) =>
      ctx.addIssue({ code: 'custom', path: [champ], message });
    const compte = ex.saisie !== 'fait';
    if (compte && !ex.niveaux) signaler('niveaux', 'champ « niveaux » obligatoire');
    if (compte && !ex.series) signaler('series', 'champ « series » obligatoire');
    if (!compte && ex.niveaux) signaler('niveaux', 'une case à cocher n’a pas de niveaux');
    if (ex.series_min && ex.series && ex.series_min > ex.series)
      signaler('series_min', 'plus de séries obligatoires que de séries');
    if (ex.minuteur?.travail_s === 'cible' && ex.saisie !== 'secondes')
      signaler('minuteur', '« cible » ne vaut que pour un exercice en secondes');
    const tenues = ex.etapes?.filter((e) => !e.libre).reduce((n, e) => n + e.fois, 0);
    if (tenues !== undefined && ex.minuteur && ex.minuteur.tours !== tenues)
      signaler('minuteur', `${ex.minuteur.tours} tours pour ${tenues} contractions`);
    ex.niveaux?.forEach((n, i) => {
      if (n.charges_kg && n.charges_kg.length !== ex.series)
        ctx.addIssue({
          code: 'custom',
          path: ['niveaux', i, 'charges_kg'],
          message: `${n.charges_kg.length} charges pour ${ex.series ?? 0} séries`,
        });
    });
  });

// ---------- Séances ----------

const parLettre = z.strictObject({
  A: z.array(identifiant).min(1),
  B: z.array(identifiant).min(1),
});

const categorie = z.strictObject({
  id: identifiant,
  nom: texte,
  duree_min: entierPositif,
  consigne: texte.optional(),
  /** Les mêmes exercices chaque jour, ou une liste par lettre. */
  exercices: z.union([z.array(identifiant).min(1), parLettre]),
  /** Reste au programme le jour off. */
  jour_off: drapeau,
  /** Faire un de ses exercices compte comme la séance A ou B du jour. */
  seance: drapeau,
  /** La catégorie n'apparaît qu'à partir de cette date. */
  des: dateIso.optional(),
  minuteur: minuteur.optional(),
});

const moment = z.strictObject({
  id: z.enum(['matin', 'midi', 'soir']),
  nom: texte,
  categories: z.array(categorie).min(1),
});

/** Une zone à soigner et ses exercices, hors de la séance et du jeu (onglet « Blessures »). */
const soin = z.strictObject({
  id: identifiant,
  zone: texte,
  consigne: texte.optional(),
  exercices: z.union([z.array(identifiant).min(1), parLettre]),
});

const programmeBrutSchema = z.strictObject({
  version_schema: z.literal(2),
  meta: z.strictObject({
    titre: texte,
    version: dateIso,
    source: texte,
    conventions: z.record(z.string(), texte),
  }),
  debut: dateIso,
  premiere_lettre: z.enum(LETTRES),
  seances_par_semaine: entierPositif.max(7),
  jour_off: z.enum(JOURS),
  /** Semaines d'un cycle, la dernière étant celle du test ; semaine où l'avatar change à mi-cycle. */
  cycle: z
    .strictObject({ semaines: entierPositif, milieu: entierPositif })
    .refine((c) => c.milieu > 1 && c.milieu < c.semaines, {
      message: 'le milieu tombe entre la première semaine et celle du test',
    }),
  progression: z.strictObject({
    seances_pour_monter: entierPositif,
    seances_pour_descendre: entierPositif,
    reps_en_reserve: entierPositif,
  }),
  sauvegarde: z.strictObject({ rappel_jours: entierPositif }),
  minuteur: z.strictObject({ preparation_s: entierPositifOuNul, interpretation: drapeau }),
  moments: z.array(moment).length(3),
  soins: z.array(soin),
  exercices: z.record(identifiant, exercice),
});

// ---------- Contrôles croisés ----------

export const programmeSchema = programmeBrutSchema.superRefine((p, ctx) => {
  const signaler = (path: (string | number)[], message: string) =>
    ctx.addIssue({ code: 'custom', path, message });
  const places = { A: new Set<string>(), B: new Set<string>() };
  const categories = new Set<string>();
  let seances = 0;
  const placer = (ici: (string | number)[], exercices: Categorie['exercices']) => {
    for (const lettre of LETTRES)
      for (const id of Array.isArray(exercices) ? exercices : exercices[lettre]) {
        if (!p.exercices[id]) signaler([...ici, 'exercices'], `exercice inconnu : « ${id} »`);
        if (places[lettre].has(id))
          signaler([...ici, 'exercices'], `« ${id} » apparaît deux fois le jour ${lettre}`);
        places[lettre].add(id);
      }
  };

  p.moments.forEach((m, i) =>
    m.categories.forEach((c, j) => {
      const ici = ['moments', i, 'categories', j];
      if (categories.has(c.id)) signaler([...ici, 'id'], `catégorie « ${c.id} » en double`);
      categories.add(c.id);
      if (c.seance) {
        seances++;
        if (Array.isArray(c.exercices))
          signaler([...ici, 'exercices'], 'la catégorie de la séance distingue A et B');
      }
      if (c.des && c.des < p.debut)
        signaler([...ici, 'des'], `date avant le début du programme (${p.debut})`);
      if (c.minuteur?.travail_s === 'cible')
        signaler([...ici, 'minuteur'], '« cible » ne vaut que pour un exercice');
      placer(ici, c.exercices);
    }),
  );
  p.soins.forEach((f, i) => placer(['soins', i], f.exercices));
  if (seances !== 1)
    signaler(['moments'], `une seule catégorie porte « seance » (trouvé : ${seances})`);
  for (const id of Object.keys(p.exercices))
    if (!places.A.has(id) && !places.B.has(id))
      signaler(['exercices', id], 'exercice cité nulle part');
});

export type Programme = z.infer<typeof programmeSchema>;
export type Exercice = Programme['exercices'][string];
export type NiveauDExercice = z.infer<typeof niveau>;
export type ReglageDeMinuteur = z.infer<typeof minuteur>;
export type Moment = Programme['moments'][number];
export type Categorie = Moment['categories'][number];
export type Soin = Programme['soins'][number];
