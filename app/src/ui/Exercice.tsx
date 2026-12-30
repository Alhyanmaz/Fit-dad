import { Fragment, useState } from 'react';
import { XP_DE_RECORD } from '../data/jeu';
import type { Programme } from '../data/schema';
import type { DateIso } from '../domain/dates';
import {
  adapterLesValeurs,
  auHaut,
  changerDeNiveau,
  ciblesDuJour,
  demanderLaQualite,
  nomDuNiveau,
  seriesFaites,
  type EtatDeNiveau,
} from '../domain/progression';
import { decocher, type Jour, type Qualite, type Saisie } from '../domain/seance';
import {
  dateLongue,
  dosage,
  dosageDuSoin,
  etapeTexte,
  insecable,
  nomsDesEtapes,
  valeursTexte,
} from './libelles';
import { Proposition } from './Proposition';

/** Un nombre tapé au clavier ; grisé tant qu'il n'est que proposé. */
function Nombre({
  nom,
  valeur,
  proposee,
  surChangement,
}: {
  /** Nom complet, pour les lecteurs d'écran. */
  nom: string;
  valeur: number | null;
  proposee: number | null;
  surChangement: (valeur: number | null) => void;
}) {
  return (
    <input
      type="text"
      inputMode="numeric"
      enterKeyHint="done"
      autoComplete="off"
      aria-label={nom}
      value={valeur ?? ''}
      placeholder={proposee === null ? '–' : String(proposee)}
      onFocus={(e) => e.target.select()}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur();
      }}
      onChange={(e) => {
        const chiffres = e.target.value.replace(/\D/g, '').slice(0, 3);
        surChangement(chiffres === '' ? null : Number(chiffres));
      }}
    />
  );
}

/** Valeur saisie directement, ou réglée avec − et + ; grisée tant qu'elle n'est que proposée. */
export function Valeur({
  libelle,
  nom,
  valeur,
  proposee,
  repli,
  pas,
  surChangement,
}: {
  libelle: string;
  nom: string;
  valeur: number | null;
  proposee: number | null;
  /** Première valeur d'une série facultative, au premier appui sur − ou +. */
  repli: number;
  pas: number;
  surChangement: (valeur: number | null) => void;
}) {
  const depart = valeur ?? proposee;
  const regler = (ecart: number) =>
    surChangement(depart === null ? repli : Math.min(999, Math.max(0, depart + ecart)));
  return (
    <div className="valeur">
      <span className="valeur-nom">{libelle}</span>
      <div className="valeur-champ">
        <button type="button" aria-label={`${nom} : moins`} onClick={() => regler(-pas)}>
          −
        </button>
        <Nombre nom={nom} valeur={valeur} proposee={proposee} surChangement={surChangement} />
        <button type="button" aria-label={`${nom} : plus`} onClick={() => regler(pas)}>
          +
        </button>
      </div>
    </div>
  );
}

const PIEDS = ['Gauche', 'Droit'] as const;

const QUALITES: { valeur: Qualite; libelle: string }[] = [
  { valeur: 'propre', libelle: 'Propre' },
  { valeur: 'echec', libelle: "À l'échec ou dégradé" },
];

