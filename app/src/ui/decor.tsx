import type { Etat } from '../domain/seance';
import { imageDe } from './avatars';

/** Le décor de « La cour » : ce qui vient des images de José (docs/SPEC.md §5). */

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

/** Barre d'avancement en corde tressée ; `part` de 0 à 1. */
export function Corde({ part, libelle }: { part: number; libelle: string }) {
  const pourcent = Math.round(100 * Math.min(1, Math.max(0, part)));
  return (
    <span
      className="corde"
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

/** Où en est une quête : anneau de corde vide, marqué ou coché. */
export function Anneau({ etat }: { etat: Etat }) {
  return (
    <svg className="anneau" viewBox="0 0 34 34" aria-hidden="true" data-etat={etat}>
      <circle className="anneau-fond" cx="17" cy="17" r="13" />
      <circle className="anneau-corde" cx="17" cy="17" r="13" />
      {etat === 'entame' && <circle className="anneau-point" cx="17" cy="17" r="5" />}
      {etat === 'fait' && <path d="M11 17l4.5 5 8-10" />}
    </svg>
  );
}

const TUILES = Array.from({ length: 18 }, (_, i) => i * 23.5);

/** Rang de tuiles qui sépare l'image de la page. */
export function Tuiles() {
  return (
    <svg className="tuiles" viewBox="0 0 412 30" preserveAspectRatio="none" aria-hidden="true">
      <path className="tuiles-faitage" d="M0 4H412V17H0Z" />
      {TUILES.map((x) => (
        <g key={x}>
          <path d={`M${x} 5v12`} />
          <circle cx={x} cy="19" r="8.5" />
          <circle className="tuiles-creux" cx={x} cy="19" r="3.2" />
        </g>
      ))}
    </svg>
  );
}
