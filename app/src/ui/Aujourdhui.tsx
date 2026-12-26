import { useState } from 'react';
import type { Categorie, Programme, ReglageDeMinuteur } from '../data/schema';
import { ajouterJours, joursEntre, type DateIso } from '../domain/dates';
import {
  categoriesDuJour,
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
import { Exercice, IconeMinuteur } from './Exercice';
import { dateCourte, dateLongue, intervalleTexte, reglageDOrigine } from './libelles';
import type { DemandeDeMinuteur } from './Minuteur';

type IdDeMoment = Programme['moments'][number]['id'];

/** Le moment ouvert au démarrage : matin avant 12h, midi jusqu'à 17h, soir ensuite. */
function momentDeLHeure(heure: number): IdDeMoment {
  if (heure < 12) return 'matin';
  return heure < 17 ? 'midi' : 'soir';
}

const ETATS: Record<Etat, string> = { rien: 'rien de fait', entame: 'entamé', fait: 'fait' };

/** Onglets : un appui ouvre ; le point dit où en est le contenu. */
function Onglets<T extends string>({
  libelle,
  classe,
  options,
  ouvert,
  surChoix,
}: {
  libelle: string;
  classe: string;
  options: readonly { id: T; nom: string; etat: Etat }[];
  ouvert: T;
  surChoix: (id: T) => void;
}) {
  return (
    <div className={classe} role="group" aria-label={libelle}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          data-etat={o.etat}
          aria-pressed={o.id === ouvert}
          aria-label={`${o.nom}, ${ETATS[o.etat]}`}
          onClick={() => surChoix(o.id)}
        >
          {o.nom}
        </button>
      ))}
    </div>
  );
}

