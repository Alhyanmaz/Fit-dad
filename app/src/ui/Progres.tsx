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
import { dateCourte, dosage, valeursTexte } from './libelles';
import { Proposition } from './Proposition';

/** Séances montrées par exercice. */
const DERNIERES = 3;

/** Semaine en cours, propositions à valider, et où en est chaque exercice. */
export function Progres({
  programme,
  carnet,
  aujourdhui,
}: {
  programme: Programme;
  carnet: Carnet;
  aujourdhui: DateIso;
}) {
  const { jours } = carnet;
  const lundi = ajouterJours(aujourdhui, -JOURS.indexOf(jourDeLaSemaine(aujourdhui)));
  const semaine = semaineDuProgramme(programme, aujourdhui);
  const suivis = programme.moments
    .flatMap((m) => m.categories)
    .filter((c) => !c.des || aujourdhui >= c.des)
    .map((c) => ({
      nom: c.id === 'mobilite_soir' ? 'Soir' : c.nom,
      ids: (Array.isArray(c.exercices) ? c.exercices : [...c.exercices.A, ...c.exercices.B]).filter(
        (id) => programme.exercices[id]?.niveaux,
      ),
    }))
    .filter((c) => c.ids.length > 0);
  const aDecider = suivis
    .flatMap((c) => c.ids)
    .filter((id) => analyser(programme, carnet.niveau(id), jours, aujourdhui).proposition);

  return (
    <main className="ecran">
      <header className="entete">
        <h1>Progrès</h1>
        <p className="discret">{semaine > 0 ? `Semaine ${semaine}` : 'Essai'}</p>
      </header>

      <section className="carte" aria-label="Cette semaine">
        <div className="carte-tete">
          <h2 className="titre-carte">Cette semaine</h2>
          <span className="discret">
            {seancesDeLaSemaine(programme, jours, aujourdhui)} sur {programme.seances_par_semaine}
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

      {aDecider.length > 0 && (
        <section className="carte" aria-label="À décider">
          <h2 className="titre-carte">À décider</h2>
          {aDecider.map((id) => (
            <div key={id} className="suivi">
              <p className="nom">{programme.exercices[id]?.nom}</p>
              <Proposition
                programme={programme}
                etat={carnet.niveau(id)}
                jours={jours}
                date={aujourdhui}
                surNiveau={carnet.modifierNiveau}
              />
            </div>
          ))}
        </section>
      )}

      {suivis.map((c) => (
        <section key={c.nom} className="carte" aria-label={c.nom}>
          <h2 className="titre-carte">{c.nom}</h2>
          {c.ids.map((id) => {
            const ex = programme.exercices[id];
            if (!ex) return null;
            const etat = carnet.niveau(id);
            const seances = jours
              .filter((j) => j.saisies[id]?.fait && memePeriode(programme, j.date, aujourdhui))
              .sort((a, b) => (a.date < b.date ? 1 : -1))
              .slice(0, DERNIERES);
            return (
              <div key={id} className="suivi">
                <div className="suivi-tete">
                  <p className="nom">{ex.nom}</p>
                  <p>{nomDuNiveau(ex.niveaux?.[etat.niveau])}</p>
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
                {!aDecider.includes(id) && (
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
    </main>
  );
}
