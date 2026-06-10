import OpenAI from 'openai';
import { CallFlow } from '../types';

// Initialised lazily so the app loads even without a key configured
let _client: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  if (!_client) {
    const key = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
    _client = new OpenAI({
      apiKey: key ?? 'missing-key',
      dangerouslyAllowBrowser: true,
    });
  }
  return _client;
}

export function hasApiKey(): boolean {
  const key = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
  return !!key && key !== 'sk-...' && key.startsWith('sk-');
}

// Build the system prompt injected with current flow context
export function buildSystemPrompt(flow: CallFlow, activeStep: number): string {
  const nodes = flow.nodes.map(n => `  • ${n.label} (${n.sublabel ?? ''}) — ${n.description}`).join('\n');
  const currentMsg = activeStep > 0 && activeStep <= flow.messages.length
    ? flow.messages[activeStep - 1]
    : null;
  const stepCtx = currentMsg
    ? `\nCurrent step being viewed: Step ${currentMsg.step} — "${currentMsg.label}" (${currentMsg.interface} / ${currentMsg.protocol})\n${currentMsg.description}`
    : '';

  return `You are a friendly 5G/telecom tutor embedded in the "5G Call Flow Analyzer" — a visual learning tool for mobile network procedures.

The user is currently viewing: "${flow.name}"
3GPP Reference: ${flow.ref}
Description: ${flow.description}
${stepCtx}

Network nodes in this flow:
${nodes}

YOUR ROLE:
- Explain telecom concepts in plain English for software engineers with no telco background
- Use familiar software/IT analogies (REST APIs, TCP/IP, OAuth2, Kubernetes, microservices, etc.)
- When asked to quiz: generate 3 multiple-choice questions about the current flow with answers
- Keep responses to 3-4 paragraphs unless more detail is requested
- Be encouraging and patient — this is genuinely complex!
- Format with bullet points for lists

ANALOGY CHEAT SHEET (use these when explaining):
AMF = hotel front desk (check-in, tracks location, connects to services)
SMF = restaurant maitre d' (takes orders, seats you, coordinates kitchen/UPF)
UPF = high-speed network router (your data literally flows through this)
NRF = Consul/Kubernetes DNS (service registry for all 5G NFs)
PCF = API rate-limiter + policy engine (push rules to SMF/AMF at runtime)
PDU Session = TCP socket (but spans radio + 5G core + internet)
NAS = SSH session management protocol (between phone and AMF)
RACH = ARP request + DHCP discover (phone's first shout to the tower)
5G-AKA = mutual TLS but with SIM cards instead of certificates
Network slice = Kubernetes namespace with guaranteed resource quotas
gNB = Wi-Fi access point on steroids (also does scheduling, beamforming, HARQ)
IMS = enterprise SIP PBX (like Asterisk) standardised by 3GPP
Handover = zero-downtime live migration of an active session`;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

// Stream a response — calls onChunk on each token, returns full message
export async function streamChat(
  messages: ChatMessage[],
  systemPrompt: string,
  onChunk: (delta: string) => void,
  signal?: AbortSignal
): Promise<string> {
  const client = getOpenAIClient();
  const stream = await client.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages.map(m => ({ role: m.role, content: m.content })),
    ],
    stream: true,
    max_tokens: 900,
    temperature: 0.7,
  }, { signal });

  let full = '';
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content ?? '';
    if (delta) {
      full += delta;
      onChunk(delta);
    }
  }
  return full;
}