/** La séance d'un jour : moments, catégories, exercices (docs/SPEC.md §3). */
export function Aujourdhui({
  programme,
  carnet,
  aujourdhui,
  date,
  surDate,
  surMinuteur,
  surSauvegarde,
}: {
  programme: Programme;
  carnet: Carnet;
  /** Date du téléphone. */
  aujourdhui: DateIso;
  /** Jour affiché : aujourd'hui, ou un jour passé à compléter. */
  date: DateIso;
  surDate: (date: DateIso) => void;
  surMinuteur: (demande: DemandeDeMinuteur) => void;
  surSauvegarde: () => void;
}) {
  const { jours, options } = carnet;
  const jour = carnet.jour(date);
  const lettre = lettreDuJour(programme, jours, date);
  const off = estJourOff(programme, jours, date);
  const commencee = lettreFaite(programme, jour) !== null;

  const [momentOuvert, setMoment] = useState<IdDeMoment>(() =>
    date === aujourdhui ? momentDeLHeure(new Date().getHours()) : 'matin',
  );
  const moments = programme.moments.map((m) => {
    const categories = categoriesDuJour(m, date, off);
    return {
      ...m,
      categories,
      etat: etatDe(
        categories.flatMap((c) => exercicesDe(c, lettre)),
        jour.saisies,
      ),
    };
  });
  // Au départ, chaque moment s'ouvre sur sa première catégorie à faire ; ensuite, rien ne bouge
  // tout seul.
  const [categorieOuverte, setCategorie] = useState<Partial<Record<IdDeMoment, string>>>(() =>
    Object.fromEntries(
      moments.map((m) => [
        m.id,
        m.categories.find((c) => etatDe(exercicesDe(c, lettre), jour.saisies) !== 'fait')?.id,
      ]),
    ),
  );
  const moment = moments.find((m) => m.id === momentOuvert);
  const categories = moment?.categories ?? [];
  const rang = Math.max(
    0,
    categories.findIndex((c) => c.id === categorieOuverte[momentOuvert]),
  );
  const categorie = categories[rang];
  const suivante = categories[rang + 1];
  const ouvrir = (id: string) => setCategorie({ ...categorieOuverte, [momentOuvert]: id });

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

  return (
    <main className="ecran">
      <header className="entete">
        <div className="entete-date">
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
        <p className="entete-seance">
          <strong>{off ? 'Jour off' : `Séance ${lettre}`}</strong>
          <span className="discret">
            {essai > 0 ? 'Essai' : `Semaine ${semaineDuProgramme(programme, date)}`} ·{' '}
            {seancesDeLaSemaine(programme, jours, date)} sur {programme.seances_par_semaine}
          </span>
        </p>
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
        {essai > 0 && date === aujourdhui && (
          <p className="bandeau">
            Essai : ce que tu notes avant le {dateCourte(programme.debut)} ne compte pas dans la
            progression.
          </p>
        )}
        {sansSauvegarde !== null && sansSauvegarde >= programme.sauvegarde.rappel_jours && (
          <p className="bandeau">
            {sansSauvegarde} jours sans sauvegarde.{' '}
            <button type="button" className="lien" onClick={surSauvegarde}>
              Sauvegarder
            </button>
          </p>
        )}
      </header>

      <Onglets
        libelle="Moment de la journée"
        classe="moments"
        options={moments}
        ouvert={momentOuvert}
        surChoix={setMoment}
      />
      {categories.length > 1 && categorie && (
        <Onglets
          libelle="Catégorie"
          classe="categories"
          options={categories.map((c) => ({
            id: c.id,
            nom: c.nom,
            etat: etatDe(exercicesDe(c, lettre), jour.saisies),
          }))}
          ouvert={categorie.id}
          surChoix={ouvrir}
        />
      )}

      {categorie && (
        <section className="carte" aria-label={categorie.nom}>
          <EnTeteDeCategorie
            categorie={categorie}
            surMinuteur={
              categorie.minuteur
                ? () => {
                    if (categorie.minuteur)
                      demander(
                        `cat:${categorie.id}`,
                        titreDuMinuteur(categorie),
                        categorie.minuteur,
                        0,
                        null,
                      );
                  }
                : null
            }
          />
          <ul className="liste">
            {exercicesDe(categorie, lettre).map((id) => {
              const ex = programme.exercices[id];
              const m = ex?.minuteur;
              return (
                <Exercice
                  key={`${date}:${id}`}
                  programme={programme}
                  id={id}
                  jour={jour}
                  jours={jours}
                  etat={carnet.niveau(id)}
                  aujourdhui={date === aujourdhui}
                  nomLibre={jour.saisies[id]?.nom ?? options.noms[id] ?? ''}
                  surSaisie={(s) => saisir(id, s)}
                  surNiveau={carnet.modifierNiveau}
                  surNom={(nom) => nommer(id, nom)}
                  surMinuteur={m ? (cible_s, noms) => demander(id, ex.nom, m, cible_s, noms) : null}
                />
              );
            })}
          </ul>
          {suivante && (
            <button type="button" className="suivant" onClick={() => ouvrir(suivante.id)}>
              {suivante.nom} ›
            </button>
          )}
        </section>
      )}
    </main>
  );
}

const titreDuMinuteur = (c: Categorie): string =>
  c.minuteur?.tours === 1 && c.minuteur.noms?.[0] ? c.minuteur.noms[0] : c.nom;

function EnTeteDeCategorie({
  categorie,
  surMinuteur,
}: {
  categorie: Categorie;
  surMinuteur: (() => void) | null;
}) {
  const m = categorie.minuteur;
  return (
    <>
      <div className="carte-tete">
        <h2 className="titre-carte">{categorie.nom}</h2>
        <span className="discret">≈ {categorie.duree_min} min</span>
      </div>
      {categorie.consigne && <p className="discret">{categorie.consigne}</p>}
      {m && surMinuteur && (
        <button type="button" className="minuteur-de-categorie" onClick={surMinuteur}>
          <IconeMinuteur />
          {m.tours === 1 && m.noms?.[0] ? `${m.noms[0]} : ` : ''}
          {intervalleTexte(reglageDOrigine(m, 0))}
        </button>
      )}
    </>
  );
}
