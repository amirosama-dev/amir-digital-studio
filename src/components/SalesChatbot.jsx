import { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, ExternalLink, MessageCircle, Send, Sparkles, X } from 'lucide-react';

const WHATSAPP_NUMBER = '201158169323';

const SHOWCASES = {
  ar: [
    ['NOIR OUD', 'متجر عطور فاخرة', 'https://noir-oud-atelier.vercel.app/'],
    ['AURA Atelier', 'متجر مجوهرات وإكسسوارات', 'https://aura-jewelry-atelier.vercel.app/'],
    ['GENCO', 'مينيو QR تفاعلي لكافيه', 'https://genco-maadi-demo.vercel.app/'],
    ['APEX STUDIO', 'مركز PPF وحماية سيارات', 'https://apex-detailing-cairo.vercel.app/'],
    ['LUMIÈRE DENTAL', 'موقع عيادة وتجميل أسنان', 'https://lumiere-dental-cairo.vercel.app/'],
  ],
  en: [
    ['NOIR OUD', 'Luxury perfume store', 'https://noir-oud-atelier.vercel.app/'],
    ['AURA Atelier', 'Jewelry and accessories store', 'https://aura-jewelry-atelier.vercel.app/'],
    ['GENCO', 'Interactive QR menu for cafés', 'https://genco-maadi-demo.vercel.app/'],
    ['APEX STUDIO', 'PPF and car protection center', 'https://apex-detailing-cairo.vercel.app/'],
    ['LUMIÈRE DENTAL', 'Dental clinic website', 'https://lumiere-dental-cairo.vercel.app/'],
  ],
};

const QUICK_REPLIES = {
  ar: ['اعرف الخدمات', 'وريني الأعمال', 'عندي مشروع', 'كلمني على واتساب'],
  en: ['Explore services', 'Show live work', 'I have a project', 'Chat on WhatsApp'],
};

function includesAny(value, words) {
  return words.some((word) => value.includes(word));
}

function detectReplyLanguage(value, fallback = 'ar') {
  const arabicLetters = (value.match(/[\u0600-\u06ff]/g) || []).length;
  const latinLetters = (value.match(/[A-Za-z]/g) || []).length;
  if (arabicLetters === 0 && latinLetters > 0) return 'en';
  if (arabicLetters > 0) return 'ar';
  return fallback;
}

