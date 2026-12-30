export type Ecran = 'seance' | 'heros' | 'blessures';

const ECRANS: { id: Ecran; nom: string }[] = [
  { id: 'seance', nom: 'Séance' },
  { id: 'heros', nom: 'Héros' },
  { id: 'blessures', nom: 'Blessures' },
];

/** Barre du bas : navigation par état, sans dépendre du chemin de l'URL. */
export function NavBas({
  ecran,
  soins,
  surEcran,
}: {
  ecran: Ecran;
  /** Soins qui restent à faire aujourd'hui. */
  soins: number;
  surEcran: (ecran: Ecran) => void;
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
    </nav>
  );
}
