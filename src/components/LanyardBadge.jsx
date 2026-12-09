import { useEffect, useRef, useState } from 'react';
import { MapPin, MessageCircle, RefreshCw, Sparkles } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export default function LanyardBadge({ founderCard, lang = 'en', waHref }) {
  const stageRef = useRef(null);
  const cardWrapRef = useRef(null);
  const strapPathRef = useRef(null);
  const glareRef = useRef(null);

  const [flipped, setFlipped] = useState(false);
  const [dragging, setDragging] = useState(false);

  const physRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rotZ: -2.5,
    vRotZ: 0,
    rotX: 0,
    rotY: 0,
    targetX: 0,
    targetY: 0,
    isDragging: false,
    startPx: 0,
    startPy: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      const p = physRef.current;

      if (!p.isDragging) {
        const t = now * 0.001;
        const idleX = reducedMotion ? 0 : Math.sin(t * 1.15) * 6.5;
        const idleY = reducedMotion ? 0 : Math.cos(t * 0.85) * 2.5;

        const stiffness = 62;
        const damping = 5.4;

        const fx = (idleX - p.x) * stiffness;
        const fy = (idleY - p.y) * stiffness;
        p.vx = (p.vx + fx * dt) * Math.exp(-damping * dt);
        p.vy = (p.vy + fy * dt) * Math.exp(-damping * dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const targetAngle = -p.x * 0.34 - p.vx * 0.022;
        const fAng = (targetAngle - p.rotZ) * 48;
        p.vRotZ = (p.vRotZ + fAng * dt) * Math.exp(-4.6 * dt);
        p.rotZ += p.vRotZ * dt;

        p.rotX += (-p.y * 0.16 - p.rotX) * 0.12;
        p.rotY += (p.x * 0.24 - p.rotY) * 0.12;
      } else {
        p.x += (p.targetX - p.x) * 0.32;
        p.y += (p.targetY - p.y) * 0.32;
        const targetAngle = Math.max(-24, Math.min(24, -p.x * 0.32));
        p.rotZ += (targetAngle - p.rotZ) * 0.24;
        p.rotX += (Math.max(-14, Math.min(14, -p.y * 0.22)) - p.rotX) * 0.22;
        p.rotY += (Math.max(-20, Math.min(20, p.x * 0.32)) - p.rotY) * 0.22;
      }

      if (cardWrapRef.current) {
        cardWrapRef.current.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) rotateZ(${p.rotZ.toFixed(2)}deg) rotateX(${p.rotX.toFixed(2)}deg) rotateY(${p.rotY.toFixed(2)}deg)`;
      }

      if (strapPathRef.current) {
        const endX = 140 + p.x * 0.88;
        const endY = 78 + p.y * 0.85;
        const ctrlX = 140 + p.x * 0.28;
        const ctrlY = 38 + p.y * 0.25;
        strapPathRef.current.setAttribute('d', `M 140 0 Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`);
      }

      if (glareRef.current) {
        const gx = 50 + p.rotY * 2.2;
        const gy = 30 - p.rotX * 2.2;
        glareRef.current.style.background = `radial-gradient(circle at ${gx.toFixed(1)}% ${gy.toFixed(1)}%, rgba(0, 240, 255, 0.26), rgba(255, 255, 255, 0.08) 28%, transparent 62%)`;
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handlePointerDown = (e) => {
    if (e.target.closest('button, a')) return;
    const p = physRef.current;
    p.isDragging = true;
    p.moved = false;
    p.startPx = e.clientX;
    p.startPy = e.clientY;
    p.originX = p.x;
    p.originY = p.y;
    p.targetX = p.x;
    p.targetY = p.y;
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const p = physRef.current;
    if (p.isDragging) {
      const dx = e.clientX - p.startPx;
      const dy = e.clientY - p.startPy;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) p.moved = true;
      const nx = Math.max(-58, Math.min(58, p.originX + dx * 0.65));
      const ny = Math.max(-22, Math.min(44, p.originY + dy * 0.55));
      p.vx = (nx - p.targetX) * 28;
      p.vy = (ny - p.targetY) * 28;
      p.targetX = nx;
      p.targetY = ny;
      return;
    }

    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ry = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    p.rotY = rx * 11;
    p.rotX = -ry * 8;
  };

  const handlePointerUp = () => {
    const p = physRef.current;
    if (!p.isDragging) return;
    p.isDragging = false;
    setDragging(false);
  };

  return (
    <div
      ref={stageRef}
      className={`lanyard-stage ${dragging ? 'is-dragging' : ''}`}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Top Metal Ceiling Anchor & Dynamic Curved Strap */}
      <div className="lanyard-anchor" aria-hidden="true" />
      <svg className="lanyard-strap-svg" viewBox="0 0 280 94" aria-hidden="true">
        <defs>
          <linearGradient id="strapGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#090c12" />
            <stop offset="55%" stopColor="#141a26" />
            <stop offset="100%" stopColor="#00f0ff" stopOpacity="0.72" />
          </linearGradient>
        </defs>
        <path
          ref={strapPathRef}
          d="M 140 0 Q 140 38 140 78"
          fill="none"
          stroke="url(#strapGrad)"
          strokeWidth="15"
          strokeLinecap="round"
        />
      </svg>

      {/* Swinging 3D Studio Pass */}
      <div
        ref={cardWrapRef}
        className="lanyard-card-wrap"
        onPointerDown={handlePointerDown}
        data-cursor={lang === 'ar' ? 'اسحب' : 'DRAG'}
      >
        <div className="lanyard-clip" aria-hidden="true">
          <span className="lanyard-clip-ring" />
          <span className="lanyard-clip-slot" />
        </div>

        <div className={`lanyard-card-inner ${flipped ? 'is-flipped' : ''}`}>
          {/* FRONT FACE */}
          <div className="lanyard-face lanyard-front">
            <div ref={glareRef} className="lanyard-glare" aria-hidden="true" />

            <div className="lanyard-top-bar">
              <span className="lanyard-brand-mark">
                <span className="lanyard-dot" />
                AMIR STUDIO
              </span>
              <span className="lanyard-pass-id">ID // 001</span>
            </div>

            <div className="lanyard-avatar-ring">
              <img
                src="/assets/amir_avatar.webp"
                alt={founderCard.name}
                width="74"
                height="74"
                draggable="false"
              />
              <span className="lanyard-live-dot" aria-hidden="true" />
            </div>

            <div className="lanyard-identity">
              <h2 className="lanyard-name">{founderCard.name}</h2>
              <p className="lanyard-role">{founderCard.badgeRole || founderCard.role}</p>
              <span className="lanyard-loc">
                <MapPin size={11} />
                {founderCard.location}
              </span>
            </div>

            <div className="lanyard-footer">
              <span className="lanyard-drag-hint">
                <Sparkles size={11} />
                {lang === 'ar' ? 'اسحب وحرّك الكارت' : 'Grab & Swing'}
              </span>
              <button
                type="button"
                className="lanyard-flip-btn"
                onClick={() => {
                  soundEngine.playClick();
                  setFlipped((v) => !v);
                }}
                aria-label={lang === 'ar' ? 'اقلب الكارت' : 'Flip studio pass'}
              >
                <RefreshCw size={12} />
              </button>
            </div>
          </div>

          {/* BACK FACE */}
          <div className="lanyard-face lanyard-back">
            <div className="lanyard-top-bar">
              <span className="lanyard-brand-mark">
                <span className="lanyard-dot" />
                VIP ACCESS
              </span>
              <button
                type="button"
                className="lanyard-flip-btn"
                onClick={() => {
                  soundEngine.playClick();
                  setFlipped(false);
                }}
                aria-label={lang === 'ar' ? 'رجوع للأمام' : 'Flip back to front'}
              >
                <RefreshCw size={12} />
              </button>
            </div>

            <p className="lanyard-back-hook">{founderCard.hook}</p>

            <div className="lanyard-barcode" aria-hidden="true">
              {Array.from({ length: 18 }).map((_, i) => (
                <span
                  key={i}
                  style={{ width: i % 3 === 0 ? 3 : i % 2 === 0 ? 2 : 1 }}
                />
              ))}
            </div>

            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="btn-primary lanyard-back-cta"
            >
              <MessageCircle size={14} />
              {founderCard.cta}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
