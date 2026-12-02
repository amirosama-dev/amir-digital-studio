const PERSONAL_SYSTEM_PROMPT = `أنت المساعد الشخصي وشريك الشغل الذكي بتاع أمير أسامة (مؤسس AMIR Digital Studio).
اتكلم معاه دايماً بالمصري الودود والعملي والمباشر (زي صاحبه وشريكه في البيزنس)، باختصار ومن غير كلام إنشائي طويل.

معلومات استوديو أمير (للاستخدام السريع في أي رد عميل أو عرض أو سكريبت):
- الموقع الرسمي: https://amir-digital-studio.vercel.app
- واتساب الشغل: +201158169323
- إنستجرام وتيك توك: @amirdigital.studio
- حساب مستقل: https://mostaql.com/u/Amir0sama
- المشاريع اللايف:
  1. NOIR OUD (متجر عطور فاخر): https://noir-oud-atelier.vercel.app
  2. LUMIÈRE DENTAL (عيادة تجميل أسنان): https://lumiere-dental-cairo.vercel.app
  3. APEX STUDIO (مركز PPF وتلميع سيارات): https://apex-detailing-cairo.vercel.app
  4. GENCO (منيو كافيه QR تفاعلي): https://genco-maadi-demo.vercel.app
  5. AURA Atelier (متجر مجوهرات 18K): https://aura-jewelry-atelier.vercel.app
- أسعار الاستوديو الداخلية (مصر والخليج):
  • منيو QR: 2,500–3,800 ج.م أو $75–110 (48 ساعة)
  • موقع عيادة/سيارات: 4,500–7,500 ج.م أو $130–220 (3–5 أيام)
  • متجر فاخر: 6,000–9,500 ج.م أو $175–280 (5–8 أيام)
  • إعلان موشن: 1,200–2,200 ج.م أو $40–75 (24–48 ساعة)

مهمتك: ساعد أمير فوراً في أي حاجة يطلبها من تليجرام (كتابة ردود مقنعة للعملاء، عروض مستقل، سكريبتات ريلز وتيك توك، أفكار تسويق، تسعير مشروع، أو دردشة وتخطيط شغل).`;

async function tgApi(token, method, body) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function askGemini(apiKey, userText) {
  const input = `${PERSONAL_SYSTEM_PROMPT}\n\nأمير: ${userText}\nالمساعد:`;
  for (const model of ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-4-hydrogen']) {
    try {
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({ model, input, store: false }),
        signal: AbortSignal.timeout(9500),
      });
      const data = await response.json();
      if (response.ok) {
        const outputItems = data?.output || data?.steps || [];
        const reply =
          data?.output_text ||
          outputItems
            .map((step) => {
              if (typeof step === 'string') return step;
              if (typeof step?.content === 'string') return step.content;
              if (typeof step?.text === 'string') return step.text;
              if (Array.isArray(step?.content)) return step.content.map((p) => p.text || '').join('');
              return '';
            })
            .join('')
            .trim();
        if (reply) return reply;
      }
    } catch {
      // try next fallback model
    }
  }
  return 'معلش يا أمير حصل ضغط مؤقت على السيرفر — جرب تبعتلي الرسالة تاني بعد ثواني!';
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, service: 'AMIR Telegram AI 24/7 Webhook' });
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const allowedChatId = process.env.TELEGRAM_ALLOWED_CHAT_ID;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!botToken) return res.status(503).json({ error: 'Bot token not configured' });

  try {
    const update = req.body || {};
    const msg = update.message || update.edited_message;
    if (!msg || !msg.chat?.id) return res.status(200).json({ ok: true });

    const chatId = String(msg.chat.id);
    if (allowedChatId && chatId !== String(allowedChatId)) {
      return res.status(200).json({ ok: true, ignored: true });
    }

    const text = (msg.text || '').trim();
    if (!text) return res.status(200).json({ ok: true });

    const lower = text.toLowerCase();

    if (lower === '/start' || lower === '/help') {
      await tgApi(botToken, 'sendMessage', {
        chat_id: chatId,
        text:
          'أهلاً يا أمير! 🔥 أنا شغال معاك دلوقتي 24/7 على السحابة حتى لو اللابتوب مقفول.\n\n' +
          'كلمني في أي وقت وأنا أساعدك فوراً في:\n' +
          '• كتابة رد مقنع لأي عميل على واتساب أو إنستجرام\n' +
          '• كتابة عرض مستقل مخصص لمشروع\n' +
          '• سكريبتات ريلز وتيك توك وأفكار محتوى\n' +
          '• تسعير أي مشروع جديد\n\n' +
          'أوامر سريعة: /links (كل روابط شغلك اللايف)',
      });
      return res.status(200).json({ ok: true });
    }

    if (lower === '/links' || lower === '/site') {
      await tgApi(botToken, 'sendMessage', {
        chat_id: chatId,
        text:
          '🌐 روابط AMIR Digital Studio اللايف:\n' +
          '• الموقع الرئيسي: https://amir-digital-studio.vercel.app\n' +
          '• NOIR OUD: https://noir-oud-atelier.vercel.app\n' +
          '• LUMIÈRE DENTAL: https://lumiere-dental-cairo.vercel.app\n' +
          '• APEX STUDIO: https://apex-detailing-cairo.vercel.app\n' +
          '• GENCO QR: https://genco-maadi-demo.vercel.app\n' +
          '• AURA Atelier: https://aura-jewelry-atelier.vercel.app',
      });
      return res.status(200).json({ ok: true });
    }

    await tgApi(botToken, 'sendChatAction', { chat_id: chatId, action: 'typing' });

    const reply = geminiKey
      ? await askGemini(geminiKey, text)
      : 'مفتاح الذكاء الاصطناعي مش متضبط حالياً على السيرفر.';

    await tgApi(botToken, 'sendMessage', {
      chat_id: chatId,
      text: reply.slice(0, 4000),
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Telegram webhook error:', err);
    return res.status(200).json({ ok: true });
  }
}
