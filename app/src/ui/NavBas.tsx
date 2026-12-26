import type { ReactNode } from 'react';

export type Ecran = 'aujourdhui' | 'progres' | 'sauvegarde';

const ECRANS: { id: Ecran; nom: string; icone: ReactNode }[] = [
  {
    id: 'aujourdhui',
    nom: "Aujourd'hui",
    icone: (
      <>
        <rect x="3.5" y="5" width="17" height="15" rx="3" />
        <path d="M3.5 10h17M8 3v4M16 3v4M9 14.5l2 2 4-4" />
      </>
    ),
  },
  { id: 'progres', nom: 'Progrès', icone: <path d="M5 20V12M10 20V7M15 20v-5M20 20V4" /> },
  {
    id: 'sauvegarde',
    nom: 'Sauvegarde',
    icone: <path d="M12 3.5v11M8 11l4 4 4-4M4.5 16v2.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V16" />,
  },
];

/** Barre du bas : navigation par état, sans dépendre du chemin de l'URL. */
export function NavBas({ ecran, surEcran }: { ecran: Ecran; surEcran: (ecran: Ecran) => void }) {
  return (
    <nav className="nav-bas" aria-label="Écrans">
      {ECRANS.map(({ id, nom, icone }) => (
        <button
          key={id}
          type="button"
          className={`nav-item${ecran === id ? ' actif' : ''}`}
          aria-current={ecran === id ? 'page' : undefined}
          onClick={() => surEcran(id)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {icone}
          </svg>
          {nom}
        </button>
      ))}
    </nav>
  );
}
