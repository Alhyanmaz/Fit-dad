import { useMemo, useState, type ReactNode } from 'react';
import type { Programme } from '../data/schema';
import {
  COTES,
  estSupprimable,
  fichesDuJour,
  nomsAChanger,
  nouvelleFiche,
  programmeDesSoins,
  type ExerciceAjoute,
  type Fiche,
  type FicheDuJour,
} from '../domain/blessures';
import type { DateIso } from '../domain/dates';
import { avecSaisie, estJourOff, etatDe, lettreDuJour } from '../domain/seance';
import type { Carnet } from './carnet';
import { Fleur } from './decor';
import { demandeDeMinuteur } from './demande';
import { Exercice } from './Exercice';
import { dateCourte, dateLongue, insecable, pluriel } from './libelles';
import type { DemandeDeMinuteur } from './Minuteur';

const NOM_DU_COTE: Record<(typeof COTES)[number], string> = {
  gauche: 'côté gauche',
  droit: 'côté droit',
  'les deux': 'les deux côtés',
};

/** Ce que José a écrit de la blessure, sinon le nombre d'exercices du jour. */
const resume = ({ fiche, exercices }: FicheDuJour): string =>
  [fiche.nom.trim(), fiche.cote && NOM_DU_COTE[fiche.cote]].filter(Boolean).join(', ') ||
  pluriel(exercices.length, 'exercice');

const titre = (f: FicheDuJour): string => f.zone.trim() || 'Sans zone';

