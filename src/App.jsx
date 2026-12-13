import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Menu,
  X,
  ChevronDown,
  MessageCircle,
  Instagram,
  Youtube,
  ExternalLink,
} from 'lucide-react';
import Scene3D from './components/Scene3D';
import LanyardBadge from './components/LanyardBadge';
import StudioPortals from './components/StudioPortals';
import BookOverlay from './components/BookOverlay';
import IncomingCallBanner from './components/IncomingCallBanner';
import VideoModal from './components/VideoModal';
import SalesChatbot from './components/SalesChatbot';
import { soundEngine } from './utils/soundEngine';
import { CONTENT } from './data/content';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

// Exact scroll anchors for the 4 connected beats of our One-Take Cinema Journey
const STOPS = {
  earth: 0.0,
  hq: 0.49,
  book1: 0.75,
  book2: 0.97,
};

export default function App() {
  const [lang, setLang] = useState('ar');
  const [scrollP, setScrollP] = useState(0);
  const [openDoorId, setOpenDoorId] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [callDismissed, setCallDismissed] = useState(false);

  const scrollRef = useRef(0);
  const showreelMountRef = useRef(null);
  const phoneMountRef = useRef(null);
  const t = CONTENT[lang];
  const studioShowreel =
    t.videos.find((v) => v.id === 'studio-showreel') || t.videos[0];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Continuous scroll progress listener driving Earth Dive -> Studio HQ -> 3D Book -> Page Flip -> Call
  useEffect(() => {
    let rafId = 0;

    const readScroll = () => {
      rafId = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const p = clamp01(window.scrollY / maxScroll);
      scrollRef.current = p;
      setScrollP(p);
      if (p < 0.78) {
        setCallDismissed(false);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(readScroll);
    };

    readScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Lock body scroll when Door Modal, Video Modal, or Mobile Drawer is active
  useEffect(() => {
    const locked = Boolean(activeVideo) || Boolean(openDoorId) || mobileMenuOpen;
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeVideo, openDoorId, mobileMenuOpen]);

  const scrollToRatio = (ratio) => {
    setMobileMenuOpen(false);
    setOpenDoorId(null);
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    window.scrollTo({
      top: Math.round(maxScroll * ratio),
      behavior: 'smooth',
    });
  };

  const handleManualBookFlip = (targetPage) => {
    scrollToRatio(targetPage === 1 ? STOPS.book2 : STOPS.book1);
  };

  // Zero-re-render 60fps diegetic projection syncing Showreel Play & Interactive Phone directly onto the 3D book pages!
  const handleBookRegions = ({ inBook, flipT, showreel, phone }) => {
    const srEl = showreelMountRef.current;
    if (srEl) {
      if (inBook && showreel && showreel.width > 40 && showreel.height > 30) {
        const srAlpha = 1 - smoothstep(0.04, 0.14, flipT);
        srEl.style.display = 'flex';
        srEl.style.left = `${showreel.left.toFixed(1)}px`;
        srEl.style.top = `${showreel.top.toFixed(1)}px`;
        srEl.style.width = `${showreel.width.toFixed(1)}px`;
        srEl.style.height = `${showreel.height.toFixed(1)}px`;
        srEl.style.opacity = srAlpha.toFixed(3);
        srEl.style.pointerEvents = srAlpha > 0.3 ? 'auto' : 'none';
      } else {
        srEl.style.display = 'none';
        srEl.style.pointerEvents = 'none';
      }
    }

    const phEl = phoneMountRef.current;
    if (phEl) {
      if (inBook && phone && phone.width > 120 && phone.height > 180) {
        const phAlpha = smoothstep(0.84, 0.93, flipT);
        const vh = window.innerHeight;
        const vw = window.innerWidth;
        const w = Math.max(242, Math.min(340, phone.width));
        const h = Math.max(365, Math.min(485, phone.height));
        const cx = phone.left + phone.width * 0.5;
        const cy = phone.top + phone.height * 0.5;
        const clampedLeft = Math.max(12, Math.min(vw - w - 12, cx - w * 0.5));
        const maxBottom = vh - (vw < 720 ? 84 : 96);
        const minTop = vw < 720 ? 116 : 108;
        const clampedTop = Math.max(minTop, Math.min(maxBottom - h, cy - h * 0.5));

        phEl.style.display = 'flex';
        phEl.style.left = `${clampedLeft.toFixed(1)}px`;
        phEl.style.top = `${clampedTop.toFixed(1)}px`;
        phEl.style.width = `${w.toFixed(1)}px`;
        phEl.style.height = `${h.toFixed(1)}px`;
        phEl.style.opacity = phAlpha.toFixed(3);
        phEl.style.pointerEvents = phAlpha > 0.45 ? 'auto' : 'none';
      } else {
        phEl.style.display = 'none';
        phEl.style.pointerEvents = 'none';
      }
    }
  };

  // Derived continuous animation curves from scrollP (0.00 -> 1.00)
  const heroOpacity = 1 - smoothstep(0.11, 0.21, scrollP);
  const heroShiftY = -smoothstep(0.11, 0.22, scrollP) * 48;
  const heroInteractive = heroOpacity > 0.25;

  const hqIn = smoothstep(0.36, 0.44, scrollP);
  const hqOut = 1 - smoothstep(0.55, 0.62, scrollP);
  const hqOpacity = hqIn * hqOut;
  const hqInteractive = hqOpacity > 0.25;

  const inBookView = scrollP >= 0.68;

  // Live continuous 3D Page Flip driven directly by scroll wheel (0.78 -> 0.91)
  const flipProgress = smoothstep(0.78, 0.91, scrollP);

  // Incoming Call Banner appears when visitor reaches the bottom of the page
  const showIncomingCall =
    scrollP >= 0.92 && !callDismissed && !activeVideo && !openDoorId;

  // Active nav indicator
  const activeNavIdx =
    scrollP < 0.33 ? 0 : scrollP < 0.65 ? 1 : scrollP < 0.86 ? 2 : 3;

  const navItems = [
    { label: t.nav.earth, ratio: STOPS.earth, idx: 0 },
    { label: t.nav.hq, ratio: STOPS.hq, idx: 1 },
    { label: t.nav.book, ratio: STOPS.book1, idx: 2 },
    { label: t.nav.contact, ratio: STOPS.book2, idx: 3 },
  ];

  const buildWaLink = (enText, arText) => {
    const text = lang === 'ar' ? arText : enText;
    return `https://wa.me/201158169323?text=${encodeURIComponent(text)}`;
  };

  return (
    <>
      {/* Continuous Full-Viewport 3D Engine (Real NASA Earth -> Dive -> Real HQ 3 Doors -> Real 3D Curling-Page Desk Book) */}
      <Scene3D
        scrollRef={scrollRef}
        lang={lang}
        openDoorId={openDoorId}
        onBookRegions={handleBookRegions}
      />

      {/* Minimal Floating Top Pill Navbar */}
      <header className="top-pill-nav">
        <button
          type="button"
          className="nav-brand"
          onClick={() => scrollToRatio(STOPS.earth)}
        >
          <span className="nav-brand-dot" />
          <span>AMIR</span>
        </button>

        <nav className="nav-chapter-links" aria-label="Primary Navigation">
          {navItems.map((item) => (
            <button
              key={item.idx}
              type="button"
              className={`nav-link-btn ${activeNavIdx === item.idx ? 'is-active' : ''}`}
              onClick={() => {
                soundEngine.playClick();
                scrollToRatio(item.ratio);
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="nav-right-controls">
          <button
            type="button"
            className="lang-pill"
            onClick={() => {
              soundEngine.playClick();
              setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
            }}
          >
            {lang === 'ar' ? 'English' : 'عربي'}
          </button>

          <button
            type="button"
            className="mobile-burger"
            aria-label="Menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </header>

      {/* Mobile Nav Sheet */}
      {mobileMenuOpen && (
        <div
          className="mobile-sheet-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="mobile-sheet" onClick={(e) => e.stopPropagation()}>
            {navItems.map((item) => (
              <button
                key={item.idx}
                type="button"
                className={activeNavIdx === item.idx ? 'is-active' : ''}
                onClick={() => scrollToRatio(item.ratio)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Minimal Side 4-Beat Progress Rail */}
      <aside className="chapter-rail" aria-label="Journey Progress">
        {navItems.map((item) => (
          <button
            key={item.idx}
            type="button"
            className={`rail-dot ${activeNavIdx === item.idx ? 'is-active' : ''}`}
            title={item.label}
            aria-label={item.label}
            onClick={() => scrollToRatio(item.ratio)}
          />
        ))}
      </aside>

      {/* ================================================================== */}
      {/* FIXED 100SVH CINEMA OVERLAY STAGE (DRIVEN BY CONTINUOUS SCROLL)    */}
      {/* ================================================================== */}
      <div className="cinema-hud-viewport">
        {/* ACT 1: SPACE + PLANET EARTH + 3D HANGING LANYARD PASS */}
        {heroOpacity > 0.02 && (
          <section
            className="cinema-layer hero-layer"
            style={{
              opacity: heroOpacity,
              transform: `translate3d(0, ${heroShiftY.toFixed(1)}px, 0)`,
              pointerEvents: heroInteractive ? 'auto' : 'none',
            }}
          >
            <div className="hero-chapter-panel">
              <div className="hero-text-col">
                <div className="avail-pill">
                  <span className="live-dot is-green" />
                  <span>{t.hero.status}</span>
                </div>

                <h1 className="hero-display">
                  <span>{t.hero.line1}</span>
                  <span className="is-accent">{t.hero.line2}</span>
                  <span>{t.hero.line3}</span>
                </h1>

                <p className="hero-lead">{t.hero.subtitle}</p>

                <div className="hero-btn-row">
                  {studioShowreel && (
                    <button
                      type="button"
                      className="btn-accent"
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveVideo(studioShowreel);
                      }}
                    >
                      <Play size={16} fill="currentColor" />
                      {t.hero.ctaShowreel}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => {
                      soundEngine.playClick();
                      scrollToRatio(STOPS.hq);
                    }}
                  >
                    {t.hero.ctaSecondary}
                  </button>
                </div>

                <div className="hero-socials-row">
                  <a
                    href="https://wa.me/201158169323"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="WhatsApp"
                  >
                    <MessageCircle size={16} />
                  </a>
                  <a
                    href="https://www.instagram.com/amirdigital.studio/"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                  >
                    <Instagram size={16} />
                  </a>
                  <a
                    href="https://www.tiktok.com/@amirdigital.studio"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="TikTok"
                  >
                    <ExternalLink size={15} />
                  </a>
                  <a
                    href="https://www.youtube.com/watch?v=AEkcVtQL7Tw"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="YouTube"
                  >
                    <Youtube size={16} />
                  </a>
                </div>

                <button
                  type="button"
                  className="scroll-next-cue"
                  onClick={() => scrollToRatio(STOPS.hq)}
                >
                  <ChevronDown size={15} />
                  <span>{t.hero.scrollCue}</span>
                </button>
              </div>

              <div className="hero-lanyard-col">
                <LanyardBadge
                  founderCard={t.hero.founderCard}
                  lang={lang}
                  waHref={buildWaLink(
                    'Hi Amir, I saw your 3D studio pass — let’s build for my brand!',
                    'أهلاً أمير، شفت الكارت الـ 3D على موقعك وعايز أبدأ مشروع لبراندى.'
                  )}
                />
              </div>
            </div>
          </section>
        )}

        {/* ACT 2: INSIDE AMIR STUDIO HQ — 3 MONUMENTAL DOORS + DESK BOOK */}
        {(hqOpacity > 0.02 || Boolean(openDoorId)) && (
          <section
            className="cinema-layer hq-layer"
            style={{
              opacity: openDoorId ? 1 : hqOpacity,
              pointerEvents: hqInteractive || openDoorId ? 'auto' : 'none',
            }}
          >
            <StudioPortals
              hqData={t.hq}
              projects={t.projects}
              videos={t.videos}
              lang={lang}
              openDoorId={openDoorId}
              setOpenDoorId={setOpenDoorId}
              onSelectVideo={(v) => setActiveVideo(v)}
              onJumpToBook={() => scrollToRatio(STOPS.book1)}
            />
          </section>
        )}

        {/* ACT 3 & 4: DIEGETIC INTERACTIONS ON THE REAL 3D TURNING-PAGE BOOK (NO POPUP OVERLAY!) */}
        <BookOverlay
          visible={inBookView && !openDoorId && !activeVideo}
          bookData={t.book}
          finaleData={t.finale}
          showreel={studioShowreel}
          lang={lang}
          flipProgress={flipProgress}
          showreelMountRef={showreelMountRef}
          phoneMountRef={phoneMountRef}
          onManualFlip={handleManualBookFlip}
          onWatchShowreel={(v) => setActiveVideo(v)}
        />
      </div>

      {/* Continuous Scroll Spacer Driving the One-Take 3D Camera Rail */}
      <main className="cinema-scroll-track" aria-hidden="true" />

      {/* Bottom Incoming WhatsApp Call Banner ("أمير بيرن عليك...") */}
      <IncomingCallBanner
        visible={showIncomingCall}
        onDismiss={() => setCallDismissed(true)}
        lang={lang}
      />

      {/* Fullscreen Cinema Video Modal & Always-Available Corner AI Chatbot */}
      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
      <SalesChatbot lang={lang} />
    </>
  );
}