function buildOfflineReply(input, lang) {
  const isAr = lang === 'ar';
  const text = input.toLowerCase();
  const gulf = includesAny(text, ['خليج', 'السعودية', 'الإمارات', 'قطر', 'الكويت', 'gulf', 'saudi', 'uae', 'dubai']);
  const currency = gulf
    ? isAr
      ? 'الخليج: بالدولار أو ما يعادله بالريال'
      : 'Gulf / International: USD'
    : isAr
      ? 'مصر: بالجنيه المصري'
      : 'Egypt: EGP / International: USD';

  if (includesAny(text, ['واتساب', 'whatsapp', 'كلمني', 'اتواصل', 'talk', 'chat'])) {
    return isAr
      ? 'تمام! ابعتلي نوع المشروع والمدة المناسبة، وتقدر تضغط على زر الواتساب تحت عشان نكمل مع أمير مباشرة.'
      : 'Perfect! Share your project type and timeline, or tap the WhatsApp button below to continue directly with Amir.';
  }

  if (includesAny(text, ['شغل', 'أعمال', 'portfolio', 'work', 'show'])) {
    const items = SHOWCASES[lang].map(([name, description, url]) => `• **${name}** — ${description}\n${url}`).join('\n');
    return isAr
      ? `دي نماذج حية من أعمالنا:\n${items}\n\nقولي نوع نشاطك وأنا أرشحلك أقرب تجربة.`
      : `Here are our live flagship projects:\n${items}\n\nTell me your niche and I will recommend the closest fit.`;
  }

  if (includesAny(text, ['سعر', 'أسعار', 'تكلفة', 'بكام', 'price', 'cost', 'how much'])) {
    return isAr
      ? `الباقات المباشرة (${currency}):\n• **مينيو QR تفاعلي:** 2,500–3,800 ج.م / $75–110 — خلال 48 ساعة\n• **موقع عيادة أو مركز سيارات:** 4,500–7,500 ج.م / $130–220 — 3–5 أيام\n• **متجر عطور أو مجوهرات:** 6,000–9,500 ج.م / $175–280 — 5–8 أيام\n• **إعلان موشن سينمائي:** 1,200–2,200 ج.م / $40–75 — 24–48 ساعة\n\nالدفع 50% بداية و50% عند التسليم، وخصم 15% عند جمع أكثر من خدمة.`
      : `Direct studio packages (${currency}):\n• **Interactive QR Menu:** EGP 2,500–3,800 / $75–110 — 48 hours\n• **Clinic or Automotive Site:** EGP 4,500–7,500 / $130–220 — 3–5 days\n• **Luxury Perfume / Jewelry Store:** EGP 6,000–9,500 / $175–280 — 5–8 days\n• **Cinematic Motion Ad:** EGP 1,200–2,200 / $40–75 — 24–48 hours\n\nPayment is 50% to start and 50% on delivery, with 15% off bundled services.`;
  }

  if (includesAny(text, ['خدم', 'services', 'service', 'مشروع', 'project'])) {
    return isAr
      ? 'أقدر أساعدك في متجر عطور أو مجوهرات، موقع عيادة أو مركز سيارات، مينيو QR تفاعلي، أو إعلان موشن جرافيك سينمائي. احكيلي نشاطك والهدف اللي عايز توصله، وأنا أرشحلك التجربة المناسبة.'
      : 'I can help with a luxury perfume or jewelry store, a clinic or automotive website, an interactive café QR menu, or a cinematic motion ad. Tell me your niche and goal so I can recommend the right setup.';
  }

  if (includesAny(text, ['عطر', 'مجوهر', 'perfume', 'jewelry', 'store', 'متجر'])) {
    return isAr
      ? 'ممتاز! للمتجر الفاخر بنبني تجربة بيع كاملة: تصميم فاخر، صفحات منتجات وأحجام، تغليف هدايا، وسلة/طلب مباشر على واتساب.\nتقدر تشوف نموذج حي هنا:\nhttps://noir-oud-atelier.vercel.app/\n\nالباقة بتبدأ من **6,000–9,500 ج.م** (أو **$175–280**) خلال **5–8 أيام**. تحب عطور ولا مجوهرات؟'
      : 'Great! A luxury store includes bespoke design, product variants, gift upsells, and seamless mobile/WhatsApp checkout.\nCheck a live example here:\nhttps://noir-oud-atelier.vercel.app/\n\nTypical range: **$175–280** (EGP 6,000–9,500) in **5–8 days**. Perfume or jewelry?';
  }

  if (includesAny(text, ['عيادة', 'أسنان', 'ppf', 'سيارات', 'clinic', 'dental', 'car'])) {
    return isAr
      ? 'نقدر نعمل موقع حجز وتحويل قوي للعيادات أو مراكز السيارات: حاسبة أسعار تفاعلية، مقارنة Before/After، وحجز واتساب مباشر.\nالسعر غالباً **4,500–7,500 ج.م** (أو **$130–220**) خلال **3–5 أيام**. ابعتلي النشاط والمدينة.'
      : 'We build high-converting clinic and automotive websites with live estimators, Before/After sliders, and instant WhatsApp booking.\nTypical range: **$130–220** (EGP 4,500–7,500) in **3–5 days**. Share your niche and city!';
  }

  return isAr
    ? 'أهلاً بيك في **AMIR Digital Studio** 👋 أنا مساعد المبيعات الذكي. أقدر أوريك أعمالنا الحية، أوضحلك الأسعار، أو أجهّزلك تفاصيل مشروعك لأمير مباشرة. ناوي تعمل متجر، موقع عيادة/سيارات، مينيو QR، ولا إعلان موشن؟'
    : 'Welcome to **AMIR Digital Studio** 👋 I am your AI sales assistant. I can show live work, estimate pricing, or prepare a direct brief for Amir. Are you looking for a store, clinic/automotive site, QR menu, or motion ad?';
}

/**
 * Safely renders bold (**text**), italic (*text*), and clickable URLs inside chat bubbles.
 */
