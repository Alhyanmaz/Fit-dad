import { describe, expect, it } from 'vitest';
import { ajouterJours, type DateIso } from './dates';
import { jour, programme, saisie } from './essais';
import {
  analyser,
  changerDeNiveau,
  ciblesDuJour,
  demanderLaQualite,
  garderLeNiveau,
  niveauDeDepart,
  nomDuNiveau,
} from './progression';
import type { Jour, Qualite } from './seance';

/** Des séances de goblet squat (15 à 25, 20 kg), un jour sur deux à partir du 04/01/2027. */
const seances = (
  id: string,
  liste: { v: (number | null)[]; q?: Qualite; niveau?: number }[],
  debut: DateIso = '2027-01-04',
  pas = 2,
): Jour[] =>
  liste.map(({ v, q, niveau }, i) =>
    jour(ajouterJours(debut, i * pas), {
      [id]: saisie(v, { qualite: q ?? null, niveau: niveau ?? 0 }),
    }),
  );
const haut = { v: [25, 25], q: 'propre' as const };
const goblet = niveauDeDepart(programme, 'goblet_squat');

describe('monter : haut de la fourchette, 3 séances de suite, propre', () => {
  it('2 séances : rien ; la 3e : 24 kg proposés', () => {
    const jours = seances('goblet_squat', [haut, haut, haut]);
    expect(analyser(programme, goblet, jours, '2027-01-06')).toMatchObject({
      hauts: 2,
      proposition: null,
    });
    expect(analyser(programme, goblet, jours, '2027-01-08').proposition).toEqual({
      sens: 'monter',
      vers: 1,
    });
  });

  it('les absences sont exclues du calcul', () => {
    const jours = [...seances('goblet_squat', [haut, haut]), jour('2027-01-20')];
    jours.push(...seances('goblet_squat', [haut], '2027-01-25'));
    expect(analyser(programme, goblet, jours, '2027-01-25').proposition?.sens).toBe('monter');
  });

  it('un seul tour en haut, ou un tour non noté, casse la série', () => {
    const jours = seances('goblet_squat', [haut, { v: [25, 24], q: 'propre' }, haut]);
    expect(analyser(programme, goblet, jours, '2027-01-31').hauts).toBe(1);
    const incomplet = seances('goblet_squat', [haut, haut, { v: [25, null], q: 'propre' }]);
    expect(analyser(programme, goblet, incomplet, '2027-01-31').hauts).toBe(0);
  });

  it('maintenir : haut atteint mais à l’échec, ou qualité non précisée', () => {
    for (const q of ['echec', undefined] as const) {
      const jours = seances('goblet_squat', [haut, haut, { v: [25, 25], ...(q ? { q } : {}) }]);
      expect(analyser(programme, goblet, jours, '2027-01-31')).toMatchObject({
        hauts: 0,
        proposition: null,
      });
    }
  });

  it('au dernier niveau : plafond, sans proposition', () => {
    const jours = seances('goblet_squat', Array(3).fill({ v: [25, 25], niveau: 2 }));
    const etat = { ...goblet, niveau: 2 };
    expect(analyser(programme, etat, jours, '2027-01-31')).toMatchObject({
      plafond: true,
      proposition: null,
    });
  });
});

describe('redescendre : bas de la fourchette manqué 2 séances de suite', () => {
  const etat = changerDeNiveau(goblet, 1, '2027-01-04');

  it('une séance : rien ; deux : retour à 20 kg proposé', () => {
    const jours = seances('goblet_squat', [
      { v: [15, 14], niveau: 1 },
      { v: [14, 13], niveau: 1 },
    ]);
    expect(analyser(programme, etat, jours, '2027-01-04').proposition).toBeNull();
    expect(analyser(programme, etat, jours, '2027-01-06').proposition).toEqual({
      sens: 'descendre',
      vers: 0,
    });
  });

  it('au premier niveau, il n’y a pas de cran en dessous', () => {
    const jours = seances('goblet_squat', [{ v: [10, 9] }, { v: [10, 9] }]);
    expect(analyser(programme, goblet, jours, '2027-01-31').proposition).toBeNull();
  });
});

