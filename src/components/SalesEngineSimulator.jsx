import { useEffect, useRef, useState } from 'react';
import {
  Play,
  RotateCcw,
  Gem,
  Laptop,
  Clapperboard,
  Bot,
  ArrowUpRight,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const SHAPE_ICONS = [Gem, Laptop, Clapperboard, Bot];

export default function SalesEngineSimulator({ data, lang = 'ar', active = false }) {
  const [selectedId, setSelectedId] = useState(data.scenarios[0].id);
  const [activeStep, setActiveStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [completed, setCompleted] = useState(false);

  const timersRef = useRef([]);
  const hasAutoPlayedRef = useRef(false);

  const scenario =
    data.scenarios.find((s) => s.id === selectedId) || data.scenarios[0];

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  const emit3DStage = (step, isDone = false) => {
    window.dispatchEvent(
      new CustomEvent('amir:sales-stage', {
        detail: { step, completed: isDone },
      })
    );
  };

  const runSimulation = (scenarioId = selectedId) => {
    clearTimers();
    setSelectedId(scenarioId);
    setIsRunning(true);
    setCompleted(false);
    setActiveStep(0);
    emit3DStage(0, false);

    [1, 2, 3].forEach((stepIdx) => {
      const id = setTimeout(() => {
        const doneNow = stepIdx === 3;
        setActiveStep(stepIdx);
        emit3DStage(stepIdx, doneNow);
        if (doneNow) {
          setIsRunning(false);
          setCompleted(true);
        }
      }, stepIdx * 1150);
      timersRef.current.push(id);
    });
  };

  useEffect(() => {
    if (active && !hasAutoPlayedRef.current) {
      hasAutoPlayedRef.current = true;
      runSimulation(data.scenarios[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(() => () => clearTimers(), []);

  const currentStepData = scenario.steps[activeStep] || scenario.steps[0];
  const progressPct = Math.round(((activeStep + 1) / 4) * 100);
  const waUrl = `https://wa.me/201158169323?text=${encodeURIComponent(
    scenario.waText
  )}`;

  return (
    <div className="chapter-panel panel-enter sales-split-panel">
      {/* Side Control Card (Right in AR, Left in EN) — Opposite 55% stays 100% open for 3D Diorama */}
      <div className="sales-glass-card">
        <div className="sales-card-head">
          <span className="chapter-tag">{data.tag}</span>
          <h2 className="chapter-h2">{data.title}</h2>
          <p className="chapter-lead">{data.desc}</p>
        </div>

        {/* Niche Pills + Run Button */}
        <div className="sales-controls-row">
          <div className="sales-tabs" role="tablist" aria-label={data.title}>
            {data.scenarios.map((sc) => (
              <button
                key={sc.id}
                type="button"
                role="tab"
                aria-selected={sc.id === scenario.id}
                className={`pill-tab ${sc.id === scenario.id ? 'active' : ''}`}
                onClick={() => {
                  soundEngine.playClick();
                  runSimulation(sc.id);
                }}
              >
                {sc.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn-accent btn-sm"
            onClick={() => {
              soundEngine.playClick();
              runSimulation(scenario.id);
            }}
          >
            {completed ? (
              <RotateCcw size={14} />
            ) : (
              <Play size={14} fill="currentColor" />
            )}
            {isRunning
              ? data.runningBtn
              : completed
                ? data.replayBtn
                : data.runBtn}
          </button>
        </div>

        {/* Progress Bar */}
        <div className="sales-progress" aria-hidden="true">
          <span style={{ width: `${progressPct}%` }} />
        </div>

        {/* 4 Interactive Stage Buttons */}
        <div className="sales-steps-grid">
          {scenario.steps.map((step, idx) => {
            const Icon = SHAPE_ICONS[idx] || Sparkles;
            const isCurrent = activeStep === idx;
            const isDone = activeStep > idx || (completed && idx === 3);

            return (
              <button
                key={idx}
                type="button"
                className={`step-chip ${isCurrent ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                onClick={() => {
                  soundEngine.playClick();
                  clearTimers();
                  setIsRunning(false);
                  const doneNow = idx === 3;
                  setCompleted(doneNow);
                  setActiveStep(idx);
                  emit3DStage(idx, doneNow);
                }}
              >
                <span className="step-chip-icon">
                  <Icon size={15} />
                </span>
                <div className="step-chip-text">
                  <small>{step.stage}</small>
                  <strong>{step.title}</strong>
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Telemetry Narrative + CTAs */}
        <div className="sales-live-box">
          <div className="sales-live-status">
            <span className={`live-dot ${completed ? 'is-green' : ''}`} />
            <strong>
              {completed
                ? data.confirmedLabel
                : isRunning
                  ? data.simulatingLabel
                  : data.readyLabel}
            </strong>
            <span className="live-metric">{currentStepData.metric}</span>
          </div>
          <p className="sales-live-log">{currentStepData.log}</p>
        </div>

        <div className="sales-cta-row">
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-accent btn-sm"
          >
            <MessageCircle size={14} />
            {data.ctaBtn}
          </a>
          <a
            href={scenario.demoUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-outline btn-sm"
          >
            {data.demoBtn}
            <ArrowUpRight size={14} />
          </a>
        </div>
      </div>

      {/* Completely Open 3D Diorama Window on Opposite Side */}
      <div className="sales-3d-spacer" aria-hidden="true" />
    </div>
  );
}
