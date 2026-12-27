import type { Etat } from '../domain/seance';
import { imageDe } from './avatars';

/** Le décor « japonais moderne » : les images de José, et ce qui les prolonge (docs/SPEC.md §5). */

const TAILLE = 1024;

/** Un morceau carré ou large de l'image d'une étape ; x, y et largeur en pixels sur 1024. */
export function Extrait({
  etape,
  x = 0,
  y = 0,
  largeur = TAILLE,
  classe,
  alt = '',
}: {
  etape: number;
  x?: number;
  y?: number;
  largeur?: number;
  classe: string;
  alt?: string;
}) {
  return (
    <div className={`extrait ${classe}`}>
      <img
        src={imageDe(etape)}
        alt={alt}
        style={{
          width: `${(100 * TAILLE) / largeur}%`,
          transform: `translate(${(-100 * x) / TAILLE}%, ${(-100 * y) / TAILLE}%)`,
        }}
      />
    </div>
  );
}

/** Barre d'avancement ; `part` de 0 à 1. */
export function Barre({ part, libelle }: { part: number; libelle: string }) {
  const pourcent = Math.round(100 * Math.min(1, Math.max(0, part)));
  return (
    <span
      className="barre"
      role="progressbar"
      aria-label={libelle}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pourcent}
    >
      <span style={{ width: `${pourcent}%` }} />
    </span>
  );
}

/** Un pétale échancré, dessiné vers le haut depuis le centre de la fleur. */
const PETALE = 'M0 0C-7-3-7.6-11.6-3.4-14.4Q-1.4-15.4 0-13.2Q1.4-15.4 3.4-14.4C7.6-11.6 7-3 0 0Z';
const TOURS = [0, 72, 144, 216, 288];

/** Où en est une quête : cercle vide, petite fleur dans le cercle, ou fleur ouverte et cochée. */
export function Fleur({ etat }: { etat: Etat }) {
  return (
    <svg className="fleur" viewBox="-17 -17 34 34" aria-hidden="true">
      {etat !== 'fait' && <circle r="13" />}
      {etat !== 'rien' && (
        <g transform={etat === 'fait' ? 'scale(1.08)' : 'scale(0.62)'}>
          {TOURS.map((angle) => (
            <path key={angle} className="petale" d={PETALE} transform={`rotate(${angle})`} />
          ))}
        </g>
      )}
      {etat === 'fait' && <path className="coche" d="M-6 0.500l4.200 4.600 7.800-9.200" />}
    </svg>
  );
}
