import { useEffect, useState } from 'react';
import {
  Globe,
  Film,
  Mic,
  ArrowUpRight,
  Play,
  X,
  MessageCircle,
  BookOpen,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const DOOR_ICONS = {
  websites: Globe,
  motion: Film,
  podcast: Mic,
};

export default function StudioPortals({
  hqData,
  projects,
  videos,
  lang = 'ar',
  openDoorId,
  setOpenDoorId,
  onSelectVideo,
  onJumpToBook,
}) {
  const [hoveredDoorId, setHoveredDoorId] = useState(null);

  const openDoor = hqData.doors.find((d) => d.id === openDoorId) || null;

  // Sync hover with 3D swinging doors in Scene3D
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('amir:ui-door-hover', { detail: { id: hoveredDoorId } })
    );
  }, [hoveredDoorId]);

  // Listen to direct 3D Raycaster clicks & hovers on the doors inside AMIR Studio HQ
  useEffect(() => {
    const on3DHover = (e) => setHoveredDoorId(e.detail?.id ?? null);
    const on3DSelect = (e) => {
      if (e.detail?.id) {
        soundEngine.playClick();
        setOpenDoorId(e.detail.id);
      }
    };
    window.addEventListener('amir:hq-door-hover', on3DHover);
    window.addEventListener('amir:hq-door-select', on3DSelect);
    return () => {
      window.removeEventListener('amir:hq-door-hover', on3DHover);
      window.removeEventListener('amir:hq-door-select', on3DSelect);
    };
  }, [setOpenDoorId]);

  useEffect(() => {
    if (!openDoorId) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenDoorId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openDoorId, setOpenDoorId]);

  const buildWaLink = (text) =>
    `https://wa.me/201158169323?text=${encodeURIComponent(text)}`;

  const motionVideos = videos.filter((v) => v.id !== 'podcast-ep1');
  const podcastVideos = videos.filter((v) => v.id === 'podcast-ep1');

  return (
    <>
      {/* Clean HQ Overlay: Top Minimal Header + Bottom 3-Door Triggers + Book Scroll Cue */}
      <div className="hq-hud-overlay">
        <div className="hq-top-caption">
          <span className="chapter-tag">{hqData.tag}</span>
          <h2 className="hq-title">{hqData.title}</h2>
          <p className="hq-sub">{hqData.desc}</p>
        </div>

        {/* Open Center Window — 100% unobstructed view of the 3 3D Doors + Desk Book */}
        <div className="hq-3d-spacer" aria-hidden="true" />

        <div className="hq-bottom-strip">
          <div className="hq-doors-dock" dir="ltr">
            {hqData.doors.map((door, idx) => {
              const Icon = DOOR_ICONS[door.id] || Globe;
              const isHov = hoveredDoorId === door.id;
              return (
                <button
                  key={door.id}
                  type="button"
                  className={`hq-door-btn ${isHov ? 'is-hovered' : ''}`}
                  style={{
                    '--door-color': door.accent,
                    '--door-rgb': door.accentRgb,
                  }}
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  onMouseEnter={() => {
                    soundEngine.playHover();
                    setHoveredDoorId(door.id);
                  }}
                  onMouseLeave={() => setHoveredDoorId(null)}
                  onClick={() => {
                    soundEngine.playClick();
                    setOpenDoorId(door.id);
                  }}
                >
                  <span className="hq-door-ico">
                    <Icon size={17} />
                  </span>
                  <div className="hq-door-meta">
                    <small>0{idx + 1} • {door.countLabel}</small>
                    <strong>{door.title}</strong>
                  </div>
                  <ArrowUpRight size={15} className="hq-door-arrow" />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="hq-book-cue"
            onClick={() => {
              soundEngine.playClick();
              onJumpToBook?.();
            }}
          >
            <BookOpen size={14} />
            <span>{hqData.bookCue}</span>
          </button>
        </div>
      </div>

      {/* Luxury Showcase Modal when clicking any of the 3 Doors */}
      {openDoor && (
        <div
          className="portal-modal-backdrop"
          onClick={() => setOpenDoorId(null)}
          role="dialog"
          aria-modal="true"
          aria-label={openDoor.title}
        >
          <div
            className="portal-modal-sheet"
            style={{
              '--door-color': openDoor.accent,
              '--door-rgb': openDoor.accentRgb,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="portal-modal-head">
              <div>
                <span className="portal-modal-tag">{openDoor.badge}</span>
                <h3 className="portal-modal-title">{openDoor.title}</h3>
                <p className="portal-modal-desc">{openDoor.modalDesc}</p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setOpenDoorId(null)}
                aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
              >
                <X size={18} />
              </button>
            </div>

            <div className="portal-modal-body">
              {/* DOOR 1: WEBSITES, STORES & QR MENUS (All 5 live projects!) */}
              {openDoor.id === 'websites' && (
                <div className="portal-items-grid">
                  {projects.map((p) => (
                    <article key={p.id} className="portal-project-card">
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noreferrer"
                        className="portal-browser-thumb"
                      >
                        <img src={p.image} alt={p.name} loading="lazy" />
                      </a>
                      <div className="portal-card-copy">
                        <span className="portal-card-cat">{p.category}</span>
                        <h4>{p.name}</h4>
                        <p>{p.solves}</p>
                        <div className="portal-card-actions">
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-accent btn-sm"
                          >
                            {lang === 'ar' ? 'افتح الموقع لايف' : 'Open Live Site'}
                            <ArrowUpRight size={14} />
                          </a>
                          <a
                            href={buildWaLink(
                              lang === 'ar'
                                ? `أهلاً أمير، شفت مشروع ${p.name} جوه باب المواقع وعايز زيه لبراند/مشروعي.`
                                : `Hi Amir, I saw ${p.name} in your Websites portal and want something similar.`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-outline btn-sm"
                          >
                            <MessageCircle size={14} />
                            {lang === 'ar' ? 'اطلب زيه' : 'Request Similar'}
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* DOOR 2: MOTION COMMERCIALS & 15s SHOWREEL */}
              {openDoor.id === 'motion' && (
                <div className="portal-items-grid">
                  {motionVideos.map((v) => (
                    <article key={v.id} className="portal-project-card">
                      <button
                        type="button"
                        className="portal-video-thumb"
                        onClick={() => {
                          soundEngine.playClick();
                          onSelectVideo(v);
                        }}
                      >
                        <img src={v.thumb} alt={v.title} loading="lazy" />
                        <span className="portal-play-circle">
                          <Play size={22} fill="currentColor" />
                        </span>
                      </button>
                      <div className="portal-card-copy">
                        <span className="portal-card-cat">{v.badge}</span>
                        <h4>{v.title}</h4>
                        <p>{v.desc}</p>
                        <div className="portal-card-actions">
                          <button
                            type="button"
                            className="btn-accent btn-sm"
                            onClick={() => {
                              soundEngine.playClick();
                              onSelectVideo(v);
                            }}
                          >
                            <Play size={14} fill="currentColor" />
                            {lang === 'ar' ? 'شغّل بالصوت' : 'Play with Sound'}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* DOOR 3: VIDEO & PODCAST PRODUCTION */}
              {openDoor.id === 'podcast' && (
                <div className="portal-items-grid">
                  {podcastVideos.map((v) => (
                    <article key={v.id} className="portal-project-card">
                      <button
                        type="button"
                        className="portal-video-thumb"
                        onClick={() => {
                          soundEngine.playClick();
                          onSelectVideo(v);
                        }}
                      >
                        <img src={v.thumb} alt={v.title} loading="lazy" />
                        <span className="portal-play-circle">
                          <Play size={22} fill="currentColor" />
                        </span>
                      </button>
                      <div className="portal-card-copy">
                        <span className="portal-card-cat">{v.badge}</span>
                        <h4>{v.title}</h4>
                        <p>{v.desc}</p>
                        <div className="portal-card-actions">
                          <button
                            type="button"
                            className="btn-accent btn-sm"
                            onClick={() => {
                              soundEngine.playClick();
                              onSelectVideo(v);
                            }}
                          >
                            <Play size={14} fill="currentColor" />
                            {lang === 'ar' ? 'شاهد الحلقة الآن' : 'Watch Episode'}
                          </button>
                          <a
                            href="https://www.youtube.com/watch?v=AEkcVtQL7Tw"
                            target="_blank"
                            rel="noreferrer"
                            className="btn-outline btn-sm"
                          >
                            YouTube
                            <ArrowUpRight size={14} />
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}

                  <article className="portal-project-card portal-podcast-cta-card">
                    <div className="portal-card-copy">
                      <span className="portal-card-cat">
                        {lang === 'ar' ? 'إنتاج كامل ومونتاج' : 'FULL PRODUCTION'}
                      </span>
                      <h4>
                        {lang === 'ar'
                          ? 'إنتاج ومونتاج حلقات البودكاست والفيديوهات والريلز'
                          : 'Podcast, YouTube & Short-Form Video Production'}
                      </h4>
                      <p>
                        {lang === 'ar'
                          ? 'هندسة صوت احترافية، تقطيع ريلز تشد الانتباه، وتدرج لوني وإخراج مرئي جاهز ليوتيوب وإنستغرام وتيك توك.'
                          : 'Studio audio mastering, scroll-stopping short clips, pacing, and color grading ready for YouTube, Reels, and TikTok.'}
                      </p>
                      <div className="portal-card-actions">
                        <a
                          href={buildWaLink(
                            lang === 'ar'
                              ? 'أهلاً أمير، مهتم بخدمة إنتاج ومونتاج البودكاست والفيديوهات.'
                              : 'Hi Amir, I am interested in your Video & Podcast production service.'
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-accent btn-sm"
                        >
                          <MessageCircle size={14} />
                          {lang === 'ar' ? 'تواصل على واتساب' : 'Discuss on WhatsApp'}
                        </a>
                      </div>
                    </div>
                  </article>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
