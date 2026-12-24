import { MaterialIcon, PlateBadge, StatusBadge } from '../components/Badges';
import { useApp } from '../context/AppContext';
import { WEEKLY_PASSAGES_BARS } from '../data/initialData';

export function DashboardPage() {
  const { navigate, vehicles, passages, recognitions, settings } = useApp();

  const todayCountBase = 642;
  const extraPassages = Math.max(0, passages.length - 8);
  const authorizedExtra = passages.slice(0, extraPassages).filter((p) => p.status === 'autorise').length;
  const refusedExtra = passages.slice(0, extraPassages).filter((p) => p.status === 'refuse').length;

  const totalVehicles = 1476 + vehicles.length;
  const passagesToday = todayCountBase + extraPassages;
  const authorizedToday = 618 + authorizedExtra;
  const refusedToday = 24 + refusedExtra;
  const authorizedPct = ((authorizedToday / passagesToday) * 100).toFixed(1).replace('.', ',');
  const refusedPct = ((refusedToday / passagesToday) * 100).toFixed(1).replace('.', ',');
  const presentVehicles = 318 + Math.max(0, authorizedExtra);

  const circumference = 2 * Math.PI * 60; // ~377
  const authStroke = Math.round((authorizedToday / passagesToday) * circumference);
  const refStroke = Math.max(1, Math.round(circumference - authStroke));

  const recentPassages = passages.slice(0, 4);
  const recentOcr = recognitions.slice(0, 4);

  return (
    <main className="p-4 lg:p-gutter-lg flex flex-col gap-4 lg:gap-gutter-lg">
      {/* Mobile Quick Scan Button */}
      <button
        type="button"
        onClick={() => navigate('recognition')}
        className="lg:hidden w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-md bg-ai-teal text-on-ai-teal font-label text-label-lg shadow-sm hover:opacity-95"
      >
        <MaterialIcon name="photo_camera" className="text-[22px]" />
        <span>Scanner une plaque (IA)</span>
      </button>

      {/* Desktop Quick Actions Bar */}
      <section
        aria-label="Accès rapide"
        className="hidden lg:flex flex-wrap items-center justify-between gap-gutter-md"
      >
        <div>
          <p className="font-body text-body-md text-on-background">
            Supervision en temps réel — Mode {settings.mode === 'entreprise' ? 'Entreprise' : 'Parking'} — Jeudi 24 décembre 2026
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('recognition')}
            className="inline-flex items-center justify-center gap-gutter-sm px-4 py-2.5 rounded bg-ai-teal text-on-ai-teal font-label text-label-lg shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
          >
            <MaterialIcon name="photo_camera" className="text-[20px]" />
            <span>Lancer une reconnaissance IA</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('vehicles')}
            className="inline-flex items-center justify-center gap-gutter-sm px-4 py-2.5 rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
          >
            <MaterialIcon name="add" className="text-[20px]" />
            <span>Ajouter un véhicule</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('visitors')}
            className="inline-flex items-center justify-center gap-gutter-sm px-4 py-2.5 rounded bg-surface text-on-surface border border-outline font-label text-label-lg shadow-sm hover:bg-surface-container transition-colors whitespace-nowrap shrink-0"
          >
            <MaterialIcon name="person_add" className="text-[20px]" />
            <span>Enregistrer un visiteur</span>
          </button>
        </div>
      </section>

      {/* 5 KPI Cards (Desktop) / 2-Col Grid (Mobile) */}
      <section
        aria-label="Indicateurs clés"
        className="grid grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-gutter-md items-stretch"
      >
        <article className="hidden lg:flex bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex-col justify-between h-full">
          <header className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-label text-label-md text-on-surface-variant">
              Véhicules enregistrés
            </h2>
            <MaterialIcon name="directions_car" className="text-[20px] text-primary" />
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-display-md text-on-surface tabular-nums">
              {totalVehicles.toLocaleString('fr-FR')}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">Flotte active</span>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-3.5 lg:p-gutter-md shadow-sm flex flex-col justify-between h-full">
          <header className="flex items-center justify-between gap-2 mb-2 lg:mb-3">
            <h2 className="font-label text-label-sm lg:text-label-md text-on-surface-variant">
              Passages aujourd’hui
            </h2>
            <MaterialIcon name="swap_horiz" className="hidden lg:inline-block text-[20px] text-ai-teal" />
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-headline-lg lg:text-display-md text-on-surface tabular-nums">
              {passagesToday}
            </p>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ai-teal-container text-on-ai-teal-container font-label text-label-sm whitespace-nowrap">
              +12 %
            </span>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-3.5 lg:p-gutter-md shadow-sm flex flex-col justify-between h-full">
          <header className="flex items-center justify-between gap-2 mb-2 lg:mb-3">
            <h2 className="font-label text-label-sm lg:text-label-md text-on-surface-variant">
              Véhicules présents
            </h2>
            <MaterialIcon name="local_parking" className="hidden lg:inline-block text-[20px] text-primary" />
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-headline-lg lg:text-display-md text-on-surface tabular-nums">
              {presentVehicles}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
              / {settings.parkingCapacity} places
            </span>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-3.5 lg:p-gutter-md shadow-sm flex flex-col justify-between h-full">
          <header className="flex items-center justify-between gap-2 mb-2 lg:mb-3">
            <h2 className="font-label text-label-sm lg:text-label-md text-on-surface-variant">
              Accès autorisés
            </h2>
            <MaterialIcon name="check_circle" className="hidden lg:inline-block text-[20px] text-success" />
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-headline-lg lg:text-display-md text-on-surface tabular-nums">
              {authorizedToday}
            </p>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
              {authorizedPct} %
            </span>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-3.5 lg:p-gutter-md shadow-sm flex flex-col justify-between h-full">
          <header className="flex items-center justify-between gap-2 mb-2 lg:mb-3">
            <h2 className="font-label text-label-sm lg:text-label-md text-on-surface-variant">
              Accès refusés
            </h2>
            <MaterialIcon name="cancel" className="hidden lg:inline-block text-[20px] text-error" />
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-headline-lg lg:text-display-md text-on-surface tabular-nums">
              {refusedToday}
            </p>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap">
              {refusedPct} %
            </span>
          </div>
        </article>
      </section>

      {/* Mobile Card List (mirrors Tableau_de_bord__Mobile_.html) */}
      <section className="lg:hidden flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-md text-on-background">Derniers passages</h2>
          <button
            type="button"
            onClick={() => navigate('history')}
            className="font-label text-label-sm text-primary hover:underline"
          >
            Voir tout
          </button>
        </div>
        {recentPassages.slice(0, 3).map((p) => (
          <article
            key={p.id}
            className="bg-surface border border-outline-variant rounded-md p-3.5 shadow-sm flex items-center justify-between gap-2"
          >
            <div className="flex flex-col gap-1 min-w-0">
              <PlateBadge plate={p.plate} />
              <p className="font-body text-body-sm text-on-surface-variant truncate">
                {p.vehicleLabel.split(' (')[0]} • {p.site} • {p.time.slice(0, 5)}
              </p>
            </div>
            <StatusBadge status={p.status} />
          </article>
        ))}
      </section>

      {/* Charts Section */}
      <section
        aria-label="Graphiques de fréquentation"
        className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch"
      >
        <article className="lg:col-span-2 bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between">
          <header className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Passages quotidiens (7 derniers jours)
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Nombre total d’entrées et sorties détectées par les caméras LAPI
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ai-teal-container text-on-ai-teal-container font-label text-label-sm whitespace-nowrap">
              <MaterialIcon name="smart_toy" className="text-[16px]" />
              Précision OCR 99,1 %
            </span>
          </header>

          <div>
            <div className="grid grid-cols-7 gap-3 items-end h-52 pt-4 border-b border-outline-variant pb-3">
              {WEEKLY_PASSAGES_BARS.map((bar) => {
                const value = bar.day === 'Auj.' ? passagesToday : bar.count;
                const height = bar.day === 'Auj.' ? Math.min(98, Math.round((value / 820) * 100)) : bar.pct;
                const colorClass =
                  bar.tone === 'teal'
                    ? 'bg-ai-teal'
                    : bar.tone === 'muted'
                      ? 'bg-outline'
                      : 'bg-primary';
                return (
                  <div key={bar.day} className="flex flex-col items-center gap-2 h-full justify-end">
                    <span
                      className={`font-label text-label-sm tabular-nums ${
                        bar.day === 'Auj.' ? 'text-on-surface' : 'text-on-surface-variant'
                      }`}
                    >
                      {value}
                    </span>
                    <div
                      className={`w-full max-w-[36px] ${colorClass} rounded-t transition-opacity hover:opacity-85`}
                      style={{ height: `${height}%` }}
                      title={`${bar.day} : ${value} passages`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-7 gap-3 pt-2 text-center font-label text-label-sm text-on-surface-variant">
              {WEEKLY_PASSAGES_BARS.map((bar) => (
                <span key={bar.day} className={bar.day === 'Auj.' ? 'text-on-surface' : ''}>
                  {bar.day}
                </span>
              ))}
            </div>
          </div>
        </article>

        {/* Donut Chart */}
        <article className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between">
          <header className="mb-4">
            <h2 className="font-headline text-headline-md text-on-surface">
              Répartition des accès
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Décisions automatiques aujourd’hui
            </p>
          </header>

          <div className="flex items-center justify-center my-4">
            <svg
              viewBox="0 0 160 160"
              className="w-40 h-40"
              role="img"
              aria-label={`${authorizedPct} % accès autorisés, ${refusedPct} % accès refusés`}
            >
              <circle cx="80" cy="80" r="60" fill="none" stroke="#E2E8F0" strokeWidth="18" />
              <circle
                cx="80"
                cy="80"
                r="60"
                fill="none"
                stroke="#16A34A"
                strokeWidth="18"
                strokeDasharray={`${authStroke} ${circumference}`}
                strokeDashoffset="0"
                transform="rotate(-90 80 80)"
              />
              <circle
                cx="80"
                cy="80"
                r="60"
                fill="none"
                stroke="#DC2626"
                strokeWidth="18"
                strokeDasharray={`${refStroke} ${circumference}`}
                strokeDashoffset={`-${authStroke}`}
                transform="rotate(-90 80 80)"
              />
              <text
                x="80"
                y="76"
                textAnchor="middle"
                className="fill-on-surface font-headline text-[22px] font-bold"
              >
                {authorizedPct} %
              </text>
              <text
                x="80"
                y="96"
                textAnchor="middle"
                className="fill-on-surface-variant font-body text-[12px]"
              >
                Autorisés
              </text>
            </svg>
          </div>

          <div className="flex flex-col gap-2.5 pt-3 border-t border-outline-variant">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-body text-body-sm text-on-surface">
                <span className="w-3 h-3 rounded-full bg-success inline-block" aria-hidden="true" />
                Accès autorisés
              </span>
              <span className="font-label text-label-md text-on-surface tabular-nums">
                {authorizedToday} ({authorizedPct} %)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-body text-body-sm text-on-surface">
                <span className="w-3 h-3 rounded-full bg-error inline-block" aria-hidden="true" />
                Accès refusés
              </span>
              <span className="font-label text-label-md text-on-surface tabular-nums">
                {refusedToday} ({refusedPct} %)
              </span>
            </div>
          </div>
        </article>
      </section>

      {/* Bottom Split: Recent Activities Table + Recent OCR Plates */}
      <section
        aria-label="Activités et plaques récentes"
        className="hidden lg:grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start"
      >
        <article className="lg:col-span-2 bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
          <header className="px-gutter-lg py-4 border-b border-outline-variant flex items-center justify-between gap-4">
            <h2 className="font-headline text-headline-md text-on-surface">Dernières activités</h2>
            <button
              type="button"
              onClick={() => navigate('history')}
              className="font-label text-label-md text-primary hover:underline"
            >
              Voir tout l’historique
            </button>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                    Heure
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                    Immatriculation
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                    Véhicule / Site
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                    Passage
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                    Décision
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {recentPassages.map((p) => (
                  <tr key={p.id} className="hover:bg-surface-container transition-colors">
                    <td className="px-4 py-3 text-on-surface-variant tabular-nums font-body text-body-sm">
                      {p.time}
                    </td>
                    <td className="px-4 py-3">
                      <PlateBadge plate={p.plate} />
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-on-surface">
                      {p.vehicleLabel.split(' (')[0]} — {p.site}
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-on-surface-variant">
                      {p.direction === 'entree' ? 'Entrée' : 'Sortie'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
          <header className="px-gutter-lg py-4 border-b border-outline-variant flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-md text-on-surface">Dernières plaques OCR</h2>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ai-teal-container text-on-ai-teal-container font-label text-label-sm">
              IA
            </span>
          </header>
          <ul className="divide-y divide-outline-variant">
            {recentOcr.map((rec, idx) => (
              <li
                key={rec.id}
                className="px-gutter-lg py-3.5 flex items-center justify-between gap-3"
              >
                <div>
                  <PlateBadge plate={rec.plate} />
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">
                    {rec.camera.split(' — ')[0]} • {idx === 0 ? 'Récent' : rec.timestamp.split(' ')[1]?.slice(0, 5)}
                  </p>
                </div>
                <span
                  className={`font-label text-label-md px-2 py-0.5 rounded tabular-nums ${
                    rec.confidence >= settings.confidenceThreshold
                      ? 'text-on-ai-teal-container bg-ai-teal-container'
                      : 'text-on-warning-container bg-warning-container'
                  }`}
                >
                  {rec.confidence.toFixed(1).replace('.', ',')} %
                </span>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  );
}