/** Un exercice du jour : sa case, son niveau, ses valeurs, et sa progression. */
export function Exercice({
  programme,
  id,
  jour,
  jours,
  etat,
  aujourdhui,
  battu = false,
  soin = false,
  surSaisie,
  surNiveau,
  surMinuteur,
}: {
  programme: Programme;
  id: string;
  jour: Jour;
  jours: readonly Jour[];
  etat: EtatDeNiveau;
  /** Le jour affiché est celui d'aujourd'hui : les niveaux se changent, les propositions s'affichent. */
  aujourdhui: boolean;
  /** La dernière séance de cet exercice est battue. */
  battu?: boolean;
  /** Exercice de soin : son nombre de séries est écrit en toutes lettres. */
  soin?: boolean;
  surSaisie: (saisie: Saisie | null) => void;
  surNiveau: (etat: EtatDeNiveau) => void;
  surMinuteur: ((cible_s: number, noms: string[] | null) => void) | null;
}) {
  const [deplie, setDeplie] = useState(false);
  const ex = programme.exercices[id];
  if (!ex) return null;
  const date: DateIso = jour.date;
  const saisie = jour.saisies[id];
  const niveau = saisie?.niveau ?? etat.niveau;
  const variante = nomDuNiveau(ex.niveaux?.[niveau]);
  const cibles = ciblesDuJour(programme, id, niveau, jours, date);
  const fait = saisie?.fait ?? false;
  const { nom } = ex;

  const depart: Saisie = saisie ?? {
    valeurs: cibles.valeurs.map(() => null),
    fait: false,
    niveau,
    variante,
    qualite: null,
    tenue_s: null,
    nom: null,
  };
  const enregistrer = (modif: Partial<Saisie>) => {
    const s = { ...depart, ...modif };
    const complete = {
      ...s,
      fait: ex.saisie === 'fait' || seriesFaites(ex, niveau, s.valeurs),
    };
    if (ex.saisie !== 'fait' && s.valeurs.every((v) => v === null)) return surSaisie(null);
    surSaisie({
      ...complete,
      tenue_s: complete.tenue_s ?? cibles.tenue_s,
      qualite: auHaut(ex, complete) ? complete.qualite : null,
    });
  };
  /**
   * Un appui sur la case valide les valeurs affichées, sauf si celles de José suffisent déjà (un
   * seul pied travaillé) ; un second retire la coche.
   */
  const cocher = () => {
    if (saisie?.fait) return surSaisie(decocher(saisie, cibles));
    if (seriesFaites(ex, niveau, depart.valeurs)) return enregistrer({});
    enregistrer({ valeurs: depart.valeurs.map((v, i) => v ?? cibles.valeurs[i] ?? null) });
  };

  const choisirNiveau = (rang: number) => {
    if (saisie)
      surSaisie({
        ...saisie,
        valeurs: adapterLesValeurs(ex, saisie.valeurs, niveau, rang),
        niveau: rang,
        variante: nomDuNiveau(ex.niveaux?.[rang]),
        qualite: null,
      });
    if (aujourdhui && rang !== etat.niveau) surNiveau(changerDeNiveau(etat, rang, date));
  };

  const noter = (rang: number, valeur: number | null) =>
    enregistrer({
      valeurs: cibles.valeurs.map((_, i) => (i === rang ? valeur : (depart.valeurs[i] ?? null))),
    });

  const pas = ex.pas ?? 1;
  const unite = ex.saisie === 'secondes' ? ', s' : '';
  const libelleDeSerie = (i: number) =>
    `${ex.serie ?? 'Série'}${cibles.valeurs.length > 1 ? ` ${i + 1}` : ''}`;
  const parPied = ex.niveaux?.[niveau]?.par_pied ?? false;
  // Trois séries ou plus, presque toujours identiques : une ligne, dépliée d'un appui.
  const repliee = cibles.valeurs.length > 2 && !parPied && !deplie;
  const derniere = jours.find((j) => j.date === cibles.derniere)?.saisies[id];
  const charges = ex.niveaux?.[niveau]?.charges_kg;

  return (
    <li className={`exercice${fait ? ' fait' : ''}`}>
      <div className="exercice-tete">
        <button
          type="button"
          className="case"
          aria-pressed={fait}
          aria-label={`${nom} : fait`}
          onClick={cocher}
        />
        <div className="exercice-titre">
          <p className="nom">{nom}</p>
          <p className="discret">{(soin ? dosageDuSoin : dosage)(ex, niveau)}</p>
        </div>
        {surMinuteur && (
          <button
            type="button"
            className="bouton-minuteur"
            aria-label={`Minuteur, ${nom}`}
            onClick={() =>
              surMinuteur(
                depart.valeurs[0] ?? cibles.valeurs[0] ?? 0,
                ex.etapes
                  ? nomsDesEtapes(ex.etapes)
                  : (charges?.map((kg) => `${ex.niveaux?.[niveau]?.max ?? ''} × ${kg} kg`) ?? null),
              )
            }
          >
            <IconeMinuteur />
          </button>
        )}
      </div>

      {ex.etapes && (
        <ol className="etapes">
          {ex.etapes.map((e) => (
            <li key={e.nom}>
              <span>{e.nom}</span>
              <span className="discret">{etapeTexte(e, ex.minuteur)}</span>
            </li>
          ))}
        </ol>
      )}

      {ex.niveaux && (
        <div className="exercice-corps">
          {ex.niveaux.length > 1 ? (
            <select
              aria-label={`${nom}, niveau`}
              value={niveau}
              disabled={!aujourdhui && !saisie}
              onChange={(e) => choisirNiveau(Number(e.target.value))}
            >
              {ex.niveaux.map((n, rang) => (
                <option key={rang} value={rang}>
                  {nomDuNiveau(n)}
                </option>
              ))}
            </select>
          ) : (
            <p className="discret">{variante}</p>
          )}

          {parPied ? (
            <div className="pieds" role="group" aria-label={`${nom}, par pied`}>
              <span />
              {PIEDS.map((pied) => (
                <span key={pied} className="valeur-nom">
                  {pied}
                </span>
              ))}
              {Array.from({ length: ex.series ?? 1 }, (_, serie) => (
                <Fragment key={serie}>
                  <span className="valeur-nom">Série {serie + 1}</span>
                  {PIEDS.map((pied, cote) => {
                    const rang = cote * (ex.series ?? 1) + serie;
                    return (
                      <div key={pied} className="valeur-champ">
                        <Nombre
                          nom={`${nom}, Série ${serie + 1}, pied ${pied.toLowerCase()}`}
                          valeur={depart.valeurs[rang] ?? null}
                          proposee={cibles.valeurs[rang] ?? null}
                          surChangement={(v) => noter(rang, v)}
                        />
                      </div>
                    );
                  })}
                </Fragment>
              ))}
            </div>
          ) : repliee ? (
            <button
              type="button"
              className="series-repliees"
              aria-expanded={false}
              aria-label={`${nom} : régler série par série`}
              onClick={() => setDeplie(true)}
            >
              <span className={saisie ? '' : 'discret'}>
                {cibles.valeurs.map((c, i) => depart.valeurs[i] ?? c ?? '–').join(' · ')}
              </span>
              <span className="lien-texte">Modifier</span>
            </button>
          ) : (
            <div className="valeurs">
              {cibles.valeurs.map((cible, i) => (
                <Valeur
                  key={i}
                  libelle={`${libelleDeSerie(i)}${charges ? ` · ${charges[i] ?? ''} kg` : unite}`}
                  nom={`${nom}, ${libelleDeSerie(i)}`}
                  valeur={depart.valeurs[i] ?? null}
                  proposee={cible}
                  repli={cibles.valeurs[0] ?? 0}
                  pas={pas}
                  surChangement={(v) => noter(i, v)}
                />
              ))}
              {ex.tenue_s && (
                <Valeur
                  libelle="Tenue, s"
                  nom={`${nom}, tenue`}
                  valeur={saisie ? depart.tenue_s : null}
                  proposee={cibles.tenue_s}
                  repli={ex.tenue_s.depart}
                  pas={ex.tenue_s.pas}
                  surChangement={(v) => {
                    if (saisie) enregistrer({ tenue_s: v ?? 0 });
                    else
                      enregistrer({
                        valeurs: cibles.valeurs,
                        tenue_s: v,
                      });
                  }}
                />
              )}
            </div>
          )}

          {battu && <p className="battu">Dernière séance battue : +{XP_DE_RECORD}</p>}
          {cibles.derniere && derniere && (
            <p className="discret petit">
              {dateLongue(cibles.derniere)} : {valeursTexte(ex, derniere)}
            </p>
          )}

          {saisie && demanderLaQualite(programme, etat, saisie, date) && (
            <div className="qualite" role="group" aria-label={`${nom}, qualité`}>
              <p>
                Technique propre, avec environ {programme.progression.reps_en_reserve} reps en
                réserve&nbsp;?
              </p>
              <div className="actions">
                {QUALITES.map((q) => (
                  <button
                    key={q.valeur}
                    type="button"
                    aria-pressed={saisie.qualite === q.valeur}
                    onClick={() => surSaisie({ ...saisie, qualite: q.valeur })}
                  >
                    {q.libelle}
                  </button>
                ))}
              </div>
            </div>
          )}

          {aujourdhui && saisie && saisie.niveau !== etat.niveau && (
            <p className="discret petit">
              Prochaine séance : {nomDuNiveau(ex.niveaux[etat.niveau])}.
            </p>
          )}
          {aujourdhui && (
            <Proposition
              programme={programme}
              etat={etat}
              jours={jours}
              date={date}
              surNiveau={surNiveau}
            />
          )}
        </div>
      )}
      {ex.note && <p className="note-exercice">{insecable(ex.note)}</p>}
    </li>
  );
}

export function IconeMinuteur() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 13.5V9.5M9.5 2.5h5M18 6.5l1.5-1.5" />
    </svg>
  );
}
