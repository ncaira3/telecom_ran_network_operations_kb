import { useState } from 'react';

export interface LearningTrack {
  id: string;
  name: string;
  icon: string;
  color: string;
  tagline: string;
  targetAudience: string;
  estimatedHours: number;
  flowIds: string[];
  milestones: { afterFlowId: string; message: string }[];
}

interface Props {
  tracks: LearningTrack[];
  selectedFlowId: string;
  onSelectFlow: (id: string) => void;
  completedFlows?: Set<string>;
}

export function LearningTracksPanel({ tracks, selectedFlowId, onSelectFlow, completedFlows = new Set() }: Props) {
  const [expandedTrack, setExpandedTrack] = useState<string | null>(null);

  if (expandedTrack) {
    const track = tracks.find(t => t.id === expandedTrack);
    if (!track) return null;
    return <TrackDetail track={track} selectedFlowId={selectedFlowId} onSelectFlow={id => { onSelectFlow(id); }} onBack={() => setExpandedTrack(null)} completedFlows={completedFlows} />;
  }

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0 16px' }}>
      <div style={{ padding: '8px 14px 10px', fontSize: 11, color: '#5a7a95', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
        Choose a learning path
      </div>
      {tracks.map(track => {
        const done = track.flowIds.filter(id => completedFlows.has(id)).length;
        const pct = Math.round((done / track.flowIds.length) * 100);
        return (
          <button
            key={track.id}
            onClick={() => setExpandedTrack(track.id)}
            style={{
              display: 'flex', alignItems: 'flex-start', gap: 12,
              width: '100%', padding: '12px 14px',
              background: 'transparent', border: 'none',
              borderLeft: '3px solid transparent',
              cursor: 'pointer', textAlign: 'left',
              transition: 'background 0.12s',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <div style={{
              width: 38, height: 38, borderRadius: 10, flexShrink: 0,
              background: track.color + '18',
              border: `1.5px solid ${track.color}40`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 15, fontWeight: 700, color: track.color,
            }}>
              {track.name[0]}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#c8daf0', lineHeight: 1.2 }}>{track.name}</div>
              <div style={{ fontSize: 11, color: '#4a6a88', marginTop: 2, lineHeight: 1.4 }}>{track.tagline}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 7 }}>
                {/* Progress bar */}
                <div style={{ flex: 1, height: 3, background: '#162032', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: track.color, borderRadius: 2, transition: 'width 0.3s' }} />
                </div>
                <span style={{ fontSize: 10, color: '#4a7090', flexShrink: 0 }}>
                  {done}/{track.flowIds.length}
                </span>
                <span style={{ fontSize: 10, color: '#4a6a88', flexShrink: 0 }}>
                  {track.estimatedHours}h
                </span>
              </div>
            </div>
            <span style={{ color: '#2a3d54', fontSize: 14, marginTop: 10 }}>›</span>
          </button>
        );
      })}
    </div>
  );
}

// Inline all-flows import to avoid circular dep
import { ALL_FLOWS } from '../data/index';

function TrackDetail({ track, selectedFlowId, onSelectFlow, onBack, completedFlows }: {
  track: LearningTrack;
  selectedFlowId: string;
  onSelectFlow: (id: string) => void;
  onBack: () => void;
  completedFlows: Set<string>;
}) {
  const flows = track.flowIds
    .map(id => ALL_FLOWS.find(f => f.id === id))
    .filter(Boolean) as typeof ALL_FLOWS;

  return (
    <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
      {/* Track header */}
      <div style={{ padding: '10px 14px 12px', borderBottom: '1px solid #162032', flexShrink: 0 }}>
        <button onClick={onBack} style={{
          background: 'transparent', border: 'none', color: '#4a6a88',
          cursor: 'pointer', fontSize: 11, display: 'flex', alignItems: 'center', gap: 4, marginBottom: 10, padding: 0,
        }}>
          ‹ All tracks
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: track.color + '20',
            border: `1.5px solid ${track.color}40`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 700, color: track.color, flexShrink: 0,
          }}>
            {track.name[0]}
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#c8daf0' }}>{track.name}</div>
            <div style={{ fontSize: 10.5, color: '#4a6a88', marginTop: 1 }}>{track.targetAudience}</div>
          </div>
        </div>
        <div style={{
          marginTop: 10, padding: '8px 12px', background: '#0d1829',
          border: '1px solid #1a2d44', borderRadius: 8,
          fontSize: 11, color: '#4a6a88', lineHeight: 1.5,
        }}>
          {track.tagline} · {track.estimatedHours}h estimated · {flows.length} flows
        </div>
      </div>

      {/* Flow list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 0' }}>
        {flows.map((flow, idx) => {
          const isActive = flow.id === selectedFlowId;
          const isDone = completedFlows.has(flow.id);
          const milestone = track.milestones.find(m => m.afterFlowId === flow.id);
          const accentColor = flow.nodes[0]?.color ?? '#60a5fa';
          return (
            <div key={flow.id}>
              <button
                onClick={() => onSelectFlow(flow.id)}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 10,
                  width: '100%', padding: '9px 14px',
                  background: isActive ? accentColor + '12' : 'transparent',
                  border: 'none',
                  borderLeft: isActive ? `3px solid ${accentColor}` : '3px solid transparent',
                  cursor: 'pointer', textAlign: 'left',
                  transition: 'background 0.12s',
                }}
              >
                <div style={{
                  width: 22, height: 22, borderRadius: '50%', flexShrink: 0, marginTop: 1,
                  background: isDone ? '#10b981' : isActive ? accentColor + '30' : '#0d1829',
                  border: `1.5px solid ${isDone ? '#10b981' : isActive ? accentColor : '#1e3048'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: isDone ? 11 : 10, color: isDone ? '#fff' : isActive ? accentColor : '#3a5575',
                  fontWeight: 700,
                }}>
                  {isDone ? '✓' : idx + 1}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: isActive ? 600 : 400, color: isActive ? '#edf4ff' : '#9bbdd8', lineHeight: 1.3 }}>
                    {flow.name}
                  </div>
                  <div style={{ fontSize: 10, color: '#4a6a88', marginTop: 2, fontFamily: 'monospace' }}>
                    {flow.ref} · {flow.messages.length} steps
                  </div>
                </div>
              </button>
              {milestone && (
                <div style={{
                  margin: '4px 14px 8px 14px',
                  padding: '8px 12px',
                  background: '#052e16', border: '1px solid #10b981',
                  borderRadius: 8, fontSize: 11, color: '#6ee7b7', lineHeight: 1.5,
                }}>
                  🏆 {milestone.message}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
