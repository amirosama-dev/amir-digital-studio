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

export default function SalesEngineSimulator({ data, lang = 'ar' }) {
  const [selectedId, setSelectedId] = useState(data.scenarios[0].id);
  const [activeStep, setActiveStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [completed, setCompleted] = useState(false);

  const timersRef = useRef([]);
  const hasAutoPlayedRef = useRef(false);
  const sectionRef = useRef(null);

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
    const el = sectionRef.current;
    if (!el || hasAutoPlayedRef.current) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAutoPlayedRef.current) {
          hasAutoPlayedRef.current = true;
          runSimulation(data.scenarios[0].id);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => clearTimers(), []);

  const currentStepData = scenario.steps[activeStep] || scenario.steps[0];
  const progressPct = Math.round(((activeStep + 1) / 4) * 100);

  const waUrl = `https://wa.me/201158169323?text=${encodeURIComponent(
    scenario.waText
  )}`;

  return (
    <section id="engine" ref={sectionRef} className="stage-section sales-stage">
      <div className="container stage-frame">
        {/* Slim Top Control Header — leaves center 3D scene completely unobstructed */}
        <div className="sales-stage-top">
          <div className="sales-stage-heading">
            <span className="section-tag">{data.tag}</span>
            <h2 className="stage-title">{data.title}</h2>
          </div>

          <div className="sales-stage-controls">
            <div className="engine-tabs" role="tablist" aria-label={data.title}>
              {data.scenarios.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  role="tab"
                  aria-selected={sc.id === scenario.id}
                  className={`engine-tab ${sc.id === scenario.id ? 'active' : ''}`}
                  onClick={() => {
                    soundEngine.playClick();
                    runSimulation(sc.id);
                  }}
                >
                  <Sparkles size={12} />
                  {sc.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn-primary engine-run-btn"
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
        </div>

        {/* COMPLETELY OPEN MIDDLE 3D WINDOW — viewer watches the 4 3D shapes & energy orb */}
        <div className="stage-3d-window sales-3d-window" aria-hidden="true" />

        {/* Slim Bottom Glass Dock — 4 step pills aligned beneath the 4 3D objects + 1-line live log */}
        <div className="sales-bottom-dock">
          <div className="engine-progress-track" aria-hidden="true">
            <div
              className="engine-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="sales-steps-strip" dir="ltr">
            {scenario.steps.map((step, idx) => {
              const Icon = SHAPE_ICONS[idx] || Sparkles;
              const isCurrent = activeStep === idx;
              const isDone = activeStep > idx || (completed && idx === 3);

              return (
                <button
                  key={idx}
                  type="button"
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  className={`sales-step-pill ${isCurrent ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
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
                  <span className="sales-step-icon">
                    <Icon size={15} />
                  </span>
                  <div className="sales-step-meta">
                    <small>{step.stage}</small>
                    <strong>{step.title}</strong>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="engine-output-bar">
            <div className="engine-output-live">
              <span className={`engine-status-pill ${completed ? 'is-confirmed' : ''}`}>
                <span className="pulse-dot" />
                {completed
                  ? data.confirmedLabel
                  : isRunning
                    ? data.simulatingLabel
                    : data.readyLabel}
              </span>
              <p className="engine-output-text">
                <strong>{currentStepData.metric}:</strong> {currentStepData.log}
              </p>
            </div>

            <div className="engine-output-actions">
              <a
                href={scenario.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost engine-action-btn"
              >
                {data.demoBtn}
                <ArrowUpRight size={14} />
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary engine-action-btn"
              >
                <MessageCircle size={14} />
                {data.ctaBtn}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
