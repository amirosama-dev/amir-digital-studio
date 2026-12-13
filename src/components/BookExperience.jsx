import { useState } from 'react';
import {
  Play,
  Sparkles,
  Globe,
  Film,
  Bot,
  CheckCheck,
  MessageCircle,
  Send,
  Instagram,
  Youtube,
  ExternalLink,
  Wifi,
  BatteryCharging,
  ChevronLeft,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const PILLAR_ICONS = [Sparkles, Globe, Film, Bot];

export default function BookExperience({
  bookData,
  finaleData,
  footerData,
  showreel,
  lang = 'ar',
  flipProgress = 0, // 0 = Page 1, 1 = Page 2 (scroll-driven continuous 0..1)
  onManualFlip,
  onWatchShowreel,
}) {
  const [selectedServiceIdx, setSelectedServiceIdx] = useState(0);
  const selectedService =
    finaleData.services[selectedServiceIdx] || finaleData.services[0];

  const isAr = lang === 'ar';
  const clampedFlip = Math.max(0, Math.min(1, flipProgress));
  const isPageTwo = clampedFlip >= 0.5;

  // In Arabic RTL book, turning leaf sits on the left/right hinge naturally:
  // rotateY goes 0deg -> 180deg (in RTL) or 0deg -> -180deg (in LTR)
  const leafDeg = isAr ? clampedFlip * 180 : -clampedFlip * 180;

  const waUrl = `https://wa.me/201158169323?text=${encodeURIComponent(
    selectedService.waMsg
  )}`;

  const renderInteractivePhone = () => (
    <div className="book-phone-sketch">
      <div className="book-phone-notch-bar" dir="ltr">
        <span>21:45</span>
        <span className="book-phone-island" />
        <span className="book-phone-icons">
          <Wifi size={11} />
          <BatteryCharging size={13} />
        </span>
      </div>

      <div className="book-wa-head">
        <div className="book-wa-id">
          <img
            src="/assets/amir_avatar.webp"
            alt="Amir Osama"
            width="32"
            height="32"
          />
          <div>
            <strong>AMIR Digital Studio</strong>
            <span className="book-wa-online">
              <i />
              {finaleData.onlineText}
            </span>
          </div>
        </div>
        <span className="book-wa-badge">24/7</span>
      </div>

      <div className="book-wa-feed">
        <div className="book-wa-bubble is-in">
          <p>{finaleData.greeting}</p>
        </div>

        <div className="book-wa-chips">
          {finaleData.services.map((srv, idx) => (
            <button
              key={srv.id}
              type="button"
              className={`book-wa-chip ${idx === selectedServiceIdx ? 'active' : ''}`}
              onClick={() => {
                soundEngine.playClick();
                setSelectedServiceIdx(idx);
              }}
            >
              {srv.label}
            </button>
          ))}
        </div>

        <div className="book-wa-bubble is-out">
          <p>{selectedService.waMsg}</p>
          <span className="book-wa-ticks">
            21:45 <CheckCheck size={12} />
          </span>
        </div>
      </div>

      <a
        href={waUrl}
        target="_blank"
        rel="noreferrer"
        className="book-wa-send-btn"
        onClick={() => soundEngine.playClick()}
      >
        <MessageCircle size={15} />
        <span>{finaleData.sendBtn}</span>
        <Send size={14} />
      </a>

      <div className="book-phone-dock" dir="ltr">
        <a
          href="https://wa.me/201158169323"
          target="_blank"
          rel="noreferrer"
          className="bp-app is-wa"
          aria-label="WhatsApp"
        >
          <MessageCircle size={15} />
          <span>WhatsApp</span>
        </a>
        <a
          href="https://www.instagram.com/amirdigital.studio/"
          target="_blank"
          rel="noreferrer"
          className="bp-app is-ig"
          aria-label="Instagram"
        >
          <Instagram size={15} />
          <span>Insta</span>
        </a>
        <a
          href="https://www.tiktok.com/@amirdigital.studio"
          target="_blank"
          rel="noreferrer"
          className="bp-app is-tt"
          aria-label="TikTok"
        >
          <ExternalLink size={14} />
          <span>TikTok</span>
        </a>
        <a
          href="https://www.youtube.com/watch?v=AEkcVtQL7Tw"
          target="_blank"
          rel="noreferrer"
          className="bp-app is-yt"
          aria-label="YouTube"
        >
          <Youtube size={15} />
          <span>YouTube</span>
        </a>
        <a
          href="https://mostaql.com/u/Amir0sama"
          target="_blank"
          rel="noreferrer"
          className="bp-app is-ms"
          aria-label="Mostaql"
        >
          <ExternalLink size={14} />
          <span>Mostaql</span>
        </a>
      </div>
    </div>
  );

  return (
    <div className="book-scene-shell">
      {/* Top Compact Book Navigation Pill */}
      <div className="book-top-controls">
        <span className="book-chapter-pill">
          <BookOpen size={13} />
          {isPageTwo ? bookData.page2Badge : bookData.page1Badge}
        </span>

        <div className="book-turn-btns">
          <button
            type="button"
            className={`book-nav-btn ${!isPageTwo ? 'is-current' : ''}`}
            onClick={() => {
              soundEngine.playClick();
              onManualFlip?.(0);
            }}
          >
            {isAr ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            {bookData.tabPage1}
          </button>
          <button
            type="button"
            className={`book-nav-btn ${isPageTwo ? 'is-current' : ''}`}
            onClick={() => {
              soundEngine.playClick();
              onManualFlip?.(1);
            }}
          >
            {bookData.tabPage2}
            {isAr ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
          </button>
        </div>
      </div>

      {/* DESKTOP 2-PAGE 3D REAL HINGED OPEN BOOK */}
      <div className="book-3d-desktop" dir={isAr ? 'rtl' : 'ltr'}>
        <div className="book-leather-cover">
          <div className="book-spine-shadow" aria-hidden="true" />

          {/* UNDERLYING START SIDE (Page 1 Editorial Story — visible on Page 1) */}
          <div
            className={`book-static-page is-start-page ${isPageTwo ? 'is-dimmed' : ''}`}
          >
            <div className="book-page-inner">
              <div className="book-folio-head">
                <span className="book-folio-tag">{bookData.page1Tag}</span>
                <span className="book-folio-num">01</span>
              </div>

              <h2 className="book-h2">{bookData.page1Title}</h2>
              <p className="book-p">{bookData.page1Desc}</p>

              <div className="book-pillars-list">
                {bookData.pillars.map((p, idx) => {
                  const Icon = PILLAR_ICONS[idx] || Sparkles;
                  return (
                    <div key={idx} className="book-pillar-row">
                      <span className="book-pillar-ico">
                        <Icon size={15} />
                      </span>
                      <div>
                        <strong>{p.title}</strong>
                        <p>{p.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* UNDERLYING END SIDE (Page 2 Interactive Drawn Phone — revealed when leaf flips!) */}
          <div
            className={`book-static-page is-end-page ${!isPageTwo ? 'is-under' : ''}`}
          >
            <div className="book-page-inner is-phone-page">
              <div className="book-folio-head">
                <span className="book-folio-tag">{bookData.page2Tag}</span>
                <span className="book-folio-num">02</span>
              </div>
              {renderInteractivePhone()}
            </div>
          </div>

          {/* THE REAL 3D TURNING PAGE LEAF HINGED AT THE CENTER SPINE! */}
          <div
            className="book-turning-leaf"
            style={{
              transform: `rotateY(${leafDeg.toFixed(2)}deg)`,
            }}
          >
            {/* FRONT OF LEAF (Visible during Page 1: Showreel + Studio Proof + Flip Prompt) */}
            <div className="book-leaf-face is-leaf-front">
              <div className="book-page-inner is-showreel-page">
                <div className="book-folio-head">
                  <span className="book-folio-tag">{bookData.reelTag}</span>
                  <span className="book-folio-num">15s</span>
                </div>

                {showreel && (
                  <button
                    type="button"
                    className="book-showreel-card"
                    onClick={() => {
                      soundEngine.playClick();
                      onWatchShowreel?.(showreel);
                    }}
                  >
                    <img src={showreel.thumb} alt={showreel.title} />
                    <span className="book-showreel-play">
                      <Play size={22} fill="currentColor" />
                    </span>
                    <span className="book-showreel-cap">
                      {bookData.watchReelBtn}
                    </span>
                  </button>
                )}

                <div className="book-stats-strip">
                  {bookData.stats.map((st, i) => (
                    <div key={i} className="book-stat-box">
                      <strong>{st.val}</strong>
                      <span>{st.lbl}</span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  className="book-flip-prompt"
                  onClick={() => {
                    soundEngine.playClick();
                    onManualFlip?.(1);
                  }}
                >
                  <span>{bookData.flipCue}</span>
                  {isAr ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
                </button>
              </div>
            </div>

            {/* BACK OF LEAF (Visible after Flip on Page 2: Direct Closing + 3 Fast Steps) */}
            <div className="book-leaf-face is-leaf-back">
              <div className="book-page-inner">
                <div className="book-folio-head">
                  <span className="book-folio-tag">{finaleData.tag}</span>
                  <span className="book-folio-num">02</span>
                </div>

                <h2 className="book-h2">{finaleData.title}</h2>
                <p className="book-p">{finaleData.sub}</p>

                <div className="book-steps-list">
                  {finaleData.pillars.map((item) => (
                    <div key={item.num} className="book-step-item">
                      <span className="book-step-num">{item.num}</span>
                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="book-footer-line">
                  <span>{footerData.rights}</span>
                  <span>{footerData.location}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE RESPONSIVE 3D SINGLE-FOLIO FLIPPING BOOK (< 900px) */}
      <div className="book-3d-mobile" dir={isAr ? 'rtl' : 'ltr'}>
        <div
          className={`book-mobile-flipper ${isPageTwo ? 'is-flipped' : ''}`}
        >
          {/* Mobile Page 1 */}
          <div className="book-mobile-face is-front">
            <div className="book-folio-head">
              <span className="book-folio-tag">{bookData.page1Tag}</span>
              <span className="book-folio-num">01 / 02</span>
            </div>

            <h2 className="book-h2">{bookData.page1Title}</h2>
            <p className="book-p">{bookData.page1Desc}</p>

            <div className="book-pillars-list">
              {bookData.pillars.map((p, idx) => {
                const Icon = PILLAR_ICONS[idx] || Sparkles;
                return (
                  <div key={idx} className="book-pillar-row">
                    <span className="book-pillar-ico">
                      <Icon size={14} />
                    </span>
                    <div>
                      <strong>{p.title}</strong>
                      <p>{p.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="book-mobile-actions">
              {showreel && (
                <button
                  type="button"
                  className="btn-outline btn-sm"
                  onClick={() => {
                    soundEngine.playClick();
                    onWatchShowreel?.(showreel);
                  }}
                >
                  <Play size={13} fill="currentColor" />
                  {bookData.watchReelBtn}
                </button>
              )}
              <button
                type="button"
                className="btn-accent btn-sm"
                onClick={() => {
                  soundEngine.playClick();
                  onManualFlip?.(1);
                }}
              >
                {bookData.tabPage2}
              </button>
            </div>
          </div>

          {/* Mobile Page 2 (Interactive Phone Inside Book!) */}
          <div className="book-mobile-face is-back">
            <div className="book-folio-head">
              <span className="book-folio-tag">{bookData.page2Tag}</span>
              <span className="book-folio-num">02 / 02</span>
            </div>
            {renderInteractivePhone()}
          </div>
        </div>
      </div>
    </div>
  );
}
