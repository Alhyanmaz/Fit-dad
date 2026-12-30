import { describe, expect, it } from 'vitest';
import { lireProgramme, programmeBrut } from './programme';

const copie = (): any => structuredClone(programmeBrut);
const erreursDe = (donnees: unknown): string => {
  const lecture = lireProgramme(donnees);
  return lecture.ok ? '' : lecture.erreurs.join('\n');
};

describe('programme B1 (docs/b1-note-de-cadrage.md)', () => {
  const lecture = lireProgramme(programmeBrut);
  if (!lecture.ok) throw new Error(lecture.erreurs.join('\n'));
  const p = lecture.programme;
  const matin = p.moments[0]?.categories ?? [];
  const force = matin.find((c) => c.seance);

  it('débute le lundi 04/01/2027 par un jour A, six séances par semaine', () => {
    expect([p.debut, p.premiere_lettre, p.seances_par_semaine]).toEqual(['2027-01-04', 'A', 6]);
  });

  it('matin : environ 30 min avec l’équilibre, avant l’isométrie, sans la routine au lit', () => {
    const minutes = matin
      .filter((c) => !c.des && c.id !== 'reveil')
      .reduce((n, c) => n + c.duree_min, 0);
    expect(minutes).toBe(30);
  });

  it('routine du réveil : six mouvements au lit, 32 contractions de 3 s', () => {
    const { etapes, minuteur } = p.exercices.reveil ?? {};
    expect(etapes?.map((e) => e.fois)).toEqual([5, 5, 12, 10, 5, 5]);
    expect(minuteur).toMatchObject({ travail_s: 3, repos_s: 2, tours: 32, muet: true });
    const faux = copie();
    faux.exercices.reveil.minuteur.tours = 30;
    expect(erreursDe(faux)).toMatch(/reveil › minuteur : 30 tours pour 32 contractions/);
  });

  it('force : fourchettes et charges de la note', () => {
    const dosage = (id: string) => {
      const n = p.exercices[id]?.niveaux?.[0];
      return [p.exercices[id]?.series, n?.min, n?.max, n?.charge_kg ?? null];
    };
    expect(force?.exercices).toEqual({
      A: ['ring_rows', 'push_up', 'goblet_squat', 'suitcase'],
      B: ['pull_up', 'kb_press', 'cossack_squat', 'hang_knee_raise'],
    });
    expect(dosage('ring_rows')).toEqual([2, 10, 20, null]);
    expect(dosage('push_up')).toEqual([2, 10, 20, null]);
    expect(dosage('goblet_squat')).toEqual([2, 15, 25, 20]);
    expect(dosage('suitcase')).toEqual([2, 10, 20, 24]);
    expect(dosage('pull_up')).toEqual([2, 4, 10, null]);
    expect(dosage('kb_press')).toEqual([2, 6, 12, 16]);
    expect(dosage('cossack_squat')).toEqual([2, 8, 15, 5]);
    expect(dosage('hang_knee_raise')).toEqual([2, 8, 20, null]);
  });

  it('isométrie à partir du 08/02/2027 : L-sit le jour A, horse stance le jour B', () => {
    const iso = matin.find((c) => c.id === 'isometrie');
    expect(iso?.des).toBe('2027-02-08');
    expect(iso?.exercices).toEqual({ A: ['l_sit'], B: ['horse_stance'] });
  });

  it('swing : 5 × 10, une série de plus au kettlebell du dessus à chaque niveau', () => {
    const niveaux = p.exercices.swing?.niveaux ?? [];
    const totaux = niveaux.map((n) => (n.charges_kg ?? []).reduce((a, b) => a + b, 0));
    expect(niveaux.every((n) => n.min === 10 && n.max === 10)).toBe(true);
    expect(totaux.slice(1).every((t, i) => [4, 8].includes(t - (totaux[i] ?? 0)))).toBe(true);
    expect(p.exercices.swing?.semaines_min).toBe(4);
  });
});

