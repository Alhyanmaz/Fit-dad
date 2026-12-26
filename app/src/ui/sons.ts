import type { Signal } from '../domain/minuteur';

/** Sons et vibrations du minuteur, repris de la v1. Rien n'est bloquant si le téléphone refuse. */

let contexte: AudioContext | null = null;

/** À appeler pendant un appui : le navigateur n'autorise le son qu'à partir de là. */
export function debloquerLeSon(): void {
  try {
    contexte ??= new AudioContext();
    if (contexte.state === 'suspended') void contexte.resume();
  } catch {
    // Pas de son sur cet appareil.
  }
}

function bip(frequence: number, duree_s: number, dans_s = 0): void {
  if (!contexte) return;
  const debut = contexte.currentTime + dans_s;
  const oscillateur = contexte.createOscillator();
  const volume = contexte.createGain();
  oscillateur.frequency.value = frequence;
  oscillateur.connect(volume);
  volume.connect(contexte.destination);
  volume.gain.setValueAtTime(0.001, debut);
  volume.gain.exponentialRampToValueAtTime(0.4, debut + 0.02);
  volume.gain.exponentialRampToValueAtTime(0.001, debut + duree_s);
  oscillateur.start(debut);
  oscillateur.stop(debut + duree_s + 0.02);
}

const VIBRATIONS: Record<Signal, number | number[]> = {
  decompte: 60,
  travail: 350,
  repos: 150,
  fin: [300, 150, 300, 150, 300],
};

function sonner(signal: Signal): void {
  if (signal === 'decompte') bip(620, 0.12);
  else if (signal === 'travail') bip(990, 0.5);
  else if (signal === 'repos') bip(440, 0.4);
  else [0, 0.35, 0.7].forEach((dans_s) => bip(880, 0.28, dans_s));
}

/** « Muet » : la vibration seule. */
export function jouerLeSignal(signal: Signal, muet = false): void {
  try {
    if (!muet) sonner(signal);
    // `vibrate` manque sur certains navigateurs, malgré les types.
    (navigator as Partial<Navigator>).vibrate?.(VIBRATIONS[signal]);
  } catch {
    // Pas de son ni de vibration : l'affichage suffit.
  }
}
