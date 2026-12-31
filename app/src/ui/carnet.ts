import { useEffect, useMemo, useState } from 'react';
import type { Programme } from '../data/schema';
import type { Fiche } from '../domain/blessures';
import type { DateIso } from '../domain/dates';
import type { TestDeCycle } from '../domain/jeu';
import type { Remarque } from '../domain/remarques';
import { niveauDeDepart, type EtatDeNiveau } from '../domain/progression';
import { jourVide, type Jour } from '../domain/seance';
import { enReps } from '../domain/series';
import {
  annulerLImport,
  Base,
  demanderLaPersistance,
  ecrireJour,
  ecrireOptions,
  importer,
  optionsVides,
  peutAnnulerLImport,
  toutLire,
  type Donnees,
  type Options,
} from '../storage/base';

/**
 * Le carnet en mémoire, copie de la base du téléphone : tout est lu à l'ouverture, et chaque
 * changement est écrit aussitôt.
 */
export interface Carnet {
  jours: Jour[];
  /** Tests de fin de cycle, commencés ou finis. */
  tests: TestDeCycle[];
  /** Fiches de blessure écrites par José ; une zone du programme sans fiche n'y est pas. */
  blessures: Fiche[];
  /** Changements que José voudrait dans l'appli. */
  remarques: Remarque[];
  options: Options;
  /** Un import peut encore être annulé. */
  annulable: boolean;
  jour: (date: DateIso) => Jour;
  niveau: (exercice: string) => EtatDeNiveau;
  modifierJour: (jour: Jour) => void;
  modifierNiveau: (etat: EtatDeNiveau) => void;
  modifierTest: (test: TestDeCycle) => void;
  modifierFiche: (fiche: Fiche) => void;
  supprimerFiche: (id: string) => void;
  modifierRemarque: (remarque: Remarque) => void;
  supprimerRemarque: (id: number) => void;
  modifierOptions: (options: Options) => void;
  /** Tout ce qui est enregistré, octobre compris, pour l'export. */
  lireTout: () => Promise<Donnees>;
  importer: (donnees: Donnees) => Promise<void>;
  annulerLImport: () => Promise<void>;
}

const base = new Base();

export type ChargeDuCarnet =
  { etat: 'charge' } | { etat: 'erreur'; message: string } | { etat: 'pret'; carnet: Carnet };

export function useCarnet(programme: Programme | null): ChargeDuCarnet {
  const [donnees, setDonnees] = useState<Omit<Donnees, 'octobre'> | null>(null);
  const [annulable, setAnnulable] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const signaler = (e: unknown) => setErreur(e instanceof Error ? e.message : String(e));
  const relire = async () => {
    setDonnees(await toutLire(base));
    setAnnulable(await peutAnnulerLImport(base));
  };

  useEffect(() => {
    void demanderLaPersistance();
    Promise.all([toutLire(base), peutAnnulerLImport(base)]).then(
      ([lu, peut]) => {
        setDonnees(lu);
        setAnnulable(peut);
      },
      (e: unknown) => setErreur(e instanceof Error ? e.message : String(e)),
    );
  }, []);

  const jours = useMemo(
    () => (programme && donnees ? enReps(programme, donnees.jours) : []),
    [programme, donnees],
  );

  if (erreur) return { etat: 'erreur', message: erreur };
  if (!donnees || !programme) return { etat: 'charge' };

  const { niveaux, tests, blessures, remarques } = donnees;
  const options = { ...optionsVides(), ...donnees.options };
  return {
    etat: 'pret',
    carnet: {
      jours,
      tests,
      blessures,
      remarques,
      options,
      annulable,
      jour: (date) => jours.find((j) => j.date === date) ?? jourVide(date),
      niveau: (exercice) =>
        niveaux.find((n) => n.exercice === exercice) ?? niveauDeDepart(programme, exercice),
      modifierJour: (jour) => {
        setDonnees(
          (d) => d && { ...d, jours: [...d.jours.filter((j) => j.date !== jour.date), jour] },
        );
        ecrireJour(base, jour).catch(signaler);
      },
      modifierNiveau: (etat) => {
        setDonnees(
          (d) =>
            d && {
              ...d,
              niveaux: [...d.niveaux.filter((n) => n.exercice !== etat.exercice), etat],
            },
        );
        base.niveaux.put(etat).catch(signaler);
      },
      modifierTest: (test) => {
        setDonnees(
          (d) => d && { ...d, tests: [...d.tests.filter((t) => t.cycle !== test.cycle), test] },
        );
        base.tests.put(test).catch(signaler);
      },
      modifierFiche: (fiche) => {
        setDonnees(
          (d) => d && { ...d, blessures: [...d.blessures.filter((f) => f.id !== fiche.id), fiche] },
        );
        base.blessures.put(fiche).catch(signaler);
      },
      supprimerFiche: (id) => {
        setDonnees((d) => d && { ...d, blessures: d.blessures.filter((f) => f.id !== id) });
        base.blessures.delete(id).catch(signaler);
      },
      modifierRemarque: (remarque) => {
        setDonnees(
          (d) =>
            d && {
              ...d,
              remarques: [...d.remarques.filter((r) => r.id !== remarque.id), remarque],
            },
        );
        base.remarques.put(remarque).catch(signaler);
      },
      supprimerRemarque: (id) => {
        setDonnees((d) => d && { ...d, remarques: d.remarques.filter((r) => r.id !== id) });
        base.remarques.delete(id).catch(signaler);
      },
      modifierOptions: (nouvelles) => {
        setDonnees((d) => d && { ...d, options: nouvelles });
        ecrireOptions(base, nouvelles).catch(signaler);
      },
      lireTout: () => toutLire(base),
      importer: async (recues) => {
        await importer(base, recues);
        await relire();
      },
      annulerLImport: async () => {
        await annulerLImport(base);
        await relire();
      },
    },
  };
}
