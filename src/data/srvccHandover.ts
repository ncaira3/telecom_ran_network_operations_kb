import { CallFlow } from '../types';

export const srvccHandoverFlow: CallFlow = {
  id: 'srvcc-handover',
  name: 'SRVCC: VoLTE → CS Handover',
  description: 'Single Radio Voice Call Continuity — an active VoLTE IMS call is handed over from LTE to 2G/3G CS domain when LTE signal becomes weak, transferring the media path without dropping the call.',
  ref: 'TS 23.216 §6, TS 23.401 §5.5.1.2.4',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'VoLTE UE',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE with an active VoLTE IMS call transitioning to CS domain due to LTE coverage degradation.'
    },
    {
      id: 'senb',
      label: 'Source eNB',
      sublabel: 'LTE Source',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'LTE eNB detecting the need for SRVCC and signaling HO Required with SRVCC indication.'
    },
    {
      id: 'mme',
      label: 'MME',
      sublabel: 'LTE MME',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'LTE MME coordinating the PS-to-CS HO procedure via the Sv interface to the MSC.'
    },
    {
      id: 'msc',
      label: 'MSC-S',
      sublabel: 'MSC with SCC-AS',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'MSC enhanced for SRVCC; works with IMS SCC-AS to anchor the transferred CS call.'
    },
    {
      id: 'sccas',
      label: 'SCC-AS',
      sublabel: 'IMS Service Continuity',
      color: '#a78bfa',
      bgColor: '#2e1065',
      description: 'IMS Application Server managing service continuity; transfers the media from PS to CS anchor.'
    },
    {
      id: 'utran',
      label: 'UTRAN/GERAN',
      sublabel: '2G/3G Target',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'Target 2G/3G radio network where the CS voice call will be established.'
    }
  ],
  phases: [
    {
      id: 'srvcc_trigger',
      label: 'SRVCC Trigger',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'ps_cs_prep',
      label: 'PS-CS Preparation',
      color: '#c7d2fe',
      bgColor: 'rgba(129,140,248,0.07)',
      startStep: 3,
      endStep: 6
    },
    {
      id: 'ho_execution',
      label: 'HO Execution',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 7,
      endStep: 9
    },
    {
      id: 'ims_transfer',
      label: 'IMS Session Transfer',
      color: '#c4b5fd',
      bgColor: 'rgba(167,139,250,0.07)',
      startStep: 10,
      endStep: 13
    },
    {
      id: 'completion',
      label: 'CS Call Active',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 14,
      endStep: 15
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'senb',
      label: 'Measurement Report (B2 event: LTE weak, 3G strong)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'srvcc_trigger',
      description: 'UE measures that LTE signal has degraded below the SRVCC threshold while 3G signal is sufficient. Reports B2 event (LTE below threshold AND UTRAN above threshold).',
      details: [
        'Event B2: LTE RSRP < threshold1 AND UTRAN RSCP > threshold2',
        'Target UTRAN cell: UARFCN + scrambling code',
        'Active VoLTE call detected',
        'Measurement gap config used for inter-RAT measurements',
        'reportInterval: periodic reporting after trigger',
        'measId: references the SRVCC measurement config'
      ],
      ref: 'TS 36.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'senb',
      to: 'mme',
      label: 'HO Required (SRVCC to UTRAN/GERAN)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'srvcc_trigger',
      description: 'Source eNB signals HO Required with the SRVCC indication, identifying the target 3G cell. MME identifies this as an SRVCC event due to the active voice bearer.',
      details: [
        'SRVCC Indication: present',
        'Handover Type: LTEtoUTRAN',
        'Target ID: RNC-ID + C-ID',
        'Source Container: encoded UE context',
        'Active E-RAB for voice: QCI-1',
        'Cause: radio network, SRVCC triggered'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'mme',
      to: 'msc',
      label: 'PS-to-CS Request (Sv interface)',
      interface: 'Sv',
      protocol: 'MAP/GTPv2',
      phase: 'ps_cs_prep',
      description: 'MME contacts the MSC via the Sv interface to initiate the PS-to-CS handover, providing the IMS voice bearer context and the target 3G cell.',
      details: [
        'IMSI: subscriber identity',
        'Target Cell ID (UTRAN): RNC-ID + Cell-ID',
        'MM/Bearer context: UE security and bearer state',
        'STN-SR: Session Transfer Number for SRVCC',
        'ICS indicator: IMS Centralized Services supported',
        'C-MSISDN: correlation MSISDN for session transfer'
      ],
      ref: 'TS 29.280 (Sv), TS 23.216',
      color: '#34d399'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'msc',
      to: 'utran',
      label: 'Relocation/HO Preparation (UTRAN)',
      interface: 'Iu',
      protocol: 'RANAP',
      phase: 'ps_cs_prep',
      description: 'MSC prepares the target UTRAN for the incoming UE by sending a Relocation Request, allocating CS resources for the voice call.',
      details: [
        'Relocation Request: MSC to RNC',
        'IMSI: subscriber identity',
        'CS domain: voice bearer requested',
        'Bearer capability: speech (AMR)',
        'UE radio access capability',
        'CS channel allocation: TCH resource request'
      ],
      ref: 'TS 25.413 (RANAP)',
      color: '#818cf8'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'utran',
      to: 'msc',
      label: 'Relocation/HO Prepare Complete',
      interface: 'Iu',
      protocol: 'RANAP',
      phase: 'ps_cs_prep',
      description: 'UTRAN/RNC confirms CS resource preparation and provides the target radio channel parameters for the UE.',
      details: [
        'Relocation Response: success',
        'RNC TEID: transport layer endpoint',
        'CS channel: TCH/SDCCH allocated',
        'Target UTRAN config for UE: encoded radio parameters',
        'Downlink transport layer address',
        'Chosen encryption/integrity algorithms'
      ],
      ref: 'TS 25.413',
      color: '#2dd4bf'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'msc',
      to: 'mme',
      label: 'PS-to-CS Response (target CS config)',
      interface: 'Sv',
      protocol: 'MAP/GTPv2',
      phase: 'ps_cs_prep',
      description: 'MSC confirms CS preparation and returns the target 3G radio configuration to be included in the LTE handover command for the UE.',
      details: [
        'UTRAN target config: encoded RRC container',
        'CS channel parameters for UE',
        'Confirmation of SRVCC preparation success',
        'MSC S1AP ID for UE correlation',
        'ICS indicator echoed',
        'STN-SR confirmed for IMS session transfer'
      ],
      ref: 'TS 29.280',
      color: '#818cf8'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'mme',
      to: 'senb',
      label: 'HO Command (LTE → UTRAN)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'ho_execution',
      description: 'MME sends the Handover Command to the source eNB with the UTRAN target radio configuration for the UE.',
      details: [
        'Target-to-Source Container: UTRAN RRC HO info',
        'CS channel parameters embedded in container',
        'SRVCC preparation complete indication',
        'E-RAB subject to forwarding: QCI-1 voice bearer',
        'MME-UE-S1AP-ID: UE context reference',
        'Handover Type: LTEtoUTRAN confirmed'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'senb',
      to: 'ue',
      label: 'RRC Reconfiguration (SRVCC HO Command)',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'ho_execution',
      description: 'Source eNB delivers the inter-RAT handover command instructing the UE to move to the target 3G CS channel. The LTE VoLTE session will be transferred.',
      details: [
        'RRC Connection Reconfiguration with SRVCC HO info',
        'mobilityControlInfoEUTRA absent (inter-RAT)',
        'UTRAN target channel config: ARFCN + scrambling code',
        'UE action: suspend LTE, camp on UTRAN',
        'CS channel assignment included',
        'Security key derivation for UTRAN'
      ],
      ref: 'TS 36.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'ue',
      to: 'utran',
      label: 'UTRAN RRC + Assignment Complete',
      interface: 'Uu',
      protocol: 'UMTS-RRC',
      phase: 'ho_execution',
      description: 'UE camps on the target UTRAN cell, establishes the CS voice channel, and sends Assignment Complete to indicate successful handover to CS.',
      details: [
        'UTRAN RRC Connection Setup + Complete',
        'Channel assignment complete: TCH active',
        'UE now on 3G CS channel',
        'AMR codec negotiated',
        'CS voice path: UE ↔ UTRAN established',
        'SRVCC execution complete at radio layer'
      ],
      ref: 'TS 25.331',
      color: '#f59e0b'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'msc',
      to: 'sccas',
      label: 'SIP INVITE (STN-SR: Session Transfer to CS)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'ims_transfer',
      description: 'MSC contacts the IMS SCC-AS using the Session Transfer Number for SRVCC (STN-SR) to transfer the IMS session anchor from PS to CS. This is the IMS Centralized Services (ICS) call transfer.',
      details: [
        'SIP INVITE to STN-SR',
        'Access Transfer Information: CS access, UTRAN',
        'Replaces: original IMS PS dialog identifier',
        'P-Asserted-Identity: MSC public identity',
        'C-MSISDN: correlates to original VoLTE session',
        'Contact: CS media endpoint at MSC'
      ],
      ref: 'TS 24.237 (ICS), TS 23.216',
      color: '#818cf8'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'sccas',
      to: 'sccas',
      label: 'Session transfer processing',
      interface: 'ISC',
      protocol: 'Internal',
      phase: 'ims_transfer',
      description: 'SCC-AS performs the Access Transfer, removing the PS (LTE) media path and establishing CS as the new media anchor. The remote party (other end of call) continues uninterrupted.',
      details: [
        'Access Transfer: PS leg terminated',
        'CS leg established at MSC media endpoint',
        'Remote party unaware of handover',
        'IMS dialog re-anchored to CS access',
        'SDP updated: CS RTP endpoint replaces LTE P-CSCF path',
        'ATI (Access Transfer Information) processed'
      ],
      ref: 'TS 23.216 §6.3',
      color: '#a78bfa'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'sccas',
      to: 'msc',
      label: '200 OK (session transferred to CS)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'ims_transfer',
      description: 'SCC-AS confirms the IMS session has been transferred to the CS leg. The MSC is now the CS media endpoint for the ongoing call.',
      details: [
        '200 OK response to INVITE',
        'CS media path established and confirmed',
        'Remote party: call continues without interruption',
        'Session transferred: PS leg removed',
        'SDP answer: CS codec and transport confirmed',
        'IMS dialog state: only CS access leg active'
      ],
      ref: 'TS 24.237',
      color: '#a78bfa'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'mme',
      to: 'senb',
      label: 'S1 UE Context Release Command',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'ims_transfer',
      description: 'MME releases the LTE UE context and the VoLTE PS bearer since the voice call is now fully in the CS domain.',
      details: [
        'S1 Release triggered by SRVCC completion',
        'Cause: SRVCC complete',
        'LTE VoLTE bearer (QCI-1) released',
        'Data bearers may be re-established after SRVCC',
        'MME-UE-S1AP-ID: context to release',
        'Source eNB: release all LTE radio resources'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'ue',
      to: 'msc',
      label: 'CS Voice Call (AMR, 2G/3G)',
      interface: 'Um/Uu',
      protocol: 'CS Voice',
      phase: 'completion',
      description: 'The voice call continues seamlessly in the CS domain. The remote party experienced no interruption. SRVCC is transparent to the far end.',
      details: [
        'CS voice call active on 2G/3G channel',
        'AMR/AMR-WB codec: negotiated during CS setup',
        'Call continuity achieved (< 300 ms target interruption)',
        'Remote party unaware of handover',
        'UE on UTRAN/GERAN CS radio channel',
        'IMS PS access fully released'
      ],
      ref: 'TS 26.103, TS 23.216',
      color: '#2dd4bf'
    },
    {
      id: 'msg-15',
      step: 15,
      from: 'msc',
      to: 'sccas',
      label: 'SIP BYE (PS leg teardown)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'completion',
      description: 'MSC sends a SIP BYE to terminate the original PS (LTE) IMS dialog. The SCC-AS removes the PS access leg, leaving only the CS leg active.',
      details: [
        'SIP BYE: terminates LTE PS media leg',
        'Dialog identified by original Call-ID',
        'IMS session: only CS leg remains after BYE',
        'PS bearer fully released at P-CSCF/PGW',
        'SCC-AS updates session state to CS-only',
        '200 OK returned by SCC-AS to confirm teardown'
      ],
      ref: 'TS 24.237',
      color: '#818cf8'
    }
  ]
};
