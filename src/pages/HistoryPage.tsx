import { useState } from 'react';
import { MaterialIcon, PlateBadge, StatusBadge } from '../components/Badges';
import { useApp } from '../context/AppContext';

export function HistoryPage() {
  const { passages, globalSearch, settings } = useApp();

  const [plateSearch, setPlateSearch] = useState(globalSearch);
  const [dateFilter, setDateFilter] = useState('');
  const [periodFilter, setPeriodFilter] = useState('all');
  const [directionFilter, setDirectionFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [csvToast, setCsvToast] = useState('');

  const q = plateSearch.trim().toLowerCase();
  const filtered = passages.filter((p) => {
    const matchesPlate =
      !q ||
      p.plate.toLowerCase().includes(q) ||
      p.vehicleLabel.toLowerCase().includes(q) ||
      p.site.toLowerCase().includes(q);
    const matchesDate = !dateFilter || p.isoDate === dateFilter;
    const matchesDirection = !directionFilter || p.direction === directionFilter;
    const matchesStatus = !statusFilter || p.status === statusFilter;
    const matchesPeriod =
      periodFilter === 'all' ||
      (periodFilter === 'today' ? p.isoDate === '2026-12-24' || p.isoDate === new Date().toISOString().slice(0, 10) : true);
    return matchesPlate && matchesDate && matchesDirection && matchesStatus && matchesPeriod;
  });

  const handleExportCsv = () => {
    const headers = [
      'Date',
      'Heure',
      'Immatriculation',
      'Véhicule',
      'Structure',
      'Site',
      'Type de passage',
      'Statut',
      'Confiance OCR (%)',
      'Validé par',
    ];
    const rows = filtered.map((p) => [
      p.date,
      p.time,
      p.plate,
      p.vehicleLabel,
      p.structure || settings.primarySite,
      p.site,
      p.direction === 'entree' ? 'Entrée' : 'Sortie',
      p.status === 'autorise'
        ? 'Accès autorisé'
        : p.status === 'refuse'
          ? 'Accès refusé'
          : 'Vérification nécessaire',
      p.confidence.toFixed(1).replace('.', ','),
      p.validatedBy || 'Automatique',
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
      .join('\n');

    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const filename = `historique_passages_${new Date().toISOString().slice(0, 10)}.csv`;
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setCsvToast(`Export CSV généré : ${filename} (${filtered.length} ligne${filtered.length > 1 ? 's' : ''})`);
  };

  return (
    <main className="p-4 lg:p-gutter-lg flex flex-col gap-gutter-lg">
      {/* Filters and CSV Export */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm flex-1">
          <div className="relative min-w-[200px]">
            <MaterialIcon
              name="search"
              className="text-[18px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="search"
              value={plateSearch}
              onChange={(e) => setPlateSearch(e.target.value)}
              placeholder="Immatriculation..."
              aria-label="Rechercher par immatriculation"
              className="w-full rounded border-outline bg-surface text-on-surface font-body text-body-md pl-9 pr-3 py-2 focus:border-primary focus:ring-0"
            />
          </div>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filtrer par date"
            className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
          />
          <select
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value)}
            aria-label="Filtrer par période"
            className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
          >
            <option value="all">Toutes périodes</option>
            <option value="today">Aujourd’hui</option>
            <option value="7d">7 derniers jours</option>
            <option value="30d">30 derniers jours</option>
          </select>
          <select
            value={directionFilter}
            onChange={(e) => setDirectionFilter(e.target.value)}
            aria-label="Filtrer par type de passage"
            className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
          >
            <option value="">Entrée &amp; Sortie</option>
            <option value="entree">Entrée uniquement</option>
            <option value="sortie">Sortie uniquement</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filtrer par statut d’accès"
            className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
          >
            <option value="">Tous les statuts</option>
            <option value="autorise">Accès autorisé</option>
            <option value="refuse">Accès refusé</option>
            <option value="verification">Vérification nécessaire</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:opacity-95 whitespace-nowrap"
        >
          <MaterialIcon name="download" className="text-[20px]" />
          <span>Exporter en CSV</span>
        </button>
      </section>

      {csvToast && (
        <div
          role="status"
          className="p-3 rounded-md bg-success-container text-on-success-container border border-success/30 flex items-center justify-between gap-2"
        >
          <span className="inline-flex items-center gap-2 font-label text-label-md">
            <MaterialIcon name="check_circle" className="text-[18px]" />
            <span>{csvToast}</span>
          </span>
          <button
            type="button"
            onClick={() => setCsvToast('')}
            className="font-label text-label-sm underline"
          >
            Fermer
          </button>
        </div>
      )}

      {/* History Table */}
      <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Date
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Heure
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Immatriculation
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Véhicule
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Type de passage
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Décision d’accès
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.length > 0 ? (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-surface-container transition-colors">
                    <td className="px-4 py-3.5 font-body text-body-md text-on-surface tabular-nums whitespace-nowrap">
                      {p.date}
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-md text-on-surface-variant tabular-nums whitespace-nowrap">
                      {p.time}
                    </td>
                    <td className="px-4 py-3.5">
                      <PlateBadge plate={p.plate} />
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-md text-on-surface">
                      {p.vehicleLabel}
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-md text-on-surface">
                      {p.direction === 'entree' ? 'Entrée' : 'Sortie'} — {p.site}
                      {p.validatedBy && (
                        <span className="block text-body-sm text-on-surface-variant">
                          Validé par {p.validatedBy}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={p.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-on-surface-variant font-body text-body-md">
                    Aucun passage ne correspond à vos critères de recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <footer className="px-gutter-lg py-3 bg-surface-container border-t border-outline-variant flex flex-wrap items-center justify-between gap-2 text-body-sm text-on-surface-variant">
          <span>
            Affichage de {filtered.length} passage{filtered.length > 1 ? 's' : ''} sur{' '}
            {634 + passages.length} enregistrés
          </span>
          {(plateSearch || dateFilter || directionFilter || statusFilter) && (
            <button
              type="button"
              onClick={() => {
                setPlateSearch('');
                setDateFilter('');
                setDirectionFilter('');
                setStatusFilter('');
                setPeriodFilter('all');
              }}
              className="font-label text-label-sm text-primary hover:underline"
            >
              Réinitialiser les filtres
            </button>
          )}
        </footer>
      </section>
    </main>
  );
}
