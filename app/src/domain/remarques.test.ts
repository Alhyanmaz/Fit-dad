import { describe, expect, it } from 'vitest';
import { nouvelId, remarquesACopier, type Remarque } from './remarques';

const remarque = (id: number, texte: string): Remarque => ({
  id,
  le: '2027-01-04',
  ecran: 'Séance',
  texte,
});

describe('changements souhaités', () => {
  it('chaque remarque a son numéro, jamais repris à une autre', () => {
    expect(nouvelId([])).toBe(1);
    expect(nouvelId([remarque(1, 'a'), remarque(4, 'b')])).toBe(5);
  });

  it('se copient dans l’ordre, sans les vides', () => {
    const liste = [remarque(3, ' Deuxième '), remarque(2, '  '), remarque(1, 'Première')];
    expect(remarquesACopier(liste).map((r) => r.texte)).toEqual(['Première', 'Deuxième']);
  });
});
