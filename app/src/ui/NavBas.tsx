export type Ecran = 'seance' | 'heros' | 'blessures';

export const ECRANS: { id: Ecran; nom: string }[] = [
  { id: 'seance', nom: 'Séance' },
  { id: 'heros', nom: 'Héros' },
  { id: 'blessures', nom: 'Blessures' },
];

/** Barre du bas : navigation par état, sans dépendre du chemin de l'URL. */
export function NavBas({
  ecran,
  soins,
  surEcran,
  surRemarque,
}: {
  ecran: Ecran;
  /** Soins qui restent à faire aujourd'hui. */
  soins: number;
  surEcran: (ecran: Ecran) => void;
  /** Noter un changement souhaité, sans quitter l'écran. */
  surRemarque: () => void;
}) {
  return (
    <nav className="nav-bas" aria-label="Écrans">
      {ECRANS.map(({ id, nom }) => (
        <button
          key={id}
          type="button"
          aria-current={ecran === id ? 'page' : undefined}
          onClick={() => surEcran(id)}
        >
          {nom}
          {id === 'blessures' && soins > 0 && (
            <span className="reste">
              {soins}
              <span className="hors-vue"> à faire aujourd'hui</span>
            </span>
          )}
        </button>
      ))}
      <button
        type="button"
        className="noter"
        aria-label="Noter un changement"
        onClick={surRemarque}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19zM14 6.500l3.500 3.500" />
        </svg>
      </button>
    </nav>
  );
}
