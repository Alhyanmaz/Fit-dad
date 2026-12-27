import { expect, it } from 'vitest';
import { dateCourte, dateLongue } from './libelles';

it('le premier du mois s’écrit « 1er »', () => {
  expect(dateLongue('2027-01-01')).toBe('Vendredi 1er janvier');
  expect(dateCourte('2027-02-01')).toBe('1er février');
  expect(dateCourte('2027-02-11')).toBe('11 février');
  expect(dateCourte('2027-02-21')).toBe('21 février');
});
