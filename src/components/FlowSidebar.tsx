import { useState } from 'react';
import { CallFlow } from '../types';
import { FLOW_GROUPS, ALL_FLOWS } from '../data/index';
import { LearningTracksPanel, LearningTrack } from './LearningTracksPanel';
import { IconFlowList, IconTracks } from './Icons';

interface Props {
  selectedFlowId: string;
  onSelectFlow: (flowId: string) => void;
  learningTracks?: LearningTrack[];
  completedFlows?: Set<string>;
}

export function FlowSidebar({ selectedFlowId, onSelectFlow, learningTracks = [], completedFlows = new Set() }: Props) {
  const [searchTerm, setSearchTerm] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<'flows' | 'tracks'>('flows');

  const lowerSearch = searchTerm.toLowerCase();
  const isSearching = lowerSearch.length > 0;

  const filteredGroups = FLOW_GROUPS.map(group => ({
    ...group,
    flows: group.flows.filter(f =>
      f.name.toLowerCase().includes(lowerSearch) ||
      f.ref.toLowerCase().includes(lowerSearch)
    ),
  })).filter(group => group.flows.length > 0);

  const toggleCollapse = (cat: string) => {
    setCollapsed(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  return (
    <div style={{
      width: 288,
      flexShrink: 0,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: '#07101e',
      borderRight: '1px solid #162032',
      overflow: 'hidden',
    }}>

      {/* ── Header ─────────────────────────────────────── */}
      <div style={{ flexShrink: 0, background: '#080f1c', borderBottom: '1px solid #162032' }}>
        {/* Title */}
        <div style={{ height: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px' }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#7eb8e8', textTransform: 'uppercase', letterSpacing: '0.14em' }}>
            5G Academy
          </span>
          <span style={{ fontSize: 10.5, fontWeight: 700, color: '#60a5fa', background: '#0f1e35', border: '1px solid #1e3550', borderRadius: 10, padding: '2px 8px', lineHeight: 1.6 }}>
            {ALL_FLOWS.length}
          </span>
        </div>
        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, padding: '0 10px 10px' }}>
          {(['flows', 'tracks'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                flex: 1, padding: '5px 0', fontSize: 11, fontWeight: 600,
                color: activeTab === tab ? '#60a5fa' : '#3a5575',
                background: activeTab === tab ? '#0d1829' : 'transparent',
                border: `1px solid ${activeTab === tab ? '#1e3048' : 'transparent'}`,
                borderRadius: 6, cursor: 'pointer',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, justifyContent: 'center' }}>
                {tab === 'flows' ? <IconFlowList size={13} color="currentColor" /> : <IconTracks size={13} color="currentColor" />}
                {tab === 'flows' ? 'Flows' : 'Tracks'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Tracks tab ─────────────────────────────────── */}
      {activeTab === 'tracks' && (
        <LearningTracksPanel
          tracks={learningTracks}
          selectedFlowId={selectedFlowId}
          onSelectFlow={id => { onSelectFlow(id); setActiveTab('flows'); }}
          completedFlows={completedFlows}
        />
      )}

      {/* ── Flows tab ──────────────────────────────────── */}
      {activeTab === 'flows' && <>
        {/* Search */}
        <div style={{ padding: '8px 10px', flexShrink: 0, borderBottom: '1px solid #162032' }}>
          <input
            type="text"
            placeholder="Search flows or spec…"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{
              width: '100%', height: 32,
              background: '#0d1829', border: '1px solid #1e3048',
              borderRadius: 6, color: '#c8daf0', fontSize: 12, padding: '0 10px',
              outline: 'none', boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Flow list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '4px 0 8px' }}>
          {filteredGroups.map((group, gi) => {
            const isCollapsed = !isSearching && !!collapsed[group.category];
            return (
              <div key={group.category}>
                <button
                  onClick={() => !isSearching && toggleCollapse(group.category)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 7,
                    width: '100%', padding: gi === 0 ? '8px 14px 5px' : '14px 14px 5px',
                    background: 'transparent', border: 'none',
                    cursor: isSearching ? 'default' : 'pointer', textAlign: 'left',
                  }}
                >
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#6a9cc0', textTransform: 'uppercase', letterSpacing: '0.11em', whiteSpace: 'nowrap' }}>
                    {group.category}
                  </span>
                  <span style={{ fontSize: 10, color: '#4a6a88', fontWeight: 600, marginLeft: 2 }}>
                    {group.flows.length}
                  </span>
                  <div style={{ flex: 1, height: 1, background: '#162032' }} />
                  {!isSearching && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#4a6a88" strokeWidth="2.5" strokeLinecap="round"
                      style={{ flexShrink: 0, transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)', transition: 'transform 0.18s' }}
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  )}
                </button>
                {!isCollapsed && group.flows.map((flow: CallFlow) => (
                  <FlowRow
                    key={flow.id}
                    flow={flow}
                    isActive={flow.id === selectedFlowId}
                    accentColor={flow.nodes[0]?.color ?? '#60a5fa'}
                    onSelect={onSelectFlow}
                    isDone={completedFlows.has(flow.id)}
                  />
                ))}
              </div>
            );
          })}
          {filteredGroups.length === 0 && (
            <div style={{ padding: '28px 16px', textAlign: 'center', fontSize: 12, color: '#4a6a88' }}>
              No flows match "{searchTerm}"
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ borderTop: '1px solid #162032', padding: '7px 14px', flexShrink: 0, background: '#080f1c' }}>
          <span style={{ fontSize: 11, color: '#4a6a88', letterSpacing: '0.02em' }}>
            {ALL_FLOWS.length} flows · TS 23.502 / 23.401 / 23.228 / 23.216
          </span>
        </div>
      </>}
    </div>
  );
}

interface FlowRowProps {
  flow: CallFlow;
  isActive: boolean;
  accentColor: string;
  onSelect: (id: string) => void;
  isDone?: boolean;
}

function FlowRow({ flow, isActive, accentColor, onSelect, isDone }: FlowRowProps) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={() => onSelect(flow.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      title={flow.name}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 8,
        padding: '7px 12px 7px 11px', cursor: 'pointer',
        background: isActive ? `${accentColor}12` : hovered ? 'rgba(255,255,255,0.04)' : 'transparent',
        borderLeft: isActive ? `3px solid ${accentColor}` : '3px solid transparent',
        transition: 'background 0.12s',
      }}
    >
      <span style={{ flex: 1, fontSize: 12.5, color: isActive ? '#edf4ff' : hovered ? '#c8daf0' : '#9bbdd8', fontWeight: isActive ? 600 : 400, lineHeight: 1.4 }}>
        {flow.name}
        <span style={{ display: 'block', fontSize: 9.5, color: isActive ? accentColor + 'cc' : '#4a6a88', fontFamily: 'monospace', marginTop: 1, letterSpacing: '0.02em', fontWeight: 400 }}>
          {flow.ref}
        </span>
      </span>
      {isDone && (
        <span style={{ fontSize: 10, color: '#10b981', marginTop: 3, flexShrink: 0 }}>✓</span>
      )}
      <span style={{
        fontSize: 10, fontWeight: 700,
        color: isActive ? accentColor : '#4a6a88',
        background: isActive ? accentColor + '20' : '#0d1829',
        border: `1px solid ${isActive ? accentColor + '50' : '#1e3048'}`,
        borderRadius: 4, padding: '2px 6px', lineHeight: 1.5,
        minWidth: 22, textAlign: 'center', marginTop: 1, flexShrink: 0,
      }}>
        {flow.messages.length}
      </span>
    </div>
  );
}
