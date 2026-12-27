import { useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Categorie, Programme, ReglageDeMinuteur } from '../data/schema';
import { ajouterJours, joursEntre, type DateIso } from '../domain/dates';
import {
  bilanDXp,
  niveauDuTotal,
  quetesDuJour,
  type Position,
  type QueteDuJour,
} from '../domain/jeu';
import {
  estJourOff,
  etatDe,
  exercicesDe,
  lettreDuJour,
  lettreFaite,
  seancesDeLaSemaine,
  semaineDuProgramme,
  type Etat,
  type Saisie,
} from '../domain/seance';
import { joursSansSauvegarde } from '../storage/sauvegarde';
import type { Carnet } from './carnet';
import { Anneau, Corde, Extrait } from './decor';
import { Exercice, IconeMinuteur } from './Exercice';
import type { Ancre } from './Heros';
import { dateCourte, dateLongue, intervalleTexte, pluriel, reglageDOrigine } from './libelles';
import type { DemandeDeMinuteur } from './Minuteur';

type IdDeMoment = Programme['moments'][number]['id'];

/** Le moment en cours : matin avant 12h, midi jusqu'à 17h, soir ensuite. */
function momentDeLHeure(heure: number): IdDeMoment {
  if (heure < 12) return 'matin';
  return heure < 17 ? 'midi' : 'soir';
}

const ETATS: Record<Etat, string> = { rien: 'à faire', entame: 'en cours', fait: 'fait' };

