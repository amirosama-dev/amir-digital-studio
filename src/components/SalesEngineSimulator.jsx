import { useEffect, useRef, useState } from 'react';
import {
  Play,
  RotateCcw,
  Film,
  Globe,
  Bot,
  CheckCircle2,
  ArrowUpRight,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import Magnetic from './Magnetic';
import ScrambleText from './ScrambleText';
import { soundEngine } from '../utils/soundEngine';

const STEP_ICONS = [Film, Globe, Bot, CheckCircle2];

export default function SalesEngineSimulator({ data, lang = 'en' }) {
  const [selectedId, setSelectedId] = useState(data.scenarios[0].id);
  const [activeStep, setActiveStep] = useState(-1);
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

  const trigger3DPulse = () => {
    window.dispatchEvent(new CustomEvent('amir:engine-pulse'));
  };

  const runSimulation = (scenarioId = selectedId) => {
    clearTimers();
    setSelectedId(scenarioId);
    setIsRunning(true);
    setCompleted(false);
    setActiveStep(0);
    trigger3DPulse();

    [1, 2, 3].forEach((stepIdx) => {
      const id = setTimeout(() => {
        setActiveStep(stepIdx);
        trigger3DPulse();
        if (stepIdx === 3) {
          setIsRunning(false);
          setCompleted(true);
        }
      }, stepIdx * 1050);
      timersRef.current.push(id);
    });
  };

  // Auto-run once cleanly when visitor scrolls into the simulator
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
      { threshold: 0.28 }
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => clearTimers(), []);

  const progressPct =
    activeStep < 0 ? 0 : Math.min(100, Math.round(((activeStep + 1) / 4) * 100));

  const currentStepData =
    activeStep >= 0 ? scenario.steps[activeStep] : scenario.steps[0];

  const waUrl = `https://wa.me/201158169323?text=${encodeURIComponent(
    scenario.waText
  )}`;

  return (
    <section id="engine" ref={sectionRef} className="engine-section">
      <div className="container">
        <div className="section-head reveal-up">
          <div>
            <span className="section-tag">{data.tag}</span>
            <h2 className="section-title">
              <ScrambleText text={data.title} />
            </h2>
          </div>
          <p className="section-desc">{data.desc}</p>
        </div>

        <div className="engine-console reveal-up">
          {/* Top Scenario Tabs + Run Control */}
          <div className="engine-toolbar">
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
                  <Sparkles size={13} />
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
              {completed ? <RotateCcw size={15} /> : <Play size={15} fill="currentColor" />}
              {isRunning
                ? data.runningBtn
                : completed
                  ? data.replayBtn
                  : data.runBtn}
            </button>
          </div>

          {/* Live Telemetry Progress Track */}
          <div className="engine-progress-track" aria-hidden="true">
            <div
              className="engine-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* 4 Connected Glowing Pipeline Nodes */}
          <div className="engine-nodes-grid">
            {scenario.steps.map((step, idx) => {
              const Icon = STEP_ICONS[idx] || Sparkles;
              const isDone = activeStep > idx || (completed && idx === 3);
              const isActive = activeStep === idx && !completed;
              const isLit = activeStep >= idx;

              return (
                <button
                  key={idx}
                  type="button"
                  className={`engine-node ${isLit ? 'is-lit' : ''} ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                  onClick={() => {
                    soundEngine.playClick();
                    clearTimers();
                    setIsRunning(false);
                    setCompleted(idx === 3);
                    setActiveStep(idx);
                    trigger3DPulse();
                  }}
                >
                  <div className="engine-node-head">
                    <span className="engine-node-icon">
                      <Icon size={18} />
                    </span>
                    <span className="engine-node-num">0{idx + 1}</span>
                  </div>

                  <span className="engine-node-kicker">{step.stage}</span>
                  <h3 className="engine-node-title">{step.title}</h3>
                  <p className="engine-node-detail">{step.detail}</p>

                  {step.metric && (
                    <span className="engine-node-metric">{step.metric}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Live Output & Conversion Bar */}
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
                <strong>{currentStepData.stage}:</strong> {currentStepData.log}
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
                <ArrowUpRight size={15} />
              </a>
              <Magnetic strength={0.2}>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary engine-action-btn"
                >
                  <MessageCircle size={15} />
                  {data.ctaBtn}
                </a>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
