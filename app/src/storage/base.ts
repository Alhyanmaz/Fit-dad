import Dexie, { type Table } from 'dexie';
import type { DateIso } from '../domain/dates';
import type { EtatDeNiveau } from '../domain/progression';
import { estVide, type Jour } from '../domain/seance';

/**
 * Enregistrement sur le téléphone (docs/SPEC.md §6.2) : IndexedDB par Dexie, base `fit-dad-v2`.
 * Les données de la v1 (`localStorage`, clés `suivi_app_`) ne sont ni lues, ni écrites, ni effacées.
 */

/** Réglage d'un minuteur changé par José ; `travail_s` absent quand il suit la tenue visée. */
export interface MinuteurRegle {
  travail_s?: number | undefined;
  repos_s: number;
  tours: number;
}

export interface Options {
  /** Noms donnés aux exercices de pied. */
  noms: Record<string, string>;
  minuteurs: Record<string, MinuteurRegle>;
  dernier_export: DateIso | null;
}

export const optionsVides = (): Options => ({ noms: {}, minuteurs: {}, dernier_export: null });

/** Une entrée de la v2 d'octobre, gardée telle quelle. */
export type EntreeDOctobre = Record<string, unknown>;

export interface Donnees {
  jours: Jour[];
  niveaux: EtatDeNiveau[];
  options: Options;
  octobre: { journal: EntreeDOctobre[]; reglages: EntreeDOctobre[] };
}

export class Base extends Dexie {
  /** Saisies de la v2 d'octobre : gardées et exportées, plus jamais affichées (26/12/2026). */
  journal!: Table<EntreeDOctobre, string>;
  reglages!: Table<EntreeDOctobre, string>;
  jours!: Table<Jour, DateIso>;
  niveaux!: Table<EtatDeNiveau, string>;
  options!: Table<Options & { cle: 'options' }, string>;
  /** Copie de tout, faite juste avant un import, pour pouvoir l'annuler. */
  instantanes!: Table<{ cle: 'avant_import'; donnees: Donnees }, string>;

  constructor(nom = 'fit-dad-v2') {
    super(nom);
    this.version(1).stores({ journal: 'date', reglages: 'cle' });
    this.version(2).stores({
      jours: 'date',
      niveaux: 'exercice',
      options: 'cle',
      instantanes: 'cle',
    });
  }
}

export async function lireOptions(base: Base): Promise<Options> {
  const lu = await base.options.get('options');
  const vide = optionsVides();
  return lu ? { noms: lu.noms, minuteurs: lu.minuteurs, dernier_export: lu.dernier_export } : vide;
}

export async function ecrireOptions(base: Base, options: Options): Promise<void> {
  await base.options.put({ cle: 'options', ...options });
}

/** Un jour redevenu vide (tout décoché) est retiré. */
export async function ecrireJour(base: Base, jour: Jour): Promise<void> {
  if (estVide(jour)) await base.jours.delete(jour.date);
  else await base.jours.put(jour);
}

export async function toutLire(base: Base): Promise<Donnees> {
  return base.transaction(
    'r',
    [base.jours, base.niveaux, base.options, base.journal, base.reglages],
    async () => ({
      jours: await base.jours.orderBy('date').toArray(),
      niveaux: await base.niveaux.toArray(),
      options: await lireOptions(base),
      octobre: {
        journal: await base.journal.toArray(),
        reglages: await base.reglages.toArray(),
      },
    }),
  );
}

async function ecrireTout(base: Base, donnees: Donnees): Promise<void> {
  await Promise.all([base.jours.clear(), base.niveaux.clear()]);
  await base.jours.bulkPut(donnees.jours);
  await base.niveaux.bulkPut(donnees.niveaux);
  await ecrireOptions(base, donnees.options);
  // Octobre s'ajoute sans rien effacer : une sauvegarde faite ailleurs peut ne pas l'avoir.
  await base.journal.bulkPut(donnees.octobre.journal);
  await base.reglages.bulkPut(donnees.octobre.reglages);
}

/** Remplace tout par la sauvegarde ; en cas d'échec, rien ne change. L'état d'avant est gardé. */
export async function importer(base: Base, donnees: Donnees): Promise<void> {
  const avant = await toutLire(base);
  await base.transaction('rw', base.tables, async () => {
    await base.instantanes.put({ cle: 'avant_import', donnees: avant });
    await ecrireTout(base, donnees);
  });
}

export async function peutAnnulerLImport(base: Base): Promise<boolean> {
  return (await base.instantanes.count()) > 0;
}

export async function annulerLImport(base: Base): Promise<void> {
  await base.transaction('rw', base.tables, async () => {
    const instantane = await base.instantanes.get('avant_import');
    if (!instantane) return;
    await ecrireTout(base, instantane.donnees);
    await base.instantanes.delete('avant_import');
  });
}

/** Demande au navigateur de ne pas effacer la base quand la place manque. */
export async function demanderLaPersistance(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
