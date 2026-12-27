import { lireProgramme, programmeBrut } from '../data/programme';
import type { DateIso } from './dates';
import { jourVide, type Jour, type Saisie } from './seance';

/** Aides des tests du domaine : le programme lu, des jours et des saisies. */

const lecture = lireProgramme(programmeBrut);
if (!lecture.ok) throw new Error(lecture.erreurs.join('\n'));
export const programme = lecture.programme;

export const saisie = (valeurs: (number | null)[], modif: Partial<Saisie> = {}): Saisie => ({
  valeurs,
  fait: true,
  niveau: 0,
  variante: null,
  qualite: null,
  tenue_s: null,
  nom: null,
  ...modif,
});

export const jour = (
  date: DateIso,
  saisies: Record<string, Saisie> = {},
  modif: Partial<Jour> = {},
): Jour => ({ ...jourVide(date), saisies, ...modif });

/** Une séance A ou B faite : un exercice de force suffit. */
export const seance = (date: DateIso, lettre: 'A' | 'B'): Jour =>
  jour(date, lettre === 'A' ? { ring_rows: saisie([12, 11]) } : { pull_up: saisie([5, 4]) });
