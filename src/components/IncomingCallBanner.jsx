import { Phone, PhoneOff } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export default function IncomingCallBanner({ visible, onDismiss, lang = 'ar' }) {
  if (!visible) return null;

  const isAr = lang === 'ar';
  const waText = isAr
    ? 'أهلاً أمير، شوفت موقعك وردّيت على المكالمة — عايز أبدأ مشروع لبراندى!'
    : 'Hi Amir, I scrolled through your studio site and accepted your call — let’s build for my brand!';
  const waUrl = `https://wa.me/201158169323?text=${encodeURIComponent(waText)}`;

  return (
    <div
      className="incoming-call-banner"
      role="region"
      aria-label={isAr ? 'مكالمة واردة من أمير أسامة' : 'Incoming call from Amir Osama'}
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div className="call-caller-info">
        <div className="call-avatar-wrap">
          <img
            src="/assets/amir_avatar.webp"
            alt="Amir Osama"
            width="46"
            height="46"
          />
          <span className="call-ring-wave" aria-hidden="true" />
          <span className="call-ring-wave is-delay" aria-hidden="true" />
        </div>

        <div className="call-text-col">
          <span className="call-kicker">
            <i />
            {isAr ? 'مكالمة واتساب واردة' : 'Incoming WhatsApp Call'}
          </span>
          <strong>
            {isAr ? 'أمير بيرن عليك...' : 'Amir is calling you...'}
          </strong>
        </div>
      </div>

      <div className="call-action-btns">
        <button
          type="button"
          className="call-btn is-decline"
          onClick={() => {
            soundEngine.playClick();
            onDismiss?.();
          }}
          aria-label={isAr ? 'رفض المكالمة' : 'Decline call'}
          title={isAr ? 'رفض' : 'Decline'}
        >
          <PhoneOff size={18} />
        </button>

        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          className="call-btn is-accept"
          onClick={() => soundEngine.playClick()}
          aria-label={isAr ? 'قبول المكالمة والتحويل لواتساب' : 'Accept call on WhatsApp'}
        >
          <Phone size={18} />
          <span>{isAr ? 'رد' : 'Accept'}</span>
        </a>
      </div>
    </div>
  );
}
