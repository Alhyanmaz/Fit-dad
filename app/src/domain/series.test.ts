import { describe, expect, it } from 'vitest';
import { jour, programme, saisie } from './essais';
import { bilanDXp } from './jeu';
import { auHaut, basManque, ciblesDuJour } from './progression';
import {
  ajouterSerie,
  autreNiveau,
  cocherEnPlus,
  cocherExercice,
  cocherSerie,
  decocherExercice,
  decocherSerie,
  enReps,
  noterEnPlus,
  noterSerie,
  noterTenue,
  retirerEnPlus,
  nomsDesSeries,
  saisieDuJour,
  serieFaite,
  seriesEnPlus,
  toutesFaites,
} from './series';
import { etatDe, lettreFaite, type Jour, type Saisie } from './seance';

const LUNDI = '2027-01-04';

/** Un exercice du 4 janvier, sur lequel on appuie comme sur le téléphone. */
function essai(id: string, niveau = 0, depart?: Saisie, jours: Jour[] = []) {
  const ex = programme.exercices[id];
  if (!ex) throw new Error(id);
  const cibles = ciblesDuJour(programme, id, niveau, jours, LUNDI);
  let garde: Saisie | null = depart ?? null;
  const lue = () => saisieDuJour(ex, niveau, garde ?? undefined);
  return {
    get saisie() {
      return garde;
    },
    get faites() {
      return Array.from({ length: ex.series ?? 0 }, (_, i) => serieFaite(ex, lue(), i));
    },
    cocher: (serie: number) => (garde = cocherSerie(ex, cibles, lue(), serie)),
    decocher: (serie: number) => (garde = decocherSerie(ex, cibles, lue(), serie)),
    toutCocher: () => (garde = cocherExercice(ex, cibles, lue())),
    toutDecocher: () => (garde = decocherExercice(ex, cibles, lue())),
    noter: (rang: number, v: number | null) => (garde = noterSerie(ex, cibles, lue(), rang, v)),
    ajouter: () => (garde = ajouterSerie(ex, cibles, lue())),
    noterEnPlus: (i: number, v: number | null) => (garde = noterEnPlus(ex, cibles, lue(), i, v)),
    cocherEnPlus: (i: number) => (garde = cocherEnPlus(ex, cibles, lue(), i)),
    get enPlus() {
      return seriesEnPlus(ex, lue());
    },
    retirer: (i: number) => (garde = retirerEnPlus(ex, cibles, lue(), i)),
    get toutes() {
      return toutesFaites(ex, lue());
    },
    tenue: (v: number | null) => (garde = noterTenue(ex, cibles, lue(), v)),
  };
}

