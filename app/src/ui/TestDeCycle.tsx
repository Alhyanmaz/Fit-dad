import type { Programme } from '../data/schema';
import type { DateIso } from '../domain/dates';
import type { TestDeCycle } from '../domain/jeu';
import { nomDuNiveau } from '../domain/progression';
import { exercicesDe } from '../domain/seance';
import type { Carnet } from './carnet';
import { Valeur } from './Exercice';
import { dateCourte } from './libelles';

/** Les exercices testés : ceux du circuit de force, A puis B. */
function exercicesTestes(programme: Programme): string[] {
  const force = programme.moments.flatMap((m) => m.categories).find((c) => c.seance);
  return force ? [...exercicesDe(force, 'A'), ...exercicesDe(force, 'B')] : [];
}

/** Semaine de test : José note sa répétition max par exercice, puis termine le test d'un geste. */
export function TestDeCycleCarte({
  programme,
  carnet,
  cycle,
  aujourdhui,
}: {
  programme: Programme;
  carnet: Carnet;
  cycle: number;
  aujourdhui: DateIso;
}) {
  const ids = exercicesTestes(programme);
  const test = carnet.tests.find((t) => t.cycle === cycle) ?? { cycle, maxis: {}, fini_le: null };
  const precedent = carnet.tests.find((t) => t.cycle === cycle - 1);
  const notes = ids.filter((id) => test.maxis[id]).length;
  const noter = (id: string, valeur: number | null) => {
    const autres = Object.entries(test.maxis).filter(([autre]) => autre !== id);
    const variante = nomDuNiveau(programme.exercices[id]?.niveaux?.[carnet.niveau(id).niveau]);
    const maxis = Object.fromEntries(
      valeur === null ? autres : [...autres, [id, { valeur, variante }] as const],
    );
    carnet.modifierTest({ ...test, maxis });
  };
  return (
    <section id="test" className="panneau important" aria-labelledby="titre-test">
      <h2 id="titre-test">Test du cycle {cycle}</h2>
      <p className="discret">
        Pendant tes séances de la semaine, note ta répétition max, technique propre.
      </p>
      <ul className="lignes">
        {ids.map((id) => {
          const ex = programme.exercices[id];
          if (!ex) return null;
          const max = test.maxis[id];
          return (
            <li key={id} className="ligne-test">
              <span>
                <strong>{ex.nom}</strong>
                <small>
                  {max?.variante ?? nomDuNiveau(ex.niveaux?.[carnet.niveau(id).niveau])}
                </small>
              </span>
              <Valeur
                libelle={`Rep max${ex.cote ? ` ${ex.cote}` : ''}`}
                nom={`${ex.nom}, répétition max`}
                valeur={max?.valeur ?? null}
                proposee={precedent?.maxis[id]?.valeur ?? null}
                repli={ex.niveaux?.[carnet.niveau(id).niveau]?.max ?? 0}
                pas={1}
                surChangement={(v) => noter(id, v)}
              />
            </li>
          );
        })}
      </ul>
      {test.fini_le ? (
        <p>Test terminé le {dateCourte(test.fini_le)}. Tu peux encore corriger.</p>
      ) : (
        <div className="actions">
          <button
            type="button"
            className="principal"
            disabled={notes === 0}
            onClick={() => carnet.modifierTest({ ...test, fini_le: aujourdhui })}
          >
            Terminer le test ({notes} sur {ids.length})
          </button>
        </div>
      )}
    </section>
  );
}

/** Les répétitions max d'un test à l'autre. */
export function TestsPasses({
  programme,
  tests,
}: {
  programme: Programme;
  tests: readonly TestDeCycle[];
}) {
  const finis = tests.filter((t) => t.fini_le !== null).sort((a, b) => a.cycle - b.cycle);
  if (finis.length === 0) return null;
  return (
    <section className="panneau" aria-labelledby="tests">
      <h2 id="tests">Tes tests</h2>
      <ul className="lignes">
        {exercicesTestes(programme)
          .filter((id) => finis.some((t) => t.maxis[id]))
          .map((id) => (
            <li key={id}>
              <span>{programme.exercices[id]?.nom}</span>
              <span>{finis.map((t) => t.maxis[id]?.valeur ?? '–').join(' · ')}</span>
            </li>
          ))}
      </ul>
      <p className="discret petit">Répétitions max, un nombre par test.</p>
    </section>
  );
}
