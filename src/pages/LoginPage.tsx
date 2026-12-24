import { useState, type FormEvent } from 'react';
import { MaterialIcon } from '../components/Badges';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/initialData';

export function LoginPage() {
  const { login } = useApp();
  const [email, setEmail] = useState('s.martin@horizon-industries.fr');
  const [password, setPassword] = useState('••••••••••••');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Veuillez saisir une adresse e-mail professionnelle valide.');
      return;
    }
    if (!password.trim()) {
      setError('Veuillez saisir votre mot de passe.');
      return;
    }
    setError('');
    login(email);
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-12 items-stretch bg-background text-on-background">
      {/* Panneau gauche : Formulaire de connexion */}
      <section className="lg:col-span-5 bg-surface flex flex-col justify-center px-8 sm:px-14 py-12 border-r border-outline-variant">
        <div className="w-full max-w-md mx-auto flex flex-col gap-8">
          {/* Logo PLATEGUARD AI */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-navy text-on-navy flex items-center justify-center shrink-0">
              <MaterialIcon name="shield" className="text-[24px] text-ai-teal-container" />
            </div>
            <div>
              <p className="font-headline text-title-md text-on-surface tracking-tight leading-tight">
                PLATEGUARD AI
              </p>
              <p className="font-body text-body-sm text-on-surface-variant leading-tight">
                Plateforme LAPI &amp; Contrôle d’accès
              </p>
            </div>
          </div>

          {/* Titre et sous-titre */}
          <div className="flex flex-col gap-2">
            <h1 className="font-headline text-display-md text-on-surface text-balance">
              Bienvenue sur PlateGuard AI
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              La gestion intelligente de vos accès véhicules
            </p>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Adresse e-mail</span>
              <div className="relative flex items-center">
                <MaterialIcon
                  name="mail"
                  className="text-[18px] text-on-surface-variant absolute left-3 pointer-events-none"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@entreprise.fr"
                  className="w-full rounded border-outline bg-surface text-on-surface font-body text-body-md pl-10 pr-3 py-2.5 focus:border-primary focus:ring-0"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Mot de passe</span>
              <div className="relative flex items-center">
                <MaterialIcon
                  name="lock"
                  className="text-[18px] text-on-surface-variant absolute left-3 pointer-events-none"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Saisissez votre mot de passe"
                  className="w-full rounded border-outline bg-surface text-on-surface font-body text-body-md pl-10 pr-3 py-2.5 focus:border-primary focus:ring-0"
                />
              </div>
            </label>

            {error && (
              <div
                role="alert"
                className="p-3 rounded bg-error-container text-on-error-container font-label text-label-sm flex items-center gap-2"
              >
                <MaterialIcon name="error" className="text-[18px] shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {forgotSent && (
              <div
                role="status"
                className="p-3 rounded bg-success-container text-on-success-container font-label text-label-sm flex items-center gap-2"
              >
                <MaterialIcon name="check_circle" className="text-[18px] shrink-0" />
                <span>Un lien de réinitialisation a été envoyé à {email || 'votre adresse'}.</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded-sm border-outline text-primary focus:ring-primary"
                />
                <span className="font-body text-body-md text-on-surface">Se souvenir de moi</span>
              </label>
              <button
                type="button"
                onClick={() => setForgotSent(true)}
                className="font-label text-label-md text-primary hover:underline"
              >
                Mot de passe oublié ?
              </button>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:opacity-95 transition-opacity"
            >
              <span>Se connecter</span>
              <MaterialIcon name="arrow_forward" className="text-[20px]" />
            </button>
          </form>

          <p className="font-body text-body-sm text-on-surface-variant text-center">
            Accès sécurisé chiffré TLS — Conforme RGPD
          </p>
        </div>
      </section>

      {/* Panneau droit : Illustration moderne véhicule & reconnaissance de plaque */}
      <section className="lg:col-span-7 bg-navy text-on-navy flex flex-col justify-center items-center p-10 lg:p-16">
        <div className="max-w-xl w-full flex flex-col gap-6">
          <div className="rounded-md overflow-hidden border border-navy-border bg-surface shadow-lg">
            <img
              src={ASSETS.loginIllustration}
              alt="Véhicule analysé par un système de reconnaissance automatique de plaque devant une barrière sécurisée"
              referrerPolicy="no-referrer"
              className="w-full h-[380px] object-cover"
            />
          </div>
          <div className="flex items-start gap-4 p-5 rounded-md bg-navy-hover border border-navy-border">
            <div className="w-10 h-10 rounded bg-ai-teal-container text-on-ai-teal-container flex items-center justify-center shrink-0">
              <MaterialIcon name="center_focus_strong" className="text-[22px]" />
            </div>
            <div>
              <h2 className="font-headline text-headline-md text-on-navy">
                Reconnaissance OCR haute précision
              </h2>
              <p className="font-body text-body-md text-on-navy/80 mt-1">
                Détection instantanée des plaques d’immatriculation, contrôle automatisé des barrières et journalisation complète des entrées et sorties.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