describe('valider chaque série séparément', () => {
  it('un tour le matin, l’autre le soir : fait au dernier seulement', () => {
    const e = essai('ring_rows');
    e.cocher(1);
    expect(e.saisie).toMatchObject({ valeurs: [null, 10], fait: false });
    expect(e.faites).toEqual([false, true]);
    e.cocher(0);
    expect(e.saisie).toMatchObject({ valeurs: [10, 10], fait: true });
  });

  it('régler une valeur coche sa série, et elle seule', () => {
    const e = essai('ring_rows');
    e.noter(0, 13);
    expect(e.saisie).toMatchObject({ valeurs: [13, null], fait: false });
    e.noter(0, null);
    expect(e.saisie).toBeNull();
  });

  it('la case de l’exercice valide les séries qui restent, sans toucher aux autres', () => {
    const e = essai('swing');
    e.noter(1, 9);
    e.toutCocher();
    expect(e.saisie).toMatchObject({ valeurs: [10, 9, 10, 10, 10], fait: true });
  });

  it('décocher garde la valeur réglée, et la recocher la reprend', () => {
    const e = essai('ring_rows');
    e.noter(0, 13);
    e.cocher(1);
    e.decocher(0);
    expect(e.saisie).toMatchObject({ valeurs: [null, 10], prevues: [13, null], fait: false });
    e.cocher(0);
    expect(e.saisie).toMatchObject({ valeurs: [13, 10], fait: true });
    expect(e.saisie).not.toHaveProperty('prevues');
  });

  it('tout décocher garde aussi les valeurs réglées ; rien n’est plus commencé', () => {
    const e = essai('ring_rows');
    e.noter(0, 13);
    e.cocher(1);
    e.toutDecocher();
    expect(e.saisie).toMatchObject({ valeurs: [null, null], prevues: [13, null], fait: false });
    const j = jour(LUNDI, e.saisie ? { ring_rows: e.saisie } : {});
    expect(lettreFaite(programme, j)).toBeNull();
    expect(etatDe(['ring_rows'], j.saisies)).toBe('rien');
  });

  it('restée aux valeurs proposées, une saisie décochée disparaît', () => {
    const e = essai('ring_rows');
    e.cocher(0);
    e.decocher(0);
    expect(e.saisie).toBeNull();
    e.toutCocher();
    e.toutDecocher();
    expect(e.saisie).toBeNull();
  });

  it('une série facultative se coche à part : la case de l’exercice ne la remplit pas', () => {
    const e = essai('hang');
    e.toutCocher();
    expect(e.saisie).toMatchObject({ valeurs: [60, null], fait: true });
    e.cocher(1);
    expect(e.saisie).toMatchObject({ valeurs: [60, 60], fait: true });
  });

  it('une série commencée suffit pour la séance ; l’expérience attend la dernière', () => {
    const e = essai('ring_rows');
    const xp = () =>
      bilanDXp(programme, [jour(LUNDI, e.saisie ? { ring_rows: e.saisie } : {})], LUNDI).total;
    e.cocher(0);
    expect(lettreFaite(programme, jour(LUNDI, { ring_rows: e.saisie as Saisie }))).toBe('A');
    expect(xp()).toBe(0);
    e.cocher(1);
    expect(xp()).toBeGreaterThan(0);
  });

  it('régler la tenue ne valide aucune série', () => {
    const e = essai('reverse_table_top');
    e.tenue(15);
    expect(e.saisie).toMatchObject({ valeurs: [null, null], tenue_s: 15, fait: false });
    e.cocher(0);
    expect(e.saisie).toMatchObject({ valeurs: [5, null], tenue_s: 15 });
    e.decocher(0);
    e.tenue(10);
    expect(e.saisie).toBeNull();
  });

  it('la réponse « propre » s’efface si une série est décochée', () => {
    const e = essai('ring_rows', 0, saisie([20, 20], { qualite: 'propre' }));
    e.decocher(1);
    expect(e.saisie?.qualite).toBeNull();
  });
});

describe('une série en plus', () => {
  it('se propose quand toutes les séries prévues sont faites, la facultative comprise', () => {
    const e = essai('hang');
    e.toutCocher();
    expect(e.toutes).toBe(false);
    e.cocher(1);
    expect(e.toutes).toBe(true);
  });

  it('s’ajoute déjà faite, à la valeur de la dernière série ; se règle, puis se retire', () => {
    const e = essai('ring_rows');
    e.cocher(0);
    e.noter(1, 12);
    e.ajouter();
    expect(e.saisie).toMatchObject({ valeurs: [10, 12], en_plus: [12], fait: true });
    e.ajouter();
    e.noterEnPlus(0, 9);
    expect(e.saisie?.en_plus).toEqual([9, 12]);
    e.retirer(0);
    expect(e.saisie?.en_plus).toEqual([12]);
    e.retirer(0);
    expect(e.saisie).not.toHaveProperty('en_plus');
  });

  it('effacer sa valeur au clavier ne la retire pas', () => {
    const e = essai('ring_rows');
    e.toutCocher();
    e.ajouter();
    e.noterEnPlus(0, null);
    expect(e.saisie?.en_plus).toEqual([null]);
    e.noterEnPlus(0, 7);
    expect(e.saisie?.en_plus).toEqual([7]);
  });

  it('exercice sans valeur : une case de plus', () => {
    const e = essai('corde');
    e.toutCocher();
    e.ajouter();
    expect(e.saisie).toMatchObject({ valeurs: [1, 1, 1, 1, 1], en_plus: [1], fait: true });
  });

  it('reste notée quand l’exercice est décoché', () => {
    const e = essai('ring_rows');
    e.toutCocher();
    e.ajouter();
    e.toutDecocher();
    expect(e.saisie).toMatchObject({ valeurs: [null, null], en_plus: [10], fait: false });
    expect(etatDe(['ring_rows'], { ring_rows: e.saisie as Saisie })).toBe('entame');
  });

  it('ne compte ni pour monter, ni pour redescendre, ni pour l’expérience', () => {
    const sans = saisie([20, 20], { qualite: 'propre' });
    const avec = { ...sans, en_plus: [4] };
    const ex = programme.exercices.ring_rows;
    if (!ex) throw new Error('ring_rows');
    expect(auHaut(ex, avec)).toBe(true);
    expect(basManque(ex, avec)).toBe(false);
    const xp = (s: Saisie) =>
      bilanDXp(
        programme,
        [jour('2027-01-04', { ring_rows: sans }), jour('2027-01-06', { ring_rows: s })],
        '2027-01-06',
      );
    expect(xp(avec)).toEqual(xp(sans));
  });

  it('n’est pas reproposée la fois suivante', () => {
    const jours = [jour(LUNDI, { ring_rows: saisie([12, 11], { en_plus: [9] }) })];
    expect(ciblesDuJour(programme, 'ring_rows', 0, jours, '2027-01-06').valeurs).toEqual([12, 11]);
  });
});

