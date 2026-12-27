import { expect, it } from 'vitest';
import { dateCourte, dateLongue, insecable } from './libelles';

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
