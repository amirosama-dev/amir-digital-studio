import { useState } from 'react';
import {
  Play,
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

/**
 * Diegetic Book Controls + Printed Showreel Click Hotspot + Interactive Phone
 * docked pixel-accurately ONTO the real 3D turning ivory pages in Scene3D!
 *
 * ZERO opaque screen popup — the real 3D leather hardcover book & curving paper pages
 * on the walnut desk remain 100% live and unobstructed underneath!
 */
export default function BookOverlay({
  visible,
  bookData,
  finaleData,
  showreel,
  lang = 'ar',
  flipProgress = 0,
  showreelMountRef,
  phoneMountRef,
  onManualFlip,
  onWatchShowreel,
}) {
  const [selectedServiceIdx, setSelectedServiceIdx] = useState(0);
  const selectedService =
    finaleData.services[selectedServiceIdx] || finaleData.services[0];

  const isAr = lang === 'ar';
  const isPageTwo = flipProgress >= 0.5;
  const waUrl = `https://wa.me/201158169323?text=${encodeURIComponent(
    selectedService.waMsg
  )}`;

  return (
    <>
      {/* Minimal Floating Top Page Indicator + Quick Turn Buttons (never blocks the book!) */}
      {visible && (
        <div
          className="diegetic-book-topbar"
          dir={isAr ? 'rtl' : 'ltr'}
        >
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
      )}

      {/* DIEGETIC SHOWREEL PLAY HOTSPOT — projected pixel-exact onto Page 1B printed Showreel! */}
      <button
        ref={showreelMountRef}
        type="button"
        className="diegetic-showreel-hotspot"
        aria-label={bookData.watchReelBtn}
        style={{ display: 'none' }}
        onClick={() => {
          soundEngine.playClick();
          if (showreel) onWatchShowreel?.(showreel);
        }}
      >
        <span className="diegetic-play-ring">
          <Play size={22} fill="currentColor" />
        </span>
      </button>

      {/* DIEGETIC INTERACTIVE PHONE — projected pixel-exact ONTO the real ivory Paper Page 2! */}
      <div
        ref={phoneMountRef}
        className="diegetic-phone-mount"
        dir={isAr ? 'rtl' : 'ltr'}
        style={{ display: 'none' }}
      >
        <div className="book-phone-sketch is-diegetic">
          <div className="book-phone-notch-bar" dir="ltr">
            <span>21:45</span>
            <span className="book-phone-island" />
            <span className="book-phone-icons">
              <Wifi size={10} />
              <BatteryCharging size={12} />
            </span>
          </div>

          <div className="book-wa-head">
            <div className="book-wa-id">
              <img
                src="/assets/amir_avatar.webp"
                alt="Amir Osama"
                width="28"
                height="28"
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

            <span className="book-wa-pick-label">{finaleData.pickLabel}</span>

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
                21:45 <CheckCheck size={11} />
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
            <MessageCircle size={14} />
            <span>{finaleData.sendBtn}</span>
            <Send size={13} />
          </a>

          <div className="book-phone-dock" dir="ltr">
            <a
              href="https://wa.me/201158169323"
              target="_blank"
              rel="noreferrer"
              className="bp-app is-wa"
              aria-label="WhatsApp"
            >
              <MessageCircle size={14} />
              <span>WhatsApp</span>
            </a>
            <a
              href="https://www.instagram.com/amirdigital.studio/"
              target="_blank"
              rel="noreferrer"
              className="bp-app is-ig"
              aria-label="Instagram"
            >
              <Instagram size={14} />
              <span>Insta</span>
            </a>
            <a
              href="https://www.tiktok.com/@amirdigital.studio"
              target="_blank"
              rel="noreferrer"
              className="bp-app is-tt"
              aria-label="TikTok"
            >
              <ExternalLink size={13} />
              <span>TikTok</span>
            </a>
            <a
              href="https://www.youtube.com/watch?v=AEkcVtQL7Tw"
              target="_blank"
              rel="noreferrer"
              className="bp-app is-yt"
              aria-label="YouTube"
            >
              <Youtube size={14} />
              <span>YouTube</span>
            </a>
            <a
              href="https://mostaql.com/u/Amir0sama"
              target="_blank"
              rel="noreferrer"
              className="bp-app is-ms"
              aria-label="Mostaql"
            >
              <ExternalLink size={13} />
              <span>Mostaql</span>
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