describe('une série en plus dans « Blessures »', () => {
  it('deux pieds : une valeur par pied, celle de la dernière série de chacun', () => {
    const e = essai('eversion');
    e.toutCocher();
    e.noter(2, 14);
    e.noter(5, 13);
    e.ajouter();
    expect(e.enPlus).toEqual([[14, 13]]);
    e.noterEnPlus(1, 11);
    e.ajouter();
    expect(e.enPlus).toEqual([
      [14, 11],
      [14, 13],
    ]);
    expect(e.saisie?.valeurs).toEqual([12, 12, 14, 12, 12, 13]);
  });

  it('deux pieds : un appui la retire entière', () => {
    const e = essai('eversion');
    e.toutCocher();
    e.ajouter();
    e.ajouter();
    e.noterEnPlus(2, 15);
    e.retirer(0);
    expect(e.enPlus).toEqual([[15, 12]]);
  });

  it('un seul pied travaillé : elle ne remplit pas l’autre', () => {
    const e = essai('eversion');
    e.noter(0, 13);
    e.toutCocher();
    e.ajouter();
    expect(e.enPlus).toEqual([[12, null]]);
  });

  it('effacée au clavier, sa case la remet à la valeur proposée', () => {
    const e = essai('eversion');
    e.toutCocher();
    e.ajouter();
    e.noterEnPlus(0, null);
    e.noterEnPlus(1, null);
    e.cocherEnPlus(0);
    expect(e.enPlus).toEqual([[12, 12]]);
  });

  it('suit un changement de niveau, d’une valeur à deux et retour', () => {
    const mollet = programme.exercices.mollet;
    const unPied = mollet?.niveaux?.findIndex((n) => n.par_pied) ?? -1;
    if (!mollet || unPied < 1) throw new Error('mollet');
    const a_deux = saisie([10, 10, 9], { en_plus: [8, 7] });
    const a_un = autreNiveau(mollet, a_deux, unPied);
    expect(a_un.en_plus).toEqual([8, 8, 7, 7]);
    const reglee = { ...a_un, en_plus: [8, 6, null, 7] };
    expect(autreNiveau(mollet, reglee, 0).en_plus).toEqual([6, 7]);
  });

  it('dosage fixe et cases seules : une série de plus aussi', () => {
    for (const [id, valeur] of [
      ['poignet_inclinaison', 10],
      ['chin_tuck', 10],
      ['doorway', 30],
      ['pouce_iso', 1],
    ] as const) {
      const e = essai(id);
      e.toutCocher();
      e.ajouter();
      expect(e.saisie?.en_plus).toEqual([valeur]);
    }
  });
});

