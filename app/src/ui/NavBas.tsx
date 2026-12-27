export type Ecran = 'seance' | 'heros';

const ECRANS: { id: Ecran; nom: string }[] = [
  { id: 'seance', nom: 'Séance' },
  { id: 'heros', nom: 'Héros' },
];

/** Barre du bas : navigation par état, sans dépendre du chemin de l'URL. */
export function NavBas({ ecran, surEcran }: { ecran: Ecran; surEcran: (ecran: Ecran) => void }) {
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
        </button>
      ))}
    </nav>
  );
}
