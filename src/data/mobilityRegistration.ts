import { CallFlow } from '../types';

export const mobilityRegistrationFlow: CallFlow = {
  id: 'mobility-registration',
  name: '5G Mobility Registration Update',
  description: 'UE performs a registration update after moving to a new tracking area served by a different AMF, including old-AMF context transfer, re-authentication, and PDU session continuity.',
  ref: 'TS 23.502 §4.2.2.2.2',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'User Equipment',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE moving into a new AMF service area, triggering a mobility registration update.'
    },
    {
      id: 'ngnb',
      label: 'new gNB',
      sublabel: 'Target (R)AN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'New gNB in the target area forwarding the UE Registration Request to the new AMF.'
    },
    {
      id: 'namf',
      label: 'new AMF',
      sublabel: 'Target AMF',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'New AMF processing the registration; fetches UE context from old AMF.'
    },
    {
      id: 'oamf',
      label: 'old AMF',
      sublabel: 'Source AMF',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'Previous serving AMF providing UE MM and SM context to the new AMF.'
    },
    {
      id: 'udm',
      label: 'UDM',
      sublabel: 'Unified Data Mgmt',
      color: '#f472b6',
      bgColor: '#500724',
      description: 'Updates AMF registration and provides fresh subscription data.'
    },
    {
      id: 'ausf',
      label: 'AUSF',
      sublabel: 'Auth Server Function',
      color: '#a78bfa',
      bgColor: '#2e1065',
      description: 'Re-authenticates the UE using 5G-AKA if triggered by the new AMF.'
    },
    {
      id: 'smf',
      label: 'SMF',
      sublabel: 'Session Mgmt Function',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'Notified of AMF change to update the N11 path for existing PDU sessions.'
    }
  ],
  phases: [
    {
      id: 'initial',
      label: 'Initial Contact',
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
      label: 'Re-authentication',
      color: '#c4b5fd',
      bgColor: 'rgba(167,139,250,0.07)',
      startStep: 6,
      endStep: 9
    },
    {
      id: 'security',
      label: 'Security',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 10,
      endStep: 11
    },
    {
      id: 'subscription',
      label: 'Subscription Update',
      color: '#fbcfe8',
      bgColor: 'rgba(244,114,182,0.07)',
      startStep: 12,
      endStep: 14
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 15,
      endStep: 18
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'ngnb',
      label: 'Registration Request (Mobility)',
      interface: 'Uu',
      protocol: 'NAS/RRC',
      phase: 'initial',
      description: 'The UE sends a Registration Request over the radio interface to the new gNB, indicating a mobility registration update type. The message carries the old GUTI to allow the new AMF to identify and contact the previous AMF for context retrieval.',
      details: [
        'Registration Type: Mobility Registration Update',
        'Old GUTI: carried to identify source AMF',
        'Last Visited TAI: included for tracking area context',
        'UE Capability: security and feature capabilities',
        'PDU Session Status: active sessions requiring continuity'
      ],
      ref: 'TS 24.501 §8.2.6',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'ngnb',
      to: 'namf',
      label: 'Initial UE Message (Registration Req)',
      interface: 'N2',
      protocol: 'NGAP',
      phase: 'initial',
      description: 'The new gNB wraps the received NAS Registration Request in an NGAP Initial UE Message and forwards it to the newly selected AMF. This message also carries RAN-level information such as the UE\'s location and radio access type.',
      details: [
        'Procedure: InitialUEMessage',
        'NAS-PDU: encapsulated Registration Request',
        'User Location Information: target cell and TAI',
        'RRC Establishment Cause: mobility',
        'UE Context Request: included to allow AMF to request context'
      ],
      ref: 'TS 38.413 §8.6.1',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'namf',
      to: 'oamf',
      label: 'Namf_Communication_UEContextTransfer Req',
      interface: 'N14',
      protocol: 'HTTP/2 (SBI)',
      phase: 'ctx_transfer',
      description: 'The new AMF sends a UE context transfer request to the old AMF identified via the old GUTI. This service-based interface call retrieves the UE\'s existing MM context, security context, and PDU session information to enable seamless continuity.',
      details: [
        'Service: Namf_Communication',
        'Operation: UEContextTransfer',
        'SUPI / Old GUTI: used to identify the UE context',
        'Access Type: 3GPP access',
        'Reason: Mobility Registration'
      ],
      ref: 'TS 23.502 §4.2.2.2.2',
      color: '#34d399'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'oamf',
      to: 'namf',
      label: 'UE MM Context + PDU Session Info',
      interface: 'N14',
      protocol: 'HTTP/2 (SBI)',
      phase: 'ctx_transfer',
      description: 'The old AMF responds with the UE\'s complete MM context including security keys, NAS counts, and the list of active PDU sessions with their SMF associations. This allows the new AMF to resume security and coordinate PDU session updates without requiring new session establishment.',
      details: [
        'MM Context: NAS security context, keys, NAS counts',
        'PDU Session List: session IDs, DNN, SMF address per session',
        'SUPI: permanent subscriber identity',
        'Allowed NSSAI: previously granted network slices',
        'UE Radio Capability: cached radio capability info'
      ],
      ref: 'TS 23.502 §4.2.2.2.2',
      color: '#34d399'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'namf',
      to: 'oamf',
      label: 'Namf_Communication_RegistrationComplete',
      interface: 'N14',
      protocol: 'HTTP/2 (SBI)',
      phase: 'ctx_transfer',
      description: 'Once the new AMF has successfully registered the UE, it notifies the old AMF that the context transfer is complete and the UE is now anchored to the new AMF. The old AMF can then release local resources associated with that UE.',
      details: [
        'Service: Namf_Communication',
        'Operation: RegistrationCompleteNotify',
        'SUPI: identifies the transferred UE',
        'Transfer Reason: Mobility Registration',
        'Result: SUCCESS — context accepted by new AMF'
      ],
      ref: 'TS 23.502 §4.2.2.2.2',
      color: '#34d399'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'namf',
      to: 'ausf',
      label: 'Nausf_UEAuthentication_Authenticate Req',
      interface: 'N12',
      protocol: 'HTTP/2 (SBI)',
      phase: 'auth',
      description: 'The new AMF triggers re-authentication by invoking the AUSF authentication service with the UE\'s SUCI or SUPI. Re-authentication may be mandated by local policy or because the old security context cannot be reused across AMFs.',
      details: [
        'Service: Nausf_UEAuthentication',
        'Operation: Authenticate',
        'SUPI or SUCI: UE identity for authentication',
        'Serving Network Name: used for key derivation',
        'Authentication Method: 5G-AKA or EAP-AKA\''
      ],
      ref: 'TS 33.501 §6.1',
      color: '#a78bfa'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'ausf',
      to: 'udm',
      label: 'Nudm_UEAuthentication_Get Request',
      interface: 'N13',
      protocol: 'HTTP/2 (SBI)',
      phase: 'auth',
      description: 'The AUSF requests authentication vectors from the UDM, providing the UE identity and serving network name. The UDM generates fresh authentication vectors using the subscriber\'s long-term key stored in the ARPF.',
      details: [
        'Service: Nudm_UEAuthentication',
        'Operation: Get',
        'SUPI or SUCI: subscriber identity',
        'Serving Network Name: for KAUSF derivation',
        'Supported Auth Methods: 5G-AKA, EAP-AKA\''
      ],
      ref: 'TS 33.501 §6.1.3',
      color: '#f472b6'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'udm',
      to: 'ausf',
      label: 'Auth Vectors (RAND, AUTN, XRES*)',
      interface: 'N13',
      protocol: 'HTTP/2 (SBI)',
      phase: 'auth',
      description: 'The UDM returns a 5G Home Authentication Vector containing the random challenge, authentication token, and expected response. The AUSF uses these to derive the 5G SE AV that will be sent to the AMF for challenge-response with the UE.',
      details: [
        'RAND: random challenge value',
        'AUTN: authentication token for mutual auth',
        'XRES*: expected UE response (hashed)',
        'KAUSF: AUSF-level key material',
        'SUPI: confirmed subscriber identity'
      ],
      ref: 'TS 33.501 §6.1.3.2',
      color: '#f472b6'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'ausf',
      to: 'namf',
      label: '5G SE AV + SUPI',
      interface: 'N12',
      protocol: 'HTTP/2 (SBI)',
      phase: 'auth',
      description: 'The AUSF returns a 5G Security Anchor Function Authentication Vector to the AMF, along with the confirmed SUPI. The AMF will use the RAND and AUTN to challenge the UE and validate the RES* response.',
      details: [
        'RAND: challenge to be forwarded to UE',
        'AUTN: network authentication token',
        'HXRES*: hashed expected response for AMF verification',
        'KSEAF: security anchor key for AMF',
        'SUPI: resolved permanent identity'
      ],
      ref: 'TS 33.501 §6.1.3.2',
      color: '#a78bfa'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'namf',
      to: 'ue',
      label: 'Security Mode Command',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'security',
      description: 'The new AMF issues a NAS Security Mode Command to activate the negotiated security algorithms and establish the new NAS security context after successful authentication. The UE must respond with a Security Mode Complete before the registration proceeds.',
      details: [
        'Selected NAS Integrity Algorithm: e.g. NIA2',
        'Selected NAS Ciphering Algorithm: e.g. NEA2',
        'NAS Key Set Identifier: ngKSI for new security context',
        'Replayed UE Security Capabilities: for tampering detection',
        'IMEISV Request: optional device identity request'
      ],
      ref: 'TS 24.501 §8.2.25',
      color: '#34d399'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'ue',
      to: 'namf',
      label: 'Security Mode Complete',
      interface: 'N1',
      protocol: 'NAS (secured)',
      phase: 'security',
      description: 'The UE confirms activation of the new NAS security context by sending a Security Mode Complete message, now integrity-protected and ciphered using the newly established keys. This completes mutual authentication and activates the secure NAS channel.',
      details: [
        'Message integrity protected: yes, using new NAS keys',
        'Message ciphered: yes, per negotiated algorithm',
        'IMEISV: included if requested in SMC',
        'NAS Message Container: original Registration Request re-included',
        'Result: NAS security context active'
      ],
      ref: 'TS 24.501 §8.2.26',
      color: '#34d399'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'namf',
      to: 'udm',
      label: 'Nudm_UECM_Registration (new AMF)',
      interface: 'N8',
      protocol: 'HTTP/2 (SBI)',
      phase: 'subscription',
      description: 'The new AMF registers itself with the UDM as the serving AMF for this UE, replacing the old AMF registration. This ensures the UDM has the correct AMF address for future network-initiated procedures such as paging or subscription data push.',
      details: [
        'Service: Nudm_UECM',
        'Operation: Registration',
        'SUPI: subscriber identity',
        'AMF Instance ID: new AMF NF instance',
        'Access Type: 3GPP — replaces prior registration'
      ],
      ref: 'TS 23.502 §4.2.2.2.2',
      color: '#22d3ee'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'namf',
      to: 'udm',
      label: 'Nudm_SDM_Get (Subscription Data)',
      interface: 'N8',
      protocol: 'HTTP/2 (SBI)',
      phase: 'subscription',
      description: 'The new AMF retrieves the UE\'s subscription data from the UDM, including allowed NSSAI, access and mobility restrictions, and subscribed DNN list. Fresh subscription data is needed since the context transferred from the old AMF may be stale.',
      details: [
        'Service: Nudm_SDM',
        'Operation: Get',
        'Data Sets Requested: AM, SMF Selection, UE Context in SMF',
        'SUPI: subscriber permanent identity',
        'Plmn ID: serving PLMN identifier'
      ],
      ref: 'TS 29.503 §5.2.2',
      color: '#22d3ee'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'udm',
      to: 'namf',
      label: 'Subscription Data + SDM Subscribe',
      interface: 'N8',
      protocol: 'HTTP/2 (SBI)',
      phase: 'subscription',
      description: 'The UDM returns the requested subscription data and implicitly subscribes the new AMF to receive notifications of any future subscription data changes. This keeps the AMF\'s local copy synchronized with authoritative data in the UDM.',
      details: [
        'Access and Mobility Subscription Data: RAT restrictions, area restrictions',
        'Allowed NSSAI: permitted network slices for this PLMN',
        'SMF Selection Data: DNN and slice mapping',
        'SDM Subscription: AMF subscribes for change notifications',
        'Subscribed AMBR: aggregate max bit rate'
      ],
      ref: 'TS 29.503 §5.2.2',
      color: '#22d3ee'
    },
    {
      id: 'msg-15',
      step: 15,
      from: 'namf',
      to: 'smf',
      label: 'Nsmf_PDUSession_UpdateSMContext (AMF chg)',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'completion',
      description: 'For each active PDU session, the new AMF notifies the responsible SMF of the AMF change so the SMF can update its N11 association to point to the new AMF. This ensures future SM signaling and UPF N4 updates are routed correctly.',
      details: [
        'Service: Nsmf_PDUSession',
        'Operation: UpdateSMContext',
        'PDU Session ID: identifies the session being updated',
        'New AMF ID: NF instance ID of the target AMF',
        'AN Type: 3GPP access — preserves UP path'
      ],
      ref: 'TS 23.502 §4.2.2.2.2',
      color: '#fb923c'
    },
    {
      id: 'msg-16',
      step: 16,
      from: 'smf',
      to: 'namf',
      label: 'Nsmf_PDUSession_UpdateSMContext Resp',
      interface: 'N11',
      protocol: 'HTTP/2 (SBI)',
      phase: 'completion',
      description: 'The SMF acknowledges the AMF change and confirms that the N11 context has been updated. The SMF may also include updated N2 SM Information if UPF path reconfiguration is required due to the new gNB location.',
      details: [
        'Result: success — SM context updated',
        'N2 SM Information: updated if UPF relocation needed',
        'PDU Session ID: echo of the updated session',
        'Cause: AMF change accepted',
        'UPF Path: maintained or modified for new AN anchor'
      ],
      ref: 'TS 23.502 §4.2.2.2.2',
      color: '#fb923c'
    },
    {
      id: 'msg-17',
      step: 17,
      from: 'namf',
      to: 'ue',
      label: 'Registration Accept (new 5G-GUTI, NSSAI)',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'completion',
      description: 'The new AMF sends a Registration Accept to the UE confirming successful mobility registration. A new 5G-GUTI is assigned for the new AMF domain, and the allowed NSSAI reflects the slices permitted in the new tracking area.',
      details: [
        '5G-GUTI: newly assigned GUTI from target AMF',
        'Allowed NSSAI: permitted slices in new TA',
        'PDU Session Status: active sessions confirmed',
        'TAI List: tracking areas served by new AMF',
        'T3512 Value: periodic registration timer'
      ],
      ref: 'TS 24.501 §8.2.7',
      color: '#34d399'
    },
    {
      id: 'msg-18',
      step: 18,
      from: 'ue',
      to: 'namf',
      label: 'Registration Complete',
      interface: 'N1',
      protocol: 'NAS',
      phase: 'completion',
      description: 'The UE sends a Registration Complete message to acknowledge receipt of the new 5G-GUTI and confirm that the mobility registration procedure has concluded successfully. The new AMF can now release any temporary identities and finalize the registered state.',
      details: [
        'Acknowledgement: new 5G-GUTI stored by UE',
        'NAS security: message integrity-protected',
        'Procedure result: UE enters RM-REGISTERED state',
        'Old GUTI: discarded after this confirmation',
        'PDU sessions: maintained with full UP continuity'
      ],
      ref: 'TS 24.501 §8.2.8',
      color: '#34d399'
    }
  ]
};
