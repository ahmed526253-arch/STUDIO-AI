import 'dotenv/config';
import express from 'express';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const imageModel = process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image';
const videoModel = process.env.GEMINI_VIDEO_MODEL || 'gemini-omni-1.1-flash';
const paidAiEnabled = process.env.ENABLE_PAID_AI === 'true';
const videoEnabled = paidAiEnabled && process.env.ENABLE_AI_VIDEO === 'true';

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});
app.use(express.json({ limit: '32kb' }));
app.use('/api/', rateLimit({
  windowMs: 60_000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a moment and try again.' }
}));

app.get('/api/health', (_req, res) => res.json({
  ok: true,
  service: 'STUDIO AI',
  imageConfigured: paidAiEnabled && Boolean(process.env.GEMINI_API_KEY),
  videoConfigured: videoEnabled && Boolean(process.env.GEMINI_API_KEY),
  paidAiEnabled
}));

const imageLimiter = rateLimit({ windowMs: 60_000, limit: 3, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Image limit reached. Please wait a minute before trying again.' } });
const videoLimiter = rateLimit({ windowMs: 60_000, limit: 1, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Video limit reached. Please wait a minute before trying again.' } });

app.post('/api/generate-image', imageLimiter, async (req, res) => {
  const key = process.env.GEMINI_API_KEY;
  if (!paidAiEnabled || !key) return res.status(503).json({ error: 'AI generation is disabled until the account owner enables a paid provider and configures its server key.' });

  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  const allowedRatios = new Set(['1:1', '16:9', '9:16', '4:3', '3:2']);
  const aspectRatio = allowedRatios.has(req.body?.aspectRatio) ? req.body.aspectRatio : '1:1';
  if (!prompt || prompt.length > 4000) {
    return res.status(400).json({ error: 'Prompt must contain between 1 and 4000 characters.' });
  }

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(imageModel)}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        signal: AbortSignal.timeout(90_000),
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseModalities: ['TEXT', 'IMAGE'],
            imageConfig: { aspectRatio }
          }
        })
      }
    );
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = data?.error?.message || 'The image provider could not complete the request.';
      const status = upstream.status === 429 ? 429 : upstream.status === 400 ? 400 : 502;
      return res.status(status).json({ error: message });
    }

    const parts = data?.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find(part => part.inlineData?.data);
    if (!imagePart) return res.status(502).json({ error: 'No image was returned. Check model access, quota and billing settings.' });

    const mime = imagePart.inlineData.mimeType || 'image/png';
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(mime)) {
      return res.status(502).json({ error: 'The image provider returned an unsupported image format.' });
    }
    return res.json({ image: `data:${mime};base64,${imagePart.inlineData.data}` });
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError';
    return res.status(502).json({ error: timedOut ? 'Image generation timed out. Please try again.' : 'Could not reach the image provider.' });
  }
});

app.post('/api/generate-video', videoLimiter, async (req, res) => {
  const key = process.env.GEMINI_API_KEY;
  if (!videoEnabled || !key) {
    return res.status(503).json({ error: 'Video generation is disabled. It requires the account owner to enable paid AI usage and confirm access to the configured Gemini video model.' });
  }

  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  const allowedRatios = new Set(['16:9', '9:16']);
  const aspectRatio = allowedRatios.has(req.body?.aspectRatio) ? req.body.aspectRatio : '16:9';
  const allowedResolutions = new Set(['360p', '720p']);
  const resolution = allowedResolutions.has(req.body?.resolution) ? req.body.resolution : '360p';
  if (!prompt || prompt.length > 4000) {
    return res.status(400).json({ error: 'Prompt must contain between 1 and 4000 characters.' });
  }

  try {
    const upstream = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      signal: AbortSignal.timeout(240_000),
      body: JSON.stringify({
        model: videoModel,
        input: prompt,
        response_format: { type: 'video', aspect_ratio: aspectRatio, resolution, duration: '6s' }
      })
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = data?.error?.message || 'The video provider could not complete the request.';
      const status = upstream.status === 429 ? 429 : upstream.status === 400 ? 400 : 502;
      return res.status(status).json({ error: message });
    }

    // The Interactions API may expose the output as a normalized field or as REST steps.
    const stepVideo = (data?.steps || [])
      .filter(step => step?.type === 'model_output')
      .flatMap(step => step?.content || [])
      .find(part => part?.type === 'video' && part?.data);
    const videoData = data?.output_video?.data || stepVideo?.data;
    const mime = data?.output_video?.mime_type || stepVideo?.mime_type || 'video/mp4';
    if (!videoData) {
      const state = data?.status || 'unknown';
      return res.status(502).json({ error: `The video model returned no downloadable video (status: ${state}). Confirm model access and API response format.` });
    }
    if (mime !== 'video/mp4') return res.status(502).json({ error: 'The provider returned an unsupported video format.' });
    return res.json({ video: `data:${mime};base64,${videoData}`, mimeType: mime });
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError';
    return res.status(502).json({ error: timedOut ? 'Video generation took too long. Please try again later.' : 'Could not reach the video provider.' });
  }
});

app.use(express.static(__dirname, { index: 'index.html', etag: true, maxAge: '1h' }));
app.listen(port, '0.0.0.0', () => console.log(`STUDIO AI listening on port ${port}`));
