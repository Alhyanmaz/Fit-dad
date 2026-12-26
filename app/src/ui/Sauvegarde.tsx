import { useRef, useState } from 'react';
import type { Programme } from '../data/schema';
import type { DateIso } from '../domain/dates';
import type { Donnees } from '../storage/base';
import {
  contenuDuFichier,
  joursSansSauvegarde,
  lireLeFichier,
  nomDuFichier,
  type Apercu,
} from '../storage/sauvegarde';
import type { Carnet } from './carnet';
import { dateLongue } from './libelles';

function telecharger(nom: string, contenu: string) {
  const url = URL.createObjectURL(new Blob([contenu], { type: 'application/json' }));
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nom;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;

/** Sauvegarde et restauration par fichier : la seule sortie de données, lancée par José. */
export function Sauvegarde({
  programme,
  carnet,
  aujourdhui,
}: {
  programme: Programme;
  carnet: Carnet;
  aujourdhui: DateIso;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [aImporter, setAImporter] = useState<{ donnees: Donnees; apercu: Apercu } | null>(null);
  const champ = useRef<HTMLInputElement>(null);
  const { options, jours } = carnet;
  const sansSauvegarde = joursSansSauvegarde(jours, options.dernier_export, aujourdhui);

  const agir = (action: () => Promise<string>) => {
    setErreur(null);
    setMessage(null);
    action().then(setMessage, (e: unknown) =>
      setErreur(e instanceof Error ? e.message : String(e)),
    );
  };
  const exporter = () =>
    agir(async () => {
      const donnees = await carnet.lireTout();
      donnees.options = { ...donnees.options, dernier_export: aujourdhui };
      const nom = nomDuFichier(aujourdhui);
      telecharger(nom, contenuDuFichier(donnees, new Date().toISOString()));
      carnet.modifierOptions({ ...options, dernier_export: aujourdhui });
      return `Fichier « ${nom} » créé : cherche-le dans Téléchargements.`;
    });
  const choisir = async (fichier: File | undefined) => {
    if (champ.current) champ.current.value = '';
    if (!fichier) return;
    setErreur(null);
    setMessage(null);
    const lu = lireLeFichier(programme, await fichier.text());
    if (lu.ok) setAImporter(lu);
    else setErreur(lu.erreur);
  };
  const confirmer = () => {
    if (!aImporter) return;
    const { donnees, apercu } = aImporter;
    setAImporter(null);
    agir(async () => {
      await carnet.importer(donnees);
      return `Carnet restauré : ${pluriel(apercu.jours, 'jour')}.`;
    });
  };

  return (
    <main className="ecran">
      <header className="entete">
        <h1>Sauvegarde</h1>
        <p className="discret">
          Ton carnet reste sur ce téléphone. Effacer les données du navigateur l'efface aussi.
        </p>
      </header>

      {message && (
        <p className="bandeau" role="status">
          {message}
        </p>
      )}
      {erreur && (
        <p className="bandeau erreur" role="alert">
          {erreur}
        </p>
      )}

      <section className="carte" aria-label="Sauvegarder">
        <h2 className="titre-carte">Sauvegarder</h2>
        <p className="discret">
          {options.dernier_export
            ? `Dernière sauvegarde : ${dateLongue(options.dernier_export).toLowerCase()}.`
            : 'Aucune sauvegarde pour le moment.'}
          {sansSauvegarde !== null &&
            sansSauvegarde >= programme.sauvegarde.rappel_jours &&
            ` ${sansSauvegarde} jours sans sauvegarde.`}
        </p>
        <div className="actions">
          <button type="button" className="principal" onClick={exporter}>
            Enregistrer un fichier
          </button>
        </div>
      </section>

      <section className="carte" aria-label="Restaurer">
        <h2 className="titre-carte">Restaurer</h2>
        {aImporter ? (
          <div role="group" aria-label="Confirmer la restauration">
            <p>
              {pluriel(aImporter.apercu.jours, 'jour')}, dont{' '}
              {pluriel(aImporter.apercu.seances, 'séance')} de force
              {aImporter.apercu.du && aImporter.apercu.au
                ? `, du ${dateLongue(aImporter.apercu.du).toLowerCase()} au ${dateLongue(aImporter.apercu.au).toLowerCase()}`
                : ''}
              . Ton carnet actuel sera remplacé.
            </p>
            <div className="actions">
              <button type="button" className="principal" onClick={confirmer}>
                Remplacer mon carnet
              </button>
              <button type="button" onClick={() => setAImporter(null)}>
                Annuler
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="discret">Le contenu du fichier s'affiche avant tout changement.</p>
            <div className="actions">
              <button type="button" onClick={() => champ.current?.click()}>
                Choisir un fichier
              </button>
              {carnet.annulable && (
                <button
                  type="button"
                  onClick={() =>
                    agir(async () => {
                      await carnet.annulerLImport();
                      return "Restauration annulée : ton carnet d'avant est revenu.";
                    })
                  }
                >
                  Annuler la dernière restauration
                </button>
              )}
            </div>
          </>
        )}
        <input
          ref={champ}
          type="file"
          accept="application/json,.json"
          hidden
          aria-label="Fichier de sauvegarde"
          onChange={(e) => void choisir(e.target.files?.[0])}
        />
      </section>

      <p className="discret petit">
        <a href="../">Ouvrir l'ancienne appli (v1)</a>
      </p>
    </main>
  );
}
