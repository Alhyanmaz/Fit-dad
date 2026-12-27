import type { Programme } from '../data/schema';
import { ajouterJours, jourDeLaSemaine, JOURS, type DateIso } from '../domain/dates';
import { analyser, nomDuNiveau } from '../domain/progression';
import {
  estJourOff,
  lettreFaite,
  memePeriode,
  seancesDeLaSemaine,
  semaineDuProgramme,
} from '../domain/seance';
import type { Carnet } from './carnet';
import { dateCourte, dosage, pluriel, valeursTexte } from './libelles';
import { Proposition } from './Proposition';

/** Séances montrées par exercice. */
const DERNIERES = 3;

interface Props {
  programme: Programme;
  carnet: Carnet;
  aujourdhui: DateIso;
}

/** Les exercices à niveaux, par catégorie, sans ceux dont la date n'est pas venue. */
const suivisDe = (programme: Programme, aujourdhui: DateIso): { nom: string; ids: string[] }[] =>
  programme.moments
    .flatMap((m) => m.categories)
    .filter((c) => !c.des || aujourdhui >= c.des)
    .map((c) => ({
      nom: c.id === 'mobilite_soir' ? 'Soir' : c.nom,
      ids: (Array.isArray(c.exercices) ? c.exercices : [...c.exercices.A, ...c.exercices.B]).filter(
        (id) => programme.exercices[id]?.niveaux,
      ),
    }))
    .filter((c) => c.ids.length > 0);

export function CetteSemaine({ programme, carnet, aujourdhui }: Props) {
  const { jours } = carnet;
  const lundi = ajouterJours(aujourdhui, -JOURS.indexOf(jourDeLaSemaine(aujourdhui)));
  const semaine = semaineDuProgramme(programme, aujourdhui);
  return (
    <section className="panneau" aria-labelledby="semaine">
      <div className="titre-ligne">
        <h2 id="semaine">Cette semaine</h2>
        <span className="discret">
          {semaine > 0 ? `Semaine ${semaine}` : 'Essai'},{' '}
          {pluriel(seancesDeLaSemaine(programme, jours, aujourdhui), 'séance')} sur{' '}
          {programme.seances_par_semaine}
        </span>
      </div>
      <ol className="semaine">
        {JOURS.map((nom, i) => {
          const date = ajouterJours(lundi, i);
          const lettre = lettreFaite(
            programme,
            jours.find((j) => j.date === date),
          );
          const off = !lettre && date <= aujourdhui && estJourOff(programme, jours, date);
          return (
            <li key={nom} data-fait={lettre !== null} data-aujourdhui={date === aujourdhui}>
              <span className="discret">{nom.charAt(0).toUpperCase()}</span>
              <span>{lettre ?? (off ? 'off' : '·')}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Les niveaux que l'appli propose de changer, à valider par José. */
export function ADecider({ programme, carnet, aujourdhui }: Props) {
  const ids = suivisDe(programme, aujourdhui)
    .flatMap((c) => c.ids)
    .filter((id) => analyser(programme, carnet.niveau(id), carnet.jours, aujourdhui).proposition);
  if (ids.length === 0) return null;
  return (
    <section className="panneau important" aria-labelledby="a-decider">
      <h2 id="a-decider">À décider</h2>
      {ids.map((id) => (
        <div key={id} className="suivi">
          <strong>{programme.exercices[id]?.nom}</strong>
          <Proposition
            programme={programme}
            etat={carnet.niveau(id)}
            jours={carnet.jours}
            date={aujourdhui}
            surNiveau={carnet.modifierNiveau}
          />
        </div>
      ))}
    </section>
  );
}

/** Où en est chaque exercice, replié par défaut. */
export function ParExercice({ programme, carnet, aujourdhui }: Props) {
  const { jours } = carnet;
  return (
    <details className="panneau par-exercice">
      <summary>Tes exercices en détail</summary>
      {suivisDe(programme, aujourdhui).map((c) => (
        <section key={c.nom} aria-label={c.nom}>
          <h3>{c.nom}</h3>
          {c.ids.map((id) => {
            const ex = programme.exercices[id];
            if (!ex) return null;
            const etat = carnet.niveau(id);
            const seances = jours
              .filter((j) => j.saisies[id]?.fait && memePeriode(programme, j.date, aujourdhui))
              .sort((a, b) => (a.date < b.date ? 1 : -1))
              .slice(0, DERNIERES);
            const { proposition } = analyser(programme, etat, jours, aujourdhui);
            return (
              <div key={id} className="suivi">
                <div className="titre-ligne">
                  <strong>{ex.nom}</strong>
                  <span>{nomDuNiveau(ex.niveaux?.[etat.niveau])}</span>
                </div>
                {seances.length === 0 ? (
                  <p className="discret petit">
                    Pas encore noté. Visé : {dosage(ex, etat.niveau)}.
                  </p>
                ) : (
                  <ul className="seances">
                    {seances.map((j) => {
                      const s = j.saisies[id];
                      return (
                        s && (
                          <li key={j.date}>
                            <span className="discret">{dateCourte(j.date)}</span>
                            <span>{valeursTexte(ex, s)}</span>
                          </li>
                        )
                      );
                    })}
                  </ul>
                )}
                {!proposition && (
                  <Proposition
                    programme={programme}
                    etat={etat}
                    jours={jours}
                    date={aujourdhui}
                    surNiveau={carnet.modifierNiveau}
                  />
                )}
              </div>
            );
          })}
        </section>
      ))}
    </details>
  );
}
