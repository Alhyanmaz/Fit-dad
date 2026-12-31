import { z } from 'zod';
import type { Programme } from '../data/schema';
import { COTES } from '../domain/blessures';
import { joursEntre, type DateIso } from '../domain/dates';
import { lettreFaite, type Jour } from '../domain/seance';
import type { Donnees } from './base';

/**
 * Sauvegarde par fichier (docs/SPEC.md §6.3) : tout ce qui est sur le téléphone, dans un fichier
 * JSON lisible. L'import vérifie le fichier entier avant de toucher à quoi que ce soit.
 */

export const VERSION_DU_FICHIER = 2;

export const nomDuFichier = (date: DateIso): string => `fit-dad-sauvegarde-${date}.json`;

export const contenuDuFichier = (donnees: Donnees, exporte_le: string): string =>
  JSON.stringify(
    { app: 'fit-dad', version_format: VERSION_DU_FICHIER, exporte_le, donnees },
    null,
    1,
  );

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date attendue au format AAAA-MM-JJ');
const nombre = z.number().int().nonnegative();
const entreeDOctobre = z.record(z.string(), z.unknown());

const saisie = z.object({
  valeurs: z.array(nombre.nullable()).max(20),
  prevues: z.array(nombre.nullable()).max(20).optional(),
  en_plus: z.array(nombre.nullable()).max(20).optional(),
  fait: z.boolean(),
  niveau: nombre,
  variante: z.string().nullable(),
  qualite: z.enum(['propre', 'echec']).nullable(),
  tenue_s: nombre.nullable(),
  nom: z.string().nullable(),
});

const fichier = z.object({
  exporte_le: z.string(),
  donnees: z.object({
    jours: z.array(
      z.object({
        date,
        off: z.boolean().nullable(),
        lettre: z.enum(['A', 'B']).nullable(),
        saisies: z.record(z.string(), saisie),
      }),
    ),
    niveaux: z.array(
      z.object({ exercice: z.string(), niveau: nombre, depuis: date, compte_depuis: date }),
    ),
    // Absents des sauvegardes faites avant le 27/12/2026.
    tests: z
      .array(
        z.object({
          cycle: z.number().int().positive(),
          maxis: z.record(
            z.string(),
            z.object({ valeur: nombre, variante: z.string().nullable() }),
          ),
          fini_le: date.nullable(),
        }),
      )
      .default([]),
    // Absentes des sauvegardes faites avant le 30/12/2026.
    blessures: z
      .array(
        z.object({
          id: z.string(),
          nom: z.string(),
          cote: z.enum(COTES).nullable(),
          depuis: date.nullable(),
          avis: z.string(),
          guerie_le: date.nullable(),
          ajout: z
            .object({
              zone: z.string(),
              exercices: z.array(z.object({ nom: z.string(), dosage: z.string() })),
            })
            .nullable(),
        }),
      )
      .default([]),
    remarques: z
      .array(z.object({ id: nombre, le: date, ecran: z.string(), texte: z.string() }))
      .default([]),
    options: z.object({
      noms: z.record(z.string(), z.string()),
      minuteurs: z.record(
        z.string(),
        z.object({
          travail_s: z.number().int().positive().optional(),
          repos_s: nombre,
          tours: z.number().int().positive(),
        }),
      ),
      dernier_export: date.nullable(),
      etape_vue: z.number().int().positive().default(1),
    }),
    octobre: z.object({
      journal: z.array(entreeDOctobre.and(z.object({ date: z.string() }))),
      reglages: z.array(entreeDOctobre.and(z.object({ cle: z.string() }))),
    }),
  }),
});

export interface Apercu {
  exporte_le: string;
  jours: number;
  seances: number;
  du: DateIso | null;
  au: DateIso | null;
}

export type LectureDuFichier =
  { ok: true; donnees: Donnees; apercu: Apercu } | { ok: false; erreur: string };

const echec = (erreur: string): LectureDuFichier => ({ ok: false, erreur });

/** Lit et vérifie un fichier de sauvegarde, et dit ce qu'il contient. */
export function lireLeFichier(programme: Programme, texte: string): LectureDuFichier {
  let brut: unknown;
  try {
    brut = JSON.parse(texte);
  } catch {
    return echec("Ce fichier n'est pas une sauvegarde : son contenu est illisible.");
  }
  const entete = z
    .object({ app: z.string(), version_format: z.number().optional() })
    .safeParse(brut);
  if (entete.success && entete.data.app === 'suivi-entrainement')
    return echec("C'est une sauvegarde de la v1 : la v2 ne la lit pas.");
  if (!entete.success || entete.data.app !== 'fit-dad')
    return echec('Ce fichier ne vient pas de Fit-dad.');
  if (entete.data.version_format !== VERSION_DU_FICHIER)
    return echec(`Format de sauvegarde non reconnu (${entete.data.version_format ?? 'absent'}).`);
  const lu = fichier.safeParse(brut);
  if (!lu.success) {
    const premiere = lu.error.issues[0];
    return echec(
      `Sauvegarde abîmée : ${premiere?.path.map(String).join(' › ') ?? ''}, ${premiere?.message ?? ''}`,
    );
  }
  const { donnees, exporte_le } = lu.data;
  const dates = donnees.jours.map((j) => j.date).sort();
  return {
    ok: true,
    donnees,
    apercu: {
      exporte_le,
      jours: donnees.jours.length,
      seances: donnees.jours.filter((j) => lettreFaite(programme, j) !== null).length,
      du: dates[0] ?? null,
      au: dates.at(-1) ?? null,
    },
  };
}

/** Jours depuis la dernière sauvegarde, ou depuis le premier jour noté ; null si rien à sauver. */
export function joursSansSauvegarde(
  jours: readonly Jour[],
  dernierExport: DateIso | null,
  date: DateIso,
): number | null {
  const premier = jours.map((j) => j.date).sort()[0];
  if (!premier) return null;
  return joursEntre(dernierExport ?? premier, date);
}