function renderRichText(text) {
  const tokenRegex = /(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g;
  const parts = String(text || '').split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (/^https?:\/\//.test(part)) {
      const cleanUrl = part.replace(/[.,!?;:،؛]+$/, '');
      const trailing = part.slice(cleanUrl.length);
      const label = cleanUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
      return (
        <span key={idx}>
          <a
            href={cleanUrl}
            target="_blank"
            rel="noreferrer"
            className="sales-chat-link"
            dir="ltr"
          >
            {label}
            <ExternalLink size={11} />
          </a>
          {trailing}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function SalesChatbot({ lang = 'en' }) {
  const isAr = lang === 'ar';
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const quickReplies = useMemo(() => QUICK_REPLIES[lang] || QUICK_REPLIES.en, [lang]);

  useEffect(() => {
    if (!open) return undefined;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const stopBackgroundScroll = (event) => {
      if (!event.target.closest('.sales-chat-panel')) event.preventDefault();
    };
    window.addEventListener('wheel', stopBackgroundScroll, { passive: false });
    window.addEventListener('touchmove', stopBackgroundScroll, { passive: false });
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      window.removeEventListener('wheel', stopBackgroundScroll);
      window.removeEventListener('touchmove', stopBackgroundScroll);
    };
  }, [open]);

  // Smoothly auto-scroll to the latest message whenever messages/loading/open changes
  useEffect(() => {
    if (!open) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading, open]);

  const sendMessage = async (value = input) => {
    const text = value.trim();
    if (!text || loading) return;
    const replyLang = detectReplyLanguage(text, lang);
    const historyPayload = messages.slice(-8).map((item) => ({
      role: item.role === 'bot' ? 'model' : 'user',
      text: item.text,
    }));

    setInput('');
    setMessages((items) => [...items, { role: 'user', text }]);
    setLoading(true);
    try {
      const endpoint = import.meta.env.VITE_SALES_AGENT_API || '/api/chat';
      let reply = '';
      if (endpoint) {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, lang: replyLang, history: historyPayload }),
        });
        if (!response.ok) throw new Error('Chat endpoint failed');
        const data = await response.json();
        reply = data.reply || data.decision?.reply_text_chat || '';
      }
      setMessages((items) => [...items, { role: 'bot', text: reply || buildOfflineReply(text, replyLang) }]);
    } catch {
      setMessages((items) => [...items, { role: 'bot', text: buildOfflineReply(text, replyLang) }]);
    } finally {
      setLoading(false);
    }
  };

  // Dynamic WhatsApp handover message summarizing what the client asked in the chat
  const whatsappUrl = useMemo(() => {
    const userNotes = messages
      .filter((m) => m.role === 'user')
      .slice(-2)
      .map((m) => m.text.slice(0, 120))
      .join(' | ');
    const body = userNotes
      ? isAr
        ? `أهلاً أمير، كلمت مساعد الموقع وعايز نبدأ مشروع جديد.\nملخص طلبي: ${userNotes}`
        : `Hi Amir! I chatted with your website assistant and want to start a project.\nMy request: ${userNotes}`
      : isAr
        ? 'أهلاً أمير، كلمت مساعد الموقع وعايز أبدأ مشروع جديد.'
        : 'Hi Amir, I spoke with the website assistant and want to start a new project.';
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(body)}`;
  }, [messages, isAr]);

  return (
    <div className={`sales-chat ${open ? 'is-open' : ''}`} dir={isAr ? 'rtl' : 'ltr'}>
      {open && (
        <button
          className="sales-chat-backdrop"
          type="button"
          aria-label={isAr ? 'إغلاق المساعد' : 'Close assistant'}
          onClick={() => setOpen(false)}
        />
      )}
      {open && (
        <div
          className="sales-chat-panel"
          role="dialog"
          aria-label={isAr ? 'مساعد مبيعات AMIR' : 'AMIR sales assistant'}
          onWheel={(event) => event.stopPropagation()}
          onTouchMove={(event) => event.stopPropagation()}
        >
          <div className="sales-chat-head">
            <div className="sales-chat-head-id">
              <span className="sales-chat-avatar" aria-hidden="true">
                <Sparkles size={15} />
              </span>
              <div>
                <strong>AMIR AI</strong>
                <span className="sales-chat-status">
                  <i />
                  {isAr ? 'مساعد المبيعات • متاح الآن' : 'Sales Concierge • Online'}
                </span>
              </div>
            </div>
            <button
              type="button"
              className="sales-chat-close"
              onClick={() => setOpen(false)}
              aria-label={isAr ? 'إغلاق' : 'Close'}
            >
              <X size={17} />
            </button>
          </div>

          <div className="sales-chat-messages">
            {messages.length === 0 && (
              <div className="sales-chat-bubble bot" dir={isAr ? 'rtl' : 'ltr'}>
                {renderRichText(buildOfflineReply('', lang))}
              </div>
            )}
            {messages.map((message, index) => {
              const bubbleLang = detectReplyLanguage(message.text, lang);
              return (
                <div
                  key={`${message.role}-${index}`}
                  className={`sales-chat-bubble ${message.role}`}
                  dir={bubbleLang === 'en' ? 'ltr' : 'rtl'}
                >
                  {renderRichText(message.text)}
                </div>
              );
            })}
            {loading && (
              <div className="sales-chat-bubble bot sales-chat-typing" dir={isAr ? 'rtl' : 'ltr'}>
                <span className="typing-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span>{isAr ? 'ثواني وبجهزلك التفاصيل…' : 'Preparing your details…'}</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="sales-chat-quick">
            {quickReplies.map((item) => (
              <button key={item} type="button" onClick={() => sendMessage(item)}>
                {item}
              </button>
            ))}
          </div>

          <form
            className="sales-chat-form"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={isAr ? 'اكتب سؤالك عن مشروعك…' : 'Ask about your project…'}
              aria-label={isAr ? 'رسالتك' : 'Your message'}
            />
            <button type="submit" aria-label={isAr ? 'إرسال' : 'Send'} disabled={loading}>
              <Send size={15} />
            </button>
          </form>

          <a className="sales-chat-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer">
            <MessageCircle size={15} />
            <span>{isAr ? 'كمل مع أمير على واتساب' : 'Continue with Amir on WhatsApp'}</span>
          </a>
        </div>
      )}

      <button
        className="sales-chat-launcher"
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={isAr ? 'افتح مساعد المبيعات' : 'Open sales assistant'}
      >
        <span className="sales-chat-orb" aria-hidden="true">
          <span className="sales-chat-orb-core">{open ? <X size={19} /> : <Bot size={20} />}</span>
          <i />
          <i />
          <i />
        </span>
        <span className="sales-chat-launcher-label">
          <b>{isAr ? 'للمساعدة' : 'FOR HELP'}</b>
          <small>{isAr ? 'مساعد AMIR' : 'AMIR AI'}</small>
        </span>
      </button>
    </div>
  );
}
