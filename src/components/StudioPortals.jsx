import { useEffect, useState } from 'react';
import {
  Globe,
  QrCode,
  Film,
  Mic,
  ArrowUpRight,
  Play,
  X,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const DOOR_ICONS = {
  websites: Globe,
  qr: QrCode,
  motion: Film,
  podcast: Mic,
};

export default function StudioPortals({
  portalsData,
  projects,
  videos,
  lang = 'ar',
  onSelectVideo,
  onPortalModalChange,
}) {
  const [openDoorId, setOpenDoorId] = useState(null);
  const [hoveredDoorId, setHoveredDoorId] = useState(null);

  const openDoor = portalsData.doors.find((d) => d.id === openDoorId) || null;

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('amir:door-hover', { detail: { id: hoveredDoorId } })
    );
  }, [hoveredDoorId]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('amir:door-open', { detail: { id: openDoorId } })
    );
    onPortalModalChange?.(Boolean(openDoorId));
  }, [openDoorId, onPortalModalChange]);

  useEffect(() => {
    if (!openDoorId) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenDoorId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openDoorId]);

  const buildWaLink = (text) =>
    `https://wa.me/201158169323?text=${encodeURIComponent(text)}`;

  const websiteProjects = projects.filter((p) => p.id !== 'genco-qr');
  const qrProjects = projects.filter((p) => p.id === 'genco-qr');
  const qrVideos = videos.filter((v) => v.id === 'bouchee-qr-ad');
  const motionVideos = videos.filter((v) => v.id !== 'podcast-ep1');
  const podcastVideos = videos.filter((v) => v.id === 'podcast-ep1');

  return (
    <>
      <section id="portals" className="stage-section portals-stage">
        <div className="container stage-frame">
          {/* Top Minimal Floating Title */}
          <div className="stage-top-bar">
            <span className="section-tag">{portalsData.tag}</span>
            <h2 className="stage-title">{portalsData.title}</h2>
            <p className="stage-sub">{portalsData.desc}</p>
          </div>

          {/* Open Unobstructed 3D Portal Viewport — click hotspots align with 3D doors */}
          <div className="stage-3d-window portals-window" aria-hidden="true">
            <div className="portals-hint-pill">
              <Sparkles size={13} />
              <span>{portalsData.hint}</span>
            </div>
          </div>

          {/* Bottom 4 Interactive Portal Triggers aligned directly under the 4 3D Doors */}
          <div className="portals-dock" dir="ltr">
            {portalsData.doors.map((door, idx) => {
              const Icon = DOOR_ICONS[door.id] || Globe;
              const isHovered = hoveredDoorId === door.id;
              return (
                <button
                  key={door.id}
                  type="button"
                  className={`portal-trigger ${isHovered ? 'is-hovered' : ''}`}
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
                  onFocus={() => setHoveredDoorId(door.id)}
                  onBlur={() => setHoveredDoorId(null)}
                  onClick={() => {
                    soundEngine.playClick();
                    setOpenDoorId(door.id);
                  }}
                  data-cursor={lang === 'ar' ? 'ادخل ↗' : 'ENTER ↗'}
                >
                  <div className="portal-trigger-head">
                    <span className="portal-trigger-icon">
                      <Icon size={18} />
                    </span>
                    <span className="portal-trigger-num">0{idx + 1}</span>
                  </div>
                  <h3 className="portal-trigger-title">{door.title}</h3>
                  <p className="portal-trigger-sub">{door.subtitle}</p>
                  <span className="portal-trigger-cta">
                    {portalsData.enterBtn}
                    <ArrowUpRight size={14} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Luxury Portal Showcase Drawer / Modal when entering any of the 4 Doors */}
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
              {/* DOOR 1: WEBSITES & STORES */}
              {openDoor.id === 'websites' && (
                <div className="portal-items-grid">
                  {websiteProjects.map((p) => (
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
                            className="btn-primary portal-sm-btn"
                          >
                            {lang === 'ar' ? 'افتح الموقع لايف' : 'Open Live Site'}
                            <ArrowUpRight size={14} />
                          </a>
                          <a
                            href={buildWaLink(
                              lang === 'ar'
                                ? `أهلاً أمير، شفت مشروع ${p.name} جوه باب المواقع وعايز زيه لبراند/مشروعي.`
                                : `Hi Amir, I saw ${p.name} in your Websites portal and want something similar for my brand.`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-ghost portal-sm-btn"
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

              {/* DOOR 2: INTERACTIVE QR MENUS */}
              {openDoor.id === 'qr' && (
                <div className="portal-items-grid">
                  {qrProjects.map((p) => (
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
                            className="btn-primary portal-sm-btn"
                          >
                            {lang === 'ar' ? 'جرّب المينيو لايف' : 'Test QR Menu Live'}
                            <ArrowUpRight size={14} />
                          </a>
                          <a
                            href={buildWaLink(
                              lang === 'ar'
                                ? 'أهلاً أمير، عايز أعمل مينيو QR تفاعلي بدون PDF للكافيه/المطعم بتاعي.'
                                : 'Hi Amir, I want an interactive Zero-PDF QR menu for my café/restaurant.'
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-ghost portal-sm-btn"
                          >
                            <MessageCircle size={14} />
                            {lang === 'ar' ? 'اطلب لمشروعك' : 'Order for Café'}
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}

                  {qrVideos.map((v) => (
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
                            className="btn-primary portal-sm-btn"
                            onClick={() => {
                              soundEngine.playClick();
                              onSelectVideo(v);
                            }}
                          >
                            <Play size={14} fill="currentColor" />
                            {lang === 'ar' ? 'شاهد الإعلان بالصوت' : 'Watch Ad'}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* DOOR 3: MOTION COMMERCIALS & SHOWREEL */}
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
                            className="btn-primary portal-sm-btn"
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

              {/* DOOR 4: VIDEO & PODCAST PRODUCTION */}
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
                            className="btn-primary portal-sm-btn"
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
                            className="btn-ghost portal-sm-btn"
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
                          ? 'إنتاج ومونتاج حلقات البودكاست والفيديوهات الطويلة والريلز'
                          : 'Podcast, YouTube & Viral Short-Form Video Production'}
                      </h4>
                      <p>
                        {lang === 'ar'
                          ? 'هندسة صوت احترافية، تقطيع ريلز تشد الانتباه، وتدرج لوني وإخراج مرئي جاهز ليوتيوب وإنستغرام وتيك توك.'
                          : 'Studio audio mastering, scroll-stopping short clips, pacing, and color grading built for YouTube, Reels, and TikTok.'}
                      </p>
                      <div className="portal-card-actions">
                        <a
                          href={buildWaLink(
                            lang === 'ar'
                              ? 'أهلاً أمير، مهتم بخدمة إنتاج ومونتاج البودكاست والفيديوهات لقناتي/براندى.'
                              : 'Hi Amir, I am interested in your Video & Podcast production services.'
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-primary portal-sm-btn"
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