/** La séance d'un jour : l'enseigne, puis les quêtes du matin au soir (docs/SPEC.md §3 et §5). */
export function Seance({
  programme,
  carnet,
  aujourdhui,
  date,
  position,
  etape,
  surDate,
  surMinuteur,
  surHeros,
}: {
  programme: Programme;
  carnet: Carnet;
  /** Date du téléphone. */
  aujourdhui: DateIso;
  /** Jour affiché : aujourd'hui, ou un jour passé à compléter. */
  date: DateIso;
  position: Position;
  /** Étape de l'avatar affichée. */
  etape: number;
  surDate: (date: DateIso) => void;
  surMinuteur: (demande: DemandeDeMinuteur) => void;
  surHeros: (ancre: Ancre) => void;
}) {
  const { jours, options } = carnet;
  const jour = carnet.jour(date);
  const lettre = lettreDuJour(programme, jours, date);
  const off = estJourOff(programme, jours, date);
  const commencee = lettreFaite(programme, jour) !== null;
  const quetes = quetesDuJour(programme, date, lettre, off).map((q) => ({
    ...q,
    etat: etatDe(q.ids, jour.saisies),
  }));

  const { bilan, niveau, monte } = useMemo(() => {
    const bilan = bilanDXp(programme, jours, aujourdhui);
    const niveau = niveauDuTotal(bilan.total);
    const hier = bilanDXp(
      programme,
      jours.filter((j) => j.date !== aujourdhui),
      aujourdhui,
    );
    return { bilan, niveau, monte: niveau.niveau > niveauDuTotal(hier.total).niveau };
  }, [programme, jours, aujourdhui]);

  // Au départ s'ouvre la quête entamée, sinon la première à faire du moment ; ensuite, rien ne
  // bouge tout seul.
  const [ouverte, setOuverte] = useState<string | null>(() => {
    const moment = date === aujourdhui ? momentDeLHeure(new Date().getHours()) : 'matin';
    const choix =
      quetes.find((q) => q.etat === 'entame') ??
      quetes.find((q) => q.moment === moment && q.etat !== 'fait');
    return choix?.id ?? null;
  });
  /** Ouvre une quête et ferme l'autre, sans que la ligne touchée saute à l'écran. */
  const basculer = (id: string, ligne: HTMLElement) => {
    const avant = ligne.getBoundingClientRect().top;
    flushSync(() => setOuverte(ouverte === id ? null : id));
    window.scrollBy(0, ligne.getBoundingClientRect().top - avant);
  };

  const saisir = (id: string, saisie: Saisie | null) => {
    const autres = Object.entries(jour.saisies).filter(([autre]) => autre !== id);
    const saisies = Object.fromEntries(saisie ? [...autres, [id, saisie] as const] : autres);
    carnet.modifierJour({ ...jour, saisies });
  };
  const choisirOff = (voulu: boolean) => {
    const parDefaut = estJourOff(
      programme,
      jours.filter((j) => j.date !== date),
      date,
    );
    carnet.modifierJour({ ...jour, off: voulu === parDefaut ? null : voulu });
  };
  /** Le nom vaut pour les prochains soirs, et pour ce soir s'il est déjà coché. */
  const nommer = (id: string, nom: string) => {
    carnet.modifierOptions({ ...options, noms: { ...options.noms, [id]: nom } });
    const saisie = jour.saisies[id];
    if (saisie) saisir(id, { ...saisie, nom: nom || null });
  };
  const demander = (
    cle: string,
    titre: string,
    m: ReglageDeMinuteur,
    cible_s: number,
    noms: string[] | null,
  ) => {
    const origine = reglageDOrigine(m, cible_s);
    const garde = options.minuteurs[cle];
    surMinuteur({
      cle,
      titre,
      origine,
      reglage: garde ? { ...garde, travail_s: garde.travail_s ?? origine.travail_s } : origine,
      noms: noms ?? m.noms ?? [],
      emom: m.emom ?? false,
      muet: m.muet ?? false,
      preparation_s: programme.minuteur.preparation_s,
    });
  };

  const essai = joursEntre(date, programme.debut);
  const sansSauvegarde = joursSansSauvegarde(jours, options.dernier_export, aujourdhui);
  const records = bilan.records[date] ?? [];

  return (
    <main className="ecran">
      <header>
        <Extrait etape={etape} y={75} classe="vue" alt="Ton guerrier dans la cour" />
        <div className="enseigne">
          <div className="enseigne-date">
            <button
              type="button"
              aria-label="Jour précédent"
              onClick={() => surDate(ajouterJours(date, -1))}
            >
              ‹
            </button>
            <h1>{dateLongue(date)}</h1>
            <button
              type="button"
              aria-label="Jour suivant"
              disabled={date >= aujourdhui}
              onClick={() => surDate(ajouterJours(date, 1))}
            >
              ›
            </button>
          </div>
          <p className="enseigne-ligne grande">
            <strong>{off ? 'Jour off' : `Séance ${lettre}`}</strong>
            <strong>Niveau {niveau.niveau}</strong>
          </p>
          <Corde part={niveau.acquis / niveau.cout} libelle="Expérience" />
          <p className="enseigne-ligne">
            <span>
              {essai > 0 ? 'Essai' : `Semaine ${semaineDuProgramme(programme, date)}`},{' '}
              {pluriel(seancesDeLaSemaine(programme, jours, date), 'séance')} sur{' '}
              {programme.seances_par_semaine}
            </span>
            <span>
              {niveau.acquis} / {niveau.cout} XP
            </span>
          </p>
        </div>
      </header>

      <div className="corps">
        {!commencee && (
          <div className="actions">
            <button type="button" onClick={() => choisirOff(!off)}>
              {off ? 'Faire une séance' : 'Jour off'}
            </button>
            {!off && (
              <button
                type="button"
                onClick={() => carnet.modifierJour({ ...jour, lettre: lettre === 'A' ? 'B' : 'A' })}
              >
                Passer en {lettre === 'A' ? 'B' : 'A'}
              </button>
            )}
          </div>
        )}
        {date !== aujourdhui && (
          <p className="bandeau">
            Tu complètes un jour passé.{' '}
            <button type="button" className="lien" onClick={() => surDate(aujourdhui)}>
              Revenir à aujourd'hui
            </button>
          </p>
        )}
        {monte && date === aujourdhui && (
          <p className="bandeau montee" role="status">
            Niveau {niveau.niveau} atteint !
          </p>
        )}
        {position.testDu !== null && (
          <p className="bandeau">
            Test du cycle {position.testDu} : note ta rep max, ton guerrier évolue ensuite.{' '}
            <button type="button" className="lien" onClick={() => surHeros('test')}>
              Noter le test
            </button>
          </p>
        )}
        {essai > 0 && date === aujourdhui && (
          <p className="bandeau">
            Essai : ce que tu notes avant le {dateCourte(programme.debut)} ne compte pas dans la
            progression.
          </p>
        )}
        {sansSauvegarde !== null && sansSauvegarde >= programme.sauvegarde.rappel_jours && (
          <p className="bandeau">
            {sansSauvegarde} jours sans sauvegarde.{' '}
            <button type="button" className="lien" onClick={() => surHeros('sauvegarde')}>
              Sauvegarder
            </button>
          </p>
        )}

        {programme.moments.map((m) => (
          <section key={m.id} aria-label={m.nom}>
            <h2 className="moment">{m.nom}</h2>
            {quetes
              .filter((q) => q.moment === m.id)
              .map((q) => (
                <div key={q.id} className="quete" data-etat={q.etat}>
                  <h3>
                    <button
                      type="button"
                      className="quete-ligne"
                      aria-expanded={ouverte === q.id}
                      aria-label={`${q.nom}, ${ETATS[q.etat]}, ${q.xp} points d'expérience`}
                      onClick={(e) => basculer(q.id, e.currentTarget)}
                    >
                      <Anneau etat={q.etat} />
                      <span>
                        <strong>{q.nom}</strong>
                        <small>{resume(q)}</small>
                      </span>
                      <em>+{q.xp}</em>
                    </button>
                  </h3>
                  {ouverte === q.id &&
                    q.categories.map((c) => (
                      <section key={c.id} className="categorie" aria-label={c.nom}>
                        <EnTeteDeCategorie
                          categorie={c}
                          seule={q.categories.length === 1}
                          surMinuteur={(minuteur) =>
                            demander(`cat:${c.id}`, titreDuMinuteur(c), minuteur, 0, null)
                          }
                        />
                        <ul className="liste">
                          {exercicesDe(c, lettre).map((id) => {
                            const ex = programme.exercices[id];
                            const minuteur = ex?.minuteur;
                            return (
                              <Exercice
                                key={`${date}:${id}`}
                                programme={programme}
                                id={id}
                                jour={jour}
                                jours={jours}
                                etat={carnet.niveau(id)}
                                aujourdhui={date === aujourdhui}
                                battu={records.includes(id)}
                                nomLibre={jour.saisies[id]?.nom ?? options.noms[id] ?? ''}
                                surSaisie={(s) => saisir(id, s)}
                                surNiveau={carnet.modifierNiveau}
                                surNom={(nom) => nommer(id, nom)}
                                surMinuteur={
                                  minuteur
                                    ? (cible_s, noms) =>
                                        demander(id, ex.nom, minuteur, cible_s, noms)
                                    : null
                                }
                              />
                            );
                          })}
                        </ul>
                      </section>
                    ))}
                </div>
              ))}
          </section>
        ))}
      </div>
    </main>
  );
}

