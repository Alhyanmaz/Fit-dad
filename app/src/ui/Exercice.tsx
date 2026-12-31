import { Fragment, useState, type ReactNode } from 'react';
import { XP_DE_RECORD } from '../data/jeu';
import type { Programme } from '../data/schema';
import type { DateIso } from '../domain/dates';
import {
  changerDeNiveau,
  ciblesDuJour,
  demanderLaQualite,
  nomDuNiveau,
  type EtatDeNiveau,
} from '../domain/progression';
import { saisieEntamee, type Jour, type Qualite, type Saisie } from '../domain/seance';
import {
  ajouterSerie,
  autreNiveau,
  cocherEnPlus,
  cocherExercice,
  cocherSerie,
  decocherExercice,
  decocherSerie,
  nomsDesSeries,
  noterEnPlus,
  noterSerie,
  noterTenue,
  proposeesEnPlus,
  retirerEnPlus,
  saisieDuJour,
  serieFaite,
  seriesEnPlus,
  toutesFaites,
} from '../domain/series';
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
  avant = null,
  nom,
  valeur,
  proposee,
  repli,
  pas,
  surChangement,
}: {
  libelle: string | null;
  /** La case de la série, devant sa valeur. */
  avant?: ReactNode;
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
      {avant}
      {libelle && <span className="valeur-nom">{libelle}</span>}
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

/** La case d'une série : son numéro, puis une coche. */
function CaseDeSerie({
  serie,
  nom,
  faite,
  surAppui,
}: {
  serie: number;
  /** Nom complet, pour les lecteurs d'écran. */
  nom: string;
  faite: boolean;
  surAppui: () => void;
}) {
  return (
    <button
      type="button"
      className="case numero"
      aria-pressed={faite}
      aria-label={`${nom} : fait`}
      onClick={surAppui}
    >
      {!faite && <span>{serie + 1}</span>}
    </button>
  );
}

const PIEDS = ['Gauche', 'Droit'] as const;

/** Séries en plus par jour, au maximum : de quoi arrêter un doigt qui insiste. */
const EN_PLUS_MAX = 10;

const QUALITES: { valeur: Qualite; libelle: string }[] = [
  { valeur: 'propre', libelle: 'Propre' },
  { valeur: 'echec', libelle: "À l'échec ou dégradé" },
];

/** Un exercice du jour : sa case, celles de ses séries, son niveau, ses valeurs, sa progression. */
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

  const depart = saisieDuJour(ex, niveau, saisie);
  /** Ce qui est écrit en noir : une valeur notée, ou réglée puis décochée. */
  const reglee = (rang: number) => depart.valeurs[rang] ?? depart.prevues?.[rang] ?? null;
  const noter = (rang: number, valeur: number | null) =>
    surSaisie(noterSerie(ex, cibles, depart, rang, valeur));

  const choisirNiveau = (rang: number) => {
    if (saisie) surSaisie(autreNiveau(ex, depart, rang));
    if (aujourdhui && rang !== etat.niveau) surNiveau(changerDeNiveau(etat, rang, date));
  };

  const pas = ex.pas ?? 1;
  const series = ex.series ?? 0;
  const motDeSerie = ex.serie ?? 'Série';
  const nomDeSerie = (i: number) => `${nom}, ${motDeSerie}${series > 1 ? ` ${i + 1}` : ''}`;
  const caseDeSerie = (i: number) => {
    const faite = serieFaite(ex, depart, i);
    return (
      <CaseDeSerie
        key={i}
        serie={i}
        nom={nomDeSerie(i)}
        faite={faite}
        surAppui={() => surSaisie((faite ? decocherSerie : cocherSerie)(ex, cibles, depart, i))}
      />
    );
  };
  const enPlus = seriesEnPlus(ex, depart);
  const proposees = proposeesEnPlus(ex, cibles, depart);
  const proposeeEnPlus = proposees[0] ?? null;
  const nomEnPlus = (i: number) => `${nom}, ${motDeSerie} ${series + i + 1}`;
  /** Une série en plus : sa case la retire. */
  const caseEnPlus = (i: number) => {
    const faite = enPlus[i]?.some((v) => v !== null) ?? false;
    return (
      <CaseDeSerie
        key={`plus-${i}`}
        serie={series + i}
        nom={nomEnPlus(i)}
        faite={faite}
        surAppui={() => surSaisie((faite ? retirerEnPlus : cocherEnPlus)(ex, cibles, depart, i))}
      />
    );
  };
  const boutonEnPlus = series > 0 && enPlus.length < EN_PLUS_MAX && toutesFaites(ex, depart) && (
    <div className="actions">
      <button
        type="button"
        aria-label={`${nom} : ajouter 1 ${motDeSerie.toLowerCase()}`}
        onClick={() => surSaisie(ajouterSerie(ex, cibles, depart))}
      >
        + 1 {motDeSerie.toLowerCase()}
      </button>
    </div>
  );
  const casesDesSeries = (
    <div className="cases" role="group" aria-label={`${nom}, séries`}>
      {Array.from({ length: series }, (_, i) => caseDeSerie(i))}
      {enPlus.map((_, i) => caseEnPlus(i))}
    </div>
  );
  const noms = nomsDesSeries(ex);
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
          aria-pressed={fait || (saisieEntamee(depart) ? 'mixed' : false)}
          aria-label={`${nom} : fait`}
          onClick={() => surSaisie((fait ? decocherExercice : cocherExercice)(ex, cibles, depart))}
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
                reglee(0) ?? cibles.valeurs[0] ?? 0,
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

      {!ex.niveaux &&
        series > 1 &&
        (noms ? (
          <ul className="series-nommees">
            {noms.map((n, i) => (
              <li key={n}>
                {caseDeSerie(i)}
                <span>{n}</span>
              </li>
            ))}
            {enPlus.map((_, i) => (
              <li key={`plus-${i}`}>
                {caseEnPlus(i)}
                <span>En plus</span>
              </li>
            ))}
          </ul>
        ) : (
          casesDesSeries
        ))}
      {!ex.niveaux && boutonEnPlus}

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
              {Array.from({ length: series }, (_, serie) => (
                <Fragment key={serie}>
                  {caseDeSerie(serie)}
                  {PIEDS.map((pied, cote) => {
                    const rang = cote * series + serie;
                    return (
                      <div key={pied} className="valeur-champ">
                        <Nombre
                          nom={`${nomDeSerie(serie)}, pied ${pied.toLowerCase()}`}
                          valeur={reglee(rang)}
                          proposee={cibles.valeurs[rang] ?? null}
                          surChangement={(v) => noter(rang, v)}
                        />
                      </div>
                    );
                  })}
                </Fragment>
              ))}
              {enPlus.map((valeurs, i) => (
                <Fragment key={`plus-${i}`}>
                  {caseEnPlus(i)}
                  {PIEDS.map((pied, cote) => (
                    <div key={pied} className="valeur-champ">
                      <Nombre
                        nom={`${nomEnPlus(i)}, pied ${pied.toLowerCase()}`}
                        valeur={valeurs[cote] ?? null}
                        proposee={proposees[cote] ?? null}
                        surChangement={(v) =>
                          surSaisie(noterEnPlus(ex, cibles, depart, i * PIEDS.length + cote, v))
                        }
                      />
                    </div>
                  ))}
                </Fragment>
              ))}
            </div>
          ) : repliee ? (
            <>
              {casesDesSeries}
              <button
                type="button"
                className="series-repliees"
                aria-expanded={false}
                aria-label={`${nom} : régler série par série`}
                onClick={() => setDeplie(true)}
              >
                <span className={fait ? '' : 'discret'}>
                  {cibles.valeurs.map((c, i) => reglee(i) ?? c ?? '–').join(' · ')}
                  {enPlus.map(([v]) => ` + ${v ?? proposeeEnPlus ?? '–'}`)}
                </span>
                <span className="lien-texte">Modifier</span>
              </button>
            </>
          ) : (
            <div className="valeurs">
              {cibles.valeurs.map((cible, i) => (
                <Valeur
                  key={i}
                  avant={caseDeSerie(i)}
                  libelle={charges ? `${charges[i] ?? ''} kg` : null}
                  nom={nomDeSerie(i)}
                  valeur={reglee(i)}
                  proposee={cible}
                  repli={cibles.valeurs[0] ?? 0}
                  pas={pas}
                  surChangement={(v) => noter(i, v)}
                />
              ))}
              {enPlus.map(([v], i) => (
                <Valeur
                  key={`plus-${i}`}
                  avant={caseEnPlus(i)}
                  libelle={null}
                  nom={nomEnPlus(i)}
                  valeur={v ?? null}
                  proposee={proposeeEnPlus}
                  repli={proposeeEnPlus ?? 0}
                  pas={pas}
                  surChangement={(n) => surSaisie(noterEnPlus(ex, cibles, depart, i, n))}
                />
              ))}
              {ex.tenue_s && (
                <Valeur
                  libelle="Tenue, s"
                  nom={`${nom}, tenue`}
                  valeur={depart.tenue_s}
                  proposee={cibles.tenue_s}
                  repli={ex.tenue_s.depart}
                  pas={ex.tenue_s.pas}
                  surChangement={(v) => surSaisie(noterTenue(ex, cibles, depart, v))}
                />
              )}
            </div>
          )}

          {boutonEnPlus}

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
