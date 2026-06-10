import { useState } from 'react';
import { FlowMessage, CallFlow } from '../types';
import { ProtocolStackPanel } from './ProtocolStackPanel';

interface Props {
  message: FlowMessage;
  flow: CallFlow;
  onClose: () => void;
}

export function MessageDetail({ message, flow, onClose }: Props) {
  const [showStack, setShowStack] = useState(false);
  const fromNode = flow.nodes.find(n => n.id === message.from)!;
  const toNode = flow.nodes.find(n => n.id === message.to)!;
  const phase = flow.phases.find(p => p.id === message.phase)!;

  return (
    <div style={{
      width: 360,
      flexShrink: 0,
      background: '#0a1525',
      borderLeft: '1px solid #1d2d44',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 18px 14px',
        borderBottom: '1px solid #1d2d44',
        background: '#0d1829',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            background: phase.bgColor,
            border: `1px solid ${phase.color}30`,
            borderRadius: 4,
            padding: '2px 8px',
            marginBottom: 10,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: phase.color, display: 'inline-block' }} />
            <span style={{ fontSize: 10, color: phase.color, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {phase.label}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#4a6080',
              cursor: 'pointer',
              fontSize: 18,
              lineHeight: 1,
              padding: '0 2px',
              marginTop: -2,
            }}
            title="Close"
          >
            ×
          </button>
        </div>

        {/* Step + label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <div style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: message.color + '20',
            border: `2px solid ${message.color}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 11,
            fontWeight: 800,
            color: message.color,
            flexShrink: 0,
          }}>
            {message.step}
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: '#e2e8f0', lineHeight: 1.4 }}>
            {message.label}
          </div>
        </div>

        {/* From → To */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
          <NodeChip node={fromNode} />
          <svg width={24} height={12} style={{ flexShrink: 0 }}>
            <line x1={2} y1={6} x2={18} y2={6} stroke={message.color} strokeWidth={1.5} markerEnd="url(#arr-det)" />
            <defs>
              <marker id="arr-det" markerWidth="6" markerHeight="5" refX="5" refY="2.5" orient="auto">
                <polygon points="0 0, 6 2.5, 0 5" fill={message.color} />
              </marker>
            </defs>
          </svg>
          <NodeChip node={toNode} />
        </div>
      </div>

      {/* Scrollable body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px' }}>

        {/* Interface / Protocol row */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <Badge label="Interface" value={message.interface} color={message.color} />
          <Badge label="Protocol" value={message.protocol} color="#4a6080" />
        </div>

        {/* Protocol Stack button */}
        <button
          onClick={() => setShowStack(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 7,
            width: '100%', padding: '8px 12px', marginBottom: 16,
            background: '#0d1829', border: '1px solid #1e3048',
            borderRadius: 8, cursor: 'pointer', color: '#7eb8e8',
            fontSize: 12, fontWeight: 500, transition: 'border-color 0.12s',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <rect x="2" y="4" width="20" height="3" rx="1" /><rect x="2" y="9" width="20" height="3" rx="1" />
            <rect x="2" y="14" width="20" height="3" rx="1" /><rect x="2" y="19" width="20" height="3" rx="1" />
          </svg>
          View Protocol Stack — {message.interface}
        </button>

        {showStack && (
          <ProtocolStackPanel
            interfaceName={message.interface}
            protocol={message.protocol}
            onClose={() => setShowStack(false)}
          />
        )}

        {/* Description */}
        <div style={{ marginBottom: 16 }}>
          <SectionTitle>Description</SectionTitle>
          <p style={{ fontSize: 12.5, color: '#94a3b8', lineHeight: 1.7, margin: 0 }}>
            {message.description}
          </p>
        </div>

        {/* Key Fields */}
        {message.details && message.details.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <SectionTitle>Key Fields / Parameters</SectionTitle>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {message.details.map((d, i) => {
                const [key, ...rest] = d.split(':');
                const hasColon = rest.length > 0;
                return (
                  <div
                    key={i}
                    style={{
                      fontSize: 11.5,
                      color: '#7899bb',
                      background: '#0f1e30',
                      border: '1px solid #1a2d44',
                      borderRadius: 5,
                      padding: '5px 10px',
                      lineHeight: 1.5,
                    }}
                  >
                    {hasColon ? (
                      <>
                        <span style={{ color: '#60a5fa', fontWeight: 600 }}>{key}:</span>
                        <span style={{ color: '#7899bb' }}>{rest.join(':')}</span>
                      </>
                    ) : (
                      <span style={{ color: '#7899bb' }}>{d}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3GPP Reference */}
        {message.ref && (
          <div>
            <SectionTitle>3GPP Reference</SectionTitle>
            <div style={{
              fontSize: 11.5,
              color: '#a78bfa',
              background: '#120e2a',
              border: '1px solid #2e1e5a',
              borderRadius: 5,
              padding: '6px 10px',
              fontFamily: 'monospace',
            }}>
              {message.ref}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function NodeChip({ node }: { node: { label: string; sublabel?: string; color: string } }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 5,
      background: node.color + '15',
      border: `1px solid ${node.color}40`,
      borderRadius: 5,
      padding: '3px 8px',
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: node.color, display: 'inline-block', flexShrink: 0 }} />
      <span style={{ fontSize: 11, fontWeight: 700, color: node.color }}>{node.label}</span>
      {node.sublabel && (
        <span style={{ fontSize: 9.5, color: '#4a6080' }}>{node.sublabel}</span>
      )}
    </div>
  );
}

function Badge({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ flex: 1, background: '#0d1829', border: '1px solid #1d2d44', borderRadius: 5, padding: '6px 10px' }}>
      <div style={{ fontSize: 9, color: '#3a5070', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 12, fontWeight: 600, color, fontFamily: 'monospace' }}>{value}</div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: 9.5,
      fontWeight: 700,
      color: '#3a5575',
      textTransform: 'uppercase',
      letterSpacing: '0.12em',
      marginBottom: 8,
    }}>
      {children}
    </div>
  );
}
