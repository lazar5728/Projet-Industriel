import type { AccessStatus } from '../types';

export function PlateBadge({ plate, size = 'md' }: { plate: string; size?: 'md' | 'lg' }) {
  if (size === 'lg') {
    return (
      <span className="inline-block font-plate text-plate-lg text-on-surface tabular-nums tracking-wider">
        {plate}
      </span>
    );
  }
  return (
    <span className="inline-block font-plate text-plate-md text-on-surface bg-surface-container border border-outline-variant px-2 py-0.5 rounded-sm tabular-nums whitespace-nowrap">
      {plate}
    </span>
  );
}

export function StatusBadge({
  status,
  long = false,
}: {
  status: AccessStatus;
  long?: boolean;
}) {
  if (status === 'autorise') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
          check_circle
        </span>
        {long ? 'Plaque reconnue – Véhicule autorisé' : 'Autorisé'}
      </span>
    );
  }
  if (status === 'refuse') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
          cancel
        </span>
        {long ? 'Plaque reconnue – Véhicule non autorisé' : 'Refusé'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap">
      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
        warning
      </span>
      {long ? 'Reconnaissance incertaine – Vérification nécessaire' : 'Vérification'}
    </span>
  );
}

export function MaterialIcon({
  name,
  className = 'text-[20px]',
}: {
  name: string;
  className?: string;
}) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}
