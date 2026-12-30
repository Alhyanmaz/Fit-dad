import { describe, expect, it } from 'vitest';
import { coutDuNiveau, ETAPES, FORCES, QUETES } from '../data/jeu';
import { soinsDe } from './blessures';
import { jour, programme, saisie, seance } from './essais';
import {
  bilanDXp,
  exploits,
  forces,
  niveauDuTotal,
  position,
  quetesDuJour,
  type TestDeCycle,
} from './jeu';
import { niveauDeDepart } from './progression';

const test = (cycle: number, fini_le: string | null = '2027-02-06'): TestDeCycle => ({
  cycle,
  maxis: { ring_rows: { valeur: 22, variante: 'Pieds au sol' } },
  fini_le,
});
const tests = (n: number) => Array.from({ length: n }, (_, i) => test(i + 1));

describe('les données du jeu suivent le programme', () => {
  it('chaque catégorie du programme est dans une seule quête, au bon moment', () => {
    for (const moment of programme.moments)
      expect(QUETES.filter((q) => q.moment === moment.id).flatMap((q) => q.categories)).toEqual(
        moment.categories.map((c) => c.id),
      );
  });

  it('les forces réunissent tous les exercices de la séance qui ont plusieurs niveaux', () => {
    const soins = soinsDe(programme);
    const aNiveaux = Object.entries(programme.exercices)
      .filter(([id, ex]) => !soins.has(id) && (ex.niveaux?.length ?? 0) > 1)
      .map(([id]) => id);
    expect(FORCES.flatMap((f) => f.exercices).sort()).toEqual(aNiveaux.sort());
  });

  it('vingt étapes, deux par cycle', () => {
    expect(ETAPES).toHaveLength(20);
  });
});

describe('étape de l’avatar (docs/SPEC.md §5)', () => {
  const etape = (date: string, faits: TestDeCycle[] = []) => position(programme, faits, date).etape;

  it('pendant l’essai : l’étape 1, et la première évolution annoncée', () => {
    expect(position(programme, [], '2026-12-31')).toEqual({
      cycle: 0,
      semaine: 0,
      etape: 1,
      testDu: null,
      prochaine: { le: '2027-01-18', apresTest: false },
    });
  });

  it('change au début de la 3e semaine du cycle', () => {
    expect(etape('2027-01-04')).toBe(1);
    expect(etape('2027-01-17')).toBe(1);
    expect(etape('2027-01-18')).toBe(2);
    expect(etape('2027-02-06')).toBe(2);
  });

  it('change à l’issue du test, dès qu’il est terminé', () => {
    expect(position(programme, [], '2027-02-01')).toMatchObject({ semaine: 5, testDu: 1 });
    expect(etape('2027-02-06', [test(1, null)])).toBe(2);
    expect(etape('2027-02-06', tests(1))).toBe(3);
    expect(position(programme, tests(1), '2027-02-08')).toMatchObject({
      cycle: 2,
      semaine: 1,
      etape: 3,
      testDu: null,
      prochaine: { le: '2027-02-22', apresTest: false },
    });
  });

  it('attend un test en retard, puis rattrape le calendrier', () => {
    expect(position(programme, [], '2027-02-24')).toMatchObject({ etape: 2, testDu: 1 });
    expect(etape('2027-02-24', tests(1))).toBe(4);
  });

  it('annonce le test, puis la mi-cycle suivante', () => {
    const prochaine = (date: string, faits: TestDeCycle[]) =>
      position(programme, faits, date).prochaine;
    expect(prochaine('2027-01-20', [])).toEqual({ le: '2027-02-01', apresTest: true });
    expect(prochaine('2027-02-02', [])).toBeNull();
    expect(prochaine('2027-02-06', tests(1))).toEqual({ le: '2027-02-22', apresTest: false });
  });

  it('les saisons tombent aux dates prévues, et la dernière étape dure', () => {
    const saison = (date: string, n: number) => ETAPES[etape(date, tests(n)) - 1]?.saison;
    expect(saison('2027-03-14', 1)).toBe('hiver');
    expect(saison('2027-03-15', 2)).toBe('printemps');
    expect(saison('2027-06-28', 5)).toBe('ete');
    expect(saison('2027-09-06', 7)).toBe('automne');
    expect(etape('2027-11-29', tests(9))).toBe(20);
    expect(etape('2028-03-01', tests(12))).toBe(20);
  });
});

