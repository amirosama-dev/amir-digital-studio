import { RotateCcw } from 'lucide-react';

export default function StudioHUD({
  scrollPctRef,
  stationLabelRef,
  onReplayIntro,
}) {
  return (
    <div className="studio-hud" role="region" aria-label="Studio Controls">
      <span className="hud-station" ref={stationLabelRef}>
        01 // CORE
      </span>

      <span className="hud-divider" />

      <span className="hud-scroll" ref={scrollPctRef}>
        00%
      </span>

      <span className="hud-divider" />

      <button
        className="hud-icon-btn"
        onClick={onReplayIntro}
        title="Replay 3D Intro"
        aria-label="Replay 3D Intro"
      >
        <RotateCcw size={14} />
      </button>
    </div>
  );
}
