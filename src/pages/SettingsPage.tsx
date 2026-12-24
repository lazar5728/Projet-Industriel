import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MaterialIcon } from '../components/Badges';
import { useApp } from '../context/AppContext';

export function SettingsPage({ focusUsers = false }: { focusUsers?: boolean }) {
  const { settings, updateSettings, users, addUser, toggleUserStatus, deleteUser } = useApp();
  const usersRef = useRef<HTMLElement>(null);

  const [orgName, setOrgName] = useState(settings.organizationName);
  const [siteName, setSiteName] = useState(settings.primarySite);
  const [threshold, setThreshold] = useState(settings.confidenceThreshold);
  const [autoOpen, setAutoOpen] = useState(settings.autoOpenAboveThreshold);
  const [manualVerify, setManualVerify] = useState(settings.manualVerifyOnDirtyPlate);
  const [alertRefused, setAlertRefused] = useState(settings.alertOnRefused);
  const [dailyReport, setDailyReport] = useState(settings.dailyEmailReport);
  const [retention, setRetention] = useState<30 | 90 | 365>(settings.retentionDays);
  const [saved, setSaved] = useState(false);

  // Add user inline modal state
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState('Agent de supervision');

  useEffect(() => {
    if (focusUsers) {
      usersRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [focusUsers]);

  const handleSave = () => {
    updateSettings({
      organizationName: orgName.trim() || settings.organizationName,
      primarySite: siteName.trim() || settings.primarySite,
      confidenceThreshold: Math.max(50, Math.min(99, Number(threshold) || 85)),
      autoOpenAboveThreshold: autoOpen,
      manualVerifyOnDirtyPlate: manualVerify,
      alertOnRefused: alertRefused,
      dailyEmailReport: dailyReport,
      retentionDays: retention,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3500);
  };

  const handleAddUser = (e: FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    addUser({
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      role: newUserRole,
      status: 'actif',
    });
    setNewUserName('');
    setNewUserEmail('');
    setNewUserRole('Agent de supervision');
    setShowAddUser(false);
  };

  return (
    <main className="p-4 lg:p-gutter-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-start">
      {/* 1. Organization Info */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-4">
        <h2 className="font-headline text-headline-md text-on-surface">
          Informations de l’organisation
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">Nom de l’organisation</span>
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">Site principal</span>
            <input
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-2 focus:border-primary focus:ring-0"
            />
          </label>
        </div>
      </section>

      {/* 2. Operating Mode Switcher */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-4">
        <h2 className="font-headline text-headline-md text-on-surface">Mode de fonctionnement</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          <button
            type="button"
            onClick={() => updateSettings({ mode: 'parking' })}
            className={`p-4 rounded-md text-left transition-colors ${
              settings.mode === 'parking'
                ? 'border-2 border-primary bg-primary-container/30'
                : 'border border-outline bg-surface-container hover:border-primary'
            }`}
          >
            <div className="flex items-center gap-2 font-label text-label-lg text-on-surface">
              <MaterialIcon name="local_parking" className="text-[20px] text-primary" />
              <span>Mode Parking</span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant mt-1">
              Gestion des places, entrées/sorties et occupation en temps réel.
            </p>
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ mode: 'entreprise' })}
            className={`p-4 rounded-md text-left transition-colors ${
              settings.mode === 'entreprise'
                ? 'border-2 border-primary bg-primary-container/30'
                : 'border border-outline bg-surface-container hover:border-primary'
            }`}
          >
            <div className="flex items-center gap-2 font-label text-label-lg text-on-surface">
              <MaterialIcon name="apartment" className="text-[20px] text-primary" />
              <span>Mode Entreprise</span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant mt-1">
              Contrôle d’accès par listes blanches et autorisations visiteurs.
            </p>
          </button>
        </div>
      </section>

      {/* 3. AI Recognition Config */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-headline-md text-on-surface">
            Configuration de la reconnaissance IA
          </h2>
          <span className="px-2 py-0.5 rounded-full bg-ai-teal-container text-on-ai-teal-container font-label text-label-sm whitespace-nowrap">
            OCR actif
          </span>
        </div>
        <label className="flex items-center justify-between gap-4">
          <span className="font-body text-body-md text-on-surface">
            Seuil de confiance minimal automatique (%)
          </span>
          <input
            type="number"
            min={50}
            max={99}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-24 rounded border-outline bg-surface text-on-surface font-label text-label-md px-3 py-1.5 tabular-nums focus:border-primary focus:ring-0"
          />
        </label>
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span className="font-body text-body-md text-on-surface">
            Ouverture automatique si confiance ≥ seuil
          </span>
          <input
            type="checkbox"
            checked={autoOpen}
            onChange={(e) => setAutoOpen(e.target.checked)}
            className="rounded border-outline text-primary focus:ring-primary h-5 w-5"
          />
        </label>
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span className="font-body text-body-md text-on-surface">
            Vérification manuelle obligatoire si plaque sale/floue
          </span>
          <input
            type="checkbox"
            checked={manualVerify}
            onChange={(e) => setManualVerify(e.target.checked)}
            className="rounded border-outline text-primary focus:ring-primary h-5 w-5"
          />
        </label>
      </section>

      {/* 4. Notifications & Data Retention */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-4">
        <h2 className="font-headline text-headline-md text-on-surface">
          Notifications et conservation des données
        </h2>
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span className="font-body text-body-md text-on-surface">
            Alerte immédiate lors d’un accès refusé
          </span>
          <input
            type="checkbox"
            checked={alertRefused}
            onChange={(e) => setAlertRefused(e.target.checked)}
            className="rounded border-outline text-primary focus:ring-primary h-5 w-5"
          />
        </label>
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span className="font-body text-body-md text-on-surface">
            Rapport quotidien par e-mail à 19h00
          </span>
          <input
            type="checkbox"
            checked={dailyReport}
            onChange={(e) => setDailyReport(e.target.checked)}
            className="rounded border-outline text-primary focus:ring-primary h-5 w-5"
          />
        </label>
        <label className="flex items-center justify-between gap-4 pt-2 border-t border-outline-variant">
          <span className="font-body text-body-md text-on-surface">
            Durée de conservation des captures (RGPD)
          </span>
          <select
            value={retention}
            onChange={(e) => setRetention(Number(e.target.value) as 30 | 90 | 365)}
            className="rounded border-outline bg-surface text-on-surface font-body text-body-md px-3 py-1.5 focus:border-primary focus:ring-0"
          >
            <option value={30}>30 jours</option>
            <option value={90}>90 jours</option>
            <option value={365}>12 mois</option>
          </select>
        </label>
      </section>

      {/* 5. Users Management */}
      <section
        id="utilisateurs"
        ref={usersRef}
        className="lg:col-span-2 bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-4"
      >
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Gestion des utilisateurs
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Opérateurs, agents de sécurité, responsables de structure et administrateurs
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddUser((v) => !v)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:opacity-95 whitespace-nowrap"
          >
            <MaterialIcon name="person_add" className="text-[18px]" />
            <span>Ajouter un utilisateur</span>
          </button>
        </header>

        {showAddUser && (
          <form
            onSubmit={handleAddUser}
            className="p-4 rounded-md bg-surface-container border border-outline-variant grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Nom complet</span>
              <input
                type="text"
                required
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                placeholder="Ex : Aïssa Abdou"
                className="rounded border-outline bg-surface text-on-surface font-body text-body-sm px-3 py-2"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Adresse e-mail</span>
              <input
                type="email"
                required
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                placeholder="a.abdou@organisation.fr"
                className="rounded border-outline bg-surface text-on-surface font-body text-body-sm px-3 py-2"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Rôle</span>
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value)}
                className="rounded border-outline bg-surface text-on-surface font-body text-body-sm px-3 py-2"
              >
                <option value="Administratrice Sécurité">Administrateur</option>
                <option value="Agent de supervision">Agent de sécurité</option>
                <option value="Responsable de structure">Responsable de structure</option>
              </select>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 px-3 py-2 rounded bg-primary text-on-primary font-label text-label-md"
              >
                Créer
              </button>
              <button
                type="button"
                onClick={() => setShowAddUser(false)}
                className="px-3 py-2 rounded bg-surface border border-outline text-on-surface font-label text-label-md"
              >
                Annuler
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-2.5 text-on-surface-variant font-label text-label-md">
                  Utilisateur
                </th>
                <th scope="col" className="px-4 py-2.5 text-on-surface-variant font-label text-label-md">
                  Adresse e-mail
                </th>
                <th scope="col" className="px-4 py-2.5 text-on-surface-variant font-label text-label-md">
                  Rôle
                </th>
                <th scope="col" className="px-4 py-2.5 text-on-surface-variant font-label text-label-md">
                  Statut
                </th>
                <th scope="col" className="px-4 py-2.5 text-on-surface-variant font-label text-label-md text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-surface-container transition-colors">
                  <td className="px-4 py-3 font-label text-label-md text-on-surface whitespace-nowrap">
                    {u.name}
                  </td>
                  <td className="px-4 py-3 font-body text-body-md text-on-surface-variant">
                    {u.email}
                  </td>
                  <td className="px-4 py-3 font-body text-body-md text-on-surface">{u.role}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        u.status === 'actif'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      {u.status === 'actif' ? 'Actif' : 'Désactivé'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(u.id)}
                        aria-label={`Basculer statut de ${u.name}`}
                        className="p-1.5 rounded text-on-surface-variant hover:bg-background hover:text-primary"
                      >
                        <MaterialIcon
                          name={u.status === 'actif' ? 'toggle_on' : 'toggle_off'}
                          className="text-[20px]"
                        />
                      </button>
                      {users.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteUser(u.id)}
                          aria-label={`Supprimer ${u.name}`}
                          className="p-1.5 rounded text-on-surface-variant hover:bg-error-container hover:text-on-error-container"
                        >
                          <MaterialIcon name="delete" className="text-[18px]" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {saved ? (
            <div
              role="status"
              className="p-3 rounded bg-success-container text-on-success-container font-label text-label-md inline-flex items-center gap-2"
            >
              <MaterialIcon name="check_circle" className="text-[18px]" />
              <span>Configuration enregistrée et appliquée à l’ensemble des bornes.</span>
            </div>
          ) : (
            <div />
          )}
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-95 ml-auto"
          >
            Enregistrer les paramètres
          </button>
        </div>
      </section>
    </main>
  );
}
