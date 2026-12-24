import { useRef, useState, type FormEvent } from 'react';
import { MaterialIcon, PlateBadge, StatusBadge } from '../components/Badges';
import { useApp } from '../context/AppContext';
import type { AccessStatus, Vehicle, VehicleType } from '../types';

const TYPE_LABELS: Record<VehicleType, string> = {
  berline: 'Berline',
  suv: 'SUV',
  utilitaire: 'Utilitaire',
  moto: 'Deux-roues',
};

export function VehiclesPage() {
  const { vehicles, addVehicle, updateVehicle, deleteVehicle, globalSearch, settings } = useApp();
  const formRef = useRef<HTMLElement>(null);

  const [search, setSearch] = useState(globalSearch);
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [forceEmpty, setForceEmpty] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingVehicle, setViewingVehicle] = useState<Vehicle | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Vehicle | null>(null);
  const [saveMessage, setSaveMessage] = useState('');

  // Form fields
  const [plate, setPlate] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [type, setType] = useState<VehicleType>('berline');
  const [color, setColor] = useState('');
  const [owner, setOwner] = useState('');
  const [status, setStatus] = useState<AccessStatus>('autorise');

  const effectiveSearch = search.trim().toLowerCase();
  const filtered = forceEmpty
    ? []
    : vehicles.filter((v) => {
        const matchesQuery =
          !effectiveSearch ||
          v.plate.toLowerCase().includes(effectiveSearch) ||
          v.brand.toLowerCase().includes(effectiveSearch) ||
          v.model.toLowerCase().includes(effectiveSearch) ||
          v.owner.toLowerCase().includes(effectiveSearch);
        const matchesType = !typeFilter || v.type === typeFilter;
        const matchesStatus = !statusFilter || v.status === statusFilter;
        return matchesQuery && matchesType && matchesStatus;
      });

  const resetForm = () => {
    setEditingId(null);
    setPlate('');
    setBrand('');
    setModel('');
    setType('berline');
    setColor('');
    setOwner('');
    setStatus('autorise');
  };

  const handleEdit = (v: Vehicle) => {
    setForceEmpty(false);
    setEditingId(v.id);
    setPlate(v.plate);
    setBrand(v.brand);
    setModel(v.model);
    setType(v.type);
    setColor(v.color);
    setOwner(v.owner);
    setStatus(v.status);
    setSaveMessage('');
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAddClick = () => {
    setForceEmpty(false);
    resetForm();
    setSaveMessage('');
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!plate.trim() || !brand.trim() || !model.trim() || !owner.trim()) return;

    if (editingId) {
      updateVehicle(editingId, {
        plate,
        brand,
        model,
        type,
        color: color || 'Non précisée',
        owner,
        status,
        structure: settings.primarySite,
      });
      setSaveMessage(`Véhicule ${plate.toUpperCase()} mis à jour avec succès.`);
    } else {
      addVehicle({
        plate,
        brand,
        model,
        type,
        color: color || 'Non précisée',
        owner,
        department: settings.mode === 'entreprise' ? 'Personnel' : 'Abonné parking',
        structure: settings.primarySite,
        status,
        active: true,
      });
      setSaveMessage(`Véhicule ${plate.toUpperCase()} enregistré avec succès dans la base LAPI.`);
    }
    resetForm();
  };

  return (
    <main className="p-4 lg:p-gutter-lg flex flex-col gap-gutter-lg">
      {/* Search, Filters & Actions */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm flex-1">
          <div className="relative min-w-[220px] flex-1 max-w-xs">
            <MaterialIcon
              name="search"
              className="text-[18px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par immatriculation..."
              aria-label="Rechercher par immatriculation"
              className="w-full rounded border-outline bg-surface text-on-surface font-body text-body-md pl-9 pr-3 py-2 focus:border-primary focus:ring-0"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filtrer par type de véhicule"
            className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
          >
            <option value="">Tous les types</option>
            <option value="berline">Berline</option>
            <option value="suv">SUV</option>
            <option value="utilitaire">Utilitaire</option>
            <option value="moto">Deux-roues</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filtrer par statut d’autorisation"
            className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
          >
            <option value="">Tous les statuts</option>
            <option value="autorise">Accès autorisé</option>
            <option value="refuse">Accès refusé</option>
            <option value="verification">Vérification nécessaire</option>
          </select>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setForceEmpty((v) => !v)}
            className="px-3 py-2 rounded bg-surface text-on-surface-variant border border-outline font-label text-label-md hover:bg-surface-container whitespace-nowrap"
          >
            {forceEmpty ? 'Afficher la liste' : 'Basculer état vide'}
          </button>
          <button
            type="button"
            onClick={handleAddClick}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:opacity-95 whitespace-nowrap"
          >
            <MaterialIcon name="add" className="text-[20px]" />
            <span>Ajouter un véhicule</span>
          </button>
        </div>
      </section>

      {/* Vehicles Table or Empty State */}
      {filtered.length > 0 ? (
        <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                    Immatriculation
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                    Marque
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                    Modèle
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                    Couleur
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                    Propriétaire
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                    Statut
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-on-surface-variant font-label text-label-md text-right"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filtered.map((v) => (
                  <tr key={v.id} className="hover:bg-surface-container transition-colors">
                    <td className="px-4 py-3.5">
                      <PlateBadge plate={v.plate} />
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-md text-on-surface">
                      {v.brand}
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-md text-on-surface">
                      {v.model}
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-md text-on-surface-variant">
                      {v.color}
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-md text-on-surface">
                      {v.owner}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={v.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setViewingVehicle(v)}
                          aria-label={`Consulter la fiche de ${v.plate}`}
                          className="p-1.5 rounded text-on-surface-variant hover:bg-background hover:text-primary"
                        >
                          <MaterialIcon name="visibility" className="text-[18px]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEdit(v)}
                          aria-label={`Modifier ${v.plate}`}
                          className="p-1.5 rounded text-on-surface-variant hover:bg-background hover:text-primary"
                        >
                          <MaterialIcon name="edit" className="text-[18px]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(v)}
                          aria-label={`Supprimer ${v.plate}`}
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
          <footer className="px-gutter-lg py-3 bg-surface-container border-t border-outline-variant flex flex-wrap items-center justify-between gap-2 text-body-sm text-on-surface-variant">
            <span>
              Affichage de {filtered.length} véhicule{filtered.length > 1 ? 's' : ''} sur{' '}
              {(1476 + vehicles.length).toLocaleString('fr-FR')} enregistrés
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled
                className="px-2.5 py-1 rounded border border-outline bg-surface text-on-surface-variant opacity-60"
              >
                Précédent
              </button>
              <button type="button" className="px-2.5 py-1 rounded bg-primary text-on-primary">
                1
              </button>
              <button
                type="button"
                disabled
                className="px-2.5 py-1 rounded border border-outline bg-surface text-on-surface-variant opacity-60"
              >
                Suivant
              </button>
            </div>
          </footer>
        </section>
      ) : (
        <section className="bg-surface border border-outline-variant rounded-md p-12 shadow-sm flex flex-col items-center text-center gap-3">
          <div className="w-14 h-14 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant">
            <MaterialIcon name="no_crash" className="text-[28px]" />
          </div>
          <h2 className="font-headline text-headline-md text-on-surface">
            Aucun véhicule trouvé
          </h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            Commencez par ajouter un véhicule autorisé ou ajustez vos filtres de recherche afin d’activer la reconnaissance automatique aux barrières d’accès.
          </p>
          <button
            type="button"
            onClick={handleAddClick}
            className="mt-2 inline-flex items-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary font-label text-label-lg"
          >
            <MaterialIcon name="add" className="text-[20px]" />
            <span>Ajouter un premier véhicule</span>
          </button>
        </section>
      )}

      {/* Add / Edit Inline Form Panel */}
      <section
        ref={formRef}
        className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm"
      >
        <header className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-outline-variant">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              {editingId ? `Modifier le véhicule ${plate}` : 'Ajouter ou modifier un véhicule'}
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Renseignez les informations d’identification et le statut d’autorisation.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="font-label text-label-md text-primary hover:underline"
            >
              Annuler la modification
            </button>
          )}
        </header>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Immatriculation *</span>
            <input
              type="text"
              required
              value={plate}
              onChange={(e) => setPlate(e.target.value.toUpperCase())}
              placeholder="Ex : AB-123-CD ou 8A 1234 NE"
              className="rounded border-outline bg-surface text-on-surface font-plate text-plate-md px-3 py-2 focus:border-primary focus:ring-0"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Marque *</span>
            <input
              type="text"
              required
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Ex : Peugeot"
              className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Modèle *</span>
            <input
              type="text"
              required
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Ex : 3008 Hybrid"
              className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Type de véhicule</span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as VehicleType)}
              className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
            >
              <option value="berline">Berline</option>
              <option value="suv">SUV</option>
              <option value="utilitaire">Utilitaire</option>
              <option value="moto">Deux-roues</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Couleur</span>
            <input
              type="text"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="Ex : Gris Artense"
              className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Propriétaire *</span>
            <input
              type="text"
              required
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="Nom et service"
              className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
            />
          </label>
          <label className="flex flex-col gap-1.5 md:col-span-3 max-w-sm">
            <span className="font-label text-label-md text-on-surface">
              Statut d’autorisation *
            </span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as AccessStatus)}
              className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
            >
              <option value="autorise">Accès autorisé</option>
              <option value="verification">Vérification nécessaire</option>
              <option value="refuse">Accès refusé</option>
            </select>
          </label>

          <div className="md:col-span-3 flex flex-wrap items-center justify-between gap-4 pt-2">
            {saveMessage ? (
              <div
                role="status"
                className="inline-flex items-center gap-2 px-3 py-2 rounded bg-success-container text-on-success-container font-label text-label-md"
              >
                <MaterialIcon name="check_circle" className="text-[18px]" />
                <span>{saveMessage}</span>
              </div>
            ) : (
              <div />
            )}
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 rounded bg-surface text-on-surface border border-outline font-label text-label-lg hover:bg-surface-container"
              >
                Réinitialiser
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-95"
              >
                {editingId ? 'Mettre à jour' : 'Enregistrer le véhicule'}
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Vehicle Detail Modal (Fiche véhicule) */}
      {viewingVehicle && (
        <div
          className="fixed inset-0 bg-navy/60 flex items-center justify-center p-4 z-40"
          role="dialog"
          aria-modal="true"
          aria-label="Fiche véhicule"
        >
          <div className="bg-surface border border-outline-variant rounded-md shadow-lg max-w-md w-full p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-label text-label-sm text-on-surface-variant">Fiche véhicule</p>
                <div className="mt-1">
                  <PlateBadge plate={viewingVehicle.plate} size="lg" />
                </div>
              </div>
              <StatusBadge status={viewingVehicle.status} />
            </div>
            <dl className="divide-y divide-outline-variant border-y border-outline-variant text-body-md">
              <div className="py-2.5 flex justify-between">
                <dt className="text-on-surface-variant">Marque &amp; modèle</dt>
                <dd className="font-label text-on-surface">
                  {viewingVehicle.brand} {viewingVehicle.model}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-on-surface-variant">Catégorie</dt>
                <dd className="font-label text-on-surface">{TYPE_LABELS[viewingVehicle.type]}</dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-on-surface-variant">Couleur</dt>
                <dd className="font-label text-on-surface">{viewingVehicle.color}</dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-on-surface-variant">Propriétaire</dt>
                <dd className="font-label text-on-surface">{viewingVehicle.owner}</dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-on-surface-variant">Structure</dt>
                <dd className="font-label text-on-surface">
                  {viewingVehicle.structure || settings.primarySite}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-on-surface-variant">Créé le</dt>
                <dd className="font-label text-on-surface tabular-nums">
                  {viewingVehicle.createdAt}
                </dd>
              </div>
            </dl>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const v = viewingVehicle;
                  setViewingVehicle(null);
                  handleEdit(v);
                }}
                className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md"
              >
                Modifier
              </button>
              <button
                type="button"
                onClick={() => setViewingVehicle(null)}
                className="px-4 py-2 rounded bg-surface text-on-surface border border-outline font-label text-label-md"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 bg-navy/60 flex items-center justify-center p-4 z-40"
          role="dialog"
          aria-modal="true"
          aria-label="Confirmer la suppression"
        >
          <div className="bg-surface border border-outline-variant rounded-md shadow-lg max-w-md w-full p-6 flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <MaterialIcon name="warning" className="text-[24px] text-error shrink-0" />
              <div>
                <h3 className="font-headline text-headline-md text-on-surface">
                  Confirmer la suppression
                </h3>
                <p className="font-body text-body-md text-on-surface-variant mt-1">
                  Voulez-vous vraiment retirer le véhicule{' '}
                  <strong className="text-on-surface">{deleteTarget.plate}</strong> de la base d’autorisation ? Cette action est irréversible.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded bg-surface text-on-surface border border-outline font-label text-label-md"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteVehicle(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded bg-error text-on-error font-label text-label-md"
              >
                Supprimer définitivement
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
