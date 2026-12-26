import { describe, expect, it } from 'vitest';
import {
  dureeTotale,
  etatDuMinuteur,
  signalEntre,
  type Intervalles,
  type Signal,
} from './minuteur';

const corde: Intervalles = { preparation_s: 5, travail_s: 45, repos_s: 15, tours: 5, noms: [] };
const emom: Intervalles = {
  preparation_s: 5,
  travail_s: 60,
  repos_s: 0,
  tours: 5,
  noms: ['10 × 20 kg'],
};
const a = (m: Intervalles, s: number) => {
  const { phase, tour, reste_s } = etatDuMinuteur(m, s * 1000);
  return [phase, tour, reste_s];
};

describe('minuteur à intervalles', () => {
  it('corde, 5 × (45 s / 15 s) : préparation, travail, repos, fin sans dernier repos', () => {
    expect(dureeTotale(corde)).toBe(5 + 5 * 45 + 4 * 15);
    expect(a(corde, 0)).toEqual(['preparation', 1, 5]);
    expect(a(corde, 5)).toEqual(['travail', 1, 45]);
    expect(a(corde, 49.2)).toEqual(['travail', 1, 1]);
    expect(a(corde, 50)).toEqual(['repos', 1, 15]);
    expect(a(corde, 65)).toEqual(['travail', 2, 45]);
    expect(a(corde, 289.9)).toEqual(['travail', 5, 1]);
    expect(a(corde, 290)).toEqual(['fini', 5, 0]);
  });

  it('EMOM : une série au début de chaque minute, sans repos', () => {
    expect(a(emom, 5)).toEqual(['travail', 1, 60]);
    expect(a(emom, 65)).toEqual(['travail', 2, 60]);
    expect(a(emom, 304)).toEqual(['travail', 5, 1]);
    expect(a(emom, 305)).toEqual(['fini', 5, 0]);
  });

  it('noms des tours : dans l’ordre, en boucle ; le repos annonce le tour suivant', () => {
    const m: Intervalles = { ...corde, tours: 3, noms: ['Bear crawl', 'Crab walk'] };
    const nom = (s: number) => etatDuMinuteur(m, s * 1000).nom;
    expect([nom(0), nom(10), nom(55), nom(70), nom(130)]).toEqual([
      'Bear crawl',
      'Bear crawl',
      'Crab walk',
      'Crab walk',
      'Bear crawl',
    ]);
  });
});

describe('signaux', () => {
  /** Tous les signaux d'une séance, lue toutes les 250 ms. */
  const jouer = (m: Intervalles): Signal[] => {
    const signaux: Signal[] = [];
    for (let t = 0; t <= dureeTotale(m) * 1000 + 1000; t += 250) {
      const s = signalEntre(m, t, t + 250);
      if (s) signaux.push(s);
    }
    return signaux;
  };

  it('EMOM : un signal de travail par minute, une seule fin, 3 bips avant chaque changement', () => {
    const signaux = jouer(emom);
    expect(signaux.filter((s) => s === 'travail')).toHaveLength(5);
    expect(signaux.filter((s) => s === 'fin')).toHaveLength(1);
    expect(signaux.filter((s) => s === 'decompte')).toHaveLength(3 * 6);
    expect(signaux.at(-1)).toBe('fin');
  });

  it('corde : 5 travaux, 4 repos', () => {
    const signaux = jouer(corde);
    expect(signaux.filter((s) => s === 'travail')).toHaveLength(5);
    expect(signaux.filter((s) => s === 'repos')).toHaveLength(4);
  });

  it('routine du réveil, 3 s / 2 s : pas de décompte, sauf dans la préparation', () => {
    const reveil: Intervalles = { ...corde, travail_s: 3, repos_s: 2, tours: 32 };
    const signaux = jouer(reveil);
    expect(signaux.filter((s) => s === 'decompte')).toHaveLength(3);
    expect(signaux.filter((s) => s === 'travail')).toHaveLength(32);
  });

  it('après une pause du téléphone : un seul signal, celui du moment', () => {
    expect(signalEntre(corde, 10_000, 200_000)).toBe('travail');
    expect(signalEntre(corde, 10_000, 900_000)).toBe('fin');
    expect(signalEntre(corde, 900_000, 901_000)).toBeNull();
  });
});
