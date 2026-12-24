import { useRef, useState, type DragEvent } from 'react';
import { MaterialIcon, PlateBadge, StatusBadge } from '../components/Badges';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/initialData';
import type { AccessStatus, RecognitionEntry } from '../types';

interface ActiveResult {
  id: string;
  status: AccessStatus;
  rawText: string;
  plate: string;
  confidence: number;
  vehicleType: string;
  owner: string;
  camera: string;
  timestamp: string;
  notes: string;
  processingTimeMs?: number;
  imageUrl: string;
  boundingBox?: { ymin: number; xmin: number; ymax: number; xmax: number };
}

function nowFormatted() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} — ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export function RecognitionPage() {
  const {
    recognitions,
    addRecognition,
    lookupPlate,
    logPassage,
    settings,
    currentUserName,
    navigate,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [scanning, setScanning] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [apiError, setApiError] = useState('');
  const [actionFeedback, setActionFeedback] = useState('');
  const [showManualBox, setShowManualBox] = useState(false);
  const [manualPlateInput, setManualPlateInput] = useState('FG-892-TR');

  const [active, setActive] = useState<ActiveResult>({
    id: 'ANPR-9482',
    status: 'autorise',
    rawText: 'GH-482-KL',
    plate: 'GH-482-KL',
    confidence: 98.7,
    vehicleType: 'SUV / Berline — Peugeot 3008',
    owner: 'Claire Moreau (Direction Technique)',
    camera: 'Entrée Nord — Voie 01',
    timestamp: '24/12/2026 — 09:42:18',
    notes: 'Lecture frontale nette en plein jour.',
    processingTimeMs: 412,
    imageUrl: ASSETS.anprCameraFeed,
  });

  const applyDemoState = (mode: 'authorized' | 'unauthorized' | 'uncertain') => {
    setApiError('');
    setActionFeedback('');
    if (mode === 'authorized') {
      setActive({
        id: `ANPR-${Math.floor(9000 + Math.random() * 999)}`,
        status: 'autorise',
        rawText: 'GH-482-KL',
        plate: 'GH-482-KL',
        confidence: 98.7,
        vehicleType: 'SUV / Berline — Peugeot 3008',
        owner: 'Claire Moreau (Direction Technique)',
        camera: 'Entrée Nord — Voie 01',
        timestamp: nowFormatted(),
        notes: 'Véhicule enregistré dans la liste blanche permanente.',
        processingTimeMs: 390,
        imageUrl: ASSETS.anprCameraFeed,
      });
      setManualPlateInput('GH-482-KL');
      setShowManualBox(false);
    } else if (mode === 'unauthorized') {
      setActive({
        id: `ANPR-${Math.floor(9000 + Math.random() * 999)}`,
        status: 'refuse',
        rawText: 'KX-104-PL',
        plate: 'KX-104-PL',
        confidence: 97.8,
        vehicleType: 'Berline — Volkswagen Passat',
        owner: 'Inconnu (Hors base)',
        camera: 'Barrière B2 — Voie 02',
        timestamp: nowFormatted(),
        notes: 'Aucune autorisation active trouvée pour cette immatriculation.',
        processingTimeMs: 428,
        imageUrl: ASSETS.anprCameraFeed,
      });
      setManualPlateInput('KX-104-PL');
      setShowManualBox(false);
    } else {
      setActive({
        id: `ANPR-${Math.floor(9000 + Math.random() * 999)}`,
        status: 'verification',
        rawText: 'F6-892-TR',
        plate: 'FG-892-TR',
        confidence: 72.4,
        vehicleType: 'Utilitaire léger — Citroën Berlingo',
        owner: 'À confirmer',
        camera: 'Entrée Nord — Voie 01',
        timestamp: nowFormatted(),
        notes: `Score OCR inférieur au seuil (${settings.confidenceThreshold} %). Contrôle visuel requis.`,
        processingTimeMs: 560,
        imageUrl: ASSETS.anprCameraFeed,
      });
      setManualPlateInput('FG-892-TR');
      setShowManualBox(true);
    }
  };

  const analyzeImageFile = async (file: File) => {
    setApiError('');
    setActionFeedback('');
    setScanning(true);

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Impossible de lire le fichier sélectionné.'));
        reader.readAsDataURL(file);
      });

      const response = await fetch('/api/recognize-plate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType: file.type || 'image/jpeg',
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        rawText?: string;
        plate?: string;
        confidence?: number;
        vehicleType?: string;
        color?: string;
        notes?: string;
        processingTimeMs?: number;
        boundingBox?: { ymin: number; xmin: number; ymax: number; xmax: number };
      };

      if (!response.ok) {
        setApiError(payload.error || 'Échec de l’analyse OCR sur le serveur.');
        setActive((prev) => ({ ...prev, imageUrl: dataUrl }));
        return;
      }

      const detectedPlate = (payload.plate || 'INCONNUE').toUpperCase();
      const confidence = Number(payload.confidence ?? 0);
      const lookup = detectedPlate === 'INCONNUE' ? null : lookupPlate(detectedPlate);

      let decision: AccessStatus = 'verification';
      let owner = 'À confirmer';

      if (detectedPlate === 'INCONNUE' || confidence < settings.confidenceThreshold) {
        decision = 'verification';
        owner = lookup?.owner || 'À confirmer (score insuffisant)';
      } else if (lookup?.status === 'autorise') {
        decision = 'autorise';
        owner = lookup.owner;
      } else if (lookup?.status === 'verification') {
        decision = 'verification';
        owner = lookup.owner;
      } else {
        decision = 'refuse';
        owner = 'Inconnu (Hors base)';
      }

      const newId = `ANPR-${Math.floor(9500 + Math.random() * 499)}`;
      const ts = nowFormatted();
      const vehicleDesc = `${payload.vehicleType || 'Véhicule'}${payload.color ? ` (${payload.color})` : ''}`;

      const result: ActiveResult = {
        id: newId,
        status: decision,
        rawText: payload.rawText || detectedPlate,
        plate: detectedPlate,
        confidence,
        vehicleType: vehicleDesc,
        owner,
        camera: 'Upload / Caméra mobile',
        timestamp: ts,
        notes: payload.notes || '',
        processingTimeMs: payload.processingTimeMs,
        imageUrl: dataUrl,
        boundingBox: payload.boundingBox,
      };

      setActive(result);
      setManualPlateInput(detectedPlate === 'INCONNUE' ? '' : detectedPlate);
      setShowManualBox(decision === 'verification');

      const logEntry: RecognitionEntry = {
        id: newId,
        timestamp: ts.replace(' — ', ' '),
        rawText: result.rawText,
        plate: result.plate,
        confidence: result.confidence,
        vehicleType: result.vehicleType,
        status: result.status,
        owner: result.owner,
        camera: result.camera,
        notes: result.notes,
        processingTimeMs: result.processingTimeMs,
        imageUrl: dataUrl,
      };
      addRecognition(logEntry);
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'Erreur réseau lors de l’analyse OCR.'
      );
    } finally {
      setScanning(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        void analyzeImageFile(file);
      } else {
        setApiError(
          'Pour l’analyse OCR instantanée, sélectionnez une image (JPG, PNG, WEBP). L’extraction vidéo image par image est prévue en extension.'
        );
      }
    }
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      void analyzeImageFile(file);
    } else if (file) {
      setApiError('Format non pris en charge : veuillez importer une image JPG, PNG ou WEBP.');
    }
  };

  const handleValidateDecision = (decision: AccessStatus, manualOverride = false) => {
    const finalPlate = (manualOverride ? manualPlateInput : active.plate).trim().toUpperCase() || 'INCONNUE';
    const lookup = lookupPlate(finalPlate);
    const finalOwner = manualOverride
      ? decision === 'autorise'
        ? lookup.owner === 'Inconnu (Hors base)'
          ? `Validé manuellement par ${currentUserName}`
          : lookup.owner
        : `Refusé manuellement par ${currentUserName}`
      : active.owner;

    setActive((prev) => ({
      ...prev,
      plate: finalPlate,
      status: decision,
      owner: finalOwner,
    }));

    logPassage({
      plate: finalPlate,
      vehicleLabel: active.vehicleType,
      site: active.camera.split(' — ')[0] || 'Entrée Nord',
      structure: settings.primarySite,
      camera: active.camera,
      direction: 'entree',
      status: decision,
      confidence: active.confidence,
      validatedBy: manualOverride || decision === 'verification' ? currentUserName : undefined,
    });

    if (manualOverride) {
      setShowManualBox(false);
    }
    setActionFeedback(
      decision === 'autorise'
        ? `Passage de ${finalPlate} autorisé et enregistré dans l’historique.`
        : decision === 'refuse'
          ? `Accès refusé pour ${finalPlate}. Barrière maintenue fermée et incident journalisé.`
          : `Vérification manuelle enregistrée pour ${finalPlate}.`
    );
  };

  const bannerStyles =
    active.status === 'autorise'
      ? {
          wrap: 'bg-success-container text-on-success-container border-success/30',
          icon: 'check_circle',
          title: 'Plaque reconnue – Véhicule autorisé',
          desc:
            active.notes ||
            'Véhicule enregistré dans la liste blanche. Ouverture automatique autorisée.',
        }
      : active.status === 'refuse'
        ? {
            wrap: 'bg-error-container text-on-error-container border-error/30',
            icon: 'cancel',
            title: 'Plaque reconnue – Véhicule non autorisé',
            desc:
              active.notes ||
              'Aucune autorisation active trouvée pour cette immatriculation. Barrière maintenue fermée.',
          }
        : {
            wrap: 'bg-warning-container text-on-warning-container border-warning/40',
            icon: 'warning',
            title: 'Reconnaissance incertaine – Vérification nécessaire',
            desc:
              active.notes ||
              `Le score OCR est inférieur au seuil de ${settings.confidenceThreshold} %. Veuillez contrôler visuellement la plaque.`,
          };

  return (
    <main className="p-4 lg:p-gutter-lg flex flex-col gap-4 lg:gap-gutter-lg">
      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleFileChange}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Toolbar: Upload + Demo State Selector */}
      <section className="bg-surface border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-ai-teal text-on-ai-teal font-label text-label-lg shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap"
          >
            <MaterialIcon name="photo_camera" className="text-[20px]" />
            <span>Prendre une photo</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap"
          >
            <MaterialIcon name="upload_file" className="text-[20px]" />
            <span>Importer une image</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-surface-container p-1 rounded border border-outline-variant">
          <span className="font-label text-label-sm text-on-surface-variant px-2">
            Simuler un état :
          </span>
          <button
            type="button"
            onClick={() => applyDemoState('authorized')}
            className="px-2.5 py-1 rounded-sm bg-success-container text-on-success-container font-label text-label-sm hover:opacity-90 whitespace-nowrap"
          >
            Autorisé
          </button>
          <button
            type="button"
            onClick={() => applyDemoState('unauthorized')}
            className="px-2.5 py-1 rounded-sm bg-error-container text-on-error-container font-label text-label-sm hover:opacity-90 whitespace-nowrap"
          >
            Non autorisé
          </button>
          <button
            type="button"
            onClick={() => applyDemoState('uncertain')}
            className="px-2.5 py-1 rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm hover:opacity-90 whitespace-nowrap"
          >
            Incertain
          </button>
        </div>
      </section>

      {apiError && (
        <div
          role="alert"
          className="p-3.5 rounded-md bg-error-container text-on-error-container border border-error/30 flex items-center justify-between gap-3"
        >
          <span className="inline-flex items-center gap-2 font-label text-label-md">
            <MaterialIcon name="error" className="text-[20px] shrink-0" />
            <span>{apiError}</span>
          </span>
          <button
            type="button"
            onClick={() => setApiError('')}
            className="font-label text-label-sm underline shrink-0"
          >
            Fermer
          </button>
        </div>
      )}

      {actionFeedback && (
        <div
          role="status"
          className="p-3.5 rounded-md bg-success-container text-on-success-container border border-success/30 flex flex-wrap items-center justify-between gap-3"
        >
          <span className="inline-flex items-center gap-2 font-label text-label-md">
            <MaterialIcon name="check_circle" className="text-[20px] shrink-0" />
            <span>{actionFeedback}</span>
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('access-control')}
              className="font-label text-label-sm underline"
            >
              Voir la barrière
            </button>
            <button
              type="button"
              onClick={() => setActionFeedback('')}
              className="font-label text-label-sm underline"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* Main Split: Preview + Bounding Box | Analysis Result */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <article className="lg:col-span-7 bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MaterialIcon name="center_focus_strong" className="text-[20px] text-ai-teal" />
              <h2 className="font-headline text-headline-md text-on-surface">
                Aperçu et détection LAPI
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ai-teal-container text-on-ai-teal-container font-label text-label-sm whitespace-nowrap">
              Vision par ordinateur active
            </span>
          </header>

          <div className="relative rounded-md overflow-hidden border border-outline-variant bg-navy">
            <img
              src={active.imageUrl}
              alt="Capture caméra du véhicule à l’entrée"
              referrerPolicy="no-referrer"
              className="w-full h-[260px] sm:h-[360px] object-cover"
            />

            {scanning && (
              <div className="absolute inset-0 bg-navy/80 flex flex-col items-center justify-center gap-3 text-on-navy px-4 text-center">
                <MaterialIcon
                  name="progress_activity"
                  className="text-[40px] text-ai-teal-container animate-spin"
                />
                <p className="font-label text-label-lg">
                  Analyse OCR et vérification d’autorisation en cours...
                </p>
              </div>
            )}

            {!scanning && active.plate !== 'INCONNUE' && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 border-2 border-ai-teal bg-navy/85 rounded-sm px-3 py-1.5 flex items-center gap-2 shadow-md">
                <span className="font-label text-label-sm text-on-navy whitespace-nowrap">
                  Plaque détectée • {active.plate} • OCR{' '}
                  {active.confidence.toFixed(1).replace('.', ',')} %
                </span>
              </div>
            )}
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-md p-4 flex flex-wrap items-center justify-between gap-4 transition-colors ${
              dragActive
                ? 'border-primary bg-primary-container/40'
                : 'border-outline bg-surface-container'
            }`}
          >
            <div className="flex items-center gap-3">
              <MaterialIcon name="cloud_upload" className="text-[24px] text-primary shrink-0" />
              <div>
                <p className="font-label text-label-md text-on-surface">
                  Glissez-déposez une image de véhicule pour une analyse réelle IA
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Formats acceptés : JPG, PNG, WEBP — Plaques nigériennes &amp; européennes
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded bg-surface border border-outline font-label text-label-md text-on-surface hover:bg-background"
            >
              Parcourir
            </button>
          </div>
        </article>

        {/* Analysis Result Panel */}
        <article className="lg:col-span-5 bg-surface border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">
              Résultat de l’analyse
            </h2>
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
              #{active.id}
            </span>
          </header>

          <div
            role="status"
            className={`p-4 rounded-md border flex items-start gap-3 ${bannerStyles.wrap}`}
          >
            <MaterialIcon name={bannerStyles.icon} className="text-[24px] shrink-0 mt-0.5" />
            <div>
              <p className="font-label text-label-lg">{bannerStyles.title}</p>
              <p className="font-body text-body-sm mt-0.5">{bannerStyles.desc}</p>
            </div>
          </div>

          <div className="p-4 rounded-md bg-surface-container border border-outline-variant flex items-center justify-between gap-4">
            <div>
              <p className="font-label text-label-sm text-on-surface-variant">
                Immatriculation extraite
              </p>
              <div className="mt-1">
                <PlateBadge plate={active.plate} size="lg" />
              </div>
            </div>
            <div className="text-right">
              <p className="font-label text-label-sm text-on-surface-variant">Confiance OCR</p>
              <p
                className={`font-headline text-headline-lg px-2.5 py-0.5 rounded tabular-nums mt-1 ${
                  active.confidence >= settings.confidenceThreshold
                    ? 'text-on-ai-teal-container bg-ai-teal-container'
                    : 'text-on-warning-container bg-warning-container'
                }`}
              >
                {active.confidence.toFixed(1).replace('.', ',')} %
              </p>
            </div>
          </div>

          <dl className="divide-y divide-outline-variant border-y border-outline-variant">
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="font-body text-body-md text-on-surface-variant">Type de véhicule</dt>
              <dd className="font-label text-label-md text-on-surface text-right">
                {active.vehicleType}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="font-body text-body-md text-on-surface-variant">Texte brut OCR</dt>
              <dd className="font-plate text-plate-md text-on-surface-variant tabular-nums">
                {active.rawText || '—'}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="font-body text-body-md text-on-surface-variant">Date et heure</dt>
              <dd className="font-label text-label-md text-on-surface tabular-nums">
                {active.timestamp}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="font-body text-body-md text-on-surface-variant">Caméra source</dt>
              <dd className="font-label text-label-md text-on-surface text-right">
                {active.camera}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="font-body text-body-md text-on-surface-variant">
                Propriétaire identifié
              </dt>
              <dd className="font-label text-label-md text-on-surface text-right">
                {active.owner}
              </dd>
            </div>
            {active.processingTimeMs !== undefined && (
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="font-body text-body-md text-on-surface-variant">
                  Temps de traitement
                </dt>
                <dd className="font-label text-label-md text-on-surface tabular-nums">
                  {active.processingTimeMs} ms
                </dd>
              </div>
            )}
          </dl>

          {showManualBox && (
            <div className="p-4 rounded-md bg-warning-container/60 border border-warning/40 flex flex-col gap-3">
              <p className="font-label text-label-md text-on-warning-container">
                Correction ou validation manuelle ({currentUserName})
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={manualPlateInput}
                  onChange={(e) => setManualPlateInput(e.target.value.toUpperCase())}
                  aria-label="Corriger la plaque"
                  placeholder="Ex : GH-482-KL"
                  className="flex-1 min-w-[140px] rounded border-outline bg-surface text-on-surface font-plate text-plate-md px-3 py-2"
                />
                <button
                  type="button"
                  onClick={() => handleValidateDecision('autorise', true)}
                  className="px-3 py-2 rounded bg-success text-on-success font-label text-label-md hover:opacity-95"
                >
                  Autoriser
                </button>
                <button
                  type="button"
                  onClick={() => handleValidateDecision('refuse', true)}
                  className="px-3 py-2 rounded bg-error text-on-error font-label text-label-md hover:opacity-95"
                >
                  Refuser
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-gutter-sm pt-1">
            <button
              type="button"
              onClick={() => handleValidateDecision(active.status === 'refuse' ? 'refuse' : 'autorise')}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-95 whitespace-nowrap"
            >
              <MaterialIcon name="lock_open" className="text-[18px]" />
              <span>Valider le passage</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setManualPlateInput(active.plate === 'INCONNUE' ? '' : active.plate);
                setShowManualBox((v) => !v);
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-surface text-on-surface border border-outline font-label text-label-lg hover:bg-surface-container whitespace-nowrap"
            >
              <MaterialIcon name="edit" className="text-[18px]" />
              <span>Vérifier</span>
            </button>
          </div>
        </article>
      </section>

      {/* History of Recent Recognitions */}
      <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <header className="px-gutter-lg py-4 border-b border-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-on-surface">
            Historique des dernières reconnaissances
          </h2>
          <span className="font-body text-body-sm text-on-surface-variant">
            {recognitions.length} analyses enregistrées
          </span>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Horodatage
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Plaque extraite
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Confiance OCR
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  Type de véhicule
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-label-md">
                  État de reconnaissance
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {recognitions.map((r) => (
                <tr key={r.id} className="hover:bg-surface-container transition-colors">
                  <td className="px-4 py-3 font-body text-body-sm text-on-surface-variant tabular-nums whitespace-nowrap">
                    {r.timestamp}
                  </td>
                  <td className="px-4 py-3">
                    <PlateBadge plate={r.plate} />
                  </td>
                  <td
                    className={`px-4 py-3 font-label text-label-md tabular-nums whitespace-nowrap ${
                      r.confidence >= settings.confidenceThreshold
                        ? 'text-on-ai-teal-container'
                        : 'text-on-warning-container'
                    }`}
                  >
                    {r.confidence.toFixed(1).replace('.', ',')} %
                  </td>
                  <td className="px-4 py-3 font-body text-body-sm text-on-surface">
                    {r.vehicleType}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} long />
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
