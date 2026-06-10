import { CallFlow } from '../types';

export const lteTauFlow: CallFlow = {
  id: 'lte-tau',
  name: 'LTE Tracking Area Update (Inter-MME)',
  description: 'UE performs a tracking area update after moving to a new tracking area served by a different MME, including context transfer from old MME, re-authentication, and SGW relocation.',
  ref: 'TS 23.401 §5.3.3',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE triggering TAU after entering a new TA not in its registration area.'
    },
    {
      id: 'enb',
      label: 'eNB',
      sublabel: 'E-UTRAN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Target eNB relaying TAU Request to the new MME.'
    },
    {
      id: 'nmme',
      label: 'new MME',
      sublabel: 'Target MME',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'New MME processing the TAU; fetches UE context from the old MME.'
    },
    {
      id: 'omme',
      label: 'old MME',
      sublabel: 'Source MME',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'Previous MME providing UE MM and EPS bearer context to the new MME.'
    },
    {
      id: 'hss',
      label: 'HSS',
      sublabel: 'Home Subscriber Server',
      color: '#f472b6',
      bgColor: '#500724',
      description: 'Updates the MME registration for the subscriber.'
    },
    {
      id: 'sgw',
      label: 'SGW',
      sublabel: 'Serving Gateway',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'May be relocated; establishes new GTP-U path for the new MME.'
    }
  ],
  phases: [
    {
      id: 'tau_request',
      label: 'TAU Request',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'ctx_transfer',
      label: 'Context Transfer',
      color: '#c7d2fe',
      bgColor: 'rgba(129,140,248,0.07)',
      startStep: 3,
      endStep: 5
    },
    {
      id: 'auth',
      label: 'Authentication',
      color: '#c4b5fd',
      bgColor: 'rgba(167,139,250,0.07)',
      startStep: 6,
      endStep: 9
    },
    {
      id: 'location',
      label: 'Location Update',
      color: '#fbcfe8',
      bgColor: 'rgba(244,114,182,0.07)',
      startStep: 10,
      endStep: 11
    },
    {
      id: 'bearer',
      label: 'Bearer Update',
      color: '#5eead4',
      bgColor: 'rgba(45,212,191,0.07)',
      startStep: 12,
      endStep: 13
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 14,
      endStep: 16
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'enb',
      label: 'TAU Request (GUTI, old TAI, EPS bearers)',
      interface: 'Uu',
      protocol: 'NAS/RRC',
      phase: 'tau_request',
      description: 'The UE sends a TAU Request over the Uu radio interface to the target eNB after detecting it has moved into a new tracking area outside its registered TA list. The message carries the old GUTI to identify the UE to the new MME, the last visited TAI, and the active EPS bearer status so the network can recover bearer context.',
      details: [
        'Message: TAU Request',
        'GUTI: old assigned GUTI from previous MME',
        'Last Visited TAI: previous registered tracking area identity',
        'EPS Bearer Status: bitmask of active EPS bearers',
        'UE Network Capability: supported security and feature flags',
        'Active Flag: indicates UE has pending uplink data'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'enb',
      to: 'nmme',
      label: 'Initial UE Message (TAU Request)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'tau_request',
      description: 'The target eNB encapsulates the NAS TAU Request in an S1AP Initial UE Message and forwards it to the new MME over the S1-MME interface. This message also includes the eNB-selected TAI and ECGI so the MME knows the exact cell location of the UE.',
      details: [
        'Message: S1AP InitialUEMessage',
        'NAS-PDU: encapsulated TAU Request',
        'TAI: tracking area identity of the target cell',
        'ECGI: E-UTRAN Cell Global Identifier',
        'RRC Establishment Cause: mobility (e.g., mo-Signalling)',
        'S-TMSI: short TMSI derived from old GUTI if resolvable'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'nmme',
      to: 'omme',
      label: 'Context Request (old GUTI, RAT type)',
      interface: 'S10',
      protocol: 'GTPv2-C',
      phase: 'ctx_transfer',
      description: 'The new MME resolves the old MME address from the GUTI and sends a Context Request over S10 to retrieve the UE MM context and EPS bearer context. The RAT type is included so the old MME can apply appropriate policies when releasing context.',
      details: [
        'Message: GTPv2-C Context Request',
        'Old GUTI: used to identify UE context on old MME',
        'RAT Type: E-UTRAN (LTE)',
        'Complete TAU Request: full NAS PDU forwarded for integrity check',
        'Port/TEID: new MME control plane TEID for response routing',
        'Serving Network: PLMN identity of the target network'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#34d399'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'omme',
      to: 'nmme',
      label: 'Context Response (MM + EPS bearer ctx)',
      interface: 'S10',
      protocol: 'GTPv2-C',
      phase: 'ctx_transfer',
      description: 'The old MME responds with the full UE MM context (security parameters, KASME, NAS counts, UE capabilities) and the EPS bearer context (PDN connections, QoS profiles, SGW addresses). This allows the new MME to resume sessions without requiring a full re-attach.',
      details: [
        'Message: GTPv2-C Context Response',
        'MM Context: KASME, NAS keys, NAS sequence numbers, UE security capabilities',
        'PDN Connections: APN, IP addresses, default and dedicated bearer contexts',
        'SGW Address: control plane and user plane F-TEIDs',
        'Cause: Request Accepted',
        'Subscription Data: AMBR and charging characteristics if available'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#34d399'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'nmme',
      to: 'omme',
      label: 'Context Acknowledge',
      interface: 'S10',
      protocol: 'GTPv2-C',
      phase: 'ctx_transfer',
      description: 'The new MME sends a Context Acknowledge to confirm successful receipt of the UE context, signaling the old MME that it may release local context resources. This prevents duplicate context ownership and allows the old MME to clean up bearers.',
      details: [
        'Message: GTPv2-C Context Acknowledge',
        'Cause: Request Accepted',
        'Indication Flags: forward relocation complete if applicable',
        'New MME TEID: confirms control plane endpoint',
        'ULI: updated user location information',
        'Bearer Contexts: acknowledgement of received bearer state'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#34d399'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'nmme',
      to: 'hss',
      label: 'Authentication-Information-Request',
      interface: 'S6a',
      protocol: 'Diameter',
      phase: 'auth',
      description: 'The new MME sends an AIR to the HSS to obtain fresh EPS Authentication Vectors (RANDs, XRESs, AUTNs, KASMEs) for re-authenticating the UE. Re-authentication is required when the UE moves to a new MME to establish a fresh security context.',
      details: [
        'Command: Authentication-Information-Request (AIR)',
        'IMSI: permanent subscriber identity',
        'Visited-PLMN-Id: target network PLMN',
        'Requested-EUTRAN-Authentication-Info: number of vectors requested',
        'Re-Synchronization-Info: included if UE sent AUTS for sync failure recovery',
        'AVP: Auth-Session-State set to NO_STATE_MAINTAINED'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#f472b6'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'hss',
      to: 'nmme',
      label: 'Authentication-Information-Answer',
      interface: 'S6a',
      protocol: 'Diameter',
      phase: 'auth',
      description: 'The HSS returns the requested EPS Authentication Vectors to the new MME. Each vector contains a RAND, XRES, AUTN, and KASME that the MME will use to authenticate the UE and derive NAS security keys.',
      details: [
        'Command: Authentication-Information-Answer (AIA)',
        'Result-Code: DIAMETER_SUCCESS',
        'Authentication-Info: one or more EPS-AV tuples',
        'EPS-AV: RAND (16B), XRES (8B), AUTN (16B), KASME (32B)',
        'Number of Vectors: as requested by MME',
        'Vendor-Specific-Application-Id: 3GPP S6a application'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#f472b6'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'nmme',
      to: 'ue',
      label: 'Authentication + Security Mode Command',
      interface: 'S1-MME',
      protocol: 'NAS/S1AP',
      phase: 'auth',
      description: 'The new MME initiates NAS Authentication by sending the RAND and AUTN to the UE so it can verify the network and compute the RES. A NAS Security Mode Command follows to activate NAS integrity and ciphering using the new KASME-derived keys.',
      details: [
        'NAS Auth Request: RAND, AUTN, KSI_ASME assigned by new MME',
        'NAS SMC: selected NAS integrity algorithm (e.g., EIA2), ciphering algorithm (e.g., EEA2)',
        'KASME-derived keys: KNASint, KNASenc',
        'NAS Downlink Count: reset to 0 for new security context',
        'Replayed UE Security Capabilities: verified by UE',
        'S1AP: DL NAS Transport wrapping NAS PDU'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#34d399'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'ue',
      to: 'nmme',
      label: 'Authentication + Security Mode Complete',
      interface: 'S1-MME',
      protocol: 'NAS/S1AP',
      phase: 'auth',
      description: 'The UE verifies the AUTN, computes the RES, and returns it in the NAS Authentication Response; the MME verifies RES == XRES to authenticate the UE. The UE then sends NAS Security Mode Complete, indicating the new NAS security context is active.',
      details: [
        'NAS Auth Response: RES (8 bytes) derived from RAND and K',
        'NAS SMC Complete: confirms NAS integrity and ciphering activation',
        'NAS UL Count: initial uplink sequence number under new context',
        'IMEISV: may be included if requested by network',
        'Integrity Protected: first NAS message protected by new KNASint',
        'S1AP: UL NAS Transport carrying NAS PDU'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#34d399'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'nmme',
      to: 'hss',
      label: 'Update-Location-Request',
      interface: 'S6a',
      protocol: 'Diameter',
      phase: 'location',
      description: 'The new MME registers itself as the current serving MME for the subscriber by sending an ULR to the HSS. This causes the HSS to cancel the old MME registration and download fresh subscription data to the new MME.',
      details: [
        'Command: Update-Location-Request (ULR)',
        'IMSI: permanent subscriber identity',
        'ULR-Flags: S-TMSI requested, dual-registration supported',
        'Visited-PLMN-Id: new serving PLMN',
        'RAT-Type: E-UTRAN',
        'UE-SRVCC-Capability: if SRVCC supported by UE'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#f472b6'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'hss',
      to: 'nmme',
      label: 'Update-Location-Answer (subscription)',
      interface: 'S6a',
      protocol: 'Diameter',
      phase: 'location',
      description: 'The HSS confirms the location update and provides the complete subscription profile to the new MME, including APN configurations, subscribed QoS, and AMBR values. The HSS also triggers a Cancel-Location toward the old MME to remove the stale registration.',
      details: [
        'Command: Update-Location-Answer (ULA)',
        'Result-Code: DIAMETER_SUCCESS',
        'Subscription-Data: APN configurations, PDN subscriptions',
        'AMBR: Aggregate Maximum Bit Rate (UE and APN level)',
        'ULA-Flags: addition of SGSN / new registration indicator',
        'Access-Restriction-Data: roaming and RAT restrictions'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#f472b6'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'nmme',
      to: 'sgw',
      label: 'Modify Bearer Request (new MME address)',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'bearer',
      description: 'The new MME sends a Modify Bearer Request to the SGW to update the S11 control plane endpoint to the new MME address and TEID. This re-anchors the existing GTP-U bearers to the new MME and optionally triggers SGW relocation if the serving SGW has changed.',
      details: [
        'Message: GTPv2-C Modify Bearer Request',
        'Sender F-TEID: new MME S11 control plane address and TEID',
        'Bearer Contexts: EBI list with updated eNB S1-U F-TEIDs',
        'RAT Type: E-UTRAN',
        'ULI: updated E-CGI and TAI',
        'Serving Network: target PLMN identity'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#fb923c'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'sgw',
      to: 'nmme',
      label: 'Modify Bearer Response',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'bearer',
      description: 'The SGW confirms the bearer update and returns its S1-U F-TEIDs so the eNB can complete the GTP-U user plane path. At this point, user plane traffic is re-established toward the new serving eNB.',
      details: [
        'Message: GTPv2-C Modify Bearer Response',
        'Cause: Request Accepted',
        'Bearer Contexts: updated SGW S1-U F-TEIDs per EBI',
        'SGW S11 F-TEID: confirmed control plane endpoint',
        'PGW Node Name: FQDN of the PGW if included',
        'Change Reporting Action: if location reporting is active'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#2dd4bf'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'nmme',
      to: 'enb',
      label: 'Initial Context Setup Request (optional)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'completion',
      description: 'If the UE is performing a combined TAU with radio bearer establishment, the new MME sends an S1AP Initial Context Setup Request to the eNB to establish the S1-U user plane. This is optional and only occurs when bearer re-establishment is required.',
      details: [
        'Message: S1AP InitialContextSetupRequest',
        'UE Aggregate Maximum Bit Rate: subscribed AMBR',
        'E-RAB to Be Set Up List: QCI, ARP, SGW S1-U TEID per bearer',
        'Security Key: KeNB derived from KASME and NAS uplink count',
        'UE Security Capabilities: NAS and AS algorithm support',
        'UE Radio Capability: if available from context transfer'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#60a5fa'
    },
    {
      id: 'msg-15',
      step: 15,
      from: 'nmme',
      to: 'ue',
      label: 'TAU Accept (new GUTI, new T3412)',
      interface: 'S1-MME',
      protocol: 'NAS/S1AP',
      phase: 'completion',
      description: 'The new MME sends the TAU Accept to confirm successful tracking area update, assigning a new GUTI and a refreshed periodic TAU timer (T3412). The message also carries the updated TA list that the UE is registered to without triggering another TAU.',
      details: [
        'Message: NAS TAU Accept',
        'New GUTI: newly assigned by the new MME',
        'TAI List: set of tracking areas where UE need not perform TAU',
        'T3412: periodic TAU timer value (default 54 minutes)',
        'EPS Bearer Status: network-side view of active bearers',
        'EPS Network Feature Support: IMS voice, emergency bearer support flags'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#34d399'
    },
    {
      id: 'msg-16',
      step: 16,
      from: 'ue',
      to: 'nmme',
      label: 'TAU Complete',
      interface: 'S1-MME',
      protocol: 'NAS/S1AP',
      phase: 'completion',
      description: 'The UE sends TAU Complete to acknowledge receipt of the new GUTI, completing the tracking area update procedure. After this message the UE stores the new GUTI and TAI list, and the TAU procedure is fully concluded.',
      details: [
        'Message: NAS TAU Complete',
        'Acknowledges: new GUTI assigned in TAU Accept',
        'NAS UL Sequence Number: incremented under active security context',
        'Integrity Protected: protected by KNASint',
        'Ciphered: protected by KNASenc if ciphering enabled',
        'Triggers: RRC connection release if no pending data'
      ],
      ref: 'TS 23.401 §5.3.3',
      color: '#34d399'
    }
  ]
};
