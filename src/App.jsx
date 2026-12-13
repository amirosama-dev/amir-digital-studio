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
import BookExperience from './components/BookExperience';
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

  // Derived continuous animation curves from scrollP (0.00 -> 1.00)
  const heroOpacity = 1 - smoothstep(0.11, 0.21, scrollP);
  const heroShiftY = -smoothstep(0.11, 0.22, scrollP) * 48;
  const heroInteractive = heroOpacity > 0.25;

  const hqIn = smoothstep(0.36, 0.44, scrollP);
  const hqOut = 1 - smoothstep(0.56, 0.63, scrollP);
  const hqOpacity = hqIn * hqOut;
  const hqInteractive = hqOpacity > 0.25;

  const bookOpacity = smoothstep(0.67, 0.74, scrollP);
  const bookScale = 0.88 + bookOpacity * 0.12;
  const bookInteractive = bookOpacity > 0.35;

  // Live continuous 3D Page Flip driven directly by scroll wheel (0.79 -> 0.91)
  const flipProgress = smoothstep(0.79, 0.91, scrollP);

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
      {/* Continuous Full-Viewport 3D Engine (Space Earth -> Dive -> HQ 3 Doors -> Desk Book) */}
      <Scene3D scrollRef={scrollRef} lang={lang} openDoorId={openDoorId} />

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

        {/* ACT 3 & 4: INSIDE THE 3D BOOK — PAGE 1 -> LIVE 3D FLIP -> PAGE 2 PHONE */}
        {bookOpacity > 0.02 && (
          <section
            className="cinema-layer book-layer"
            style={{
              opacity: bookOpacity,
              transform: `scale(${bookScale.toFixed(3)})`,
              pointerEvents: bookInteractive ? 'auto' : 'none',
            }}
          >
            <BookExperience
              bookData={t.book}
              finaleData={t.finale}
              footerData={t.footer}
              showreel={studioShowreel}
              lang={lang}
              flipProgress={flipProgress}
              onManualFlip={handleManualBookFlip}
              onWatchShowreel={(v) => setActiveVideo(v)}
            />
          </section>
        )}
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
