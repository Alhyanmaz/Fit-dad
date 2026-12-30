import { describe, expect, it } from 'vitest';
import {
  estSupprimable,
  ficheVide,
  fichesDuJour,
  nomsAChanger,
  nouvelleFiche,
  programmeDesSoins,
  resteAFaire,
} from './blessures';
import { jour, programme, saisie, seance } from './essais';
import { bilanDXp, exploits } from './jeu';
import {
  adapterLesValeurs,
  analyser,
  auHaut,
  changerDeNiveau,
  ciblesDuJour,
  demanderLaQualite,
  niveauDeDepart,
  seriesFaites,
} from './progression';
import type { Saisie } from './seance';

const ids = (lettre: 'A' | 'B') =>
  fichesDuJour(programme, [], lettre).actives.map((f) => f.exercices);

describe('fiches du jour (docs/note-blessures.md)', () => {
  it('trois fiches, deux exercices chacune ; le pied alterne avec la lettre du jour', () => {
    expect(fichesDuJour(programme, [], 'A').actives.map((f) => f.zone)).toEqual([
      'Pied et cheville',
      'Poignet',
      'Cou et épaules',
    ]);
    const poignet = ['pouce_iso', 'poignet_inclinaison'];
    const cou = ['chin_tuck', 'doorway'];
    expect(ids('A')).toEqual([['mollet', 'eversion'], poignet, cou]);
    expect(ids('B')).toEqual([['adduction', 'tibialis'], poignet, cou]);
  });

  it('« Guérie » range la fiche, « Rouvrir » la ramène', () => {
    const guerie = { ...ficheVide('poignet'), nom: 'Essai', guerie_le: '2027-02-01' };
    const { actives, gueries } = fichesDuJour(programme, [guerie], 'A');
    expect(actives.map((f) => f.id)).toEqual(['pied', 'cou']);
    expect(gueries.map((f) => f.id)).toEqual(['poignet']);
    const rouverte = fichesDuJour(programme, [{ ...guerie, guerie_le: null }], 'A');
    expect(rouverte.actives.map((f) => f.id)).toEqual(['pied', 'poignet', 'cou']);
    expect(rouverte.actives[1]?.fiche.nom).toBe('Essai');
  });

  it('une blessure ajoutée : ses deux exercices se cochent, avec leur dosage', () => {
    const fiche = nouvelleFiche([], {
      zone: 'Genou',
      nom: '',
      exercices: [
        { nom: 'Chaise au mur', dosage: '3 × 30 s' },
        { nom: 'Pont', dosage: '' },
      ],
    });
    const autre = nouvelleFiche([ficheVide('pied'), fiche], {
      zone: 'Coude',
      nom: 'Essai',
      exercices: [
        { nom: '', dosage: '' },
        { nom: 'Rotation', dosage: '2 × 10' },
      ],
    });
    expect([fiche.id, autre.id]).toEqual(['perso_1', 'perso_2']);
    const { actives } = fichesDuJour(programme, [autre, fiche], 'B');
    expect(actives.slice(3).map((f) => [f.zone, f.exercices])).toEqual([
      ['Genou', ['perso_1_1', 'perso_1_2']],
      ['Coude', ['perso_2_2']],
    ]);
    const p = programmeDesSoins(programme, [fiche], {});
    expect(p.exercices.perso_1_1).toEqual({
      nom: 'Chaise au mur',
      saisie: 'fait',
      detail: '3 × 30 s',
    });
    expect(p.exercices.perso_1_2).toEqual({ nom: 'Pont', saisie: 'fait' });
  });

  it('une fiche ajoutée par erreur se supprime, sauf si un soin y est noté', () => {
    const exercices = [{ nom: 'Pont', dosage: '' }];
    const fiche = nouvelleFiche([], { zone: 'Genou', nom: '', exercices });
    expect(estSupprimable(fiche, [])).toBe(true);
    expect(estSupprimable(fiche, [jour('2027-01-04', { perso_1_1: saisie([]) })])).toBe(false);
    expect(estSupprimable(ficheVide('pied'), [])).toBe(false);
  });

  it('le chiffre de l’onglet : ce qui reste aujourd’hui, sans les fiches guéries', () => {
    const reste = (guerie_le: string | null, faits: Record<string, Saisie>) =>
      resteAFaire(
        fichesDuJour(programme, [{ ...ficheVide('cou'), guerie_le }], 'A').actives,
        jour('2027-01-04', faits),
      );
    expect(reste(null, {})).toBe(6);
    expect(reste(null, { mollet: saisie([8, 8, 8]), pouce_iso: saisie([]) })).toBe(4);
    expect(reste(null, { mollet: saisie([8, null, null], { fait: false }) })).toBe(6);
    expect(reste('2027-01-04', {})).toBe(4);
  });

  it('les bandes prennent le nom donné par José, partout où elles servent', () => {
    const p = programmeDesSoins(programme, [], { bande_1: 'Jaune ', bande_2: ' ' });
    const noms = (id: string) => p.exercices[id]?.niveaux?.map((n) => n.nom);
    expect(noms('eversion')).toEqual(['Jaune', 'Bande 2', 'Bande 3']);
    expect(noms('adduction')).toEqual(['Jaune', 'Bande 2', 'Bande 3']);
    expect(nomsAChanger(programme, 'pied')).toEqual([
      { cle: 'bande_1', nom: 'Bande 1' },
      { cle: 'bande_2', nom: 'Bande 2' },
      { cle: 'bande_3', nom: 'Bande 3' },
    ]);
    expect(nomsAChanger(programme, 'poignet')).toEqual([]);
  });
});

