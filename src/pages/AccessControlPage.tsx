import { MaterialIcon } from '../components/Badges';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/initialData';

export function AccessControlPage() {
  const { barrierOpen, setBarrierOpen, passages, navigate } = useApp();

  const latestAuthorized = passages.find((p) => p.status === 'autorise') || {
    plate: 'DL-519-VR',
    site: 'Entrée Nord',
    time: '09:44:02',
    confidence: 98.9,
    direction: 'entree' as const,
  };

  const latestRefused = passages.find((p) => p.status === 'refuse') || {
    plate: 'KX-104-PL',
    site: 'Barrière B2',
    time: '09:31:55',
  };

  return (
    <main className="p-4 lg:p-gutter-lg flex flex-col gap-4 lg:gap-gutter-lg">
      {/* Decision Banners */}
      <section
        aria-label="Panneaux de décision d’accès"
        className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-gutter-lg"
      >
        <div className="bg-success text-on-success rounded-md p-5 lg:p-gutter-lg shadow-sm flex items-center justify-between gap-4 border-2 border-success">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-surface flex items-center justify-center text-success shrink-0">
              <MaterialIcon name="check_circle" className="text-[30px] lg:text-[34px]" />
            </div>
            <div className="min-w-0">
              <p className="font-headline text-headline-md lg:text-display-md tracking-tight">
                ACCÈS AUTORISÉ
              </p>
              <p className="font-body text-body-sm lg:text-body-md">
                Barrière {latestAuthorized.site} ouverte automatiquement
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded bg-surface text-on-surface font-plate text-plate-md tabular-nums shrink-0">
            {latestAuthorized.plate}
          </span>
        </div>

        <div className="bg-error text-on-error rounded-md p-5 lg:p-gutter-lg shadow-sm flex items-center justify-between gap-4 border-2 border-error">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-surface flex items-center justify-center text-error shrink-0">
              <MaterialIcon name="cancel" className="text-[30px] lg:text-[34px]" />
            </div>
            <div className="min-w-0">
              <p className="font-headline text-headline-md lg:text-display-md tracking-tight">
                ACCÈS REFUSÉ
              </p>
              <p className="font-body text-body-sm lg:text-body-md">
                {latestRefused.site} maintenue fermée — Alerte agent
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded bg-surface text-on-surface font-plate text-plate-md tabular-nums shrink-0">
            {latestRefused.plate}
          </span>
        </div>
      </section>

      {/* Live Vehicle Supervision + Simulated Barrier */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <article className="lg:col-span-7 bg-surface border border-outline-variant rounded-md p-4 lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Dernier véhicule détecté
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Flux caméra en direct — Entrée Principale
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ai-teal-container text-on-ai-teal-container font-label text-label-sm">
              Temps réel
            </span>
          </header>

          <div className="rounded-md overflow-hidden border border-outline-variant bg-navy">
            <img
              src={ASSETS.gateBarrierOpen}
              alt="Véhicule arrêté devant la barrière d’accès"
              referrerPolicy="no-referrer"
              className="w-full h-52 sm:h-64 object-cover"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-md pt-2">
            <div className="p-3 rounded bg-surface-container border border-outline-variant">
              <p className="font-label text-label-sm text-on-surface-variant">Numéro de plaque</p>
              <p className="font-plate text-plate-md text-on-surface tabular-nums mt-1">
                {latestAuthorized.plate}
              </p>
            </div>
            <div className="p-3 rounded bg-surface-container border border-outline-variant">
              <p className="font-label text-label-sm text-on-surface-variant">
                Niveau de confiance
              </p>
              <p className="font-headline text-headline-md text-on-ai-teal-container tabular-nums mt-1">
                {latestAuthorized.confidence.toFixed(1).replace('.', ',')} %
              </p>
            </div>
            <div className="p-3 rounded bg-surface-container border border-outline-variant">
              <p className="font-label text-label-sm text-on-surface-variant">Type de passage</p>
              <p className="font-label text-label-lg text-on-surface mt-1">
                {latestAuthorized.direction === 'entree' ? 'Entrée' : 'Sortie'} (Voie 01)
              </p>
            </div>
            <div className="p-3 rounded bg-surface-container border border-outline-variant">
              <p className="font-label text-label-sm text-on-surface-variant">
                Statut d’autorisation
              </p>
              <p className="font-label text-label-md text-on-success-container mt-1">
                Liste blanche
              </p>
            </div>
            <div className="p-3 rounded bg-surface-container border border-outline-variant col-span-2">
              <p className="font-label text-label-sm text-on-surface-variant">Décision d’accès</p>
              <p className="font-label text-label-md text-on-success-container mt-1">
                Ouverture automatique validée à {latestAuthorized.time}
              </p>
            </div>
          </div>
        </article>

        {/* Simulated Parking Barrier */}
        <article className="lg:col-span-5 bg-surface border border-outline-variant rounded-md p-4 lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-md text-on-surface">
              Barrière de parking simulée
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm whitespace-nowrap ${
                barrierOpen
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              <MaterialIcon name={barrierOpen ? 'lock_open' : 'lock'} className="text-[15px]" />
              {barrierOpen ? 'Barrière ouverte' : 'Barrière fermée'}
            </span>
          </header>

          <div className="bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col items-center justify-center min-h-[240px]">
            <svg
              viewBox="0 0 320 160"
              className="w-full max-w-[300px]"
              role="img"
              aria-label={`Simulation visuelle de la barrière ${barrierOpen ? 'ouverte' : 'fermée'}`}
            >
              <rect x="10" y="130" width="300" height="12" rx="4" fill="#CBD5E1" />
              <rect x="35" y="65" width="44" height="65" rx="6" fill="#142B49" />
              <circle cx="57" cy="82" r="8" fill={barrierOpen ? '#16A34A' : '#DC2626'} />
              <g
                transform={barrierOpen ? 'rotate(-42 75 95)' : 'rotate(0 75 95)'}
                style={{ transition: 'transform 250ms ease-out' }}
              >
                <rect x="75" y="89" width="180" height="12" rx="6" fill="#DC2626" />
                <rect x="105" y="89" width="22" height="12" fill="#FFFFFF" />
                <rect x="155" y="89" width="22" height="12" fill="#FFFFFF" />
                <rect x="205" y="89" width="22" height="12" fill="#FFFFFF" />
              </g>
              <circle cx="75" cy="95" r="7" fill="#2563EB" />
            </svg>
            <p className="font-label text-label-md text-on-surface mt-3 text-center">
              {barrierOpen
                ? 'État actuel : Bras levé — Passage libre'
                : 'État actuel : Bras abaissé — Voie bloquée'}
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setBarrierOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-success text-on-success font-label text-label-md hover:opacity-95 transition-opacity whitespace-nowrap"
              >
                <MaterialIcon name="arrow_upward" className="text-[18px]" />
                <span>Ouvrir la barrière</span>
              </button>
              <button
                type="button"
                onClick={() => setBarrierOpen(false)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-error text-on-error font-label text-label-md hover:opacity-95 transition-opacity whitespace-nowrap"
              >
                <MaterialIcon name="arrow_downward" className="text-[18px]" />
                <span>Fermer la barrière</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => navigate('recognition')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-95 transition-opacity"
            >
              <MaterialIcon name="fact_check" className="text-[18px]" />
              <span>Vérification manuelle</span>
            </button>
          </div>
        </article>
      </section>
    </main>
  );
}
