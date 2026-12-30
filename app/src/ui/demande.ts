import type { Programme, ReglageDeMinuteur } from '../data/schema';
import type { Options } from '../storage/base';
import { reglageDOrigine } from './libelles';
import type { DemandeDeMinuteur } from './Minuteur';

/** Ce qu'un exercice ou une catégorie demande au minuteur, avec le réglage gardé par José. */
export function demandeDeMinuteur(
  programme: Programme,
  options: Options,
  {
    cle,
    titre,
    minuteur,
    cible_s = 0,
    noms = null,
  }: {
    cle: string;
    titre: string;
    minuteur: ReglageDeMinuteur;
    cible_s?: number;
    noms?: string[] | null;
  },
): DemandeDeMinuteur {
  const origine = reglageDOrigine(minuteur, cible_s);
  const garde = options.minuteurs[cle];
  return {
    cle,
    titre,
    origine,
    reglage: garde ? { ...garde, travail_s: garde.travail_s ?? origine.travail_s } : origine,
    noms: noms ?? minuteur.noms ?? [],
    emom: minuteur.emom ?? false,
    muet: minuteur.muet ?? false,
    preparation_s: programme.minuteur.preparation_s,
  };
}