describe('dosages des soins', () => {
  const dosage = (id: string) => {
    const ex = programme.exercices[id];
    const n = ex?.niveaux?.[0];
    return [ex?.series, n?.min, n?.max, n?.par_pied ?? false];
  };

  it('ceux de la note', () => {
    expect(dosage('mollet')).toEqual([3, 8, 15, false]);
    expect(dosage('eversion')).toEqual([3, 12, 20, true]);
    expect(dosage('adduction')).toEqual([3, 12, 20, true]);
    expect(dosage('tibialis')).toEqual([3, 8, 15, false]);
    expect(dosage('chin_tuck')).toEqual([2, 10, 10, false]);
    expect(dosage('doorway')).toEqual([2, 30, 30, false]);
    expect(programme.exercices.pouce_iso?.minuteur).toEqual({
      travail_s: 20,
      repos_s: 60,
      tours: 5,
    });
    expect(programme.exercices.poignet_inclinaison?.saisie).toBe('fait');
  });

  it('mollet : une valeur par pied à partir du niveau « Un pied »', () => {
    expect(programme.exercices.mollet?.niveaux?.map((n) => n.par_pied ?? false)).toEqual([
      false,
      false,
      true,
      true,
      true,
      true,
    ]);
  });
});

describe('deux pieds', () => {
  const eversion = programme.exercices.eversion;
  if (!eversion) throw new Error('eversion absent');
  const haut = [20, 20, 20, 20, 20, 20];

  it('propose une valeur par série et par pied', () => {
    expect(ciblesDuJour(programme, 'eversion', 0, [], '2027-01-04').valeurs).toEqual([
      12, 12, 12, 12, 12, 12,
    ]);
    const hier = [jour('2027-01-04', { eversion: saisie([14, 13, 12, 12, 12, 11]) })];
    expect(ciblesDuJour(programme, 'eversion', 0, hier, '2027-01-06').valeurs).toEqual([
      14, 13, 12, 12, 12, 11,
    ]);
  });

  it('un des deux pieds peut rester vide, mais pas à moitié', () => {
    const faites = (valeurs: (number | null)[]) => seriesFaites(eversion, 0, valeurs);
    expect(faites([12, 12, 12, null, null, null])).toBe(true);
    expect(faites([null, null, null, 12, 12, 12])).toBe(true);
    expect(faites([12, 12, 12, 12, null, null])).toBe(false);
    expect(faites([null, null, null, null, null, null])).toBe(false);
    expect(faites(haut)).toBe(true);
  });

  it('c’est le pied le plus faible qui décide', () => {
    expect(auHaut(eversion, saisie(haut))).toBe(true);
    expect(auHaut(eversion, saisie([20, 20, 20, 20, 20, 19]))).toBe(false);
    expect(auHaut(eversion, saisie([20, 20, 20, null, null, null]))).toBe(true);
  });

  it('changer de niveau garde les valeurs, dans leur nouvelle forme', () => {
    const mollet = programme.exercices.mollet;
    if (!mollet) throw new Error('mollet absent');
    expect(adapterLesValeurs(mollet, [10, 9, 8], 0, 2)).toEqual([10, 9, 8, 10, 9, 8]);
    expect(adapterLesValeurs(mollet, [10, 9, 8, 9, null, 7], 2, 1)).toEqual([9, 9, 7]);
    expect(adapterLesValeurs(mollet, [10, 9, 8], 0, 1)).toEqual([10, 9, 8]);
  });
});

