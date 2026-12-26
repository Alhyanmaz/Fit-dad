import { useEffect, useRef, useState } from 'react';
import { etatDuMinuteur, signalEntre, type Intervalles } from '../domain/minuteur';
import { chrono, dureeTexte, type Intervalle } from './libelles';
import { debloquerLeSon, jouerLeSignal } from './sons';

/** Ce qu'une carte demande au minuteur. */
export interface DemandeDeMinuteur {
  /** Exercice ou catégorie : le réglage de José est gardé sous cette clé. */
  cle: string;
  titre: string;
  reglage: Intervalle;
  origine: Intervalle;
  noms: readonly string[];
  emom: boolean;
  muet: boolean;
  preparation_s: number;
}

const LECTURE_MS = 200;

/** Garde l'écran allumé pendant que le minuteur tourne, si le navigateur le permet (v1). */
function useEcranAllume(actif: boolean) {
  useEffect(() => {
    if (!actif || !('wakeLock' in navigator)) return;
    let verrou: WakeLockSentinel | null = null;
    let fini = false;
    const demander = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock.request('screen').then(
        (v) => {
          if (fini) void v.release();
          else verrou = v;
        },
        () => undefined,
      );
    };
    demander();
    document.addEventListener('visibilitychange', demander);
    return () => {
      fini = true;
      document.removeEventListener('visibilitychange', demander);
      void verrou?.release();
    };
  }, [actif]);
}

function Reglage({
  nom,
  valeur,
  texte,
  pas,
  min,
  surChangement,
}: {
  nom: string;
  valeur: number;
  texte: string;
  pas: number;
  min: number;
  surChangement: (valeur: number) => void;
}) {
  return (
    <div className="reglage">
      <span className="reglage-nom">{nom}</span>
      <div className="reglage-boutons">
        <button
          type="button"
          aria-label={`${nom} : moins`}
          disabled={valeur <= min}
          onClick={() => surChangement(Math.max(min, valeur - pas))}
        >
          −
        </button>
        <output aria-label={nom}>{texte}</output>
        <button
          type="button"
          aria-label={`${nom} : plus`}
          onClick={() => surChangement(valeur + pas)}
        >
          +
        </button>
      </div>
    </div>
  );
}

/**
 * Minuteur à intervalles, posé au-dessus de la barre du bas : il se règle, puis se lance à la main,
 * et continue de tourner quand José change d'onglet. Il ne coche rien.
 */
export function Minuteur({
  demande,
  surReglage,
  surFermer,
}: {
  demande: DemandeDeMinuteur;
  surReglage: (cle: string, reglage: Intervalle | null) => void;
  surFermer: () => void;
}) {
  const { cle, titre, origine, noms, emom, muet, preparation_s } = demande;
  const [reglage, setReglage] = useState(demande.reglage);
  const [ecoule, setEcoule] = useState(0);
  const [marche, setMarche] = useState(false);
  /** Heure à laquelle le minuteur aurait démarré sans pause ; dernière lecture. */
  const depart = useRef(0);
  const lu = useRef(0);
  const { travail_s, repos_s, tours } = reglage;
  useEcranAllume(marche);

  useEffect(() => {
    if (!marche) return;
    const intervalles: Intervalles = { preparation_s, travail_s, repos_s, tours, noms };
    const lire = () => {
      const maintenant = Date.now() - depart.current;
      const signal = signalEntre(intervalles, lu.current, maintenant);
      if (signal) jouerLeSignal(signal, muet);
      lu.current = maintenant;
      setEcoule(maintenant);
      if (etatDuMinuteur(intervalles, maintenant).phase === 'fini') setMarche(false);
    };
    const battement = setInterval(lire, LECTURE_MS);
    document.addEventListener('visibilitychange', lire);
    return () => {
      clearInterval(battement);
      document.removeEventListener('visibilitychange', lire);
    };
  }, [marche, preparation_s, travail_s, repos_s, tours, noms, muet]);

  const lancer = () => {
    if (!muet) debloquerLeSon();
    depart.current = Date.now() - ecoule;
    lu.current = ecoule;
    setMarche(true);
  };
  const recommencer = () => {
    setMarche(false);
    setEcoule(0);
  };
  const regler = (modif: Partial<Intervalle>) => {
    const nouveau = { ...reglage, ...modif };
    setReglage(nouveau);
    surReglage(cle, nouveau);
  };

  const pret = !marche && ecoule === 0;
  const etat = etatDuMinuteur({ preparation_s, travail_s, repos_s, tours, noms }, ecoule);
  const change =
    travail_s !== origine.travail_s || repos_s !== origine.repos_s || tours !== origine.tours;
  const libelleDeTour = emom ? 'Minute' : 'Tour';
  const phase = {
    preparation: 'Prépare-toi',
    travail: tours > 1 ? `${libelleDeTour} ${etat.tour} sur ${tours}` : titre,
    repos: 'Repos',
    fini: 'Terminé',
  }[etat.phase];

  return (
    <section
      className="minuteur"
      aria-label={`Minuteur, ${titre}`}
      data-phase={pret ? 'pret' : etat.phase}
    >
      <div className="minuteur-tete">
        <p className="minuteur-titre">{pret ? titre : phase}</p>
        <button
          type="button"
          className="minuteur-fermer"
          aria-label="Fermer le minuteur"
          onClick={surFermer}
        >
          ×
        </button>
      </div>
      {pret ? (
        <>
          <div className="reglages">
            <Reglage
              nom={emom ? 'Toutes les' : 'Travail'}
              valeur={travail_s}
              texte={dureeTexte(travail_s)}
              pas={travail_s >= 120 ? 15 : 5}
              min={5}
              surChangement={(v) => regler({ travail_s: v })}
            />
            {!emom && (
              <Reglage
                nom="Repos"
                valeur={repos_s}
                texte={dureeTexte(repos_s)}
                pas={5}
                min={0}
                surChangement={(v) => regler({ repos_s: v })}
              />
            )}
            <Reglage
              nom={`${libelleDeTour}s`}
              valeur={tours}
              texte={String(tours)}
              pas={1}
              min={1}
              surChangement={(v) => regler({ tours: v })}
            />
          </div>
          <div className="actions">
            <button type="button" className="principal" onClick={lancer}>
              Démarrer
            </button>
            {change && (
              <button
                type="button"
                onClick={() => {
                  setReglage(origine);
                  surReglage(cle, null);
                }}
              >
                Réglage d'origine
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          {tours > 1 && (
            <p className="minuteur-nom">
              {etat.phase === 'repos' && etat.nom ? `Ensuite : ${etat.nom}` : (etat.nom ?? titre)}
            </p>
          )}
          <p className="minuteur-chiffres" role="timer">
            {chrono(etat.reste_s)}
          </p>
          <div className="minuteur-avance" aria-hidden="true">
            <span style={{ transform: `scaleX(${1 - Math.min(1, etat.avance)})` }} />
          </div>
          <div className="actions">
            {etat.phase !== 'fini' && (
              <button
                type="button"
                className="principal"
                onClick={marche ? () => setMarche(false) : lancer}
              >
                {marche ? 'Pause' : 'Reprendre'}
              </button>
            )}
            <button type="button" onClick={recommencer}>
              Recommencer
            </button>
          </div>
        </>
      )}
    </section>
  );
}
