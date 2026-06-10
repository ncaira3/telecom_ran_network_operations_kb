export interface FlowNode {
  id: string;
  label: string;
  sublabel?: string;
  description: string;
  color: string;
  bgColor: string;
}

export interface FlowMessage {
  id: string;
  step: number;
  from: string;
  to: string;
  label: string;
  interface: string;
  protocol: string;
  phase: string;
  description: string;
  details?: string[];
  ref?: string;
  color: string;
}

export interface FlowPhase {
  id: string;
  label: string;
  color: string;
  bgColor: string;
  startStep: number;
  endStep: number;
}

export interface CallFlow {
  id: string;
  name: string;
  description: string;
  ref: string;
  nodes: FlowNode[];
  phases: FlowPhase[];
  messages: FlowMessage[];
}
