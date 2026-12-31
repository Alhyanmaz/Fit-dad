import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, describe, expect, it } from 'vitest';
import { ficheVide, nouvelleFiche } from '../domain/blessures';
import { jour, programme, saisie, seance } from '../domain/essais';
import { niveauDeDepart } from '../domain/progression';
import { jourVide } from '../domain/seance';
import {
  annulerLImport,
  Base,
  ecrireJour,
  ecrireOptions,
  importer,
  lireOptions,
  optionsVides,
  peutAnnulerLImport,
  toutLire,
} from './base';
import { contenuDuFichier, joursSansSauvegarde, lireLeFichier, nomDuFichier } from './sauvegarde';

let base: Base;
let compteur = 0;
const nouvelleBase = () => new Base(`test-${compteur++}`);
afterEach(async () => {
  await base.delete();
});

/** Une base remplie : deux jours, un niveau, des options, une entrée d'octobre. */
async function baseRemplie(): Promise<Base> {
  const b = nouvelleBase();
  await ecrireJour(b, seance('2027-01-04', 'A'));
  await ecrireJour(
    b,
    jour('2027-01-05', {
      pied_1: saisie([], { nom: 'Short foot' }),
      eversion: saisie([12, 12, 12, null, null, null]),
      chin_tuck: saisie([null, 10], { prevues: [8, null], en_plus: [9], fait: false }),
    }),
  );
  await b.blessures.put({
    ...ficheVide('poignet'),
    nom: 'Essai',
    cote: 'gauche',
    depuis: '2026-12-01',
    avis: 'Avis',
    guerie_le: '2027-01-05',
  });
  await b.blessures.put(
    nouvelleFiche([], {
      zone: 'Genou',
      nom: '',
      exercices: [{ nom: 'Pont', dosage: '2 séries × 10 reps' }],
    }),
  );
  await b.niveaux.put({ ...niveauDeDepart(programme, 'kb_press'), niveau: 1 });
  await b.remarques.put({ id: 1, le: '2027-01-05', ecran: 'Séance', texte: 'Plus gros' });
  await ecrireOptions(b, {
    noms: { pied_1: 'Short foot' },
    minuteurs: { corde: { travail_s: 50, repos_s: 10, tours: 5 }, hang: { repos_s: 0, tours: 2 } },
    dernier_export: '2027-01-05',
    etape_vue: 2,
  });
  await b.tests.put({
    cycle: 1,
    maxis: { push_up: { valeur: 24, variante: 'Au sol' } },
    fini_le: '2027-02-06',
  });
  await b.journal.put({ date: '2026-10-26', faits: { 'matin:rings_row': true } });
  return b;
}

describe('enregistrement sur le téléphone (docs/SPEC.md §6.2)', () => {
  it('un jour vide n’est pas gardé ; un jour vidé est retiré', async () => {
    base = nouvelleBase();
    await ecrireJour(base, jourVide('2027-01-04'));
    expect(await base.jours.count()).toBe(0);
    await ecrireJour(base, seance('2027-01-04', 'A'));
    await ecrireJour(base, jourVide('2027-01-04'));
    expect(await base.jours.count()).toBe(0);
  });

  it('la base d’octobre est reprise sans rien perdre', async () => {
    const nom = `test-octobre-${compteur++}`;
    const ancienne = new Dexie(nom);
    ancienne.version(1).stores({ journal: 'date', reglages: 'cle' });
    await ancienne
      .table('journal')
      .put({ date: '2026-10-26', tenu: true, lever: { leve: '06:45' } });
    await ancienne.table('reglages').put({ cle: 'reglages', depuis: '2026-10-26' });
    ancienne.close();
    base = new Base(nom);
    const { octobre, jours } = await toutLire(base);
    expect(octobre.journal).toEqual([{ date: '2026-10-26', tenu: true, lever: { leve: '06:45' } }]);
    expect(octobre.reglages).toHaveLength(1);
    expect(jours).toEqual([]);
  });
});

describe('passage à la version 4 : fiches de blessure et remarques', () => {
  it('garde les jours, les niveaux et les options déjà sur le téléphone', async () => {
    const nom = `test-v3-${compteur++}`;
    const ancienne = new Dexie(nom);
    ancienne.version(3).stores({
      journal: 'date',
      reglages: 'cle',
      jours: 'date',
      niveaux: 'exercice',
      options: 'cle',
      instantanes: 'cle',
      tests: 'cycle',
    });
    const note = jour('2026-12-31', { pied_1: saisie([], { nom: 'Short foot' }) });
    await ancienne.table('jours').put(note);
    ancienne.close();
    base = new Base(nom);
    const { jours, blessures, remarques } = await toutLire(base);
    expect(jours).toEqual([note]);
    expect([blessures, remarques]).toEqual([[], []]);
  });
});

