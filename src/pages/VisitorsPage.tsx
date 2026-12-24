import { useState, type FormEvent } from 'react';
import { MaterialIcon, PlateBadge } from '../components/Badges';
import { useApp } from '../context/AppContext';

function formatShortDate(dt: string) {
  if (!dt || !dt.includes('T')) return dt;
  const [datePart, timePart] = dt.split('T');
  const [, mm, dd] = datePart.split('-');
  return `${dd}/${mm} ${timePart}`;
}

export function VisitorsPage() {
  const { visitors, addVisitor, revokeVisitor, deleteVisitor } = useApp();

  const [fullName, setFullName] = useState('');
  const [plate, setPlate] = useState('');
  const [reason, setReason] = useState('');
  const [department, setDepartment] = useState('');
  const [startDate, setStartDate] = useState('2026-12-24T09:00');
  const [endDate, setEndDate] = useState('2026-12-24T18:00');
  const [savedNotice, setSavedNotice] = useState('');

  const activeCount = visitors.filter((v) => v.status === 'actif').length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !plate.trim() || !reason.trim() || !department) return;
    addVisitor({
      fullName: fullName.trim(),
      plate: plate.trim().toUpperCase(),
      reason: reason.trim(),
      department,
      startDate,
      endDate,
    });
    setSavedNotice(
      `Autorisation temporaire activée pour ${fullName.trim()} (${plate.trim().toUpperCase()}) et transmise aux caméras.`
    );
    setFullName('');
    setPlate('');
    setReason('');
    setDepartment('');
  };

  return (
    <main className="p-4 lg:p-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Registration Form */}
      <section className="lg:col-span-5 bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm">
        <header className="mb-5 pb-4 border-b border-outline-variant">
          <h2 className="font-headline text-headline-md text-on-surface">
            Enregistrer un visiteur
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Créez une autorisation temporaire liée à la plaque d’immatriculation.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Nom complet du visiteur *
            </span>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ex : Julien Bernard"
              className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Numéro d’immatriculation *
            </span>
            <input
              type="text"
              required
              value={plate}
              onChange={(e) => setPlate(e.target.value.toUpperCase())}
              placeholder="Ex : CP-418-XZ ou 8A 1234 NE"
              className="rounded border-outline bg-surface text-on-surface font-plate text-plate-md px-3 py-2 focus:border-primary focus:ring-0"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Motif de la visite *</span>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ex : Audit sécurité annuel, Livraison..."
              className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Service concerné *</span>
            <select
              required
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
            >
              <option value="">Sélectionner un service...</option>
              <option value="Direction Générale">Direction Générale</option>
              <option value="Systèmes d’Information">Systèmes d’Information</option>
              <option value="Maintenance & Services Généraux">
                Maintenance &amp; Services Généraux
              </option>
              <option value="Ressources Humaines">Ressources Humaines</option>
              <option value="Logistique & Réception">Logistique &amp; Réception</option>
            </select>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Date de début *</span>
              <input
                type="datetime-local"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="rounded border-outline bg-surface text-on-surface font-body text-body-sm px-3 py-2 focus:border-primary focus:ring-0"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Date d’expiration *</span>
              <input
                type="datetime-local"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="rounded border-outline bg-surface text-on-surface font-body text-body-sm px-3 py-2 focus:border-primary focus:ring-0"
              />
            </label>
          </div>

          {savedNotice && (
            <div
              role="status"
              className="p-3 rounded bg-success-container text-on-success-container font-label text-label-sm flex items-center gap-2"
            >
              <MaterialIcon name="check_circle" className="text-[18px] shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          <button
            type="submit"
            className="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:opacity-95"
          >
            <MaterialIcon name="person_add" className="text-[20px]" />
            <span>Autoriser le visiteur</span>
          </button>
        </form>
      </section>

      {/* Visitors History Table */}
      <section className="lg:col-span-7 bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <header className="px-gutter-lg py-4 border-b border-outline-variant flex items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Historique des visiteurs
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Autorisations actives et expirées
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm whitespace-nowrap">
            {activeCount} actif{activeCount > 1 ? 's' : ''} aujourd’hui
          </span>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Visiteur
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Immatriculation
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Service &amp; Motif
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Validité
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Statut
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {visitors.map((v) => (
                <tr key={v.id} className="hover:bg-surface-container transition-colors">
                  <td className="px-4 py-3.5 font-label text-label-md text-on-surface whitespace-nowrap">
                    {v.fullName}
                  </td>
                  <td className="px-4 py-3.5">
                    <PlateBadge plate={v.plate} />
                  </td>
                  <td className="px-4 py-3.5 font-body text-body-sm text-on-surface">
                    {v.department}
                    <span className="block text-on-surface-variant">{v.reason}</span>
                  </td>
                  <td className="px-4 py-3.5 font-body text-body-sm text-on-surface-variant tabular-nums whitespace-nowrap">
                    {formatShortDate(v.startDate)} → {formatShortDate(v.endDate).split(' ')[1] || formatShortDate(v.endDate)}
                  </td>
                  <td className="px-4 py-3.5">
                    {v.status === 'actif' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
                        <MaterialIcon name="check_circle" className="text-[15px]" />
                        Actif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap">
                        <MaterialIcon name="cancel" className="text-[15px]" />
                        Expiré
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      {v.status === 'actif' && (
                        <button
                          type="button"
                          onClick={() => revokeVisitor(v.id)}
                          aria-label={`Révoquer ${v.fullName}`}
                          className="p-1.5 rounded text-on-surface-variant hover:bg-warning-container hover:text-on-warning-container"
                        >
                          <MaterialIcon name="block" className="text-[18px]" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteVisitor(v.id)}
                        aria-label={`Supprimer ${v.fullName}`}
                        className="p-1.5 rounded text-on-surface-variant hover:bg-error-container hover:text-on-error-container"
                      >
                        <MaterialIcon name="delete" className="text-[18px]" />
                      </button>
                    </div>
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
