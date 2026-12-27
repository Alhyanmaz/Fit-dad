import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { ETAPES } from '../data/jeu';
import { lireProgramme, programmeBrut } from '../data/programme';
import type { DateIso } from '../domain/dates';
import { position } from '../domain/jeu';
import type { MinuteurRegle } from '../storage/base';
import { etapeIllustree } from './avatars';
import { useCarnet } from './carnet';
import { Heros, type Ancre } from './Heros';
import type { Intervalle } from './libelles';
import { Minuteur, type DemandeDeMinuteur } from './Minuteur';
import { NavBas, type Ecran } from './NavBas';
import { NouvelleEtape } from './NouvelleEtape';
import { Seance } from './Seance';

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
  const [ecran, setEcran] = useState<Ecran>('seance');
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
        <p className="corps discret">Chargement…</p>
      </main>
    );

  const { carnet } = charge;
  const date = autreDate ?? aujourdhui;
  const ou = position(programme, carnet.tests, aujourdhui);
  const etape = etapeIllustree(ou.etape);
  const vue = carnet.options.etape_vue;
  const saison = ETAPES[etape - 1]?.saison;
  if (etape > vue)
    return (
      <div className="cour" data-saison={saison}>
        <NouvelleEtape
          etape={etape}
          vue={vue}
          surContinuer={() => {
            carnet.modifierOptions({ ...carnet.options, etape_vue: etape });
            window.scrollTo(0, 0);
          }}
        />
      </div>
    );
  const allerA = (vers: Ecran, ancre?: Ancre) => {
    flushSync(() => setEcran(vers));
    if (ancre) document.getElementById(ancre)?.scrollIntoView();
    else window.scrollTo(0, 0);
  };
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
    <div className={`cour${minuteur ? ' avec-minuteur' : ''}`} data-saison={saison}>
      {ecran === 'seance' ? (
        <Seance
          key={date}
          programme={programme}
          carnet={carnet}
          aujourdhui={aujourdhui}
          date={date}
          position={ou}
          etape={etape}
          surDate={(d) => setAutreDate(d >= aujourdhui ? null : d)}
          surMinuteur={(demande) => setMinuteur({ demande, numero: (minuteur?.numero ?? 0) + 1 })}
          surHeros={(ancre) => allerA('heros', ancre)}
        />
      ) : (
        <Heros
          programme={programme}
          carnet={carnet}
          aujourdhui={aujourdhui}
          position={ou}
          etape={etape}
        />
      )}
      {minuteur && (
        <Minuteur
          key={minuteur.numero}
          demande={minuteur.demande}
          surReglage={garderLeReglage}
          surFermer={() => setMinuteur(null)}
        />
      )}
      <NavBas ecran={ecran} surEcran={(vers) => allerA(vers)} />
    </div>
  );
}

function Message({ titre, lignes }: { titre: string; lignes: string[] }) {
  const reste = lignes.length - ERREURS_AFFICHEES;
  return (
    <main className="ecran corps">
      <h1>Fit-dad</h1>
      <section className="carte erreur" role="alert">
        <h2>{titre}</h2>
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