/** « Équilibre, athlétisme, mobilité, 15 min ». */
function resume(q: QueteDuJour): string {
  const noms = q.categories.map((c, i) => (i === 0 ? c.nom : c.nom.toLowerCase())).join(', ');
  return `${q.resume ?? noms}, ${q.categories.reduce((n, c) => n + c.duree_min, 0)}\u00a0min`;
}

const titreDuMinuteur = (c: Categorie): string =>
  c.minuteur?.tours === 1 && c.minuteur.noms?.[0] ? c.minuteur.noms[0] : c.nom;

function EnTeteDeCategorie({
  categorie,
  seule,
  surMinuteur,
}: {
  categorie: Categorie;
  /** Seule dans sa quête : son nom est déjà au-dessus. */
  seule: boolean;
  surMinuteur: (minuteur: ReglageDeMinuteur) => void;
}) {
  const m = categorie.minuteur;
  return (
    <>
      {!seule && (
        <p className="categorie-nom">
          <strong>{categorie.nom}</strong>
          <span className="discret">{categorie.duree_min} min</span>
        </p>
      )}
      {categorie.consigne && <p className="discret">{categorie.consigne}</p>}
      {m && (
        <button type="button" className="minuteur-de-categorie" onClick={() => surMinuteur(m)}>
          <IconeMinuteur />
          {m.tours === 1 && m.noms?.[0] ? `${m.noms[0]} : ` : ''}
          {intervalleTexte(reglageDOrigine(m, 0))}
        </button>
      )}
    </>
  );
}
