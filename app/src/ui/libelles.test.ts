import { expect, it } from 'vitest';
import type { Exercice } from '../data/schema';
import { programme } from '../domain/essais';
import {
  dateCourte,
  dateLongue,
  dosage,
  dosageDuSoin,
  insecable,
  texteDesRemarques,
  valeursTexte,
} from './libelles';

const exercice = (id: string): Exercice => {
  const ex = programme.exercices[id];
  if (!ex) throw new Error(id);
  return ex;
};

it('le premier du mois s’écrit « 1er »', () => {
  expect(dateLongue('2027-01-01')).toBe('Vendredi 1er janvier');
  expect(dateCourte('2027-02-01')).toBe('1er février');
  expect(dateCourte('2027-02-11')).toBe('11 février');
  expect(dateCourte('2027-02-21')).toBe('21 février');
});

it('la ponctuation haute reste collée au mot d’avant', () => {
  expect(insecable("dans l'ordre ; au plus 60 s : fini")).toBe(
    "dans l'ordre\u00a0; au plus 60 s\u00a0: fini",
  );
});

it('dosage d’un soin : séries et reps en toutes lettres', () => {
  expect(dosageDuSoin(exercice('mollet'), 0)).toBe('3 séries × 8 à 15 reps');
  expect(dosageDuSoin(exercice('mollet'), 2)).toBe('3 séries × 8 à 15 reps par pied');
  expect(dosageDuSoin(exercice('chin_tuck'), 0)).toBe('2 séries × 10 reps');
  expect(dosageDuSoin(exercice('doorway'), 0)).toBe('2 séries × 30 s');
  expect(dosageDuSoin(exercice('poignet_inclinaison'), 0)).toBe('2 séries × 10 reps');
  expect(dosageDuSoin(exercice('pouce_iso'), 0)).toBe('5 séries × 1 rep de 20 s, 60 s de repos');
  expect(dosage(exercice('ring_rows'), 0)).toBe('10 à 20 reps');
});

it('valeurs notées : pied gauche et pied droit séparés', () => {
  const texte = (id: string, niveau: number, valeurs: (number | null)[]) =>
    valeursTexte(exercice(id), { niveau, valeurs, tenue_s: null });
  expect(texte('eversion', 0, [14, 13, 12, 12, 12, 11])).toBe(
    'gauche 14 · 13 · 12, droit 12 · 12 · 11',
  );
  expect(texte('eversion', 0, [14, 13, 12, null, null, null])).toBe('gauche 14 · 13 · 12');
  expect(texte('ring_rows', 0, [12, 11])).toBe('12 · 11');
  expect(texte('hang', 0, [60, null])).toBe('60 s');
});

it('une série en plus s’écrit à part', () => {
  const s = { niveau: 0, valeurs: [12, 11], tenue_s: null };
  expect(valeursTexte(exercice('ring_rows'), { ...s, en_plus: [9, 8] })).toBe(
    '12 · 11, en plus 9 · 8',
  );
  const pieds = { ...s, valeurs: [12, 12, 12, 11, 11, 11], en_plus: [10, 9, 8, null] };
  expect(valeursTexte(exercice('eversion'), pieds)).toBe(
    'gauche 12 · 12 · 12, droit 11 · 11 · 11, en plus gauche 10 · 8, droit 9',
  );
  expect(valeursTexte(exercice('hang'), { ...s, en_plus: [40] })).toBe('12 · 11 s, en plus 40 s');
});

it('remarques copiées : une par ligne, avec l’écran et la date, et rien d’autre', () => {
  expect(
    texteDesRemarques([
      { id: 2, le: '2027-01-05', ecran: 'Blessures', texte: 'Deux\nlignes' },
      { id: 1, le: '2027-01-04', ecran: 'Séance', texte: 'Timer plus gros' },
    ]),
  ).toBe(
    'Changements souhaités dans Fit-dad :\n\n' +
      '1. Séance, 4 janvier : Timer plus gros\n' +
      '2. Blessures, 5 janvier : Deux\nlignes',
  );
});
