import { useEffect, useState } from 'react';
import { lireProgramme, programmeBrut } from '../data/programme';
import type { DateIso } from '../domain/dates';
import type { MinuteurRegle } from '../storage/base';
import { Aujourdhui } from './Aujourdhui';
import { useCarnet } from './carnet';
import type { Intervalle } from './libelles';
import { Minuteur, type DemandeDeMinuteur } from './Minuteur';
import { NavBas, type Ecran } from './NavBas';
import { Progres } from './Progres';
import { Sauvegarde } from './Sauvegarde';

/** Nombre d'erreurs affichées au plus ; le reste est résumé. */
const ERREURS_AFFICHEES = 5;

const lecture = lireProgramme(programmeBrut);
const programme = lecture.ok ? lecture.programme : null;

/** Date du téléphone, au format du domaine (« AAAA-MM-JJ »). */
function dateDuTelephone(): DateIso {
  const maintenant = new Date();
  const deux = (n: number) => String(n).padStart(2, '0');
  return `${maintenant.getFullYear()}-${deux(maintenant.getMonth() + 1)}-${deux(maintenant.getDate())}`;
}

export function App() {
  const [ecran, setEcran] = useState<Ecran>('aujourdhui');
  const [aujourdhui, setAujourdhui] = useState<DateIso>(dateDuTelephone);
  /** Jour passé que José complète ; null : aujourd'hui. */
  const [autreDate, setAutreDate] = useState<DateIso | null>(null);
  const [minuteur, setMinuteur] = useState<{ demande: DemandeDeMinuteur; numero: number } | null>(
    null,
  );
  const charge = useCarnet(programme);

  // Quand l'appli revient au premier plan le lendemain, elle s'ouvre sur le nouveau jour.
  useEffect(() => {
    const auRetour = () => {
      if (document.visibilityState !== 'visible') return;
      const date = dateDuTelephone();
      if (date === aujourdhui) return;
      setAujourdhui(date);
      setAutreDate(null);
    };
    document.addEventListener('visibilitychange', auRetour);
    return () => document.removeEventListener('visibilitychange', auRetour);
  }, [aujourdhui]);

  if (!lecture.ok || !programme)
    return <Message titre="Programme illisible" lignes={lecture.ok ? [] : lecture.erreurs} />;
  if (charge.etat === 'erreur')
    return <Message titre="Enregistrement impossible" lignes={[charge.message]} />;
  if (charge.etat === 'charge')
    return (
      <main className="ecran">
        <p className="discret">Chargement…</p>
      </main>
    );

  const { carnet } = charge;
  const date = autreDate ?? aujourdhui;
  const garderLeReglage = (cle: string, reglage: Intervalle | null) => {
    const minuteurs = Object.fromEntries(
      Object.entries(carnet.options.minuteurs).filter(([autre]) => autre !== cle),
    );
    if (reglage) {
      // Un minuteur calé sur la tenue visée la suit : seuls le repos et les tours sont gardés.
      const suit = programme.exercices[cle]?.minuteur?.travail_s === 'cible';
      const garde: MinuteurRegle = { repos_s: reglage.repos_s, tours: reglage.tours };
      minuteurs[cle] = suit ? garde : { ...garde, travail_s: reglage.travail_s };
    }
    carnet.modifierOptions({ ...carnet.options, minuteurs });
  };

  return (
    <div className={minuteur ? 'avec-minuteur' : undefined}>
      {ecran === 'aujourdhui' && (
        <Aujourdhui
          key={date}
          programme={programme}
          carnet={carnet}
          aujourdhui={aujourdhui}
          date={date}
          surDate={(d) => setAutreDate(d >= aujourdhui ? null : d)}
          surMinuteur={(demande) => setMinuteur({ demande, numero: (minuteur?.numero ?? 0) + 1 })}
          surSauvegarde={() => setEcran('sauvegarde')}
        />
      )}
      {ecran === 'progres' && (
        <Progres programme={programme} carnet={carnet} aujourdhui={aujourdhui} />
      )}
      {ecran === 'sauvegarde' && (
        <Sauvegarde programme={programme} carnet={carnet} aujourdhui={aujourdhui} />
      )}
      {minuteur && (
        <Minuteur
          key={minuteur.numero}
          demande={minuteur.demande}
          surReglage={garderLeReglage}
          surFermer={() => setMinuteur(null)}
        />
      )}
      <NavBas ecran={ecran} surEcran={setEcran} />
    </div>
  );
}

function Message({ titre, lignes }: { titre: string; lignes: string[] }) {
  const reste = lignes.length - ERREURS_AFFICHEES;
  return (
    <main className="ecran">
      <h1>Fit-dad</h1>
      <section className="carte erreur" role="alert">
        <p className="titre-carte">{titre}</p>
        <ul>
          {lignes.slice(0, ERREURS_AFFICHEES).map((ligne) => (
            <li key={ligne}>{ligne}</li>
          ))}
        </ul>
        {reste > 0 && <p>… et {reste} autre(s) erreur(s).</p>}
      </section>
    </main>
  );
}
