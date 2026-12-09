import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowUpRight, Play, Menu, X, ChevronDown } from 'lucide-react';
import Intro3D from './components/Intro3D';
import Scene3D from './components/Scene3D';
import CustomCursor from './components/CustomCursor';
import VideoModal from './components/VideoModal';
import Magnetic from './components/Magnetic';
import ScrambleText from './components/ScrambleText';
import StudioHUD from './components/StudioHUD';
import SalesChatbot from './components/SalesChatbot';
import LanyardBadge from './components/LanyardBadge';
import SalesEngineSimulator from './components/SalesEngineSimulator';
import StudioPortals from './components/StudioPortals';
import IPhoneFinale from './components/IPhoneFinale';
import { soundEngine } from './utils/soundEngine';
import { CONTENT } from './data/content';

gsap.registerPlugin(ScrollTrigger);

const INTRO_SESSION_KEY = 'amir_intro_seen_v3';

function hasSeenIntroInSession() {
  try {
    return sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

const FIXED_ACCENT = '#00F0FF';
const FIXED_ACCENT_RGB = '0, 240, 255';

export default function App() {
  const seenBefore = hasSeenIntroInSession();

  // Default to Arabic RTL with 1-click EN switcher
  const [lang, setLang] = useState('ar');
  const [activeVideo, setActiveVideo] = useState(null);
  const [portalModalOpen, setPortalModalOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(!seenBefore);
  const [introDone, setIntroDone] = useState(seenBefore);
  const [introKey, setIntroKey] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollProgressRef = useRef(0);
  const scrollPctElRef = useRef(null);
  const stationLabelElRef = useRef(null);
  const lenisRef = useRef(null);
  const langRef = useRef(lang);

  const t = CONTENT[lang];
  const studioShowreel =
    t.videos.find((v) => v.id === 'studio-showreel') || t.videos[0];

  useEffect(() => {
    langRef.current = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (stationLabelElRef.current) {
      const p = scrollProgressRef.current;
      stationLabelElRef.current.textContent = getStationLabel(p, lang);
    }
    setTimeout(() => ScrollTrigger.refresh(), 80);
  }, [lang]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', FIXED_ACCENT);
    document.documentElement.style.setProperty('--accent-rgb', FIXED_ACCENT_RGB);
  }, []);

  function getStationLabel(progress, currentLang) {
    const isAr = currentLang === 'ar';
    if (progress < 0.2) return isAr ? '01 // البداية' : '01 // HERO';
    if (progress < 0.52) return isAr ? '02 // محطة البيع' : '02 // SALES 3D';
    if (progress < 0.84) return isAr ? '03 // الأبواب الـ 4' : '03 // 4 PORTALS';
    return isAr ? '04 // الختام' : '04 // FINALE';
  }

  // Lenis Smooth Inertial Scrolling synced with 4-Chapter 3D Camera Rail
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.25,
      easing: (x) => Math.min(1, 1.001 - Math.pow(2, -10 * x)),
      smoothWheel: true,
      wheelMultiplier: 0.92,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (e) => {
      ScrollTrigger.update();
      const progress = e.progress || 0;
      scrollProgressRef.current = progress;

      if (scrollPctElRef.current) {
        const pctStr = `${String(Math.round(progress * 100)).padStart(2, '0')}%`;
        if (scrollPctElRef.current.textContent !== pctStr) {
          scrollPctElRef.current.textContent = pctStr;
        }
      }

      if (stationLabelElRef.current) {
        const label = getStationLabel(progress, langRef.current);
        if (stationLabelElRef.current.textContent !== label) {
          stationLabelElRef.current.textContent = label;
        }
      }
    });

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Scroll lock whenever Intro3D, VideoModal, PortalModal, or Mobile Drawer is active
  useEffect(() => {
    const locked =
      !introDone || Boolean(activeVideo) || portalModalOpen || mobileMenuOpen;
    if (locked) {
      lenisRef.current?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      lenisRef.current?.start();
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [introDone, activeVideo, portalModalOpen, mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const handleIntroComplete = () => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // ignore storage limits
    }
    setIntroDone(true);
  };

  const handleReplayIntro = () => {
    setMobileMenuOpen(false);
    setActiveVideo(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
    setIntroDone(false);
    setShowIntro(true);
    setIntroKey((k) => k + 1);
  };

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    if (!introDone) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-anim', {
        y: 36,
        opacity: 0,
        duration: 0.9,
        stagger: 0.09,
        ease: 'power4.out',
      });
    });
    return () => ctx.revert();
  }, [introDone, lang]);

  const buildWaLink = (enText, arText) => {
    const text = lang === 'ar' ? arText : enText;
    return `https://wa.me/201158169323?text=${encodeURIComponent(text)}`;
  };

  return (
    <>
      {showIntro && (
        <Intro3D
          key={introKey}
          accentHex={FIXED_ACCENT}
          lang={lang}
          onComplete={handleIntroComplete}
        />
      )}

      <CustomCursor />
      <Scene3D
        accentHex={FIXED_ACCENT}
        scrollRef={scrollProgressRef}
        active={introDone}
      />
      <div className="ambient-backdrop" aria-hidden="true" />
      <div className="noise-overlay" aria-hidden="true" />

      <StudioHUD
        scrollPctRef={scrollPctElRef}
        stationLabelRef={stationLabelElRef}
        onReplayIntro={handleReplayIntro}
      />

      <div className="site-content">
        {/* Clean Floating Glass Pill Navbar — 4 Chapters */}
        <header className="navbar">
          <a
            href="#top"
            className="nav-logo"
            data-cursor="TOP"
            onClick={handleNavClick}
          >
            <span className="nav-logo-dot" />
            <ScrambleText text="AMIR" trigger={introDone} />
          </a>

          <nav className="nav-links" aria-label="Primary Navigation">
            <a href="#top">{t.nav.hero}</a>
            <a href="#engine">{t.nav.engine}</a>
            <a href="#portals">{t.nav.portals}</a>
            <a href="#contact">{t.nav.contact}</a>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="lang-btn"
              onClick={() => {
                soundEngine.playClick();
                setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
              }}
              data-cursor={lang === 'ar' ? 'EN' : 'AR'}
            >
              {lang === 'ar' ? 'EN' : 'عربي'}
            </button>
            <Magnetic strength={0.26}>
              <a
                href="#contact"
                className="btn-primary nav-cta-desktop"
                style={{ padding: '9px 18px', fontSize: '0.84rem' }}
              >
                {t.nav.cta}
                <ArrowUpRight size={16} />
              </a>
            </Magnetic>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={mobileMenuOpen}
              onClick={() => {
                soundEngine.playClick();
                setMobileMenuOpen((prev) => !prev);
              }}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        <div
          className={`mobile-drawer-backdrop ${mobileMenuOpen ? 'open' : ''}`}
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden={!mobileMenuOpen}
        >
          <nav
            className={`mobile-drawer ${mobileMenuOpen ? 'open' : ''}`}
            onClick={(e) => e.stopPropagation()}
            aria-label="Mobile Navigation"
          >
            <a href="#top" onClick={handleNavClick}>{t.nav.hero}</a>
            <a href="#engine" onClick={handleNavClick}>{t.nav.engine}</a>
            <a href="#portals" onClick={handleNavClick}>{t.nav.portals}</a>
            <a href="#contact" onClick={handleNavClick}>{t.nav.contact}</a>
            <a
              href="#contact"
              className="btn-primary"
              style={{ justifyContent: 'center', marginTop: 8 }}
              onClick={handleNavClick}
            >
              {t.nav.cta}
              <ArrowUpRight size={16} />
            </a>
          </nav>
        </div>

        {/* ================================================================ */}
        {/* CHAPTER 01: CLEAN HERO WITH PROMINENT 3D HANGING LANYARD PASS    */}
        {/* ================================================================ */}
        <section id="top" className="stage-section hero-clean-stage">
          <div className="container hero-clean-grid">
            <div className="hero-clean-copy">
              <div className="status-pill hero-anim">
                <span className="pulse-dot" />
                <span>{t.hero.status}</span>
              </div>

              <h1 className="hero-title hero-anim">
                <span className="line">
                  <ScrambleText text={t.hero.line1} trigger={introDone} />
                </span>
                <span className="line accent-word">
                  <ScrambleText text={t.hero.line2} trigger={introDone} />
                </span>
                <span className="line">
                  <ScrambleText text={t.hero.line3} trigger={introDone} />
                </span>
              </h1>

              <p className="hero-subtitle hero-anim">{t.hero.subtitle}</p>

              <div className="hero-cta hero-anim">
                {studioShowreel && (
                  <Magnetic>
                    <button
                      type="button"
                      className="btn-primary"
                      data-cursor="PLAY ▶"
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveVideo(studioShowreel);
                      }}
                    >
                      <Play size={16} fill="currentColor" />
                      {t.hero.ctaShowreel}
                    </button>
                  </Magnetic>
                )}
                <Magnetic>
                  <a href="#contact" className="btn-ghost" data-cursor="GO ↗">
                    {t.hero.ctaSecondary}
                    <ArrowUpRight size={17} />
                  </a>
                </Magnetic>
              </div>

              <a href="#engine" className="hero-scroll-cue hero-anim">
                <ChevronDown size={15} />
                <span>{t.hero.scrollCue}</span>
              </a>
            </div>

            {/* Iconic 3D Physics Hanging Lanyard Studio Pass — Unobstructed Centerpiece */}
            <div className="hero-lanyard-slot hero-anim">
              <LanyardBadge
                founderCard={t.hero.founderCard}
                lang={lang}
                waHref={buildWaLink(
                  'Hi Amir, I saw your 3D studio pass — here is my brand page!',
                  'أهلاً أمير، شفت الكارت الـ 3D على موقعك وعايز أبدأ مشروع لبراندى.'
                )}
              />
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* CHAPTER 02: 3D SALES ENGINE STAGE (4 SCULPTED 3D OBJECTS LIVE)   */}
        {/* ================================================================ */}
        <SalesEngineSimulator data={t.salesEngine} lang={lang} />

        {/* ================================================================ */}
        {/* CHAPTER 03: THE 4 INTERACTIVE 3D STUDIO PORTAL DOORS             */}
        {/* ================================================================ */}
        <StudioPortals
          portalsData={t.portals}
          projects={t.projects}
          videos={t.videos}
          lang={lang}
          onSelectVideo={(v) => setActiveVideo(v)}
          onPortalModalChange={setPortalModalOpen}
        />

        {/* ================================================================ */}
        {/* CHAPTER 04: 3D FLOATING IPHONE FINALE (WHATSAPP + SOCIAL HUB)    */}
        {/* ================================================================ */}
        <IPhoneFinale finaleData={t.finale} footerData={t.footer} lang={lang} />
      </div>

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
      <SalesChatbot lang={lang} />
    </>
  );
}