describe('soins (docs/note-blessures.md)', () => {
  const lecture = lireProgramme(programmeBrut);
  if (!lecture.ok) throw new Error(lecture.erreurs.join('\n'));
  const p = lecture.programme;

  it('trois fiches ; le pied change avec la lettre', () => {
    expect(p.soins.map((f) => [f.zone, f.exercices])).toEqual([
      ['Pied et cheville', { A: ['mollet', 'eversion'], B: ['adduction', 'tibialis'] }],
      ['Poignet', ['pouce_iso', 'poignet_inclinaison']],
      ['Cou et épaules', ['chin_tuck', 'doorway']],
    ]);
  });

  it('noms arbitrés par José les 29 et 30/12', () => {
    const noms = (ids: string[]) => ids.map((id) => p.exercices[id]?.nom);
    expect(noms(['mollet', 'eversion', 'adduction', 'tibialis'])).toEqual([
      'Extension des mollets',
      "Éversion de cheville à l'élastique",
      "Adduction du pied à l'élastique",
      'Relevé tibial',
    ]);
    expect(noms(['pouce_iso', 'poignet_inclinaison', 'chin_tuck', 'doorway'])).toEqual([
      'Extension isométrique du pouce',
      'Inclinaison radiale du poignet',
      'Rétraction cervicale',
      'Étirement pectoraux',
    ]);
    expect(
      noms([
        'corde',
        'flow_rope',
        'suitcase',
        'l_sit',
        'hang_knee_raise',
        'hang',
        'reverse_table_top',
        'shadow',
      ]),
    ).toEqual([
      'Corde à sauter',
      'Rope flow',
      'Suitcase march',
      'Hang tuck L-sit',
      'Hanging knee raise',
      'Dead hang',
      'Reverse tabletop',
      'Shadowboxing',
    ]);
    expect(p.exercices.shadow?.note).toMatch(/^Sans sauts\./);
  });

  it('le soir garde l’équilibre, sans les deux exercices de pied à nommer', () => {
    const pied = p.moments[2]?.categories.find((c) => c.id === 'pied');
    expect(pied?.exercices).toEqual(['equilibre_soir']);
    expect(p.exercices.equilibre_soir?.note).toMatch(/short foot/);
    expect(p.exercices.pied_1).toBeUndefined();
  });

  it('refuse un soin inconnu, ou rangé aussi dans la séance', () => {
    const faux = copie();
    faux.soins[1].exercices = ['course', 'hang'];
    const erreurs = erreursDe(faux);
    expect(erreurs).toMatch(/soins › 1 › exercices : exercice inconnu : « course »/);
    expect(erreurs).toMatch(/« hang » apparaît deux fois le jour A/);
    expect(erreurs).toMatch(/exercices › pouce_iso : exercice cité nulle part/);
  });
});

describe('le schéma refuse un programme fautif, avec un message en français', () => {
  it('fichier qui n’est pas un objet, clé inconnue', () => {
    expect(erreursDe([])).toMatch(/objet/i);
    expect(erreursDe({ ...copie(), inconnu: 1 })).toMatch(/inconnu/);
  });

  it('exercice inconnu, en double, ou cité nulle part', () => {
    const p = copie();
    p.moments[1].categories[0].exercices = ['course'];
    p.moments[2].categories[2].exercices = ['shadow', 'hang'];
    const erreurs = erreursDe(p);
    expect(erreurs).toMatch(/exercice inconnu : « course »/);
    expect(erreurs).toMatch(/« hang » apparaît deux fois le jour A/);
    expect(erreurs).toMatch(/exercices › marche : exercice cité nulle part/);
  });

  it('fourchette inversée, niveaux absents, charges du swing', () => {
    const p = copie();
    p.exercices.kb_press.niveaux[0].min = 20;
    delete p.exercices.push_up.niveaux;
    p.exercices.swing.niveaux[1].charges_kg = [20, 24];
    const erreurs = erreursDe(p);
    expect(erreurs).toMatch(/kb_press › niveaux › 0 : fourchette inversée/);
    expect(erreurs).toMatch(/push_up › niveaux : champ « niveaux » obligatoire/);
    expect(erreurs).toMatch(/swing › niveaux › 1 › charges_kg : 2 charges pour 5 séries/);
  });

  it('minuteur « cible » hors d’un exercice en secondes ; catégorie datée d’avant le début', () => {
    const p = copie();
    p.exercices.corde.minuteur.travail_s = 'cible';
    p.moments[0].categories[5].des = '2026-12-01';
    const erreurs = erreursDe(p);
    expect(erreurs).toMatch(/corde › minuteur : « cible » ne vaut que pour/);
    expect(erreurs).toMatch(/des : date avant le début du programme/);
  });
});