describe('quêtes et expérience (docs/SPEC.md §5)', () => {
  const tout = (date: string, lettre: 'A' | 'B') =>
    jour(
      date,
      Object.fromEntries(
        quetesDuJour(programme, date, lettre, false)
          .flatMap((q) => q.ids)
          .map((id) => [id, saisie([10, 10])]),
      ),
    );

  it('six quêtes un jour de séance ; quatre un jour off, dont l’équilibre seul', () => {
    const noms = (off: boolean) => quetesDuJour(programme, '2027-01-04', 'A', off).map((q) => q.id);
    expect(noms(false)).toEqual(['reveil', 'echauffement', 'force', 'power', 'marche', 'rituel']);
    expect(noms(true)).toEqual(['reveil', 'echauffement', 'marche', 'rituel']);
    const off = quetesDuJour(programme, '2027-01-10', 'A', true);
    expect(off.find((q) => q.id === 'echauffement')).toMatchObject({
      ids: ['equilibre_matin'],
      xp: 3,
    });
  });

  it('l’isométrie rejoint la force le 08/02/2027', () => {
    const force = (date: string) =>
      quetesDuJour(programme, date, 'A', false).find((q) => q.id === 'force')?.ids.length;
    expect(force('2027-02-07')).toBe(4);
    expect(force('2027-02-08')).toBe(5);
  });

  it('une journée complète vaut 120, jour A comme jour B ; une partie en vaut une part', () => {
    expect(bilanDXp(programme, [tout('2027-01-04', 'A')], '2027-01-04').total).toBe(120);
    expect(bilanDXp(programme, [tout('2027-01-05', 'B')], '2027-01-05').total).toBe(120);
    expect(bilanDXp(programme, [seance('2027-01-04', 'A')], '2027-01-04').total).toBe(10);
  });

  it('un exercice entamé mais pas fini ne rapporte rien', () => {
    const j = jour('2027-01-04', { ring_rows: saisie([12, null], { fait: false }) });
    expect(bilanDXp(programme, [j], '2027-01-04').total).toBe(0);
  });

  it('battre sa dernière séance au même niveau rapporte 5 de plus', () => {
    const jours = [
      jour('2027-01-04', { ring_rows: saisie([12, 11]) }),
      jour('2027-01-06', { ring_rows: saisie([13, 11]) }),
      jour('2027-01-08', { ring_rows: saisie([13, 11]) }),
      jour('2027-01-11', { ring_rows: saisie([15, 15], { niveau: 1 }) }),
    ];
    expect(bilanDXp(programme, jours, '2027-01-11')).toEqual({
      total: 45,
      records: { '2027-01-06': ['ring_rows'] },
    });
  });

  it('l’essai ne compte pas une fois le programme commencé', () => {
    const jours = [seance('2026-12-31', 'A'), seance('2027-01-04', 'A')];
    expect(bilanDXp(programme, jours, '2026-12-31').total).toBe(10);
    expect(bilanDXp(programme, jours, '2027-01-04').total).toBe(10);
  });

  it('niveaux : 250, 300, 350… jusqu’à 750 par niveau', () => {
    expect(niveauDuTotal(0)).toEqual({ niveau: 1, acquis: 0, cout: 250 });
    expect(niveauDuTotal(249).niveau).toBe(1);
    expect(niveauDuTotal(250)).toEqual({ niveau: 2, acquis: 0, cout: 300 });
    expect(niveauDuTotal(760)).toMatchObject({ niveau: 3, acquis: 210 });
    expect(coutDuNiveau(40)).toBe(750);
  });
});

describe('forces et exploits', () => {
  it('compte les niveaux gagnés, sur 25 au total', () => {
    const niveaux: Record<string, number> = { ring_rows: 1, swing: 3 };
    const vues = forces(programme, (id) => ({
      ...niveauDeDepart(programme, id),
      niveau: niveaux[id] ?? 0,
    }));
    expect(vues.map((f) => f.total)).toEqual([3, 5, 5, 2, 10]);
    expect(vues.map((f) => f.acquis)).toEqual([0, 1, 0, 0, 3]);
  });

  it('un exploit par niveau fait au moins une fois, le plus récent d’abord', () => {
    const jours = [
      jour('2027-01-04', { goblet_squat: saisie([20, 20]) }),
      jour('2027-02-01', { goblet_squat: saisie([15, 15], { niveau: 1 }) }),
      jour('2027-02-03', { goblet_squat: saisie([16, 15], { niveau: 1 }) }),
      jour('2027-02-08', { swing: saisie([10, 10, 10, 10, 10], { niveau: 1 }) }),
    ];
    expect(exploits(programme, jours, '2027-02-08')).toEqual([
      { date: '2027-02-08', exercice: 'swing', niveau: 1 },
      { date: '2027-02-01', exercice: 'goblet_squat', niveau: 1 },
    ]);
  });
});
