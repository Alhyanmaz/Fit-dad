import { useLayoutEffect } from 'react';
import { ETAPES, SAISONS } from '../data/jeu';
import { etapeIllustree } from './avatars';
import { Extrait } from './decor';

/** L'avatar vient d'évoluer : la nouvelle image, l'ancienne en petit, et ce qui est nouveau. */
export function NouvelleEtape({
  etape,
  vue,
  surContinuer,
}: {
  etape: number;
  /** Dernière étape découverte. */
  vue: number;
  surContinuer: () => void;
}) {
  // À la fin du test, cet écran remplace une page déjà défilée : sans cela, la tête est coupée.
  // Accolades obligatoires : scrollTo renvoie une promesse, que React prendrait pour un nettoyage.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const nouvelle = ETAPES[etape - 1];
  const avant = etapeIllustree(vue);
  if (!nouvelle) return null;
  const saison = ETAPES[avant - 1]?.saison !== nouvelle.saison ? SAISONS[nouvelle.saison] : null;
  // Tout ce qui est arrivé depuis la dernière étape vue ; un morceau d'image quand il est repéré.
  const gains = ETAPES.slice(vue, etape).flatMap((e, i) =>
    e.gains.map((nom, j) => ({
      nom,
      vue: vue + i + 1 === etape ? (e.vues?.[j] ?? null) : null,
    })),
  );
  const illustres = gains.filter((g) => g.vue);
  const autres = [...new Set(gains.filter((g) => !g.vue).map((g) => g.nom))];
  return (
    <main className="ecran">
      <div className="avant-apres">
        <Extrait etape={etape} classe="plein" alt="Ton guerrier, nouvelle étape" />
        <Extrait etape={avant} x={330} y={80} largeur={420} classe="avant" alt="Avant" />
      </div>
      <div className="corps">
        <header className="panneau">
          <p className="discret">
            Étape {etape} sur {ETAPES.length}
            {saison && `. ${saison.arrivee}.`}
          </p>
          <h1 className="grand">{nouvelle.nom}</h1>
        </header>
        <section className="panneau" aria-labelledby="nouveau">
          <h2 id="nouveau">Nouveau dans la cour</h2>
          {illustres.length > 0 && (
            <ul className="gains">
              {illustres.map((g) => (
                <li key={g.nom}>
                  {g.vue && (
                    <Extrait
                      etape={etape}
                      x={g.vue[0]}
                      y={g.vue[1]}
                      largeur={g.vue[2]}
                      classe="gain"
                    />
                  )}
                  <strong>{g.nom}</strong>
                </li>
              ))}
            </ul>
          )}
          {autres.length > 0 && (
            <ul className="lignes">
              {autres.map((nom) => (
                <li key={nom}>
                  <strong>{nom}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>
        <button type="button" className="continuer" onClick={surContinuer}>
          Continuer
        </button>
      </div>
    </main>
  );
}
