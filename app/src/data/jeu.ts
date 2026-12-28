/**
 * Le jeu (docs/SPEC.md §5) : six quêtes par jour, vingt étapes d'avatar en un an, cinq forces.
 * Rien ici ne change l'entraînement : les dosages et la progression viennent de programme.json.
 */

export interface Quete {
  id: string;
  nom: string;
  moment: 'matin' | 'midi' | 'soir';
  /** Catégories du programme réunies dans cette quête. */
  categories: readonly string[];
  /** Expérience quand tout est fait. */
  xp: number;
}

export const QUETES: readonly Quete[] = [
  {
    id: 'reveil',
    nom: 'Réveil',
    moment: 'matin',
    categories: ['reveil'],
    xp: 10,
  },
  {
    id: 'echauffement',
    nom: 'Échauffement',
    moment: 'matin',
    categories: ['equilibre', 'athletisme', 'mobilite'],
    xp: 20,
  },
  {
    id: 'force',
    nom: 'Force',
    moment: 'matin',
    categories: ['force', 'isometrie'],
    xp: 40,
  },
  {
    id: 'power',
    nom: 'Power',
    moment: 'matin',
    categories: ['power'],
    xp: 20,
  },
  {
    id: 'marche',
    nom: 'Marche',
    moment: 'midi',
    categories: ['marche'],
    xp: 10,
  },
  {
    id: 'rituel',
    nom: 'Rituel du soir',
    moment: 'soir',
    categories: ['mobilite_soir', 'pied', 'shadow'],
    xp: 20,
  },
];

/** Expérience en plus pour chaque exercice de force où la dernière séance est battue. */
export const XP_DE_RECORD = 5;

/** Expérience pour passer du niveau `n` au suivant : de plus en plus, jusqu'à un plafond. */
export const coutDuNiveau = (n: number): number => Math.min(750, 250 + 50 * (n - 1));

/** Les forces, et les exercices dont les niveaux gagnés les remplissent. */
export const FORCES: readonly { nom: string; exercices: readonly string[] }[] = [
  { nom: 'Pousser', exercices: ['push_up', 'kb_press'] },
  { nom: 'Tirer', exercices: ['ring_rows', 'pull_up', 'hang'] },
  { nom: 'Jambes', exercices: ['goblet_squat', 'cossack_squat', 'deep_squat'] },
  { nom: 'Gainage', exercices: ['suitcase', 'hang_knee_raise'] },
  { nom: 'Explosivité', exercices: ['swing'] },
];

export type Saison = 'hiver' | 'printemps' | 'ete' | 'automne';

export const SAISONS: Record<Saison, { nom: string; arrivee: string }> = {
  hiver: { nom: 'Hiver', arrivee: "L'hiver est là" },
  printemps: { nom: 'Printemps', arrivee: 'Le printemps arrive' },
  ete: { nom: 'Été', arrivee: "L'été arrive" },
  automne: { nom: 'Automne', arrivee: "L'automne arrive" },
};

export interface Etape {
  nom: string;
  saison: Saison;
  /** Ce que cette étape apporte, à l'homme ou à la cour. */
  gains: readonly string[];
  /** Où voir chaque gain dans l'image, dans le même ordre : x, y et largeur, en pixels sur 1024. */
  vues?: readonly (readonly [x: number, y: number, largeur: number])[];
}

/**
 * Deux étapes par cycle de 5 semaines : la première après le test du cycle d'avant, la seconde au
 * milieu. La saison change au test le plus proche de la vraie date (27/12/2026). Mêmes étapes que
 * docs/avatar-script-gemini.md.
 */
export const ETAPES: readonly Etape[] = [
  { nom: 'Le départ', saison: 'hiver', gains: [] },
  {
    nom: 'Le déclic',
    saison: 'hiver',
    gains: ['Kettlebell', 'Corde à sauter'],
    vues: [
      [265, 585, 250],
      [728, 368, 250],
    ],
  },
  {
    nom: 'Les premiers effets',
    saison: 'hiver',
    gains: ['Kimono neuf', 'Kettlebell plus lourde'],
    vues: [
      [295, 245, 400],
      [262, 598, 250],
    ],
  },
  {
    nom: 'Les premiers effets',
    saison: 'hiver',
    gains: ['Anneaux'],
    vues: [[635, 215, 250]],
  },
  {
    nom: 'La fonte',
    saison: 'printemps',
    gains: ['Kimono bleu nuit', 'Ruban rouge', 'Kettlebell plus lourde'],
    vues: [
      [300, 240, 390],
      [365, 85, 230],
      [257, 600, 260],
    ],
  },
  {
    nom: 'La fonte',
    saison: 'printemps',
    gains: ['Sac de frappe'],
    vues: [[0, 262, 385]],
  },
  {
    nom: "L'élan",
    saison: 'printemps',
    gains: ['Épaules plus larges'],
    vues: [[293, 235, 402]],
  },
  {
    nom: "L'élan",
    saison: 'printemps',
    gains: ['Râtelier de kettlebells'],
    vues: [[864, 523, 160]],
  },
  {
    nom: 'Le solide',
    saison: 'printemps',
    gains: ['Tenue sans manches', 'Kettlebell plus lourde'],
    vues: [
      [300, 270, 400],
      [238, 608, 290],
    ],
  },
  {
    nom: 'Le solide',
    saison: 'printemps',
    gains: ['Barres parallèles'],
    vues: [[700, 556, 150]],
  },
  {
    nom: "L'athlète",
    saison: 'ete',
    gains: ['Tenue rouge sombre', 'Deuxième kettlebell'],
  },
  { nom: "L'athlète", saison: 'ete', gains: ['Mannequin de frappe'] },
  { nom: 'Le puissant', saison: 'ete', gains: ['Étincelles', 'Kettlebells plus lourdes'] },
  { nom: 'Le puissant', saison: 'ete', gains: ['Gants de frappe'] },
  { nom: 'Le colosse', saison: 'automne', gains: ['Tenue noire et rouge', 'Flammes'] },
  { nom: 'Le colosse', saison: 'automne', gains: ['Sandbag'] },
  {
    nom: 'Le maître',
    saison: 'automne',
    gains: ['Tenue noire et or', 'Aura dorée', 'Kettlebells plus lourdes'],
  },
  { nom: 'Le maître', saison: 'automne', gains: ["Poutre d'équilibre"] },
  {
    nom: 'La légende',
    saison: 'automne',
    gains: ['Tenue blanche et or', 'Yeux dorés', 'Kettlebells plus lourdes'],
  },
  { nom: 'La légende', saison: 'automne', gains: ['Dragon de lumière'] },
];
