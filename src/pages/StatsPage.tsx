import { useState } from 'react';
import { MaterialIcon, PlateBadge } from '../components/Badges';
import { useApp } from '../context/AppContext';

type PeriodTab = 'jour' | 'semaine' | 'mois';

const HOURLY_DATA: Record<PeriodTab, Array<{ label: string; value: number; pct: number; tone: 'muted' | 'primary' | 'teal' | 'outline' }>> = {
  jour: [
    { label: '07h', value: 48, pct: 30, tone: 'muted' },
    { label: '09h', value: 164, pct: 95, tone: 'primary' },
    { label: '11h', value: 72, pct: 45, tone: 'muted' },
    { label: '13h', value: 118, pct: 70, tone: 'teal' },
    { label: '15h', value: 65, pct: 40, tone: 'muted' },
    { label: '17h', value: 142, pct: 82, tone: 'primary' },
    { label: '19h', value: 33, pct: 20, tone: 'outline' },
  ],
  semaine: [
    { label: '07h', value: 312, pct: 32, tone: 'muted' },
    { label: '09h', value: 1090, pct: 96, tone: 'primary' },
    { label: '11h', value: 486, pct: 44, tone: 'muted' },
    { label: '13h', value: 814, pct: 72, tone: 'teal' },
    { label: '15h', value: 432, pct: 38, tone: 'muted' },
    { label: '17h', value: 948, pct: 84, tone: 'primary' },
    { label: '19h', value: 223, pct: 21, tone: 'outline' },
  ],
  mois: [
    { label: '07h', value: 1320, pct: 30, tone: 'muted' },
    { label: '09h', value: 4680, pct: 98, tone: 'primary' },
    { label: '11h', value: 2140, pct: 46, tone: 'muted' },
    { label: '13h', value: 3420, pct: 72, tone: 'teal' },
    { label: '15h', value: 1860, pct: 40, tone: 'muted' },
    { label: '17h', value: 4060, pct: 85, tone: 'primary' },
    { label: '19h', value: 940, pct: 20, tone: 'outline' },
  ],
};

