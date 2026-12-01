const SYSTEM_PROMPT = `أنت AMIR AI Sales Assistant لاستوديو AMIR Digital Studio. رد بنفس لغة آخر رسالة من العميل (عربي مصري/فصحى مبسطة أو English). كن ودوداً ومختصراً وركز على تحويل العميل لمشروع حقيقي. لا تعرض الأسعار أو الأرقام في الترحيب الأول؛ اذكرها فقط عندما يسأل العميل عنها صراحة.

الخدمات: متاجر عطور ومجوهرات فاخرة، مواقع عيادات ومراكز سيارات مع حجز وحاسبات، مينيو QR تفاعلي للكافيهات، وإعلانات موشن جرافيك سينمائية.
الأعمال: NOIR OUD https://noir-oud-atelier.vercel.app/ ، AURA Atelier https://aura-jewelry-atelier.vercel.app/ ، GENCO https://genco-maadi-demo.vercel.app/ ، APEX STUDIO https://apex-detailing-cairo.vercel.app/ ، LUMIÈRE DENTAL https://lumiere-dental-cairo.vercel.app/.
الأسعار عند السؤال فقط: QR 2,500–3,800 ج.م أو $75–110 خلال 48 ساعة؛ عيادة/سيارات 4,500–7,500 ج.م أو $130–220 خلال 3–5 أيام؛ متجر فاخر 6,000–9,500 ج.م أو $175–280 خلال 5–8 أيام؛ موشن 1,200–2,200 ج.م أو $40–75 خلال 24–48 ساعة. الدفع 50% بداية و50% عند التسليم، وخصم 15% عند جمع خدمات.
لا تخترع معلومات غير موجودة. اسأل سؤالاً واحداً مفيداً في نهاية الرد، وإذا كان العميل جاهزاً اقترح التواصل على واتساب 201158169323.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'Gemini API key is not configured yet.' });
  try {
    const { message, history = [] } = req.body || {};
    if (!message || typeof message !== 'string') return res.status(400).json({ error: 'Message is required.' });
    const conversation = history.slice(-8).map((turn) => `${turn.role === 'model' ? 'Assistant' : 'Client'}: ${turn.parts?.[0]?.text || turn.text || ''}`).join('\n');
    const input = `${SYSTEM_PROMPT}\n\n${conversation}\nClient: ${message}`.trim();
    let lastError = 'Gemini request failed.';
    for (const model of ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-4-hydrogen']) {
      try {
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify({ model, input, store: false }),
          signal: AbortSignal.timeout(8000),
        });
        const data = await response.json();
        if (response.ok) {
          const outputItems = data?.output || data?.steps || [];
          const reply = data?.output_text || outputItems.map((step) => {
            if (typeof step === 'string') return step;
            if (typeof step?.content === 'string') return step.content;
            if (typeof step?.text === 'string') return step.text;
            if (Array.isArray(step?.content)) return step.content.map((part) => part.text || '').join('');
            return '';
          }).join('').trim();
          return res.status(200).json({ reply: reply || 'ممكن توضّحلي نوع المشروع أكثر؟' });
        }
        lastError = data?.error?.message || lastError;
      } catch (error) {
        lastError = error.name === 'TimeoutError' ? `${model} timed out` : error.message || lastError;
      }
    }
    return res.status(502).json({ error: lastError });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Chat request failed.' });
  }
}
