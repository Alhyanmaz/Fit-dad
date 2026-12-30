import { describe, expect, it } from 'vitest';
import { ajouterJours } from './dates';
import { jour, programme, saisie, seance } from './essais';
import {
  avecSaisie,
  categoriesDuJour,
  decocher,
  estJourOff,
  etatDe,
  exercicesDe,
  lettreDuJour,
  lettreFaite,
  seancesDeLaSemaine,
  semaineDuProgramme,
  type Jour,
} from './seance';

const LUNDI = '2027-01-04';
const DIMANCHE = '2027-01-10';

describe('alternance A/B', () => {
  it('première séance le 04/01/2027 : A ; puis B, A… du lundi au samedi, 3 A et 3 B', () => {
    const jours: Jour[] = [];
    for (let i = 0; i < 6; i++) {
      const date = ajouterJours(LUNDI, i);
      jours.push(seance(date, lettreDuJour(programme, jours, date)));
    }
    expect(jours.map((j) => lettreFaite(programme, j))).toEqual(['A', 'B', 'A', 'B', 'A', 'B']);
    expect(lettreDuJour(programme, jours, '2027-01-11')).toBe('A');
    expect(seancesDeLaSemaine(programme, jours, DIMANCHE)).toBe(6);
  });

  it('« la suivante » : un jour manqué ne décale rien', () => {
    expect(lettreDuJour(programme, [seance(LUNDI, 'A')], '2027-01-08')).toBe('B');
  });

  it('un matin sans force (corde seule, marche) ne compte pas comme séance', () => {
    const jours = [jour(LUNDI, { corde: saisie([]), marche: saisie([]) })];
    expect(lettreFaite(programme, jours[0])).toBeNull();
    expect(lettreDuJour(programme, jours, '2027-01-05')).toBe('A');
  });

  it('lettre choisie à la main ; une séance commencée garde la sienne', () => {
    const choisie = jour('2027-01-05', {}, { lettre: 'A' });
    expect(lettreDuJour(programme, [seance(LUNDI, 'A'), choisie], '2027-01-05')).toBe('A');
    const commencee = { ...seance('2027-01-05', 'B'), lettre: 'A' as const };
    expect(lettreDuJour(programme, [seance(LUNDI, 'A'), commencee], '2027-01-05')).toBe('B');
  });

  it('essai du 31/12 au 03/01 : il alterne entre ses jours, et le 04/01 reste un A', () => {
    const essai = [seance('2026-12-31', 'A')];
    expect(lettreDuJour(programme, essai, '2027-01-01')).toBe('B');
    expect(lettreDuJour(programme, essai, LUNDI)).toBe('A');
    expect(seancesDeLaSemaine(programme, essai, LUNDI)).toBe(0);
  });
});

describe('saisie d’un exercice', () => {
  it('remplace celle de l’exercice, ou la retire, sans toucher aux autres', () => {
    const avant = jour(LUNDI, { corde: saisie([]), hang: saisie([60]) });
    expect(avecSaisie(avant, 'hang', saisie([70])).saisies).toEqual({
      corde: saisie([]),
      hang: saisie([70]),
    });
    expect(avecSaisie(avant, 'hang', null).saisies).toEqual({ corde: saisie([]) });
  });
});

describe('jour off', () => {
  it('le dimanche par défaut, pas les autres jours', () => {
    expect(estJourOff(programme, [], DIMANCHE)).toBe(true);
    expect(estJourOff(programme, [], '2027-01-09')).toBe(false);
  });

  it('déplacé au mercredi : le dimanche de la même semaine redevient une séance', () => {
    const jours = [jour('2027-01-06', {}, { off: true })];
    expect(estJourOff(programme, jours, '2027-01-06')).toBe(true);
    expect(estJourOff(programme, jours, DIMANCHE)).toBe(false);
    expect(estJourOff(programme, jours, '2027-01-17')).toBe(true);
  });

  it('refusé, ou séance commencée : ce n’est plus un jour off', () => {
    expect(estJourOff(programme, [jour(DIMANCHE, {}, { off: false })], DIMANCHE)).toBe(false);
    expect(estJourOff(programme, [seance(DIMANCHE, 'A')], DIMANCHE)).toBe(false);
  });

  it('l’alternance reprend après la dernière séance faite', () => {
    const jours = [seance('2027-01-09', 'B'), jour(DIMANCHE, { marche: saisie([]) })];
    expect(lettreDuJour(programme, jours, '2027-01-11')).toBe('A');
  });

  it('restent la marche, l’équilibre et le soir', () => {
    const ids = programme.moments.map((m) => categoriesDuJour(m, DIMANCHE, true).map((c) => c.id));
    expect(ids).toEqual([['reveil', 'equilibre'], ['marche'], ['mobilite_soir', 'pied', 'shadow']]);
  });
});

describe('catégories du jour', () => {
  const matin = programme.moments[0];
  if (!matin) throw new Error('matin absent');
  const ids = (date: string) => categoriesDuJour(matin, date, false).map((c) => c.id);

  it('l’isométrie apparaît le 08/02/2027, entre la force et le power', () => {
    expect(ids('2027-02-07')).toEqual([
      'reveil',
      'equilibre',
      'athletisme',
      'mobilite',
      'force',
      'power',
    ]);
    expect(ids('2027-02-08')).toEqual([
      'reveil',
      'equilibre',
      'athletisme',
      'mobilite',
      'force',
      'isometrie',
      'power',
    ]);
  });

  it('état : rien, entamé, fait', () => {
    const force = matin.categories.find((c) => c.seance);
    if (!force) throw new Error('force absente');
    const a = exercicesDe(force, 'A');
    expect(etatDe(a, {})).toBe('rien');
    expect(etatDe(a, { ring_rows: saisie([12, null], { fait: false }) })).toBe('entame');
    expect(etatDe(a, Object.fromEntries(a.map((id) => [id, saisie([10, 10])])))).toBe('fait');
  });

  it('semaine du programme : 1 le 04/01, 6 le 08/02', () => {
    expect(semaineDuProgramme(programme, LUNDI)).toBe(1);
    expect(semaineDuProgramme(programme, DIMANCHE)).toBe(1);
    expect(semaineDuProgramme(programme, '2027-02-08')).toBe(6);
  });
});

describe('décocher un exercice', () => {
  const cibles = { valeurs: [10, 10], tenue_s: null };
  it('garde les valeurs réglées par José : seule la coche disparaît', () => {
    expect(decocher(saisie([12, 11]), cibles)).toEqual(saisie([12, 11], { fait: false }));
    expect(decocher(saisie([12, 10]), cibles)).toEqual(saisie([12, 10], { fait: false }));
  });

  it('restée aux valeurs proposées, la saisie disparaît : elles se réaffichent en gris', () => {
    expect(decocher(saisie([10, 10]), cibles)).toBeNull();
    expect(decocher(saisie([]), { valeurs: [], tenue_s: null })).toBeNull();
  });

  it('une tenue réglée à la main compte aussi', () => {
    const avecTenue = { valeurs: [5, null], tenue_s: 2 };
    expect(decocher(saisie([5, null], { tenue_s: 2 }), avecTenue)).toBeNull();
    expect(decocher(saisie([5, null], { tenue_s: 4 }), avecTenue)?.tenue_s).toBe(4);
  });
});
