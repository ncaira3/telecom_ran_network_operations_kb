import { CallFlow } from '../types';

export const lteAttachFlow: CallFlow = {
  id: 'lte-attach',
  name: 'LTE Initial Attach Procedure',
  description: 'UE attaches to the LTE EPC, including EPS AKA authentication, security activation, location update in HSS, and default EPS bearer establishment through SGW and PGW.',
  ref: 'TS 23.401 §5.3.2',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE initiating LTE attach for EPS connectivity.'
    },
    {
      id: 'enb',
      label: 'eNB',
      sublabel: 'E-UTRAN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'LTE radio base station establishing RRC connection and forwarding NAS messages to MME.'
    },
    {
      id: 'mme',
      label: 'MME',
      sublabel: 'Mobility Mgmt Entity',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'EPC control plane node for authentication, security, location management, and bearer setup.'
    },
    {
      id: 'sgw',
      label: 'SGW',
      sublabel: 'Serving Gateway',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'User-plane anchor for intra-LTE mobility; establishes GTP-U tunnels toward eNB and PGW.'
    },
    {
      id: 'pgw',
      label: 'PGW',
      sublabel: 'PDN Gateway',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Provides UE IP address and GTP-U tunneling to the SGW; connects to external PDNs.'
    },
    {
      id: 'hss',
      label: 'HSS',
      sublabel: 'Home Subscriber Server',
      color: '#f472b6',
      bgColor: '#500724',
      description: 'Stores subscriber profile; provides EPS-AKA authentication vectors and location registration.'
    }
  ],
  phases: [
    {
      id: 'attach_req',
      label: 'Attach Request',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 2
    },
    {
      id: 'auth',
      label: 'EPS Authentication',
      color: '#c4b5fd',
      bgColor: 'rgba(167,139,250,0.07)',
      startStep: 3,
      endStep: 8
    },
    {
      id: 'security',
      label: 'NAS Security',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 9,
      endStep: 10
    },
    {
      id: 'location',
      label: 'Location Update',
      color: '#fbcfe8',
      bgColor: 'rgba(244,114,182,0.07)',
      startStep: 11,
      endStep: 12
    },
    {
      id: 'bearer',
      label: 'Default Bearer Setup',
      color: '#5eead4',
      bgColor: 'rgba(45,212,191,0.07)',
      startStep: 13,
      endStep: 17
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 18,
      endStep: 20
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'enb',
      label: 'Attach Request + PDN Connectivity Req',
      interface: 'Uu',
      protocol: 'RRC/NAS',
      phase: 'attach_req',
      description: 'The UE initiates the LTE attach procedure by sending an Attach Request piggybacked with a PDN Connectivity Request over the Uu radio interface. This message carries the UE identity (IMSI or GUTI), attach type, and requested PDN connection parameters, triggering the eNB to establish an RRC connection and forward the NAS payload toward the MME.',
      details: [
        'Message Type: Attach Request + PDN Connectivity Request',
        'UE Identity: IMSI or GUTI',
        'Attach Type: EPS Attach',
        'PDN Type: IPv4/IPv6',
        'UE Network Capability: security algorithms supported',
        'ESM Information Transfer Flag: indicates if APN/PCO transfer is deferred'
      ],
      ref: 'TS 23.401 §5.3.2',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'enb',
      to: 'mme',
      label: 'Initial UE Message (Attach Request)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'attach_req',
      description: 'The eNB encapsulates the UE NAS Attach Request within an S1AP Initial UE Message and forwards it to the selected MME over the S1-MME interface. This message also conveys the ECGI, TAI, and RRC establishment cause so the MME can identify the UE location and context.',
      details: [
        'S1AP Message: InitialUEMessage',
        'NAS-PDU: forwarded Attach Request',
        'ECGI: E-UTRAN Cell Global Identifier',
        'TAI: Tracking Area Identity',
        'RRC Establishment Cause: mo-Signalling or similar',
        'S-TMSI: included if available for MME selection'
      ],
      ref: 'TS 36.413 §8.6.1',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'mme',
      to: 'hss',
      label: 'Authentication-Information-Request (AIR)',
      interface: 'S6a',
      protocol: 'Diameter',
      phase: 'auth',
      description: 'The MME sends an AIR to the HSS over the S6a Diameter interface to retrieve EPS authentication vectors for the attaching subscriber. This triggers the HSS to generate one or more EPS-AKA quintets containing RAND, XRES, AUTN, KASME, and CK/IK for mutual authentication.',
      details: [
        'Diameter Command: Authentication-Information-Request (AIR)',
        'User-Name AVP: IMSI of attaching subscriber',
        'Requested-EUTRAN-Authentication-Info: number of vectors requested',
        'Visited-PLMN-Id: PLMN of the serving MME',
        'Re-Synchronization-Info: included if AUTS received from UE',
        'Immediate-Response-Preferred: flag for single-vector response'
      ],
      ref: 'TS 29.272 §7.3.5',
      color: '#f472b6'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'hss',
      to: 'mme',
      label: 'Authentication-Information-Answer (AIA)',
      interface: 'S6a',
      protocol: 'Diameter',
      phase: 'auth',
      description: 'The HSS responds with one or more EPS authentication vectors in the AIA, enabling the MME to perform EPS-AKA authentication with the UE. Each vector is an EPS-AKA quintet containing RAND, XRES, AUTN, and the base key KASME derived from CK and IK.',
      details: [
        'Diameter Command: Authentication-Information-Answer (AIA)',
        'Result-Code: DIAMETER_SUCCESS (2001)',
        'Authentication-Info: list of EPS-AKA quintets',
        'RAND: 128-bit random challenge value',
        'XRES: expected authentication response',
        'AUTN: authentication token including MAC and SQN'
      ],
      ref: 'TS 29.272 §7.3.6',
      color: '#f472b6'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'mme',
      to: 'ue',
      label: 'Authentication Request (RAND, AUTN)',
      interface: 'S1-MME',
      protocol: 'NAS/S1AP',
      phase: 'auth',
      description: 'The MME selects an EPS authentication vector and sends the RAND and AUTN values to the UE in a NAS Authentication Request, initiating the EPS-AKA mutual authentication challenge. The UE uses AUTN to verify the network authenticity and computes RES and session keys from RAND.',
      details: [
        'NAS Message Type: Authentication Request',
        'RAND: 128-bit random challenge from authentication vector',
        'AUTN: authentication token for UE to verify network',
        'KSI_ASME: key set identifier for the derived KASME',
        'Ciphered: false (sent before security activation)',
        'Integrity Protected: false (sent before NAS security)'
      ],
      ref: 'TS 24.301 §8.2.7',
      color: '#34d399'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'ue',
      to: 'mme',
      label: 'Authentication Response (RES)',
      interface: 'S1-MME',
      protocol: 'NAS/S1AP',
      phase: 'auth',
      description: 'After verifying AUTN and computing the session keys, the UE returns the RES value in a NAS Authentication Response, completing its side of the EPS-AKA mutual authentication. The MME compares RES with XRES from the authentication vector to authenticate the UE.',
      details: [
        'NAS Message Type: Authentication Response',
        'RES: computed authentication response from USIM',
        'Verification: MME compares RES against XRES',
        'Key Derivation: UE derives KASME, KNASenc, KNASint',
        'Ciphered: false (security not yet activated)',
        'Integrity Protected: false (security not yet activated)'
      ],
      ref: 'TS 24.301 §8.2.8',
      color: '#34d399'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'mme',
      to: 'ue',
      label: 'Security Mode Command',
      interface: 'S1-MME',
      protocol: 'NAS/S1AP',
      phase: 'auth',
      description: 'Following successful authentication, the MME sends a NAS Security Mode Command to activate NAS security with the selected ciphering and integrity protection algorithms. This message is integrity-protected using the newly derived NAS keys and signals the UE to begin applying NAS security.',
      details: [
        'NAS Message Type: Security Mode Command',
        'Selected NAS Security Algorithms: ciphering and integrity',
        'KSI_ASME: identifies the active KASME key set',
        'UE Security Capabilities: echoed from Attach Request',
        'Integrity Protected: yes, using KNASint',
        'IMEISV Request: optional flag to request IMEISV from UE'
      ],
      ref: 'TS 24.301 §8.2.20',
      color: '#34d399'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'ue',
      to: 'mme',
      label: 'Security Mode Complete',
      interface: 'S1-MME',
      protocol: 'NAS/S1AP',
      phase: 'auth',
      description: 'The UE confirms activation of NAS security by responding with a ciphered and integrity-protected Security Mode Complete, optionally including the IMEISV if requested. From this point all NAS signalling between UE and MME is protected by the negotiated NAS security context.',
      details: [
        'NAS Message Type: Security Mode Complete',
        'Ciphered: yes, using KNASenc',
        'Integrity Protected: yes, using KNASint',
        'IMEISV: included if requested by MME',
        'NAS Security Context: now fully active',
        'Subsequent NAS: all messages ciphered and integrity-protected'
      ],
      ref: 'TS 24.301 §8.2.21',
      color: '#34d399'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'mme',
      to: 'hss',
      label: 'Update-Location-Request (ULR)',
      interface: 'S6a',
      protocol: 'Diameter',
      phase: 'location',
      description: 'After authentication and security setup, the MME sends an ULR to the HSS to register the UE location and request the subscriber profile including APN configurations and QoS parameters. This causes the HSS to update the serving MME identity and cancel any previous registration in another MME.',
      details: [
        'Diameter Command: Update-Location-Request (ULR)',
        'User-Name AVP: IMSI of attaching subscriber',
        'ULR-Flags: E-UTRAN access type flag set',
        'Visited-PLMN-Id: PLMN of the serving MME',
        'RAT-Type: EUTRAN (1004)',
        'Terminal-Information: optional IMEI/IMEISV for equipment check'
      ],
      ref: 'TS 29.272 §7.3.2',
      color: '#f472b6'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'hss',
      to: 'mme',
      label: 'Update-Location-Answer (ULA) + profile',
      interface: 'S6a',
      protocol: 'Diameter',
      phase: 'location',
      description: 'The HSS acknowledges the location update and downloads the subscriber profile to the MME including APN configurations, subscribed QoS, AMBR values, and roaming restrictions. With the subscriber data available, the MME can now proceed to establish the default EPS bearer.',
      details: [
        'Diameter Command: Update-Location-Answer (ULA)',
        'Result-Code: DIAMETER_SUCCESS (2001)',
        'Subscription-Data: complete subscriber profile',
        'APN-Configuration-Profile: default and additional APNs',
        'Subscribed-UE-AMBR: aggregate maximum bit rate',
        'Default-EPS-Bearer-QoS: QCI and ARP for default bearer'
      ],
      ref: 'TS 29.272 §7.3.3',
      color: '#f472b6'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'mme',
      to: 'sgw',
      label: 'Create Session Request',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'bearer',
      description: 'The MME sends a Create Session Request to the SGW over the S11 GTPv2-C interface to initiate default bearer establishment and request a UE IP address allocation. This message contains the IMSI, APN, EPS bearer QoS, and the MME S11 TEID for control plane signalling.',
      details: [
        'GTPv2-C Message: Create Session Request',
        'IMSI: subscriber identity for bearer creation',
        'APN: Access Point Name for PDN connection',
        'Default EPS Bearer QoS: QCI and ARP values',
        'MME S11 TEID: control plane tunnel endpoint',
        'PDN Type: IPv4/IPv6/IPv4v6 as requested by UE'
      ],
      ref: 'TS 29.274 §7.2.1',
      color: '#fb923c'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'sgw',
      to: 'pgw',
      label: 'Create Session Request (S5/S8)',
      interface: 'S5/S8',
      protocol: 'GTPv2-C',
      phase: 'bearer',
      description: 'The SGW forwards the Create Session Request to the PGW over the S5/S8 GTPv2-C interface, relaying the PDN connection parameters and requesting IP address allocation for the UE. The PGW will anchor the PDN connection, allocate a UE IP address, and interact with the PCRF for policy.',
      details: [
        'GTPv2-C Message: Create Session Request (S5/S8)',
        'IMSI: subscriber identity forwarded from MME',
        'APN: PDN identifier for IP connectivity',
        'SGW S5/S8 TEID: tunnel endpoint for user-plane and control',
        'Bearer Context: default bearer QoS parameters',
        'Charging Characteristics: forwarded from subscription data'
      ],
      ref: 'TS 29.274 §7.2.1',
      color: '#2dd4bf'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'pgw',
      to: 'sgw',
      label: 'Create Session Response (UE IP, TEID)',
      interface: 'S5/S8',
      protocol: 'GTPv2-C',
      phase: 'bearer',
      description: 'The PGW responds with a Create Session Response containing the allocated UE IP address and the PGW S5/S8 user-plane TEID, completing the S5/S8 GTP-U tunnel setup toward the SGW. The PGW has applied PCRF-derived policies and activated the default EPS bearer context.',
      details: [
        'GTPv2-C Message: Create Session Response',
        'Cause: Request Accepted (16)',
        'PDN Address Allocation: assigned UE IPv4/IPv6 address',
        'PGW S5/S8 TEID: user-plane tunnel endpoint at PGW',
        'Bearer Context Created: EBI, bearer QoS confirmed',
        'APN-AMBR: enforced aggregate MBR for non-GBR bearers'
      ],
      ref: 'TS 29.274 §7.2.2',
      color: '#2dd4bf'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'sgw',
      to: 'mme',
      label: 'Create Session Response',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'bearer',
      description: 'The SGW forwards the Create Session Response to the MME over S11, including the UE IP address, the SGW S1-U TEID, and confirmed bearer QoS. The MME now has all parameters needed to instruct the eNB to establish radio bearers and deliver the Attach Accept to the UE.',
      details: [
        'GTPv2-C Message: Create Session Response',
        'Cause: Request Accepted (16)',
        'SGW S11 TEID: control plane endpoint for subsequent messages',
        'SGW S1-U TEID: user-plane tunnel endpoint toward eNB',
        'PDN Address Allocation: UE IP address from PGW',
        'Bearer Context Created: EBI and confirmed QoS parameters'
      ],
      ref: 'TS 29.274 §7.2.2',
      color: '#fb923c'
    },
    {
      id: 'msg-15',
      step: 15,
      from: 'mme',
      to: 'enb',
      label: 'Initial Context Setup Request',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'bearer',
      description: 'The MME sends an S1AP Initial Context Setup Request to the eNB, instructing it to establish the UE context, activate AS security, and set up radio bearers for the default EPS bearer. This message carries the Attach Accept NAS PDU, the UE security capabilities, and the SGW S1-U TEID for GTP-U tunnel setup.',
      details: [
        'S1AP Message: InitialContextSetupRequest',
        'NAS-PDU: Attach Accept + Activate Default EPS Bearer Context Request',
        'UE-AMBR: aggregate MBR for the UE',
        'E-RAB To Be Setup: EBI, SGW S1-U TEID, and bearer QoS',
        'UE Security Capabilities: algorithms for AS security',
        'Security Key (KeNB): derived from KASME and NAS UL count'
      ],
      ref: 'TS 36.413 §8.6.1',
      color: '#60a5fa'
    },
    {
      id: 'msg-16',
      step: 16,
      from: 'enb',
      to: 'ue',
      label: 'RRC Reconfiguration + Attach Accept',
      interface: 'Uu',
      protocol: 'RRC/NAS',
      phase: 'bearer',
      description: 'The eNB sends an RRC Connection Reconfiguration message to the UE, carrying the NAS Attach Accept and Activate Default EPS Bearer Context Request as a NAS PDU. This message configures the radio DRB for the default EPS bearer and provides the UE with its IP address and EPS bearer parameters.',
      details: [
        'RRC Message: RRCConnectionReconfiguration',
        'NAS PDU: Attach Accept + Activate Default EPS Bearer Context Request',
        'EPS Bearer Identity: EBI assigned for default bearer',
        'UE IP Address: allocated by PGW, delivered via NAS',
        'DRB Configuration: radio bearer mapped to default EPS bearer',
        'AS Security: ciphering and integrity algorithms activated'
      ],
      ref: 'TS 36.331 §5.3.5',
      color: '#f59e0b'
    },
    {
      id: 'msg-17',
      step: 17,
      from: 'ue',
      to: 'enb',
      label: 'RRC Reconfiguration Complete',
      interface: 'Uu',
      protocol: 'RRC',
      phase: 'bearer',
      description: 'The UE confirms successful radio bearer reconfiguration by sending an RRC Connection Reconfiguration Complete to the eNB, indicating the DRB for the default EPS bearer is now active. The UE has activated the default bearer context and is ready to send user-plane traffic once the E-RAB is confirmed.',
      details: [
        'RRC Message: RRCConnectionReconfigurationComplete',
        'Status: reconfiguration successful',
        'DRB Active: default EPS bearer radio bearer established',
        'UE State: RRC Connected, DRB active',
        'AS Security: active for user and control plane',
        'Uplink Ready: UE can transmit user-plane data on DRB'
      ],
      ref: 'TS 36.331 §5.3.5',
      color: '#f59e0b'
    },
    {
      id: 'msg-18',
      step: 18,
      from: 'enb',
      to: 'mme',
      label: 'Initial Context Setup Response',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'completion',
      description: 'The eNB reports successful UE context establishment to the MME via an S1AP Initial Context Setup Response, providing the eNB S1-U TEID allocated for the default EPS bearer GTP-U tunnel. The MME uses this TEID in the subsequent Modify Bearer Request to complete the user-plane path through the SGW.',
      details: [
        'S1AP Message: InitialContextSetupResponse',
        'E-RAB Setup List: successfully established E-RABs',
        'eNB S1-U TEID: user-plane tunnel endpoint at eNB side',
        'eNB Transport Layer Address: IP address for GTP-U toward SGW',
        'E-RAB Failed to Setup List: empty on success',
        'UE Context: fully established at eNB'
      ],
      ref: 'TS 36.413 §8.6.1',
      color: '#60a5fa'
    },
    {
      id: 'msg-19',
      step: 19,
      from: 'ue',
      to: 'mme',
      label: 'Attach Complete',
      interface: 'S1-MME',
      protocol: 'NAS/S1AP',
      phase: 'completion',
      description: 'The UE sends a NAS Attach Complete to the MME, acknowledging receipt of the Attach Accept and confirming that the default EPS bearer context has been activated. This NAS message is ciphered and integrity-protected and triggers the MME to finalise the attach by updating the bearer path in the SGW.',
      details: [
        'NAS Message Type: Attach Complete',
        'Ciphered: yes, using active NAS security context',
        'Integrity Protected: yes, using KNASint',
        'ESM Message: Activate Default EPS Bearer Context Accept',
        'EPS Bearer Identity: confirms activation of default bearer',
        'Triggers: MME sends Modify Bearer Request to SGW'
      ],
      ref: 'TS 24.301 §8.2.4',
      color: '#34d399'
    },
    {
      id: 'msg-20',
      step: 20,
      from: 'mme',
      to: 'sgw',
      label: 'Modify Bearer Request (eNB TEID)',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'completion',
      description: 'The MME sends a Modify Bearer Request to the SGW with the eNB S1-U TEID obtained from the Initial Context Setup Response, updating the downlink user-plane path to route traffic through the correct eNB. This completes the end-to-end GTP-U tunnel chain UE-eNB-SGW-PGW and enables downlink data delivery to the UE.',
      details: [
        'GTPv2-C Message: Modify Bearer Request',
        'eNB S1-U TEID: downlink tunnel endpoint at eNB',
        'eNB Transport Address: IP address of eNB S1-U interface',
        'EPS Bearer Identity: EBI of the default bearer being updated',
        'Bearer Modification Context: updates SGW downlink forwarding',
        'Effect: completes end-to-end user-plane path for data traffic'
      ],
      ref: 'TS 29.274 §7.2.7',
      color: '#fb923c'
    }
  ]
};
