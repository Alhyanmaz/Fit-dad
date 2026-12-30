import type { DateIso } from './dates';

/** Un changement que José voudrait dans l'appli, noté là où il y pense. */
export interface Remarque {
  id: number;
  le: DateIso;
  /** L'écran affiché quand José l'a écrite. */
  ecran: string;
  texte: string;
}

export const nouvelId = (remarques: readonly Remarque[]): number =>
  Math.max(0, ...remarques.map((r) => r.id)) + 1;

/** De la plus ancienne à la plus récente, sans les vides. */
export const remarquesACopier = (remarques: readonly Remarque[]): Remarque[] =>
  remarques
    .map((r) => ({ ...r, texte: r.texte.trim() }))
    .filter((r) => r.texte !== '')
    .sort((a, b) => a.id - b.id);
