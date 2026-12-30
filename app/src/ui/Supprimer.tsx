import { useState } from 'react';

/** Un bouton qui supprime en deux appuis : le premier demande, le second supprime. */
export function Supprimer({
  libelle,
  surSupprimer,
}: {
  libelle: string;
  surSupprimer: () => void;
}) {
  const [demande, setDemande] = useState(false);
  if (!demande)
    return (
      <button type="button" onClick={() => setDemande(true)}>
        {libelle}
      </button>
    );
  return (
    <>
      <button
        type="button"
        className="principal"
        onClick={() => {
          setDemande(false);
          surSupprimer();
        }}
      >
        Supprimer pour de bon&nbsp;?
      </button>
      <button type="button" onClick={() => setDemande(false)}>
        Garder
      </button>
    </>
  );
}
