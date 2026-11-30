import { useEffect, useMemo, useState } from 'react';
import { Bot, MessageCircle, Send, X } from 'lucide-react';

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
  en: ['Explore services', 'Show me the work', 'I have a project', 'Talk on WhatsApp'],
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
  const gulf = includesAny(text, ['خليج', 'السعودية', 'الإمارات', 'قطر', 'الكويت', 'gulf', 'saudi', 'uae']);
  const currency = gulf ? (isAr ? 'الخليج: بالدولار أو ما يعادله بالريال' : 'Gulf: USD or the equivalent in local currency') : (isAr ? 'مصر: بالجنيه المصري' : 'Egypt: EGP');

  if (includesAny(text, ['واتساب', 'whatsapp', 'كلمني', 'اتواصل', 'talk'])) {
    return isAr
      ? 'تمام. ابعتلي نوع المشروع والمدة المناسبة، وأنا هكمل معاك على واتساب مباشرة.'
      : 'Perfect. Send the project type and preferred timeline, and I will continue with you directly on WhatsApp.';
  }

  if (includesAny(text, ['شغل', 'أعمال', 'portfolio', 'work', 'show'])) {
    const items = SHOWCASES[lang].map(([name, description, url]) => `${name} — ${description}: ${url}`).join('\n');
    return isAr ? `دي نماذج من الأعمال الحية:\n${items}\n\nلو بعتلي نوع نشاطك أختارلك أقرب نموذج.` : `Here are live examples:\n${items}\n\nTell me your niche and I will recommend the closest reference.`;
  }

  if (includesAny(text, ['سعر', 'أسعار', 'تكلفة', 'price', 'cost'])) {
    return isAr
      ? `الباقات المبدئية (${currency}):\n• مينيو QR تفاعلي: 2,500–3,800 ج.م / $75–110 — خلال 48 ساعة\n• موقع عيادة أو مركز سيارات: 4,500–7,500 ج.م / $130–220 — 3–5 أيام\n• متجر عطور أو مجوهرات: 6,000–9,500 ج.م / $175–280 — 5–8 أيام\n• إعلان موشن: 1,200–2,200 ج.م / $40–75 — 24–48 ساعة\n\nالدفع 50% بداية و50% عند التسليم، وفيه خصم 15% عند جمع أكثر من خدمة.`
      : `Starting packages (${currency}):\n• Interactive QR menu: EGP 2,500–3,800 / $75–110 — 48 hours\n• Clinic or car-center website: EGP 4,500–7,500 / $130–220 — 3–5 days\n• Perfume or jewelry store: EGP 6,000–9,500 / $175–280 — 5–8 days\n• Motion ad: EGP 1,200–2,200 / $40–75 — 24–48 hours\n\nPayment is 50% to start and 50% on delivery, with 15% off for bundled services.`;
  }

  if (includesAny(text, ['خدم', 'services', 'service', 'مشروع', 'project'])) {
    return isAr
      ? 'أقدر أساعدك في متجر عطور أو مجوهرات، موقع عيادة أو مركز سيارات، مينيو QR تفاعلي، أو إعلان موشن جرافيك. احكيلي نشاطك والهدف اللي عايز توصله، وأنا أرشحلك التجربة المناسبة.'
      : 'I can help with a perfume or jewelry store, a clinic or automotive website, an interactive QR menu, or a cinematic motion ad. Tell me your niche and goal, and I will recommend the right experience.';
  }

  if (includesAny(text, ['عطر', 'مجوهر', 'perfume', 'jewelry', 'store', 'متجر'])) {
    return isAr
      ? 'ممتاز. للمتجر الفاخر بنعمل تجربة بيع كاملة: تصميم فاخر، منتجات وأحجام، تغليف هدايا، وسلة/طلب مباشر على واتساب. الباقة غالبًا 6,000–9,500 ج.م وتحتاج 5–8 أيام. تحب عطور ولا مجوهرات؟'
      : 'Great. A luxury store includes premium design, products and variants, gift upsells, cart and direct WhatsApp checkout. It usually starts at EGP 6,000–9,500 and takes 5–8 days. Perfume or jewelry?';
  }

  if (includesAny(text, ['عيادة', 'أسنان', 'ppf', 'سيارات', 'clinic', 'dental', 'car'])) {
    return isAr
      ? 'نقدر نعمل موقع حجز وتحويل قوي للعيادات أو مراكز السيارات: خدمات، حاسبة أسعار/خطة علاج، Before/After، وحجز واتساب. السعر غالبًا 4,500–7,500 ج.م خلال 3–5 أيام. ابعتلي النشاط والمدينة.'
      : 'We can build a high-converting clinic or automotive website with services, estimator, Before/After and WhatsApp booking. It usually starts at EGP 4,500–7,500 and takes 3–5 days. Send me the niche and city.';
  }

  return isAr
    ? 'أهلاً بيك في AMIR Digital Studio 👋 أنا مساعد المبيعات. أقدر أوضحلك الأسعار، أوريك الأعمال، أو أجهزلك رسالة مباشرة لأمير. ناوي تعمل متجر، موقع عيادة/سيارات، مينيو QR، ولا إعلان موشن؟'
    : 'Welcome to AMIR Digital Studio 👋 I can explain pricing, show live work, or prepare a direct brief for Amir. Are you looking for a store, clinic/automotive site, QR menu, or motion ad?';
}

