import type { Programme } from '../data/schema';
import type { DateIso } from '../domain/dates';
import {
  analyser,
  changerDeNiveau,
  garderLeNiveau,
  nomDuNiveau,
  type EtatDeNiveau,
} from '../domain/progression';
import type { Jour } from '../domain/seance';
import { dateCourte } from './libelles';

/**
 * Progression d'un exercice : le compte des séances, et la proposition quand il y en a une.
 * L'appli propose, José valide d'un geste.
 */
export function Proposition({
  programme,
  etat,
  jours,
  date,
  surNiveau,
}: {
  programme: Programme;
  etat: EtatDeNiveau;
  jours: readonly Jour[];
  date: DateIso;
  surNiveau: (etat: EtatDeNiveau) => void;
}) {
  const niveaux = programme.exercices[etat.exercice]?.niveaux ?? [];
  const { hauts, requis, proposition, plafond, pas_avant } = analyser(programme, etat, jours, date);
  const actuel = nomDuNiveau(niveaux[etat.niveau]);
  if (proposition) {
    const vise = nomDuNiveau(niveaux[proposition.vers]);
    const monter = proposition.sens === 'monter';
    return (
      <div className="proposition" role="group" aria-label={`Proposition : ${vise ?? ''}`}>
        <p>
          {monter
            ? `${requis} séances propres en haut de la fourchette.`
            : `Bas de la fourchette manqué ${programme.progression.seances_pour_descendre} séances de suite.`}
        </p>
        <div className="actions">
          <button
            type="button"
            className="principal"
            onClick={() => surNiveau(changerDeNiveau(etat, proposition.vers, date))}
          >
            {monter ? 'Passer à' : 'Revenir à'}&nbsp;: {vise}
          </button>
          <button type="button" onClick={() => surNiveau(garderLeNiveau(etat, date))}>
            Garder {actuel}
          </button>
        </div>
      </div>
    );
  }
  if (plafond) return <p className="discret petit">Haut du dernier niveau atteint.</p>;
  if (pas_avant)
    return (
      <p className="discret petit">Niveau suivant possible à partir du {dateCourte(pas_avant)}.</p>
    );
  if (hauts > 0)
    return (
      <p className="discret petit">
        Haut de la fourchette : {hauts} {hauts > 1 ? 'séances' : 'séance'} sur {requis}.
      </p>
    );
  return null;
}
