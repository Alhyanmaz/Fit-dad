import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { lireProgramme, programmeBrut } from '../data/programme';
import { fichesDuJour, resteAFaire } from '../domain/blessures';
import type { DateIso } from '../domain/dates';
import { position } from '../domain/jeu';
import type { MinuteurRegle } from '../storage/base';
import { etapeIllustree } from './avatars';
import { Blessures } from './Blessures';
import { useCarnet } from './carnet';
import { Heros, type Ancre } from './Heros';
import type { Intervalle } from './libelles';
import { Minuteur, type DemandeDeMinuteur } from './Minuteur';
import { ECRANS, NavBas, type Ecran } from './NavBas';
import { NouvelleEtape } from './NouvelleEtape';
import { Remarques } from './Remarques';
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
  /** Le panneau des changements souhaités est ouvert, par-dessus l'écran en cours. */
  const [remarques, setRemarques] = useState(false);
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
        <p className="corps">Chargement…</p>
      </main>
    );

  const { carnet } = charge;
  const date = autreDate ?? aujourdhui;
  const ou = position(programme, carnet.tests, aujourdhui);
  const etape = etapeIllustree(ou.etape);
  const vue = carnet.options.etape_vue;
  if (etape > vue)
    return (
      <div className="cour">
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

  const demander = (demande: DemandeDeMinuteur) =>
    setMinuteur({ demande, numero: (minuteur?.numero ?? 0) + 1 });
  const soins = fichesDuJour(programme, carnet.blessures, carnet.jours, aujourdhui);

  return (
    <div className={`cour${minuteur ? ' avec-minuteur' : ''}`}>
      {ecran === 'seance' && (
        <Seance
          key={date}
          programme={programme}
          carnet={carnet}
          aujourdhui={aujourdhui}
          date={date}
          position={ou}
          etape={etape}
          surDate={(d) => setAutreDate(d >= aujourdhui ? null : d)}
          surMinuteur={demander}
          surHeros={(ancre) => allerA('heros', ancre)}
        />
      )}
      {ecran === 'blessures' && (
        <Blessures
          key={date}
          programme={programme}
          carnet={carnet}
          aujourdhui={aujourdhui}
          date={date}
          surAujourdhui={() => setAutreDate(null)}
          surMinuteur={demander}
        />
      )}
      {ecran === 'heros' && (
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
      <NavBas
        ecran={ecran}
        soins={resteAFaire(soins.actives, carnet.jour(aujourdhui))}
        surEcran={(vers) => allerA(vers)}
        surRemarque={() => setRemarques(true)}
      />
      {remarques && (
        <Remarques
          carnet={carnet}
          ecran={ECRANS.find((e) => e.id === ecran)?.nom ?? ''}
          aujourdhui={aujourdhui}
          surFermer={() => setRemarques(false)}
        />
      )}
    </div>
  );
}

function Message({ titre, lignes }: { titre: string; lignes: string[] }) {
  const reste = lignes.length - ERREURS_AFFICHEES;
  return (
    <main className="ecran corps">
      <h1>Fit-dad</h1>
      <section className="panneau erreur" role="alert">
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
