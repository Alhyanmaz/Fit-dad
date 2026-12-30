import { useEffect, useRef, useState } from 'react';
import type { DateIso } from '../domain/dates';
import { nouvelId, remarquesACopier, type Remarque } from '../domain/remarques';
import type { Carnet } from './carnet';
import { Supprimer } from './Supprimer';
import { dateCourte, texteDesRemarques } from './libelles';

/**
 * Les changements que José voudrait dans l'appli : il les note par-dessus l'écran en cours, puis
 * les copie d'un geste pour les coller à Claude. Rien ne part tout seul (docs/SPEC.md §5.8).
 */
export function Remarques({
  carnet,
  ecran,
  aujourdhui,
  surFermer,
}: {
  carnet: Carnet;
  /** Nom de l'écran affiché derrière, noté avec la remarque. */
  ecran: string;
  aujourdhui: DateIso;
  surFermer: () => void;
}) {
  const { remarques } = carnet;
  const dialogue = useRef<HTMLDialogElement>(null);
  const champ = useRef<HTMLTextAreaElement>(null);
  const [id] = useState(() => nouvelId(remarques));
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => {
    dialogue.current?.showModal();
    champ.current?.focus();
  }, []);

  const autres = remarques.filter((r) => r.id !== id).sort((a, b) => b.id - a.id);
  const aCopier = remarquesACopier(remarques).length;
  /** Une remarque vide n'est pas gardée. */
  const ecrire = (remarque: Remarque) => {
    setMessage(null);
    if (remarque.texte === '') carnet.supprimerRemarque(remarque.id);
    else carnet.modifierRemarque(remarque);
  };
  const copier = () => {
    navigator.clipboard.writeText(texteDesRemarques(remarques)).then(
      () => setMessage('Copié : colle-le dans Claude Code.'),
      () => setMessage('Le téléphone a refusé la copie. Réessaie.'),
    );
  };

  return (
    <dialog
      ref={dialogue}
      className="remarques"
      aria-labelledby="titre-remarques"
      onClose={surFermer}
    >
      <div className="titre-ligne">
        <h2 id="titre-remarques">Changements souhaités</h2>
        <button
          type="button"
          className="fermer"
          aria-label="Fermer"
          onClick={() => dialogue.current?.close()}
        >
          ×
        </button>
      </div>
      <label className="champ">
        <span>
          {ecran}, {dateCourte(aujourdhui)}
        </span>
        <textarea
          ref={champ}
          rows={4}
          placeholder="Ce que tu voudrais changer"
          value={remarques.find((r) => r.id === id)?.texte ?? ''}
          onChange={(e) => ecrire({ id, le: aujourdhui, ecran, texte: e.target.value })}
        />
      </label>
      <p className="discret petit">
        Enregistré au fil de la frappe, sur ton téléphone. Rien ne part tout seul.
      </p>
      <div className="actions">
        <button type="button" className="principal" disabled={aCopier === 0} onClick={copier}>
          Copier{aCopier > 1 ? ` les ${aCopier}` : ''} pour Claude
        </button>
      </div>
      {message && (
        <p className="bandeau" role="status">
          {message}
        </p>
      )}

      {autres.length > 0 && (
        <section aria-label="Déjà notés">
          <h3>Déjà notés</h3>
          <ul>
            {autres.map((r) => (
              <li key={r.id} className="remarque">
                <label className="champ">
                  <span>
                    {r.ecran}, {dateCourte(r.le)}
                  </span>
                  <textarea
                    rows={2}
                    value={r.texte}
                    onChange={(e) => carnet.modifierRemarque({ ...r, texte: e.target.value })}
                  />
                </label>
                <div className="actions">
                  <Supprimer
                    libelle="Supprimer"
                    surSupprimer={() => carnet.supprimerRemarque(r.id)}
                  />
                </div>
              </li>
            ))}
          </ul>
          {autres.length > 1 && (
            <div className="actions">
              <Supprimer
                libelle="Tout supprimer"
                surSupprimer={() => autres.forEach((r) => carnet.supprimerRemarque(r.id))}
              />
            </div>
          )}
        </section>
      )}
    </dialog>
  );
}