/** L'onglet « Blessures » (docs/SPEC.md §5.7) : une fiche par zone, et ses soins du jour. */
export function Blessures({
  programme,
  carnet,
  aujourdhui,
  date,
  surAujourdhui,
  surMinuteur,
}: {
  programme: Programme;
  carnet: Carnet;
  /** Date du téléphone. */
  aujourdhui: DateIso;
  /** Jour affiché : aujourd'hui, ou un jour passé à compléter. */
  date: DateIso;
  surAujourdhui: () => void;
  surMinuteur: (demande: DemandeDeMinuteur) => void;
}) {
  const { jours, blessures, options } = carnet;
  const jour = carnet.jour(date);
  const lettre = lettreDuJour(programme, jours, date);
  const { actives, gueries } = fichesDuJour(programme, blessures, lettre);
  const soins = useMemo(
    () => programmeDesSoins(programme, blessures, options.noms),
    [programme, blessures, options.noms],
  );
  // Au départ s'ouvre la première fiche qui a encore un soin à faire.
  const [ouvertes, setOuvertes] = useState<readonly string[]>(() =>
    actives
      .filter((f) => etatDe(f.exercices, jour.saisies) !== 'fait')
      .slice(0, 1)
      .map((f) => f.id),
  );
  const [ajout, setAjout] = useState(false);
  const basculer = (id: string) =>
    setOuvertes(ouvertes.includes(id) ? ouvertes.filter((o) => o !== id) : [...ouvertes, id]);

  return (
    <main className="ecran blessures">
      <header className="enseigne">
        <h1>Blessures</h1>
        <p>
          {dateLongue(date)} · {estJourOff(programme, jours, date) ? 'jour off, soins' : 'jour'}{' '}
          {lettre}
        </p>
      </header>

      <div className="corps">
        {date !== aujourdhui && (
          <p className="bandeau">
            Tu complètes un jour passé.{' '}
            <button type="button" className="lien" onClick={surAujourdhui}>
              Revenir à aujourd'hui
            </button>
          </p>
        )}

        <div>
          {actives.map((f) => {
            const etat = etatDe(f.exercices, jour.saisies);
            const ouverte = ouvertes.includes(f.id);
            return (
              <section key={f.id} className="quete" data-etat={etat} aria-label={titre(f)}>
                <h2>
                  <button
                    type="button"
                    className="quete-ligne"
                    aria-expanded={ouverte}
                    onClick={() => basculer(f.id)}
                  >
                    <Fleur etat={etat} />
                    <span>
                      <strong>{titre(f)}</strong>
                      <small>{resume(f)}</small>
                    </span>
                  </button>
                </h2>
                {ouverte && (
                  <div className="categorie">
                    {f.consigne && <p className="discret">{f.consigne}</p>}
                    <ul className="liste">
                      {f.exercices.map((id) => {
                        const ex = soins.exercices[id];
                        const minuteur = ex?.minuteur;
                        return (
                          <Exercice
                            key={id}
                            programme={soins}
                            id={id}
                            jour={jour}
                            jours={jours}
                            etat={carnet.niveau(id)}
                            aujourdhui={date === aujourdhui}
                            soin
                            surSaisie={(s) => carnet.modifierJour(avecSaisie(jour, id, s))}
                            surNiveau={carnet.modifierNiveau}
                            surMinuteur={
                              minuteur
                                ? (cible_s, noms) =>
                                    surMinuteur(
                                      demandeDeMinuteur(programme, options, {
                                        cle: id,
                                        titre: ex.nom,
                                        minuteur,
                                        cible_s,
                                        noms,
                                      }),
                                    )
                                : null
                            }
                          />
                        );
                      })}
                    </ul>
                    <MaFiche
                      programme={programme}
                      carnet={carnet}
                      fiche={f.fiche}
                      aujourdhui={aujourdhui}
                    />
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {ajout ? (
          <Ajouter
            surAjout={(blessure) => {
              const fiche = nouvelleFiche(blessures, blessure);
              carnet.modifierFiche(fiche);
              setOuvertes([...ouvertes, fiche.id]);
              setAjout(false);
            }}
            surAnnuler={() => setAjout(false)}
          />
        ) : (
          <div className="actions">
            <button type="button" onClick={() => setAjout(true)}>
              + Ajouter une blessure
            </button>
          </div>
        )}

        {gueries.length > 0 && (
          <details className="panneau par-exercice">
            <summary>Guéries ({gueries.length})</summary>
            <ul className="lignes">
              {gueries.map((f) => (
                <li key={f.id}>
                  <span>
                    <strong>{titre(f)}</strong>
                    <small>
                      {[f.fiche.nom.trim(), f.fiche.guerie_le && dateCourte(f.fiche.guerie_le)]
                        .filter(Boolean)
                        .join(', ')}
                    </small>
                  </span>
                  <span className="actions">
                    <button
                      type="button"
                      aria-label={`Rouvrir : ${titre(f)}`}
                      onClick={() => carnet.modifierFiche({ ...f.fiche, guerie_le: null })}
                    >
                      Rouvrir
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </main>
  );
}

function Champ({ libelle, children }: { libelle: string; children: ReactNode }) {
  return (
    <label className="champ">
      <span>{libelle}</span>
      {children}
    </label>
  );
}

function Texte({
  libelle,
  valeur,
  exemple,
  surChangement,
}: {
  libelle: string;
  valeur: string;
  exemple?: string;
  surChangement: (valeur: string) => void;
}) {
  return (
    <Champ libelle={libelle}>
      <input
        type="text"
        enterKeyHint="done"
        autoComplete="off"
        value={valeur}
        placeholder={exemple}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
        }}
        onChange={(e) => surChangement(e.target.value)}
      />
    </Champ>
  );
}

/** Les deux exercices d'une blessure ajoutée : leur nom et leur dosage. */
function ExercicesAjoutes({
  exercices,
  surChangement,
}: {
  exercices: readonly ExerciceAjoute[];
  surChangement: (exercices: ExerciceAjoute[]) => void;
}) {
  const changer = (rang: number, modif: Partial<ExerciceAjoute>) =>
    surChangement(exercices.map((e, i) => (i === rang ? { ...e, ...modif } : e)));
  return exercices.map((e, i) => (
    <div key={i} className="champs">
      <Texte
        libelle={`Exercice ${i + 1}`}
        valeur={e.nom}
        surChangement={(nom) => changer(i, { nom })}
      />
      <Texte
        libelle="Son dosage"
        valeur={e.dosage}
        exemple="2 séries × 10 reps"
        surChangement={(dosage) => changer(i, { dosage })}
      />
    </div>
  ));
}

/** « Guérie », et ce que José écrit sur sa blessure ; tout s'enregistre au fil de la frappe. */
function MaFiche({
  programme,
  carnet,
  fiche,
  aujourdhui,
}: {
  programme: Programme;
  carnet: Carnet;
  fiche: Fiche;
  aujourdhui: DateIso;
}) {
  const [ouverte, setOuverte] = useState(false);
  const [aSupprimer, setASupprimer] = useState(false);
  const { options } = carnet;
  const bandes = nomsAChanger(programme, fiche.id);
  const changer = (modif: Partial<Fiche>) => carnet.modifierFiche({ ...fiche, ...modif });
  const { ajout } = fiche;
  return (
    <>
      <div className="actions">
        <button type="button" onClick={() => changer({ guerie_le: aujourdhui })}>
          Guérie
        </button>
        <button type="button" aria-expanded={ouverte} onClick={() => setOuverte(!ouverte)}>
          Ma fiche
        </button>
      </div>
      {ouverte && (
        <div className="champs" role="group" aria-label="Ma fiche">
          <p className="discret petit">Ces notes restent sur ton téléphone.</p>
          {ajout && (
            <Texte
              libelle="Zone"
              valeur={ajout.zone}
              surChangement={(zone) => changer({ ajout: { ...ajout, zone } })}
            />
          )}
          <Texte
            libelle="Nom de la blessure"
            valeur={fiche.nom}
            surChangement={(nom) => changer({ nom })}
          />
          <Champ libelle="Côté">
            <select
              value={fiche.cote ?? ''}
              onChange={(e) =>
                changer({ cote: COTES.find((cote) => cote === e.target.value) ?? null })
              }
            >
              <option value="">Non précisé</option>
              {COTES.map((cote) => (
                <option key={cote} value={cote}>
                  {cote.charAt(0).toUpperCase() + cote.slice(1)}
                </option>
              ))}
            </select>
          </Champ>
          <Champ libelle="Depuis le">
            <input
              type="date"
              max={aujourdhui}
              value={fiche.depuis ?? ''}
              onChange={(e) => changer({ depuis: e.target.value || null })}
            />
          </Champ>
          <Champ libelle="Avis reçu">
            <textarea
              rows={3}
              value={fiche.avis}
              onChange={(e) => changer({ avis: e.target.value })}
            />
          </Champ>
          {ajout && (
            <ExercicesAjoutes
              exercices={ajout.exercices}
              surChangement={(exercices) => changer({ ajout: { ...ajout, exercices } })}
            />
          )}
          {bandes.length > 0 && (
            <>
              <p>Mes bandes, de la plus souple à la plus forte</p>
              {bandes.map(({ cle, nom }) => (
                <Texte
                  key={cle}
                  libelle={nom}
                  valeur={options.noms[cle] ?? ''}
                  exemple="Son nom ou sa couleur"
                  surChangement={(valeur) =>
                    carnet.modifierOptions({
                      ...options,
                      noms: { ...options.noms, [cle]: valeur },
                    })
                  }
                />
              ))}
            </>
          )}
          {estSupprimable(fiche, carnet.jours) && (
            <div className="actions">
              <button
                type="button"
                className={aSupprimer ? 'principal' : undefined}
                onClick={() => (aSupprimer ? carnet.supprimerFiche(fiche.id) : setASupprimer(true))}
              >
                {aSupprimer ? insecable('Supprimer pour de bon ?') : 'Supprimer cette fiche'}
              </button>
              {aSupprimer && (
                <button type="button" onClick={() => setASupprimer(false)}>
                  Garder
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

const EXERCICE_VIDE: ExerciceAjoute = { nom: '', dosage: '' };

function Ajouter({
  surAjout,
  surAnnuler,
}: {
  surAjout: (blessure: { zone: string; nom: string; exercices: ExerciceAjoute[] }) => void;
  surAnnuler: () => void;
}) {
  const [zone, setZone] = useState('');
  const [nom, setNom] = useState('');
  const [exercices, setExercices] = useState([EXERCICE_VIDE, EXERCICE_VIDE]);
  return (
    <section className="panneau" aria-labelledby="ajouter">
      <h2 id="ajouter">Nouvelle blessure</h2>
      <p className="discret petit">
        Seule la zone est obligatoire ; le reste se complète dans « Ma fiche ».
      </p>
      <div className="champs">
        <Texte libelle="Zone" valeur={zone} exemple="Genou, coude…" surChangement={setZone} />
        <Texte libelle="Nom de la blessure" valeur={nom} surChangement={setNom} />
        <ExercicesAjoutes exercices={exercices} surChangement={setExercices} />
      </div>
      <div className="actions">
        <button
          type="button"
          className="principal"
          disabled={zone.trim() === ''}
          onClick={() => surAjout({ zone: zone.trim(), nom: nom.trim(), exercices })}
        >
          Ajouter
        </button>
        <button type="button" onClick={surAnnuler}>
          Annuler
        </button>
      </div>
    </section>
  );
}
