import { useState, useRef, useEffect, useCallback } from 'react';
import { CallFlow, FlowMessage } from '../types';
import { buildSystemPrompt, streamChat, hasApiKey, ChatMessage } from '../services/openai';
import { IconAI, IconClose } from './Icons';

interface Props {
  flow: CallFlow;
  activeStep: number;
  selectedMessage: FlowMessage | null;
  onClose: () => void;
}

const QUICK_ACTIONS = [
  { label: 'Explain simply', prompt: 'Explain this flow in plain English like I\'m a software engineer who has never worked in telecom. Use a real-world analogy.' },
  { label: 'Why does it exist?', prompt: 'Why does this procedure exist? What problem would occur if it didn\'t?' },
  { label: 'Compare to LTE', prompt: 'How does this compare to the equivalent LTE procedure? What changed in 5G and why?' },
  { label: 'Quiz me', prompt: 'Quiz me on this flow with 3 multiple-choice questions. Show the correct answers at the end.' },
  { label: 'Current step?', prompt: 'Explain the current step in plain English. Why is this specific message needed at this point?' },
  { label: 'What next?', prompt: 'What should I learn after understanding this flow? What flows are related or build on this?' },
];

export function AiChat({ flow, activeStep, selectedMessage, onClose }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const apiKeyOk = hasApiKey();

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingText]);

  // Focus input on open
  useEffect(() => { inputRef.current?.focus(); }, []);

  // Inject context message when flow/step changes mid-chat
  const ctxHint = selectedMessage
    ? `[Context: now viewing Step ${selectedMessage.step} — "${selectedMessage.label}"]`
    : '';

  const send = useCallback(async (text: string) => {
    if (!text.trim() || streaming) return;
    setError(null);
    const userMsg: ChatMessage = { role: 'user', content: text + (ctxHint ? '\n\n' + ctxHint : '') };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setStreaming(true);
    setStreamingText('');

    abortRef.current = new AbortController();
    const sysPrompt = buildSystemPrompt(flow, activeStep);

    try {
      let full = '';
      await streamChat(
        [...messages, userMsg],
        sysPrompt,
        delta => { full += delta; setStreamingText(full); },
        abortRef.current.signal,
      );
      setMessages(prev => [...prev, { role: 'assistant', content: full }]);
    } catch (e: unknown) {
      if ((e as Error).name !== 'AbortError') {
        const msg = e instanceof Error ? e.message : 'Unknown error';
        setError(msg.includes('401') ? 'Invalid API key. Check VITE_OPENAI_API_KEY in .env.local' : msg);
      }
    } finally {
      setStreaming(false);
      setStreamingText('');
    }
  }, [flow, activeStep, messages, streaming, ctxHint]);

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); }
  };

  const stopStream = () => { abortRef.current?.abort(); };
  const clearChat = () => { setMessages([]); setStreamingText(''); setError(null); };

  return (
    <div style={{
      width: 380,
      flexShrink: 0,
      display: 'flex',
      flexDirection: 'column',
      background: '#080f1c',
      borderLeft: '1px solid #162032',
      height: '100%',
      overflow: 'hidden',
    }}>

      {/* Header */}
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid #162032',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        background: '#080f1c',
        flexShrink: 0,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          background: 'linear-gradient(135deg,#7c3aed,#2563eb)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <IconAI size={16} color="#fff" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>AI Tutor</div>
          <div style={{ fontSize: 10, color: '#4a6080' }}>
            {flow.name} · GPT-4o
          </div>
        </div>
        <button onClick={clearChat} title="Clear conversation" style={{
          background: 'transparent', border: 'none', color: '#3a5575',
          cursor: 'pointer', fontSize: 12, padding: '4px 8px',
        }}>Clear</button>
        <button onClick={onClose} style={{
          background: 'transparent', border: 'none', color: '#4a6a88',
          cursor: 'pointer', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          minWidth: 36, minHeight: 36, borderRadius: 6,
        }}>
          <IconClose size={16} color="currentColor" />
        </button>
      </div>

      {/* API key warning */}
      {!apiKeyOk && (
        <div style={{
          margin: '10px 12px', padding: '10px 12px',
          background: '#1c0e00', border: '1px solid #7c3d00',
          borderRadius: 8, fontSize: 11.5, color: '#fb923c', lineHeight: 1.6,
        }}>
          <strong>No API key.</strong> Add <code style={{ color: '#fde68a' }}>VITE_OPENAI_API_KEY</code> to{' '}
          <code style={{ color: '#fde68a' }}>.env.local</code> and restart the dev server.
        </div>
      )}

      {/* Quick actions */}
      {messages.length === 0 && (
        <div style={{ padding: '10px 12px', flexShrink: 0 }}>
          <div style={{ fontSize: 11, color: '#4a6a88', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
            Quick questions
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {QUICK_ACTIONS.map(a => (
              <button
                key={a.label}
                onClick={() => send(a.prompt)}
                disabled={streaming || !apiKeyOk}
                style={{
                  background: '#0d1829', border: '1px solid #1e3048',
                  borderRadius: 12, padding: '5px 11px', fontSize: 11.5,
                  color: '#7eb8e8', cursor: 'pointer',
                  transition: 'border-color 0.12s, color 0.12s',
                }}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {messages.map((m, i) => (
          <MessageBubble key={i} role={m.role} content={m.content} />
        ))}
        {streaming && streamingText && (
          <MessageBubble role="assistant" content={streamingText} streaming />
        )}
        {streaming && !streamingText && (
          <div style={{ display: 'flex', gap: 4, padding: '8px 12px' }}>
            {[0,1,2].map(i => (
              <div key={i} style={{
                width: 7, height: 7, borderRadius: '50%', background: '#3b82f6',
                animation: 'pulse 1.2s ease-in-out infinite',
                animationDelay: `${i * 0.2}s`,
              }} />
            ))}
          </div>
        )}
        {error && (
          <div style={{
            padding: '8px 12px', background: '#1c0000', border: '1px solid #7c0000',
            borderRadius: 8, fontSize: 11.5, color: '#f87171',
          }}>
            {error}
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{
        padding: '10px 12px', borderTop: '1px solid #162032', flexShrink: 0, background: '#080f1c',
      }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            disabled={!apiKeyOk}
            placeholder={apiKeyOk ? 'Ask anything about this flow…' : 'Add API key to chat'}
            style={{
              flex: 1, background: '#0d1829', border: '1px solid #1e3048',
              borderRadius: 8, color: '#c8daf0', fontSize: 12.5, padding: '9px 12px',
              outline: 'none', resize: 'none' as const,
            }}
          />
          {streaming ? (
            <button onClick={stopStream} style={{
              background: '#7c3aed', border: 'none', borderRadius: 8,
              padding: '9px 12px', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600,
              minWidth: 36, minHeight: 36,
            }}>Stop</button>
          ) : (
            <button
              onClick={() => send(input)}
              disabled={!input.trim() || !apiKeyOk}
              style={{
                background: input.trim() && apiKeyOk ? '#3b82f6' : '#0d1829',
                border: '1px solid #1e3048', borderRadius: 8,
                padding: '9px 12px', color: input.trim() && apiKeyOk ? '#fff' : '#4a6a88',
                cursor: input.trim() && apiKeyOk ? 'pointer' : 'default',
                transition: 'background 0.15s',
                minWidth: 36, minHeight: 36,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="19" x2="12" y2="5" />
                <polyline points="5 12 12 5 19 12" />
              </svg>
            </button>
          )}
        </div>
        <div style={{ fontSize: 10, color: '#1e3048', marginTop: 6, textAlign: 'center' }}>
          GPT-4o · Context: {flow.name}
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%,100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

function MessageBubble({ role, content, streaming }: { role: 'user' | 'assistant'; content: string; streaming?: boolean }) {
  const isUser = role === 'user';
  return (
    <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
      <div style={{
        maxWidth: '88%',
        background: isUser ? '#1e3a5e' : '#0d1829',
        border: isUser ? '1px solid #2a4a72' : '1px solid #1a2d44',
        borderRadius: isUser ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
        padding: '9px 13px',
        fontSize: 12.5,
        color: isUser ? '#bdd6f0' : '#c8daf0',
        lineHeight: 1.65,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        position: 'relative',
      }}>
        {content}
        {streaming && (
          <span style={{ display: 'inline-block', width: 2, height: 14, background: '#60a5fa', marginLeft: 2, verticalAlign: 'middle', animation: 'blink 0.8s step-end infinite' }} />
        )}
      </div>
    </div>
  );
}