export default function SalesChatbot({ lang = 'en' }) {
  const isAr = lang === 'ar';
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const quickReplies = useMemo(() => QUICK_REPLIES[lang], [lang]);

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

  const sendMessage = async (value = input) => {
    const text = value.trim();
    if (!text || loading) return;
    const replyLang = detectReplyLanguage(text, lang);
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
          body: JSON.stringify({ message: text, lang: replyLang }),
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

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(isAr ? 'أهلاً أمير، كلمت مساعد الموقع وعايز أبدأ مشروع جديد.' : 'Hi Amir, I spoke with the website assistant and I want to start a new project.')}`;

  return (
    <div className={`sales-chat ${open ? 'is-open' : ''}`} dir={isAr ? 'rtl' : 'ltr'}>
      {open && <button className="sales-chat-backdrop" type="button" aria-label={isAr ? 'إغلاق المساعد' : 'Close assistant'} onClick={() => setOpen(false)} />}
      {open && (
        <div className="sales-chat-panel" role="dialog" aria-label={isAr ? 'مساعد مبيعات AMIR' : 'AMIR sales assistant'} onWheel={(event) => event.stopPropagation()} onTouchMove={(event) => event.stopPropagation()}>
          <div className="sales-chat-head">
            <div><strong>AMIR AI</strong><span>{isAr ? 'مساعد المبيعات' : 'Sales assistant'}</span></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close"><X size={17} /></button>
          </div>
          <div className="sales-chat-messages">
            {messages.length === 0 && <div className="sales-chat-bubble bot">{buildOfflineReply('', lang)}</div>}
            {messages.map((message, index) => <div key={`${message.role}-${index}`} className={`sales-chat-bubble ${message.role}`}>{message.text}</div>)}
            {loading && <div className="sales-chat-bubble bot">{isAr ? 'ثواني وبجهزلك التفاصيل…' : 'One second, preparing the details…'}</div>}
          </div>
          <div className="sales-chat-quick">{quickReplies.map((item) => <button key={item} type="button" onClick={() => sendMessage(item)}>{item}</button>)}</div>
          <form className="sales-chat-form" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}>
            <input value={input} onChange={(event) => setInput(event.target.value)} placeholder={isAr ? 'اكتب سؤالك…' : 'Ask about your project…'} aria-label={isAr ? 'رسالتك' : 'Your message'} />
            <button type="submit" aria-label="Send"><Send size={16} /></button>
          </form>
          <a className="sales-chat-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={15} /> {isAr ? 'كمل مع أمير على واتساب' : 'Continue with Amir on WhatsApp'}</a>
        </div>
      )}
      <button className="sales-chat-launcher" type="button" onClick={() => setOpen((value) => !value)} aria-label={isAr ? 'افتح مساعد المبيعات' : 'Open sales assistant'}>
        <span className="sales-chat-orb" aria-hidden="true"><span className="sales-chat-orb-core">{open ? <X size={19} /> : <Bot size={20} />}</span><i /><i /><i /></span>
        <span className="sales-chat-launcher-label"><b>{isAr ? 'للمساعدة' : 'FOR HELP'}</b><small>{isAr ? 'مساعد AMIR' : 'AMIR ASSISTANT'}</small></span>
      </button>
    </div>
  );
}
