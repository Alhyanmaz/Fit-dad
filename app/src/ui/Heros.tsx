import { ETAPES } from '../data/jeu';
import type { Programme } from '../data/schema';
import type { DateIso } from '../domain/dates';
import { exploits, forces, type Position } from '../domain/jeu';
import { nomDuNiveau } from '../domain/progression';
import type { Carnet } from './carnet';
import { Barre, Extrait } from './decor';
import { dateCourte, dateLongue } from './libelles';
import { ADecider, CetteSemaine, ParExercice } from './Progres';
import { Sauvegarde } from './Sauvegarde';
import { TestDeCycleCarte, TestsPasses } from './TestDeCycle';

/** Endroits de l'écran où un lien de la séance peut mener. */
export type Ancre = 'test' | 'sauvegarde';

const EXPLOITS_AFFICHES = 5;

/** Le visage de l'avatar, au même endroit sur toutes les images. */
const VISAGE = { x: 395, y: 88, largeur: 235 };

/** Le guerrier de José : où il en est, ses forces, son année, et la sauvegarde. */
export function Heros({
  programme,
  carnet,
  aujourdhui,
  position,
  etape,
}: {
  programme: Programme;
  carnet: Carnet;
  aujourdhui: DateIso;
  position: Position;
  /** Étape de l'avatar affichée : la dernière atteinte qui a son image. */
  etape: number;
}) {
  const hautsFaits = exploits(programme, carnet.jours, aujourdhui).slice(0, EXPLOITS_AFFICHES);
  const cycleDuTest =
    position.testDu ?? (position.semaine === programme.cycle.semaines ? position.cycle : null);
  return (
    <main className="ecran">
      <Extrait etape={etape} classe="plein" alt="Ton guerrier en pied, dans la cour" />
      <div className="corps">
        <header className="panneau">
          <h1 className="grand">{ETAPES[etape - 1]?.nom}</h1>
          <Barre part={position.etape / ETAPES.length} libelle="Étapes de l'année" />
          <p className="discret">
            Étape {position.etape} sur {ETAPES.length}. {suite(position)}
          </p>
          {position.etape > etape && (
            <p className="discret">
              L'image de l'étape {position.etape} n'est pas encore dans l'appli.
            </p>
          )}
        </header>

        {cycleDuTest !== null && (
          <TestDeCycleCarte
            key={cycleDuTest}
            programme={programme}
            carnet={carnet}
            cycle={cycleDuTest}
            aujourdhui={aujourdhui}
          />
        )}
        <ADecider programme={programme} carnet={carnet} aujourdhui={aujourdhui} />

        <section className="panneau" aria-labelledby="forces">
          <h2 id="forces">Tes forces</h2>
          <ul className="jauges">
            {forces(programme, carnet.niveau).map((f) => (
              <li key={f.nom}>
                <span>{f.nom}</span>
                <span className="crans" aria-hidden="true">
                  {Array.from({ length: f.total }, (_, i) => (
                    <i key={i} data-gagne={i < f.acquis} />
                  ))}
                </span>
                <span>
                  {f.acquis}/{f.total}
                </span>
              </li>
            ))}
          </ul>
          <p className="discret petit">Un point par niveau gagné dans le programme.</p>
        </section>

        <CetteSemaine programme={programme} carnet={carnet} aujourdhui={aujourdhui} />

        <section className="panneau" aria-labelledby="annee">
          <h2 id="annee">Ton année</h2>
          <ol className="annee">
            {ETAPES.map((e, i) => (
              <li key={i} aria-label={`Étape ${i + 1}, ${i < etape ? e.nom : 'à venir'}`}>
                {i < etape ? <Extrait etape={i + 1} {...VISAGE} classe="visage" /> : i + 1}
              </li>
            ))}
          </ol>
        </section>

        {hautsFaits.length > 0 && (
          <section className="panneau" aria-labelledby="exploits">
            <h2 id="exploits">Tes exploits</h2>
            <ul className="lignes">
              {hautsFaits.map((f) => {
                const ex = programme.exercices[f.exercice];
                return (
                  <li key={`${f.exercice}:${f.niveau}`}>
                    <span>
                      <strong>{ex?.nom}</strong>, {nomDuNiveau(ex?.niveaux?.[f.niveau])}
                    </span>
                    <span className="discret">{dateCourte(f.date)}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        <TestsPasses programme={programme} tests={carnet.tests} />
        <ParExercice programme={programme} carnet={carnet} aujourdhui={aujourdhui} />
        <Sauvegarde programme={programme} carnet={carnet} aujourdhui={aujourdhui} />
      </div>
    </main>
  );
}

function suite({ etape, prochaine }: Position): string {
  if (etape >= ETAPES.length) return 'Tu es au sommet.';
  if (!prochaine) return 'La suivante arrive quand ton test est terminé.';
  if (prochaine.apresTest)
    return `La suivante après ton test, la semaine du ${dateCourte(prochaine.le)}.`;
  return `La suivante ${dateLongue(prochaine.le).toLowerCase()}.`;
}
