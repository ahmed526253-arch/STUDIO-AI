const IMAGE_MODEL = '@cf/black-forest-labs/flux-1-schnell';
const MAX_PROMPT_LENGTH = 2048;
const MAX_REQUESTS_PER_MINUTE = 3;
const requestLog = new Map();

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function isSameOrigin(request) {
  const origin = request.headers.get('Origin');
  if (!origin) return true; // Same-origin browser requests may omit Origin for some methods.
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

function allowRequest(request) {
  const forwarded = request.headers.get('CF-Connecting-IP') || 'unknown';
  const now = Date.now();
  const recent = (requestLog.get(forwarded) || []).filter((time) => now - time < 60_000);
  if (recent.length >= MAX_REQUESTS_PER_MINUTE) return false;
  recent.push(now);
  requestLog.set(forwarded, recent);
  // Keep this best-effort in-memory map bounded on a busy isolate.
  if (requestLog.size > 500) {
    for (const [ip, times] of requestLog) {
      if (!times.some((time) => now - time < 60_000)) requestLog.delete(ip);
      if (requestLog.size <= 400) break;
    }
  }
  return true;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/health' && request.method === 'GET') {
      return json({
        ok: true,
        service: 'STUDIO AI',
        imageConfigured: Boolean(env.AI),
        imageProvider: 'Cloudflare Workers AI',
        imageModel: IMAGE_MODEL,
        freeDailyNeuronAllocation: 10_000,
        videoConfigured: false,
        paidAiEnabled: false,
      });
    }

    if (url.pathname === '/api/generate-image') {
      if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
      if (!isSameOrigin(request)) return json({ error: 'Cross-origin requests are not allowed.' }, 403);
      if (!env.AI) return json({ error: 'Image generation is not configured. The Cloudflare AI binding is missing.' }, 503);
      if (!allowRequest(request)) return json({ error: 'وصلت للحد المؤقت: 3 محاولات بالدقيقة. انتظر دقيقة وجرب مرة ثانية.' }, 429);

      const contentType = request.headers.get('Content-Type') || '';
      if (!contentType.toLowerCase().includes('application/json')) {
        return json({ error: 'Send the prompt as JSON.' }, 415);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: 'Invalid request body.' }, 400);
      }

      const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
      if (!prompt || prompt.length > MAX_PROMPT_LENGTH) {
        return json({ error: `اكتب وصفاً من 1 إلى ${MAX_PROMPT_LENGTH} حرف.` }, 400);
      }

      try {
        // FLUX.1 schnell accepts prompt and steps. Do not send unsupported fields.
        const result = await env.AI.run(IMAGE_MODEL, {
          prompt,
          steps: 4,
        });
        if (!result?.image || typeof result.image !== 'string') {
          return json({ error: 'لم ترجع خدمة الصور صورة. حاول مرة ثانية بعد قليل.' }, 502);
        }
        return json({ image: `data:image/jpeg;base64,${result.image}` });
      } catch (error) {
        // Keep the detailed provider error in Cloudflare runtime logs for diagnosis.
        console.error('STUDIO AI image generation failed:', error);
        const message = String(error?.message || 'Image generation failed.');
        const isLimit = /limit|quota|neuron|capacity|429|exceed/i.test(message);
        return json({
          error: isLimit
            ? 'قد تكون الحصة المجانية اليومية انتهت أو الخدمة مزدحمة. جرّب غداً أو بعد قليل. لن نفعّل أي خطة مدفوعة.'
            : 'تعذّر إنشاء الصورة حالياً. تأكد من تفعيل Workers AI في Cloudflare ثم حاول مرة ثانية.',
        }, isLimit ? 429 : 502);
      }
    }

    if (url.pathname === '/api/generate-video') {
      return json({ error: 'توليد الفيديو غير مفعّل حالياً. مخطط الفيديو مجاني ويعمل بدون خدمة مدفوعة.' }, 503);
    }

    return env.ASSETS.fetch(request);
  },
};
