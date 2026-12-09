import { useRef, useState } from 'react';
import {
  MessageCircle,
  Send,
  Instagram,
  Youtube,
  ExternalLink,
  CheckCheck,
  Sparkles,
  Wifi,
  BatteryCharging,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export default function IPhoneFinale({ finaleData, footerData, lang = 'ar' }) {
  const phoneRef = useRef(null);
  const [selectedServiceIdx, setSelectedServiceIdx] = useState(0);

  const selectedService =
    finaleData.services[selectedServiceIdx] || finaleData.services[0];

  const handlePhoneMove = (e) => {
    const el = phoneRef.current;
    if (!el || window.innerWidth < 960) return;
    const rect = el.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ry = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    el.style.transform = `perspective(1200px) rotateY(${(rx * 9).toFixed(2)}deg) rotateX(${(-ry * 7).toFixed(2)}deg)`;
  };

  const handlePhoneLeave = () => {
    if (phoneRef.current) {
      phoneRef.current.style.transform = 'perspective(1200px) rotateY(0deg) rotateX(0deg)';
    }
  };

  const waUrl = `https://wa.me/201158169323?text=${encodeURIComponent(
    selectedService.waMsg
  )}`;

  return (
    <section id="contact" className="stage-section finale-stage">
      <div className="container finale-layout">
        {/* Left/Right Closing Narrative & 3 Fast Process Steps */}
        <div className="finale-copy">
          <span className="section-tag">{finaleData.tag}</span>
          <h2 className="finale-title">{finaleData.title}</h2>
          <p className="finale-desc">{finaleData.sub}</p>

          <div className="finale-pillars">
            {finaleData.pillars.map((item) => (
              <div key={item.num} className="finale-pillar">
                <span className="finale-pillar-num">{item.num}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="finale-footer-meta">
            <span>{footerData.rights}</span>
            <span className="footer-loc">{footerData.location}</span>
          </div>
        </div>

        {/* Interactive 3D Floating Titanium iPhone Screen with Live WhatsApp + Social Dock */}
        <div
          className="iphone-stage-wrap"
          onMouseMove={handlePhoneMove}
          onMouseLeave={handlePhoneLeave}
        >
          <div ref={phoneRef} className="iphone-3d-shell">
            {/* Hardware Side Buttons */}
            <span className="iphone-btn-left-1" aria-hidden="true" />
            <span className="iphone-btn-left-2" aria-hidden="true" />
            <span className="iphone-btn-right" aria-hidden="true" />

            <div className="iphone-screen">
              {/* iOS Status Bar + Dynamic Island */}
              <div className="iphone-status-bar" dir="ltr">
                <span className="iphone-time">21:45</span>
                <span className="iphone-island" aria-hidden="true">
                  <span className="iphone-cam" />
                </span>
                <span className="iphone-icons">
                  <Wifi size={12} />
                  <BatteryCharging size={14} />
                </span>
              </div>

              {/* WhatsApp App Header */}
              <div className="wa-app-header">
                <div className="wa-profile">
                  <img
                    src="/assets/amir_avatar.webp"
                    alt="Amir Osama"
                    width="36"
                    height="36"
                  />
                  <div>
                    <strong>AMIR Digital Studio</strong>
                    <span className="wa-online">
                      <i />
                      {finaleData.onlineText}
                    </span>
                  </div>
                </div>
                <span className="wa-verified-chip">
                  <Sparkles size={11} />
                  24/7
                </span>
              </div>

              {/* Interactive WhatsApp Chat Feed */}
              <div className="wa-chat-body">
                <div className="wa-bubble is-incoming">
                  <p>{finaleData.greeting}</p>
                  <span className="wa-meta">AMIR • 21:44</span>
                </div>

                {/* Quick Service Selector Chips inside the iPhone */}
                <div className="wa-chips-label">{finaleData.pickLabel}</div>
                <div className="wa-service-chips">
                  {finaleData.services.map((srv, idx) => (
                    <button
                      key={srv.id}
                      type="button"
                      className={`wa-chip ${idx === selectedServiceIdx ? 'active' : ''}`}
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedServiceIdx(idx);
                      }}
                    >
                      {srv.label}
                    </button>
                  ))}
                </div>

                {/* Live Preview Outgoing Green WhatsApp Bubble */}
                <div className="wa-bubble is-outgoing">
                  <p>{selectedService.waMsg}</p>
                  <span className="wa-meta">
                    21:45 <CheckCheck size={13} />
                  </span>
                </div>
              </div>

              {/* Direct Send on WhatsApp Button */}
              <div className="wa-composer-bar">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="wa-send-cta"
                  onClick={() => soundEngine.playClick()}
                >
                  <MessageCircle size={17} />
                  <span>{finaleData.sendBtn}</span>
                  <Send size={15} />
                </a>
              </div>

              {/* Bottom Glass iOS Dock — All AMIR Social Channels */}
              <div className="iphone-social-dock" dir="ltr">
                <a
                  href="https://wa.me/201158169323"
                  target="_blank"
                  rel="noreferrer"
                  className="dock-app is-wa"
                  title="WhatsApp"
                  aria-label="WhatsApp"
                >
                  <MessageCircle size={17} />
                  <span>WhatsApp</span>
                </a>
                <a
                  href="https://www.instagram.com/amirdigital.studio/"
                  target="_blank"
                  rel="noreferrer"
                  className="dock-app is-ig"
                  title="Instagram"
                  aria-label="Instagram"
                >
                  <Instagram size={17} />
                  <span>Insta</span>
                </a>
                <a
                  href="https://www.tiktok.com/@amirdigital.studio"
                  target="_blank"
                  rel="noreferrer"
                  className="dock-app is-tt"
                  title="TikTok"
                  aria-label="TikTok"
                >
                  <ExternalLink size={16} />
                  <span>TikTok</span>
                </a>
                <a
                  href="https://www.youtube.com/watch?v=AEkcVtQL7Tw"
                  target="_blank"
                  rel="noreferrer"
                  className="dock-app is-yt"
                  title="YouTube"
                  aria-label="YouTube"
                >
                  <Youtube size={17} />
                  <span>YouTube</span>
                </a>
                <a
                  href="https://mostaql.com/u/Amir0sama"
                  target="_blank"
                  rel="noreferrer"
                  className="dock-app is-ms"
                  title="Mostaql"
                  aria-label="Mostaql"
                >
                  <ExternalLink size={16} />
                  <span>Mostaql</span>
                </a>
              </div>

              <div className="iphone-home-bar" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
