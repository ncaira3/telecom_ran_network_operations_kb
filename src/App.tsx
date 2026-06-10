import { useState, useEffect, useRef, useCallback } from 'react';
import { FlowMessage } from './types';
import { ALL_FLOWS } from './data/index';
import { SequenceDiagram } from './components/SequenceDiagram';
import { MessageDetail } from './components/MessageDetail';
import { FlowSidebar } from './components/FlowSidebar';
import { AiChat } from './components/AiChat';
import { ConceptCard, NodeConcept } from './components/ConceptCard';
import { LearningTrack } from './components/LearningTracksPanel';
import { RanOpsView } from './components/ran/RanOpsView';
import { IconFlows, IconRan, IconAI, IconLearn } from './components/Icons';

type AppMode = 'flows' | 'ran-ops';

const PLAY_INTERVAL_MS = 900;

// Tutorial data loaded lazily — app works without it, features light up when available
let _conceptMap: Record<string, NodeConcept> = {};
let _tracks: LearningTrack[] = [];
(async () => {
  try { const m = await import('./data/concepts'); _conceptMap = (m as {CONCEPT_BY_LABEL?: Record<string,NodeConcept>}).CONCEPT_BY_LABEL ?? {}; } catch {}
  try { const m = await import('./data/learningTracks'); _tracks = (m as {LEARNING_TRACKS?: LearningTrack[]}).LEARNING_TRACKS ?? []; } catch {}
})();

