import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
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
import VideoModal from './components/VideoModal';
import SalesChatbot from './components/SalesChatbot';
import LanyardBadge from './components/LanyardBadge';
import SalesEngineSimulator from './components/SalesEngineSimulator';
import StudioPortals from './components/StudioPortals';
import IPhoneFinale from './components/IPhoneFinale';
import { soundEngine } from './utils/soundEngine';
import { CONTENT } from './data/content';

const CHAPTER_IDS = ['top', 'engine', 'portals', 'contact'];

export default function App() {
  // Arabic default with 1-click EN switcher
  const [lang, setLang] = useState('ar');
  const [activeScene, setActiveScene] = useState(0);
  const [activeVideo, setActiveVideo] = useState(null);
  const [portalModalOpen, setPortalModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const trackRefs = useRef([]);

  const t = CONTENT[lang];
  const studioShowreel =
    t.videos.find((v) => v.id === 'studio-showreel') || t.videos[0];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Accurate scroll-driven chapter detector (triggers crisp 100vh scene transitions!)
  useEffect(() => {
    let rafId = 0;

    const updateActiveChapter = () => {
      rafId = 0;
      const vh = window.innerHeight || 1;
      const probeY = vh * 0.48;
      let bestIdx = 0;
      let bestDist = Infinity;

      for (let i = 0; i < CHAPTER_IDS.length; i++) {
        const el = trackRefs.current[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          bestIdx = i;
          bestDist = 0;
          break;
        }
        const center = (rect.top + rect.bottom) * 0.5;
        const dist = Math.abs(center - probeY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }

      setActiveScene((prev) => (prev === bestIdx ? prev : bestIdx));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateActiveChapter);
    };

    updateActiveChapter();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Lock page scroll when modal or mobile drawer is open
  useEffect(() => {
    const locked = Boolean(activeVideo) || portalModalOpen || mobileMenuOpen;
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeVideo, portalModalOpen, mobileMenuOpen]);

  const scrollToChapter = (idx) => {
    setMobileMenuOpen(false);
    const el = trackRefs.current[idx];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const buildWaLink = (enText, arText) => {
    const text = lang === 'ar' ? arText : enText;
    return `https://wa.me/201158169323?text=${encodeURIComponent(text)}`;
  };

  const navItems = [
    { id: 'top', label: t.nav.hero, idx: 0 },
    { id: 'engine', label: t.nav.engine, idx: 1 },
    { id: 'portals', label: t.nav.portals, idx: 2 },
    { id: 'contact', label: t.nav.contact, idx: 3 },
  ];

  return (
    <>
      {/* Full-Screen Fixed Isolated 4-World 3D Backdrop & Mood Engine */}
      <Scene3D activeScene={activeScene} lang={lang} />

      {/* Minimal Floating Pill Top Navbar */}
      <header className="top-pill-nav">
        <button
          type="button"
          className="nav-brand"
          onClick={() => scrollToChapter(0)}
        >
          <span className="nav-brand-dot" />
          <span>AMIR</span>
        </button>

        <nav className="nav-chapter-links" aria-label="Primary Navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-link-btn ${activeScene === item.idx ? 'is-active' : ''}`}
              onClick={() => {
                soundEngine.playClick();
                scrollToChapter(item.idx);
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

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="mobile-sheet-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="mobile-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={activeScene === item.idx ? 'is-active' : ''}
                onClick={() => scrollToChapter(item.idx)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Minimal Side Chapter Indicator Rail (4 Dots) */}
      <aside className="chapter-rail" aria-label="Chapters">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`rail-dot ${activeScene === item.idx ? 'is-active' : ''}`}
            title={item.label}
            aria-label={item.label}
            onClick={() => scrollToChapter(item.idx)}
          />
        ))}
      </aside>

      {/* ================================================================== */}
      {/* STICKY 100SVH 4-CHAPTER CINEMATIC TRACK (SINGLE ACTIVE PANEL MODE) */}
      {/* ================================================================== */}
      <main className="journey-main">
        {/* CHAPTER 01: CLEAN HERO WITH PROMINENT 3D HANGING LANYARD PASS */}
        <section
          id="top"
          ref={(el) => (trackRefs.current[0] = el)}
          className="chapter-track"
        >
          <div className="chapter-sticky">
            {activeScene === 0 && (
              <div className="chapter-panel panel-enter hero-chapter-panel">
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
                        scrollToChapter(3);
                      }}
                    >
                      {t.hero.ctaSecondary}
                      <ArrowUpRight size={16} />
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
                    onClick={() => scrollToChapter(1)}
                  >
                    <ChevronDown size={15} />
                    <span>{t.hero.scrollCue}</span>
                  </button>
                </div>

                {/* BIG Interactive 3D Physics Hanging Lanyard Pass */}
                <div className="hero-lanyard-col">
                  <LanyardBadge
                    founderCard={t.hero.founderCard}
                    lang={lang}
                    waHref={buildWaLink(
                      'Hi Amir, I saw your 3D studio pass — let’s build for my brand!',
                      'أهلاً أمير، شفت الكارت الـ 3D على موقعك وعايز نبدأ مشروع لبراندى.'
                    )}
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* CHAPTER 02: ISOLATED 3D SALES ENGINE DIORAMA STAGE */}
        <section
          id="engine"
          ref={(el) => (trackRefs.current[1] = el)}
          className="chapter-track"
        >
          <div className="chapter-sticky">
            {activeScene === 1 && (
              <SalesEngineSimulator
                data={t.salesEngine}
                lang={lang}
                active={activeScene === 1}
              />
            )}
          </div>
        </section>

        {/* CHAPTER 03: ISOLATED 4 MONUMENTAL 3D STUDIO PORTAL DOORS */}
        <section
          id="portals"
          ref={(el) => (trackRefs.current[2] = el)}
          className="chapter-track"
        >
          <div className="chapter-sticky">
            {activeScene === 2 && (
              <StudioPortals
                portalsData={t.portals}
                projects={t.projects}
                videos={t.videos}
                lang={lang}
                onSelectVideo={(v) => setActiveVideo(v)}
                onPortalModalChange={setPortalModalOpen}
              />
            )}
          </div>
        </section>

        {/* CHAPTER 04: ISOLATED 3D TITANIUM IPHONE FINALE */}
        <section
          id="contact"
          ref={(el) => (trackRefs.current[3] = el)}
          className="chapter-track is-last"
        >
          <div className="chapter-sticky">
            {activeScene === 3 && (
              <IPhoneFinale
                finaleData={t.finale}
                footerData={t.footer}
                lang={lang}
              />
            )}
          </div>
        </section>
      </main>

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
      <SalesChatbot lang={lang} />
    </>
  );
}