export function StatsPage() {
  const { recognitions, vehicles } = useApp();
  const [period, setPeriod] = useState<PeriodTab>('jour');
  const [reportNotice, setReportNotice] = useState('');

  const bars = HOURLY_DATA[period];
  const latencies = recognitions
    .map((r) => r.processingTimeMs)
    .filter((n): n is number => typeof n === 'number' && n > 0);
  const avgLatency =
    latencies.length > 0
      ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
      : 420;
  const avgConfidence =
    recognitions.length > 0
      ? (recognitions.reduce((a, b) => a + b.confidence, 0) / recognitions.length)
          .toFixed(1)
          .replace('.', ',')
      : '99,1';

  const handleDownloadReport = () => {
    const filename = `rapport_plateguard_${period}_${new Date().toISOString().slice(0, 10)}.txt`;
    const lines = [
      'PLATEGUARD AI — Rapport analytique',
      `Période sélectionnée : ${period}`,
      `Passages / jour (moy.) : 642`,
      `Passages / semaine : 4 305`,
      `Passages / mois : 18 420`,
      `Temps moyen de traitement OCR : ${avgLatency} ms`,
      `Confiance moyenne OCR : ${avgConfidence} %`,
      '',
      'Répartition des décisions (30 derniers jours) :',
      '- Accès autorisés : 95,8 % (17 646)',
      '- Accès refusés : 3,1 % (571)',
      '- Vérifications manuelles : 1,1 % (203)',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setReportNotice(`Rapport analytique téléchargé : ${filename}`);
  };

  const topVehicles = [
    { plate: 'GH-482-KL', label: 'Peugeot 3008 Hybrid', owner: 'Claire Moreau', count: 62 },
    { plate: 'DL-519-VR', label: 'Renault Mégane E-Tech', owner: 'Marc Lefèvre', count: 58 },
    { plate: 'EM-302-BG', label: 'Tesla Model 3', owner: 'Antoine Garnier', count: 51 },
    ...vehicles
      .filter((v) => !['GH-482-KL', 'DL-519-VR', 'EM-302-BG'].includes(v.plate))
      .slice(0, 2)
      .map((v, i) => ({
        plate: v.plate,
        label: `${v.brand} ${v.model}`,
        owner: v.owner,
        count: 29 - i * 6,
      })),
  ];

  return (
    <main className="p-4 lg:p-gutter-lg flex flex-col gap-gutter-lg">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="flex items-center gap-1 bg-surface border border-outline-variant rounded p-1"
          role="tablist"
          aria-label="Période d’analyse"
        >
          {(['jour', 'semaine', 'mois'] as PeriodTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={period === tab}
              onClick={() => setPeriod(tab)}
              className={`px-3 py-1.5 rounded-sm font-label text-label-md capitalize transition-colors ${
                period === tab
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleDownloadReport}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:opacity-95 whitespace-nowrap"
        >
          <MaterialIcon name="download" className="text-[20px]" />
          <span>Télécharger le rapport</span>
        </button>
      </section>

      {reportNotice && (
        <div
          role="status"
          className="p-3 rounded-md bg-success-container text-on-success-container border border-success/30 flex items-center justify-between gap-2"
        >
          <span className="inline-flex items-center gap-2 font-label text-label-md">
            <MaterialIcon name="check_circle" className="text-[18px]" />
            <span>{reportNotice}</span>
          </span>
          <button
            type="button"
            onClick={() => setReportNotice('')}
            className="font-label text-label-sm underline"
          >
            Fermer
          </button>
        </div>
      )}

      {/* Summary KPI Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        <article className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm">
          <p className="font-label text-label-md text-on-surface-variant">
            Passages par jour (moyenne)
          </p>
          <div className="flex items-baseline justify-between mt-2 gap-2">
            <p className="font-headline text-display-md text-on-surface tabular-nums">642</p>
            <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
              +6,2 %
            </span>
          </div>
        </article>
        <article className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm">
          <p className="font-label text-label-md text-on-surface-variant">
            Statistiques hebdomadaires
          </p>
          <div className="flex items-baseline justify-between mt-2 gap-2">
            <p className="font-headline text-display-md text-on-surface tabular-nums">4 305</p>
            <span className="px-2 py-0.5 rounded-full bg-ai-teal-container text-on-ai-teal-container font-label text-label-sm">
              {avgConfidence} % OCR · {avgLatency} ms
            </span>
          </div>
        </article>
        <article className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm">
          <p className="font-label text-label-md text-on-surface-variant">
            Statistiques mensuelles
          </p>
          <div className="flex items-baseline justify-between mt-2 gap-2">
            <p className="font-headline text-display-md text-on-surface tabular-nums">18 420</p>
            <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
              Décembre 2026
            </span>
          </div>
        </article>
      </section>

      {/* Peak Hours + Decision Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <article className="lg:col-span-8 bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm">
          <header className="mb-6">
            <h2 className="font-headline text-headline-md text-on-surface">
              Heures de forte fréquentation
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Pics d’entrées et sorties entre 07h00 et 20h00 (vue {period})
            </p>
          </header>
          <div className="grid grid-cols-7 gap-3 sm:gap-4 items-end h-48 border-b border-outline-variant pb-3">
            {bars.map((bar) => {
              const bg =
                bar.tone === 'primary'
                  ? 'bg-primary'
                  : bar.tone === 'teal'
                    ? 'bg-ai-teal'
                    : bar.tone === 'muted'
                      ? 'bg-primary/60'
                      : 'bg-outline';
              return (
                <div key={bar.label} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span
                    className={`font-label text-label-sm tabular-nums ${
                      bar.tone === 'primary' ? 'text-on-surface' : 'text-on-surface-variant'
                    }`}
                  >
                    {bar.value}
                  </span>
                  <div
                    className={`w-full max-w-[40px] ${bg} rounded-t transition-opacity hover:opacity-85`}
                    style={{ height: `${bar.pct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-7 gap-3 sm:gap-4 pt-2 text-center font-label text-label-sm text-on-surface-variant">
            {bars.map((bar) => (
              <span key={bar.label} className={bar.tone === 'primary' ? 'text-on-surface' : ''}>
                {bar.label}
              </span>
            ))}
          </div>
        </article>

        <article className="lg:col-span-4 bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between">
          <header>
            <h2 className="font-headline text-headline-md text-on-surface">
              Répartition des décisions
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Sur les 30 derniers jours
            </p>
          </header>
          <div className="flex flex-col gap-4 my-4">
            <div>
              <div className="flex justify-between text-body-sm mb-1 gap-2">
                <span className="font-label text-on-surface">Accès autorisés</span>
                <span className="font-label text-on-success-container tabular-nums">
                  95,8 % (17 646)
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden">
                <div className="h-full bg-success rounded-full" style={{ width: '95.8%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-body-sm mb-1 gap-2">
                <span className="font-label text-on-surface">Accès refusés</span>
                <span className="font-label text-on-error-container tabular-nums">
                  3,1 % (571)
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden">
                <div className="h-full bg-error rounded-full" style={{ width: '3.1%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-body-sm mb-1 gap-2">
                <span className="font-label text-on-surface">Vérifications manuelles</span>
                <span className="font-label text-on-warning-container tabular-nums">
                  1,1 % (203)
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden">
                <div className="h-full bg-warning rounded-full" style={{ width: '1.1%' }} />
              </div>
            </div>
          </div>
        </article>
      </section>

      {/* Most Frequently Detected Vehicles */}
      <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <header className="px-gutter-lg py-4 border-b border-outline-variant">
          <h2 className="font-headline text-headline-md text-on-surface">
            Véhicules les plus fréquemment détectés
          </h2>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Immatriculation
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Véhicule
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Propriétaire
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Passages (30 j)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {topVehicles.map((v) => (
                <tr key={v.plate} className="hover:bg-surface-container transition-colors">
                  <td className="px-4 py-3">
                    <PlateBadge plate={v.plate} />
                  </td>
                  <td className="px-4 py-3 font-body text-body-md text-on-surface">{v.label}</td>
                  <td className="px-4 py-3 font-body text-body-md text-on-surface-variant">
                    {v.owner}
                  </td>
                  <td className="px-4 py-3 font-label text-label-md text-on-surface tabular-nums">
                    {v.count} passages
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