export default function App() {
  const [selectedFlowId, setSelectedFlowId] = useState('nr-registration');
  const flow = ALL_FLOWS.find(f => f.id === selectedFlowId) ?? ALL_FLOWS[0];
  const TOTAL = flow.messages.length;

  const [activeStep, setActiveStep] = useState(TOTAL);
  const [selectedMessage, setSelectedMessage] = useState<FlowMessage | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // App mode
  const [appMode, setAppMode] = useState<AppMode>('flows');

  // Tutorial state
  const [learnMode, setLearnMode] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [conceptNode, setConceptNode] = useState<{ label: string; color: string } | null>(null);
  const [completedFlows, setCompletedFlows] = useState<Set<string>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem('completedFlows') ?? '[]')); } catch { return new Set(); }
  });
  // Concept map and tracks live in module-level vars (async loaded above)
  const [, forceUpdate] = useState(0);
  useEffect(() => { setTimeout(() => forceUpdate(n => n + 1), 500); }, []);
  const conceptMap = _conceptMap;
  const learningTracks = _tracks;

  const stopPlay = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  // Reset state when flow changes
  useEffect(() => {
    stopPlay();
    setSelectedMessage(null);
    setActiveStep(ALL_FLOWS.find(f => f.id === selectedFlowId)?.messages.length ?? 0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFlowId]);

  const startPlay = useCallback(() => {
    if (activeStep >= TOTAL) {
      setActiveStep(0);
    }
    setIsPlaying(true);
  }, [activeStep, TOTAL]);

  useEffect(() => {
    if (!isPlaying) return;
    intervalRef.current = setInterval(() => {
      setActiveStep(prev => {
        if (prev >= TOTAL) {
          stopPlay();
          return prev;
        }
        return prev + 1;
      });
    }, PLAY_INTERVAL_MS);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, stopPlay, TOTAL]);

  const handleSelectFlow = (id: string) => {
    setSelectedFlowId(id);
  };

  // Mark current flow as completed when viewing all steps
  useEffect(() => {
    if (activeStep >= TOTAL && TOTAL > 0) {
      setCompletedFlows(prev => {
        if (prev.has(flow.id)) return prev;
        const next = new Set(prev);
        next.add(flow.id);
        localStorage.setItem('completedFlows', JSON.stringify([...next]));
        return next;
      });
    }
  }, [activeStep, TOTAL, flow.id]);

  const handleStepBack = () => {
    stopPlay();
    setActiveStep(prev => Math.max(0, prev - 1));
  };

  const handleStepForward = () => {
    stopPlay();
    setActiveStep(prev => Math.min(TOTAL, prev + 1));
  };

  const handleReset = () => {
    stopPlay();
    setActiveStep(0);
    setSelectedMessage(null);
  };

  const handleShowAll = () => {
    stopPlay();
    setActiveStep(TOTAL);
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      stopPlay();
    } else {
      startPlay();
    }
  };

  const handleSelectMessage = (msg: FlowMessage | null) => {
    setSelectedMessage(msg);
    if (msg) {
      stopPlay();
      setActiveStep(prev => Math.max(prev, msg.step));
    }
  };

  const currentMsg = activeStep > 0 && activeStep <= TOTAL
    ? flow.messages[activeStep - 1]
    : null;

  const selectedConcept = conceptNode ? (conceptMap[conceptNode.label] ?? null) : null;

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      width: '100vw', height: '100vh',
      overflow: 'hidden', position: 'relative',
    }}>

      {/* ── Global mode toggle bar ─────────────────────── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        padding: '6px 20px', background: '#040b14',
        borderBottom: '1px solid #0f1929', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', background: '#0a1525', border: '1px solid #162032', borderRadius: 9, padding: 3, gap: 2 }}>
          {([
            ['flows', 'Call Flows', IconFlows] as const,
            ['ran-ops', 'RAN Operations', IconRan] as const,
          ] as [AppMode, string, typeof IconFlows][]).map(([mode, label, Icon]) => (
            <button
              key={mode}
              onClick={() => setAppMode(mode)}
              style={{
                padding: '5px 16px', fontSize: 11.5, fontWeight: 600, borderRadius: 6,
                background: appMode === mode ? (mode === 'flows' ? '#1e3a5e' : '#052e16') : 'transparent',
                border: `1px solid ${appMode === mode ? (mode === 'flows' ? '#3b82f6' : '#34d399') : 'transparent'}`,
                color: appMode === mode ? (mode === 'flows' ? '#60a5fa' : '#34d399') : '#4a6a88',
                cursor: 'pointer', transition: 'all 0.15s',
                display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              <Icon size={14} color="currentColor" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Content row ───────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'row', overflow: 'hidden', minHeight: 0 }}>
        {appMode === 'flows' ? (
          <>
            {/* Left sidebar */}
            <FlowSidebar
              selectedFlowId={selectedFlowId}
              onSelectFlow={handleSelectFlow}
              learningTracks={learningTracks}
              completedFlows={completedFlows}
            />

            {/* Right main area */}
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', minWidth: 0 }}>
              {/* Top header */}
              <div style={{
                padding: '16px 20px',
                background: '#080f1c',
                borderBottom: '1px solid #131f30',
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                flexShrink: 0,
              }}>
                {/* Title block */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 2 }}>
                    <div style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: '#a78bfa',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                      background: '#1a0e38',
                      border: '1px solid #2e1e5a',
                      borderRadius: 4,
                      padding: '1px 7px',
                    }}>
                      3GPP · {flow.ref}
                    </div>
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: '#e2e8f0', lineHeight: 1.2 }}>
                    {flow.name}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#4a6a88', marginTop: 2 }}>
                    {flow.description}
                  </div>
                </div>

                {/* Step counter */}
                <div style={{ textAlign: 'center', flexShrink: 0 }}>
                  <div style={{ fontSize: 24, fontWeight: 800, color: activeStep === 0 ? '#263a54' : '#60a5fa', lineHeight: 1 }}>
                    {activeStep}
                    <span style={{ fontSize: 14, color: '#4a6a88', fontWeight: 400 }}> / {TOTAL}</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#4a6a88', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 2 }}>
                    {activeStep === 0 ? 'reset' : activeStep === TOTAL ? 'complete' : 'steps shown'}
                  </div>
                </div>

                {/* Playback controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  <CtrlBtn onClick={handleReset} title="Reset" disabled={activeStep === 0 && !isPlaying}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="1 4 1 10 7 10" />
                      <path d="M3.51 15a9 9 0 1 0 .49-3.75" />
                    </svg>
                  </CtrlBtn>
                  <CtrlBtn onClick={handleStepBack} title="Step back" disabled={activeStep === 0}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="19 20 9 12 19 4 19 20" />
                      <line x1="5" y1="19" x2="5" y2="5" />
                    </svg>
                  </CtrlBtn>
                  <button
                    onClick={handlePlayPause}
                    style={{
                      background: isPlaying ? '#7c3aed' : '#3b82f6',
                      border: 'none',
                      borderRadius: 8,
                      padding: '8px 18px',
                      color: '#fff',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      transition: 'background 0.15s',
                      minHeight: 36,
                    }}
                  >
                    {isPlaying ? (
                      <>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                          <rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" />
                        </svg>
                        Pause
                      </>
                    ) : (
                      <>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                          <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                        {activeStep >= TOTAL ? 'Replay' : 'Play'}
                      </>
                    )}
                  </button>
                  <CtrlBtn onClick={handleStepForward} title="Step forward" disabled={activeStep >= TOTAL}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="5 4 15 12 5 20 5 4" />
                      <line x1="19" y1="5" x2="19" y2="19" />
                    </svg>
                  </CtrlBtn>
                  <CtrlBtn onClick={handleShowAll} title="Show all" disabled={activeStep >= TOTAL}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="13 17 18 12 13 7" />
                      <polyline points="6 17 11 12 6 7" />
                    </svg>
                  </CtrlBtn>

                  {/* Divider */}
                  <div style={{ width: 1, height: 24, background: '#162032', margin: '0 4px' }} />

                  {/* Learn Mode toggle */}
                  <button
                    onClick={() => setLearnMode(v => !v)}
                    title={learnMode ? 'Exit Learn Mode' : 'Enter Learn Mode — click nodes for explanations'}
                    style={{
                      background: learnMode ? '#7c3aed' : '#0d1829',
                      border: `1px solid ${learnMode ? '#7c3aed' : '#1d2d44'}`,
                      borderRadius: 7, padding: '8px 11px', cursor: 'pointer',
                      fontSize: 11.5, fontWeight: 600,
                      color: learnMode ? '#fff' : '#4a6a88',
                      display: 'flex', alignItems: 'center', gap: 5,
                      transition: 'all 0.15s', minWidth: 36, minHeight: 36,
                    }}
                  >
                    <IconLearn size={14} color="currentColor" />
                    {learnMode ? 'Learning' : 'Learn'}
                  </button>

                  {/* AI Chat button */}
                  <button
                    onClick={() => setAiOpen(v => !v)}
                    title="Open AI Tutor"
                    style={{
                      background: aiOpen ? '#1e3a5e' : '#0d1829',
                      border: `1px solid ${aiOpen ? '#3b82f6' : '#1d2d44'}`,
                      borderRadius: 7, padding: '8px 11px', cursor: 'pointer',
                      fontSize: 11.5, fontWeight: 600,
                      color: aiOpen ? '#60a5fa' : '#4a6a88',
                      display: 'flex', alignItems: 'center', gap: 5,
                      transition: 'all 0.15s', minWidth: 36, minHeight: 36,
                    }}
                  >
                    <IconAI size={14} color="currentColor" />
                    Ask AI
                  </button>
                </div>
              </div>

              {/* Phase legend bar */}
              <div style={{
                display: 'flex',
                gap: 0,
                background: '#080f1c',
                borderBottom: '1px solid #131f30',
                padding: '8px 20px',
                flexShrink: 0,
                flexWrap: 'wrap',
                rowGap: 4,
              }}>
                {flow.phases.map(phase => {
                  const active = activeStep >= phase.startStep;
                  return (
                    <div key={phase.id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      marginRight: 18,
                      opacity: active ? 1 : 0.3,
                      transition: 'opacity 0.3s',
                    }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: phase.color }} />
                      <span style={{ fontSize: 10.5, color: phase.color, fontWeight: 600 }}>{phase.label}</span>
                      <span style={{ fontSize: 9.5, color: '#4a6a88' }}>
                        {phase.startStep}–{phase.endStep}
                      </span>
                    </div>
                  );
                })}

                {/* Current step info */}
                {currentMsg && (
                  <div style={{
                    marginLeft: 'auto',
                    fontSize: 11,
                    color: currentMsg.color,
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}>
                    <span style={{ color: '#4a6a88' }}>►</span>
                    {currentMsg.label}
                    <span style={{
                      fontSize: 9,
                      background: currentMsg.color + '20',
                      border: `1px solid ${currentMsg.color}40`,
                      borderRadius: 3,
                      padding: '1px 5px',
                      color: currentMsg.color,
                      fontFamily: 'monospace',
                    }}>
                      [{currentMsg.interface}]
                    </span>
                  </div>
                )}
              </div>

              {/* Main content area */}
              <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                <SequenceDiagram
                  flow={flow}
                  selectedStep={selectedMessage?.step ?? null}
                  activeStep={activeStep}
                  onSelectMessage={handleSelectMessage}
                  learnMode={learnMode}
                  onNodeClick={(label, color) => setConceptNode({ label, color })}
                />
                {selectedMessage && !aiOpen && (
                  <MessageDetail
                    message={selectedMessage}
                    flow={flow}
                    onClose={() => setSelectedMessage(null)}
                  />
                )}
                {aiOpen && (
                  <AiChat
                    flow={flow}
                    activeStep={activeStep}
                    selectedMessage={selectedMessage}
                    onClose={() => setAiOpen(false)}
                  />
                )}
              </div>
            </div>
          </>
        ) : (
          <RanOpsView />
        )}
      </div>

      {/* Concept Card overlay — fixed, outside content row */}
      {selectedConcept && (
        <ConceptCard
          concept={selectedConcept}
          accentColor={conceptNode?.color}
          onClose={() => setConceptNode(null)}
        />
      )}
    </div>
  );
}

interface CtrlBtnProps {
  onClick: () => void;
  title: string;
  disabled?: boolean;
  children: React.ReactNode;
}

function CtrlBtn({ onClick, title, disabled, children }: CtrlBtnProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      style={{
        background: '#0d1829',
        border: '1px solid #1d2d44',
        borderRadius: 7,
        padding: '8px 9px',
        color: disabled ? '#1d2d44' : '#60a5fa',
        cursor: disabled ? 'default' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'border-color 0.15s, color 0.15s',
        minWidth: 36,
        minHeight: 36,
      }}
    >
      {children}
    </button>
  );
}