describe('deux pieds : une case par série', () => {
  it('elle valide les deux pieds', () => {
    const e = essai('eversion');
    e.cocher(0);
    expect(e.saisie?.valeurs).toEqual([12, null, null, 12, null, null]);
    expect(e.faites).toEqual([true, false, false]);
  });

  it('un seul pied travaillé : elle ne remplit pas l’autre', () => {
    const e = essai('eversion');
    e.noter(0, 13);
    expect(e.faites).toEqual([true, false, false]);
    e.cocher(1);
    e.toutCocher();
    expect(e.saisie).toMatchObject({ valeurs: [13, 12, 12, null, null, null], fait: true });
    e.toutDecocher();
    e.toutCocher();
    expect(e.saisie).toMatchObject({ valeurs: [13, 12, 12, null, null, null], fait: true });
  });
});

describe('exercices sans valeur, en plusieurs séries', () => {
  it('corde, crawl, burpees, équilibre, pouce : une case par série', () => {
    const series = (id: string) => programme.exercices[id]?.series;
    expect(
      ['corde', 'crawl', 'burpees', 'equilibre_matin', 'equilibre_soir', 'pouce_iso'].map(series),
    ).toEqual([5, 5, 5, 2, 2, 5]);
    expect(['reveil', 'flow_rope', 'marche', 'shadow'].map(series)).toEqual(
      Array(4).fill(undefined),
    );
    const e = essai('equilibre_matin');
    e.cocher(0);
    expect(e.saisie?.fait).toBe(false);
    e.cocher(1);
    expect(e.saisie?.fait).toBe(true);
  });

  it('les séries prennent leur nom dans le minuteur, quand chacune en a un', () => {
    const noms = (id: string) => {
      const ex = programme.exercices[id];
      return ex && nomsDesSeries(ex);
    };
    expect(noms('equilibre_soir')).toEqual(['Pied gauche', 'Pied droit']);
    expect(noms('crawl')).toHaveLength(5);
    expect(noms('burpees')).toBeNull();
    expect(noms('corde')).toBeNull();
  });

  it('un exercice d’un seul tenant garde sa seule case', () => {
    const e = essai('flow_rope');
    e.toutCocher();
    expect(e.saisie).toMatchObject({ valeurs: [], fait: true });
    e.toutDecocher();
    expect(e.saisie).toBeNull();
  });
});

describe('saisies d’avant le 31/12/2026', () => {
  it('corde déjà cochée : ses cinq séries sont faites', () => {
    const e = essai('corde', 0, saisie([]));
    expect(e.faites).toEqual([true, true, true, true, true]);
    e.decocher(4);
    expect(e.saisie).toMatchObject({ valeurs: [1, 1, 1, 1, null], fait: false });
  });

  it('exercice coché quand il n’avait que des cases, compté depuis en reps : le dosage prévu', () => {
    const id = 'poignet_inclinaison';
    const lus = (s: Saisie) => enReps(programme, [jour('2026-12-31', { [id]: s })]);
    const apres = { valeurs: [10, 10], fait: true, variante: 'Sans charge' };
    expect(lus(saisie([1, 1]))[0]?.saisies[id]).toMatchObject(apres);
    expect(lus(saisie([]))[0]?.saisies[id]).toMatchObject(apres);
    expect(lus(saisie([1, null], { fait: false }))[0]?.saisies[id]?.valeurs).toEqual([10, null]);
    expect(ciblesDuJour(programme, id, 0, lus(saisie([1, 1])), '2027-01-01').valeurs).toEqual([
      10, 10,
    ]);
  });

  it('les autres saisies ne changent pas', () => {
    const notee = saisie([8, 9], { variante: 'Sans charge' });
    const jours = [
      jour(LUNDI, { poignet_inclinaison: notee, corde: saisie([]), pied_1: saisie([]) }),
    ];
    expect(enReps(programme, jours)).toEqual(jours);
  });

  it('exercice décoché avec ses valeurs : aucune série faite, valeurs gardées', () => {
    const e = essai('ring_rows', 0, saisie([13, 12], { fait: false }));
    expect(e.faites).toEqual([false, false]);
    e.toutCocher();
    expect(e.saisie).toMatchObject({ valeurs: [13, 12], fait: true });
  });
});
