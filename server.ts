import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const app = express();
app.use(express.json({ limit: '15mb' }));

interface RecognitionResult {
  plate: string;
  rawText: string;
  confidence: number;
  vehicleType: string;
  color: string;
  notes: string;
  boundingBox?: {
    ymin: number;
    xmin: number;
    ymax: number;
    xmax: number;
  };
}

app.post('/api/recognize-plate', async (req: Request, res: Response) => {
  const startedAt = Date.now();
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Clé API Gemini non configurée sur le serveur. Veuillez la renseigner dans le panneau Secrets.',
      });
      return;
    }

    const { imageBase64, mimeType } = req.body as {
      imageBase64?: string;
      mimeType?: string;
    };

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      res.status(400).json({ error: 'Aucune image fournie pour l’analyse OCR.' });
      return;
    }

    const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
    const safeMimeType = mimeType && allowedMimeTypes.has(mimeType) ? mimeType : 'image/jpeg';

    const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'Tu es un moteur LAPI / ANPR professionnel de lecture automatique de plaques d’immatriculation (compatible formats nigériens ex: 8A 1234 NE / AB 1234 RB, et formats européens/français ex: GH-482-KL). Analyse l’image fournie et retourne strictement le JSON demandé. Extrais rawText (caractères bruts lus sur la plaque), plate (texte normalisé majuscule propre), confidence (score OCR entre 0 et 100 avec une décimale), vehicleType (catégorie et modèle estimé en français), color (couleur principale en français), notes (courte observation factuelle sur la netteté, l’éclairage ou l’angle). Si aucune plaque n’est présente ou lisible, renvoie plate="INCONNUE", rawText="", et confidence=0.',
      input: [
        {
          type: 'image',
          mime_type: safeMimeType,
          data: cleanBase64,
        },
        {
          type: 'text',
          text: 'Détecte et lis la plaque d’immatriculation principale visible sur ce véhicule, retourne le texte brut, le texte normalisé, la confiance OCR estimée (0 à 100), le type/modèle, la couleur, une note de qualité de prise de vue et les coordonnées normalisées (0 à 1000) du cadre entourant la plaque.',
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            rawText: {
              type: 'string',
              description: 'Texte brut extrait par OCR avant normalisation',
            },
            plate: {
              type: 'string',
              description: 'Numéro de plaque normalisé en majuscules, ex: GH-482-KL ou 8A 1234 NE ou INCONNUE',
            },
            confidence: {
              type: 'number',
              description: 'Score de confiance OCR entre 0 et 100',
            },
            vehicleType: {
              type: 'string',
              description: 'Catégorie et modèle estimé du véhicule en français',
            },
            color: {
              type: 'string',
              description: 'Couleur principale du véhicule en français',
            },
            notes: {
              type: 'string',
              description: 'Brève observation sur la netteté, l’éclairage ou l’angle de la plaque',
            },
            boundingBox: {
              type: 'object',
              properties: {
                ymin: { type: 'number' },
                xmin: { type: 'number' },
                ymax: { type: 'number' },
                xmax: { type: 'number' },
              },
            },
          },
          required: ['rawText', 'plate', 'confidence', 'vehicleType', 'color', 'notes'],
        },
      },
      store: false,
    });

    const rawOutput = interaction.output_text?.trim();
    if (!rawOutput) {
      res.status(502).json({ error: 'Réponse vide du moteur de reconnaissance IA.' });
      return;
    }

    const parsed = JSON.parse(rawOutput) as RecognitionResult;
    const normalizedConfidence = Math.max(0, Math.min(100, Number(parsed.confidence) || 0));
    const processingTimeMs = Date.now() - startedAt;

    res.json({
      rawText: (parsed.rawText || '').trim(),
      plate: (parsed.plate || 'INCONNUE').trim().toUpperCase(),
      confidence: Math.round(normalizedConfidence * 10) / 10,
      vehicleType: parsed.vehicleType || 'Véhicule non identifié',
      color: parsed.color || 'Non spécifiée',
      notes: parsed.notes || '',
      boundingBox: parsed.boundingBox,
      processingTimeMs,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erreur interne lors de la reconnaissance.';
    console.error('OCR recognition error:', message);
    res.status(502).json({
      error: `Échec de l’analyse OCR : ${message}`,
    });
  }
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PLATEGUARD AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