describe('progression des soins', () => {
  const propre = saisie([20, 20, 20, 20, 20, 20], { qualite: 'propre' });
  const jours = ['2027-01-04', '2027-01-06', '2027-01-08'].map((d) =>
    jour(d, { eversion: propre }),
  );
  const etat = niveauDeDepart(programme, 'eversion');

  it('hausse proposée après 3 séances en haut de la fourchette, pas après 2', () => {
    expect(analyser(programme, etat, jours.slice(0, 2), '2027-01-08').proposition).toBeNull();
    expect(analyser(programme, etat, jours, '2027-01-08').proposition).toEqual({
      sens: 'monter',
      vers: 1,
    });
  });

  it('descente proposée après 2 séances avec un pied sous le bas', () => {
    const bas = saisie([12, 12, 12, 12, 12, 11], { niveau: 1 });
    const manques = ['2027-02-02', '2027-02-04'].map((d) => jour(d, { eversion: bas }));
    const monte = changerDeNiveau(etat, 1, '2027-02-01');
    expect(analyser(programme, monte, manques.slice(0, 1), '2027-02-04').proposition).toBeNull();
    expect(analyser(programme, monte, manques, '2027-02-04').proposition).toEqual({
      sens: 'descendre',
      vers: 0,
    });
  });

  it('dosage fixe : ni proposition, ni « haut du dernier niveau », ni question', () => {
    const fixe = niveauDeDepart(programme, 'chin_tuck');
    const faits = ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07'].map((d) =>
      jour(d, { chin_tuck: saisie([10, 10]) }),
    );
    expect(analyser(programme, fixe, faits, '2027-01-07')).toMatchObject({
      hauts: 0,
      proposition: null,
      plafond: false,
    });
    expect(demanderLaQualite(programme, fixe, saisie([10, 10]), '2027-01-07')).toBe(false);
  });
});

describe('les soins ne touchent pas au jeu', () => {
  it('un niveau gagné sur un soin n’est pas un exploit', () => {
    const jours = [jour('2027-01-04', { mollet: saisie([15, 15, 15], { niveau: 1 }) })];
    expect(exploits(programme, jours, '2027-01-04')).toEqual([]);
  });

  it('l’expérience d’un jour est la même avec et sans soins', () => {
    const date = '2027-01-04';
    const seule = seance(date, 'A');
    const saisies = Object.fromEntries(ids('A').flatMap((f) => f.map((id) => [id, saisie([15])])));
    const avec = { ...seule, saisies: { ...seule.saisies, ...saisies } };
    expect(bilanDXp(programme, [avec], date)).toEqual(bilanDXp(programme, [seule], date));
  });

  it('les anciens exercices de pied, gardés dans les saisies, ne rapportent plus rien', () => {
    const date = '2027-01-04';
    const seule = seance(date, 'A');
    const pied_1 = saisie([], { nom: 'Ancien' });
    const avec = { ...seule, saisies: { ...seule.saisies, pied_1 } };
    expect(bilanDXp(programme, [avec], date)).toEqual(bilanDXp(programme, [seule], date));
  });
});
