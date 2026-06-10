import { useRef } from 'react';
import { CallFlow, FlowMessage } from '../types';

const LM = 52;      // left margin (step numbers)
const NS = 190;     // node spacing center-to-center
const NH = 76;      // node header height
const NBW = 148;    // node box width
const RH = 62;      // row height
const PAD_R = 24;   // right padding
const PAD_B = 32;   // bottom padding

const COLOR_IDS: Record<string, string> = {
  '#f59e0b': 'amber',
  '#60a5fa': 'blue',
  '#34d399': 'green',
  '#a78bfa': 'violet',
  '#f472b6': 'pink',
  '#22d3ee': 'cyan',
  '#fb923c': 'orange',
};

function cid(hex: string): string {
  return COLOR_IDS[hex] ?? 'white';
}

function trunc(s: string, n: number): string {
  return s.length > n ? s.slice(0, n) + '…' : s;
}

interface Props {
  flow: CallFlow;
  selectedStep: number | null;
  activeStep: number;
  onSelectMessage: (msg: FlowMessage | null) => void;
  learnMode?: boolean;
  onNodeClick?: (label: string, color: string) => void;
}

export function SequenceDiagram({ flow, selectedStep, activeStep, onSelectMessage, learnMode = false, onNodeClick }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const numNodes = flow.nodes.length;
  const numMsgs = flow.messages.length;
  const svgW = LM + numNodes * NS + PAD_R;
  const svgH = NH + numMsgs * RH + PAD_B;

  const nodeX = (i: number) => LM + i * NS + NS / 2;

  // unique colors for markers
  const uniqueColors = [...new Set(flow.messages.map(m => m.color))];

  return (
    <div
      ref={scrollRef}
      style={{
        overflowX: 'auto',
        overflowY: 'auto',
        flex: 1,
        background: 'transparent',
      }}
    >
      <svg
        width={svgW}
        height={svgH}
        style={{ display: 'block', minWidth: svgW }}
      >
        <defs>
          {uniqueColors.map(hex => (
            <marker
              key={hex}
              id={`arr-${cid(hex)}`}
              markerWidth="9"
              markerHeight="7"
              refX="8"
              refY="3.5"
              orient="auto"
              markerUnits="strokeWidth"
            >
              <polygon points="0 0, 9 3.5, 0 7" fill={hex} />
            </marker>
          ))}
        </defs>

        {/* Phase bands */}
        {flow.phases.map(phase => {
          const py = NH + (phase.startStep - 1) * RH;
          const ph = (phase.endStep - phase.startStep + 1) * RH;
          return (
            <g key={phase.id}>
              <rect x={0} y={py} width={svgW} height={ph} fill={phase.bgColor} />
              {/* left edge accent */}
              <rect x={0} y={py} width={3} height={ph} fill={phase.color} opacity={0.4} />
              {/* phase label — vertical text */}
              <text
                x={14}
                y={py + ph / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={8}
                fontWeight="700"
                letterSpacing="0.12em"
                fill={phase.color}
                opacity={0.7}
                fontFamily="system-ui, sans-serif"
                transform={`rotate(-90,14,${py + ph / 2})`}
              >
                {phase.label.toUpperCase()}
              </text>
            </g>
          );
        })}

        {/* Lifelines */}
        {flow.nodes.map((node, i) => (
          <line
            key={`ll-${node.id}`}
            x1={nodeX(i)} y1={NH}
            x2={nodeX(i)} y2={NH + numMsgs * RH}
            stroke={node.color}
            strokeWidth={1}
            strokeDasharray="3 5"
            opacity={0.18}
          />
        ))}

        {/* Node headers */}
        {flow.nodes.map((node, i) => {
          const cx = nodeX(i);
          const bx = cx - NBW / 2;
          const clickable = learnMode && !!onNodeClick;
          return (
            <g
              key={`hdr-${node.id}`}
              onClick={clickable ? () => onNodeClick(node.label, node.color) : undefined}
              style={clickable ? { cursor: 'pointer' } : undefined}
            >
              {/* shadow / glow */}
              <rect x={bx - 1} y={3} width={NBW + 2} height={NH - 6} rx={7} fill={node.color} opacity={clickable ? 0.14 : 0.08} />
              {/* main box */}
              <rect x={bx} y={4} width={NBW} height={NH - 8} rx={6} fill="#0d1829" stroke={clickable ? node.color + '60' : '#1d2d44'} strokeWidth={clickable ? 1.5 : 1} />
              {/* top color bar */}
              <rect x={bx} y={4} width={NBW} height={3} rx={2} fill={node.color} opacity={0.9} />
              {/* node label */}
              <text
                x={cx} y={NH - 30}
                textAnchor="middle"
                fontSize={15}
                fontWeight="800"
                fill={node.color}
                fontFamily="system-ui, sans-serif"
              >
                {node.label}
              </text>
              {node.sublabel && (
                <text
                  x={cx} y={NH - 14}
                  textAnchor="middle"
                  fontSize={9}
                  fill="#4a6080"
                  fontFamily="system-ui, sans-serif"
                >
                  {node.sublabel}
                </text>
              )}
              {/* Learn mode: "tap to learn" hint */}
              {clickable && (
                <text x={cx} y={NH - 2} textAnchor="middle" fontSize={8} fill={node.color} opacity={0.5} fontFamily="system-ui">
                  ❓ tap to learn
                </text>
              )}
            </g>
          );
        })}

        {/* Messages */}
        {flow.messages.map(msg => {
          const fromIdx = flow.nodes.findIndex(n => n.id === msg.from);
          const toIdx = flow.nodes.findIndex(n => n.id === msg.to);
          const fx = nodeX(fromIdx);
          const tx = nodeX(toIdx);
          const y = NH + (msg.step - 1) * RH + RH / 2;
          const isSelected = selectedStep === msg.step;
          const isInactive = msg.step > activeStep;
          const isCurrent = msg.step === activeStep;
          const forward = tx > fx;
          const mx = (fx + tx) / 2;
          const arrowEndX = forward ? tx - 11 : tx + 11;
          const opacity = isInactive ? 0.15 : 1;
          const strokeW = isSelected ? 2.5 : isCurrent ? 2 : 1.5;

          return (
            <g
              key={msg.id}
              onClick={() => onSelectMessage(isSelected ? null : msg)}
              style={{ cursor: 'pointer' }}
            >
              {/* Row background highlight */}
              {isSelected && (
                <rect
                  x={LM / 2} y={y - RH / 2 + 3}
                  width={svgW - LM / 2 - 4} height={RH - 6}
                  rx={4}
                  fill="rgba(255,255,255,0.04)"
                  stroke={msg.color}
                  strokeWidth={0.75}
                  strokeOpacity={0.3}
                />
              )}
              {isCurrent && !isSelected && (
                <rect
                  x={LM / 2} y={y - RH / 2 + 3}
                  width={svgW - LM / 2 - 4} height={RH - 6}
                  rx={4}
                  fill={msg.color}
                  fillOpacity={0.06}
                />
              )}

              {/* Step badge */}
              <circle
                cx={32} cy={y} r={11}
                fill={isCurrent ? msg.color : isSelected ? '#1a2d44' : 'transparent'}
                stroke={isInactive ? '#1a2740' : isCurrent ? msg.color : isSelected ? msg.color : '#263a54'}
                strokeWidth={1}
                opacity={isInactive ? 0.4 : 1}
              />
              <text
                x={32} y={y + 4}
                textAnchor="middle"
                fontSize={9}
                fontFamily="monospace"
                fontWeight="700"
                fill={isCurrent ? '#000' : isInactive ? '#263a54' : isSelected ? msg.color : '#4a6080'}
                opacity={isInactive ? 0.5 : 1}
              >
                {msg.step}
              </text>

              {/* Arrow line */}
              <line
                x1={fx} y1={y}
                x2={arrowEndX} y2={y}
                stroke={msg.color}
                strokeWidth={strokeW}
                markerEnd={`url(#arr-${cid(msg.color)})`}
                opacity={opacity}
              />

              {/* Message label */}
              <text
                x={mx} y={learnMode ? y - 14 : y - 10}
                textAnchor="middle"
                fontSize={10.5}
                fontFamily="system-ui, sans-serif"
                fontWeight={isSelected ? '600' : isCurrent ? '500' : '400'}
                fill={isInactive ? '#1e3355' : isSelected ? '#f1f5f9' : isCurrent ? '#e2e8f0' : '#94a3b8'}
              >
                <title>{msg.label}</title>
                {trunc(msg.label, 30)}
              </text>

              {/* Learn mode: first sentence of description as hint */}
              {learnMode && !isInactive && (
                <text
                  x={mx} y={y - 2}
                  textAnchor="middle"
                  fontSize={8.5}
                  fontFamily="system-ui, sans-serif"
                  fill={isCurrent ? '#fde68a' : '#4a6a88'}
                  fontStyle="italic"
                >
                  <title>{msg.description}</title>
                  {trunc(msg.description.split('.')[0], 48)}
                </text>
              )}

              {/* Interface tag */}
              <text
                x={mx} y={y + 14}
                textAnchor="middle"
                fontSize={8}
                fontFamily="monospace"
                fill={msg.color}
                opacity={isInactive ? 0.12 : 0.55}
              >
                [{msg.interface}] {msg.protocol}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