describe('sauvegarde par fichier (docs/SPEC.md §6.3)', () => {
  const EXPORTE_LE = '2027-01-05T20:00:00.000Z';

  it('export puis import sur une base vide : tout revient à l’identique', async () => {
    const source = await baseRemplie();
    const avant = await toutLire(source);
    await source.delete();
    const lu = lireLeFichier(programme, contenuDuFichier(avant, EXPORTE_LE));
    if (!lu.ok) throw new Error(lu.erreur);
    expect(lu.apercu).toEqual({
      exporte_le: EXPORTE_LE,
      jours: 2,
      seances: 1,
      du: '2027-01-04',
      au: '2027-01-05',
    });
    base = nouvelleBase();
    await importer(base, lu.donnees);
    expect(await toutLire(base)).toEqual(avant);
  });

  it('l’import remplace tout, garde l’état d’avant et s’annule', async () => {
    base = await baseRemplie();
    const avant = await toutLire(base);
    const autre = {
      jours: [seance('2027-02-01', 'B')],
      niveaux: [],
      tests: [],
      blessures: [],
      remarques: [],
      options: optionsVides(),
    };
    await importer(base, { ...autre, octobre: { journal: [], reglages: [] } });
    const apres = await toutLire(base);
    expect(apres.jours.map((j) => j.date)).toEqual(['2027-02-01']);
    expect(apres.tests).toEqual([]);
    expect(apres.blessures).toEqual([]);
    expect(apres.remarques).toEqual([]);
    expect(apres.octobre.journal).toHaveLength(1);
    expect(await peutAnnulerLImport(base)).toBe(true);
    await annulerLImport(base);
    expect(await toutLire(base)).toEqual(avant);
    expect(await peutAnnulerLImport(base)).toBe(false);
  });

  it('annule un import fait avant les fiches de blessure', async () => {
    base = await baseRemplie();
    const { blessures, remarques, ...avant } = await toutLire(base);
    expect([blessures.length, remarques.length]).toEqual([2, 1]);
    await base.instantanes.put({ cle: 'avant_import', donnees: avant });
    await annulerLImport(base);
    expect(await toutLire(base)).toEqual({ ...avant, blessures: [], remarques: [] });
  });

  it('lit une sauvegarde faite avant les tests de cycle, les étapes et les blessures', () => {
    const lu = lireLeFichier(
      programme,
      JSON.stringify({
        app: 'fit-dad',
        version_format: 2,
        exporte_le: EXPORTE_LE,
        donnees: {
          jours: [seance('2027-01-04', 'A')],
          niveaux: [],
          options: { noms: {}, minuteurs: {}, dernier_export: null },
          octobre: { journal: [], reglages: [] },
        },
      }),
    );
    if (!lu.ok) throw new Error(lu.erreur);
    expect(lu.donnees.tests).toEqual([]);
    expect(lu.donnees.blessures).toEqual([]);
    expect(lu.donnees.remarques).toEqual([]);
    expect(lu.donnees.options).toEqual(optionsVides());
  });

  it('refuse un fichier illisible, étranger, de la v1, d’un autre format ou abîmé', () => {
    const erreur = (texte: string) => {
      const lu = lireLeFichier(programme, texte);
      return lu.ok ? '' : lu.erreur;
    };
    expect(erreur('bonjour')).toMatch(/illisible/);
    expect(erreur('{"app":"autre"}')).toMatch(/ne vient pas de Fit-dad/);
    expect(erreur('{"app":"suivi-entrainement","version":1}')).toMatch(/v1/);
    expect(erreur('{"app":"fit-dad","version_format":9}')).toMatch(/non reconnu \(9\)/);
    expect(
      erreur('{"app":"fit-dad","version_format":2,"exporte_le":"","donnees":{"jours":[{}]}}'),
    ).toMatch(/abîmée : donnees › jours › 0 › date/);
  });

  it('nom du fichier, et rappel : jours depuis la dernière sauvegarde ou le premier jour noté', () => {
    expect(nomDuFichier('2027-01-10')).toBe('fit-dad-sauvegarde-2027-01-10.json');
    const jours = [seance('2027-01-06', 'B'), seance('2027-01-04', 'A')];
    expect(joursSansSauvegarde([], null, '2027-01-10')).toBeNull();
    expect(joursSansSauvegarde(jours, null, '2027-01-11')).toBe(7);
    expect(joursSansSauvegarde(jours, '2027-01-10', '2027-01-11')).toBe(1);
  });

  it('options : vides au premier lancement', async () => {
    base = nouvelleBase();
    expect(await lireOptions(base)).toEqual(optionsVides());
  });
});
