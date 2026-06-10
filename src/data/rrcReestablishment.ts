import { CallFlow } from '../types';

export const rrcReestablishmentFlow: CallFlow = {
  id: 'rrc-reestablishment',
  name: 'NR RRC Re-establishment (After Radio Failure)',
  description: 'UE experiences a Radio Link Failure (RLF) and attempts to recover the RRC connection by re-establishing to the same or a neighboring gNB, restoring SRB1/SRB2 and DRBs without full re-registration.',
  ref: 'TS 38.331 §5.3.7',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'RRC + NAS',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE detecting RLF and attempting RRC re-establishment on the best available cell.'
    },
    {
      id: 'gnb',
      label: 'gNB',
      sublabel: 'Target Cell',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Target gNB (same or neighbor) accepting re-establishment after UE context verification.'
    },
    {
      id: 'amf',
      label: 'AMF',
      sublabel: '5GC Core',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'AMF notified of re-establishment to update UE location and restore PDU sessions.'
    },
    {
      id: 'sgnb',
      label: 'Source gNB',
      sublabel: 'Failed Cell',
      color: '#94a3b8',
      bgColor: '#1e293b',
      description: 'Source gNB where RLF occurred — may provide UE context to target via Xn.'
    }
  ],
  phases: [
    {
      id: 'failure',
      label: 'Radio Link Failure',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'reest',
      label: 'Re-establishment',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 3,
      endStep: 6
    },
    {
      id: 'restore',
      label: 'Context Restore',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 7,
      endStep: 9
    }
  ],
  messages: [
    {
      id: 'm1',
      step: 1,
      from: 'ue',
      to: 'ue',
      label: 'RLF Detection (T310 expires / RLFD)',
      interface: 'Uu',
      protocol: 'Internal',
      phase: 'failure',
      color: '#f59e0b',
      description: 'UE MAC/PHY detects Radio Link Failure after N310 consecutive out-of-sync indications and T310 timer expiry. UE suspends all upper layer data.',
      details: [
        'N310 consecutive OOS indications received',
        'T310 timer started',
        'T310 expires: RLF declared',
        'UE suspends SRB + DRB transmission',
        'UE searches for best cell for re-establishment'
      ],
      ref: 'TS 38.331 §5.3.10'
    },
    {
      id: 'm2',
      step: 2,
      from: 'ue',
      to: 'gnb',
      label: 'RACH on target cell (re-establishment attempt)',
      interface: 'PRACH',
      protocol: 'PHY',
      phase: 'failure',
      color: '#f59e0b',
      description: 'UE performs RACH on the best candidate cell (same or neighbor) to gain UL access for re-establishment signaling. This is contention-based 4-step RACH to obtain a Temporary C-RNTI.',
      details: [
        'UE evaluates candidate cells from measurement config',
        'Selects cell with RSRP above reestablishmentThreshold',
        'Performs contention-based RACH (4-step)',
        'Obtains UL sync + Temporary C-RNTI'
      ],
      ref: 'TS 38.321'
    },
    {
      id: 'm3',
      step: 3,
      from: 'ue',
      to: 'gnb',
      label: 'RRC Re-establishment Request',
      interface: 'PUSCH',
      protocol: 'RRC',
      phase: 'reest',
      color: '#f59e0b',
      description: 'UE sends RRC Re-establishment Request containing the old C-RNTI and Physical Cell ID of the failed cell for context retrieval, plus a short MAC-I for integrity verification. The cause indicates the reason for re-establishment.',
      details: [
        'RRCReestablishmentRequest',
        'ue-Identity: {old C-RNTI, old Physical Cell ID}',
        'reestablishmentCause: radioLinkFailure / otherFailure / handoverFailure',
        'shortMAC-I: 16-bit integrity check (using last KRRCint)'
      ],
      ref: 'TS 38.331 §5.3.7.3'
    },
    {
      id: 'm4',
      step: 4,
      from: 'gnb',
      to: 'sgnb',
      label: 'Xn: UE Context Fetch Request',
      interface: 'Xn',
      protocol: 'XnAP',
      phase: 'reest',
      color: '#94a3b8',
      description: 'Target gNB requests UE AS context (security keys, bearers, QoS config) from the source gNB via the Xn interface to verify the re-establishment request. Context retrieval is required to validate the shortMAC-I.',
      details: [
        'UE context fetch using old C-RNTI + old PCI',
        'Retrieve: AS security context (KgNB, NH, NCC)',
        'Bearer config (DRB, SRB config)',
        'QoS flow mapping'
      ],
      ref: 'TS 38.423 (XnAP)'
    },
    {
      id: 'm5',
      step: 5,
      from: 'sgnb',
      to: 'gnb',
      label: 'Xn: UE Context Response',
      interface: 'Xn',
      protocol: 'XnAP',
      phase: 'reest',
      color: '#94a3b8',
      description: 'Source gNB provides the UE AS context to the target gNB, enabling shortMAC-I verification. The response carries all information needed to restore the UE connection on the target cell.',
      details: [
        'AS security context: NH, NCC, KgNB',
        'Bearer configuration (DRBs, SRBs)',
        'QoS profiles',
        'UE capabilities'
      ],
      ref: 'TS 38.423'
    },
    {
      id: 'm6',
      step: 6,
      from: 'gnb',
      to: 'ue',
      label: 'RRC Re-establishment (SRB1 restore)',
      interface: 'PDSCH',
      protocol: 'RRC',
      phase: 'reest',
      color: '#60a5fa',
      description: 'Target gNB accepts the re-establishment request and re-configures SRB1 with new security keys derived from the retrieved context. The UE applies new security and responds with RRC Re-establishment Complete.',
      details: [
        'RRCReestablishment',
        'nextHopChainingCount (NCC)',
        'New KgNB derived from NH and NCC',
        'SRB1 re-activated with new KRRCint',
        'UE applies new security and sends RRC Re-establishment Complete'
      ],
      ref: 'TS 38.331 §5.3.7.4'
    },
    {
      id: 'm7',
      step: 7,
      from: 'ue',
      to: 'gnb',
      label: 'RRC Re-establishment Complete (+ NAS)',
      interface: 'PUSCH',
      protocol: 'RRC',
      phase: 'restore',
      color: '#f59e0b',
      description: 'UE confirms re-establishment and may include a NAS UL Information Transfer to notify AMF of the cell change. SRB1 is now fully restored with new security and data can flow again.',
      details: [
        'RRCReestablishmentComplete',
        'SRB1 restored with new security',
        'UE resumes NAS signaling',
        'DRBs will be re-established in subsequent RRC Reconfiguration'
      ],
      ref: 'TS 38.331 §5.3.7.5'
    },
    {
      id: 'm8',
      step: 8,
      from: 'gnb',
      to: 'amf',
      label: 'N2: Path Switch Request (new cell)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'restore',
      color: '#60a5fa',
      description: 'gNB notifies AMF of the UE location change after re-establishment to update the serving cell information. AMF updates UE location and coordinates PDU session path switch if required.',
      details: [
        'Path Switch or UE Context Modification Request',
        'New User Location Info (NR-CGI + TAI)',
        'AMF updates UE location',
        'PDU sessions may need path switch if UPF changed'
      ],
      ref: 'TS 38.413'
    },
    {
      id: 'm9',
      step: 9,
      from: 'gnb',
      to: 'ue',
      label: 'RRC Reconfiguration (restore DRBs)',
      interface: 'PDSCH',
      protocol: 'RRC',
      phase: 'restore',
      color: '#60a5fa',
      description: 'gNB sends full RRC Reconfiguration to restore all DRBs and re-establish user plane connectivity, returning the UE to full service. This is the final step completing the re-establishment procedure.',
      details: [
        'RRCReconfiguration: restore all DRBs',
        'Updated security (KUPint, KUPenc)',
        'QoS flow remapping',
        'UE fully restored — data flows resume'
      ],
      ref: 'TS 38.331'
    }
  ]
};