describe('José valide d’un geste', () => {
  const jours = seances('goblet_squat', [haut, haut, haut]);

  it('monter : le niveau change, le compte repart de zéro, la cible repart du bas', () => {
    const etat = changerDeNiveau(goblet, 1, '2027-01-08');
    expect(analyser(programme, etat, jours, '2027-01-08')).toMatchObject({
      hauts: 0,
      proposition: null,
    });
    expect(ciblesDuJour(programme, 'goblet_squat', 1, jours, '2027-01-10').valeurs).toEqual([
      15, 15,
    ]);
  });

  it('garder : 3 nouvelles séances avant une autre proposition', () => {
    const etat = garderLeNiveau(goblet, '2027-01-08');
    expect(analyser(programme, etat, jours, '2027-01-08').proposition).toBeNull();
    const suite = [...jours, ...seances('goblet_squat', [haut, haut, haut], '2027-01-11')];
    expect(analyser(programme, etat, suite, '2027-01-13').proposition).toBeNull();
    expect(analyser(programme, etat, suite, '2027-01-15').proposition?.sens).toBe('monter');
  });
});

describe('essai avant le 04/01/2027', () => {
  const essai = seances('goblet_squat', [haut, haut, haut], '2026-12-31', 1);

  it('il propose pendant l’essai, mais ne compte plus à partir du 04/01', () => {
    expect(analyser(programme, goblet, essai, '2027-01-02').proposition?.sens).toBe('monter');
    expect(analyser(programme, goblet, essai, '2027-01-04').hauts).toBe(0);
  });

  it('« garder » vaut aussi pendant l’essai', () => {
    const etat = garderLeNiveau(goblet, '2027-01-02');
    expect(analyser(programme, etat, essai, '2027-01-02').proposition).toBeNull();
  });
});

describe('swing : une série à la fois, 4 semaines au moins par niveau', () => {
  const swing = niveauDeDepart(programme, 'swing');
  const cinq = { v: [10, 10, 10, 10, 10], q: 'propre' as const };
  const jours = seances('swing', Array(35).fill(cinq), '2027-01-04', 1);

  it('3 séances propres : pas avant le 01/02, puis une série à 24 kg', () => {
    expect(analyser(programme, swing, jours, '2027-01-07')).toMatchObject({
      proposition: null,
      pas_avant: '2027-02-01',
    });
    expect(analyser(programme, swing, jours, '2027-01-31').proposition).toBeNull();
    expect(analyser(programme, swing, jours, '2027-02-01').proposition).toEqual({
      sens: 'monter',
      vers: 1,
    });
    expect(nomDuNiveau(programme.exercices.swing?.niveaux?.[1])).toBe('4 × 20 kg, 1 × 24 kg');
  });

  it('la qualité n’est demandée que dans la dernière semaine du niveau', () => {
    const s = saisie(cinq.v);
    expect(demanderLaQualite(programme, swing, s, '2027-01-10')).toBe(false);
    expect(demanderLaQualite(programme, swing, s, '2027-01-25')).toBe(true);
    expect(demanderLaQualite(programme, swing, s, '2027-02-10')).toBe(true);
  });
});

describe('qualité et cibles', () => {
  it('la qualité est demandée en haut de la fourchette seulement, s’il y a un niveau au-dessus', () => {
    const demande = (v: number[], niveau = 0) =>
      demanderLaQualite(programme, goblet, saisie(v, { niveau }), '2027-01-04');
    expect([demande([25, 24]), demande([25, 25]), demande([25, 25], 2)]).toEqual([
      false,
      true,
      false,
    ]);
  });

  it('exercices en temps : même logique, avec les secondes', () => {
    const hang = niveauDeDepart(programme, 'hang');
    const jours = seances('hang', Array(3).fill({ v: [80, null], q: 'propre' }), '2027-01-04', 1);
    expect(analyser(programme, hang, jours, '2027-01-06').proposition?.sens).toBe('monter');
  });

  it('cibles : le départ, puis les valeurs de la dernière séance au même niveau', () => {
    const jours = seances('hang', [{ v: [65, 50] }]);
    expect(ciblesDuJour(programme, 'hang', 0, [], '2027-01-04').valeurs).toEqual([60, null]);
    expect(ciblesDuJour(programme, 'hang', 0, jours, '2027-01-05')).toEqual({
      valeurs: [65, 50],
      tenue_s: null,
      derniere: '2027-01-04',
    });
    expect(ciblesDuJour(programme, 'reverse_table_top', 0, [], '2027-01-04')).toEqual({
      valeurs: [5, 5],
      tenue_s: 10,
      derniere: null,
    });
  });
});
