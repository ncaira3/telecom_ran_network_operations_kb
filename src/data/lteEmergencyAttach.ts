import { CallFlow } from '../types';

export const lteEmergencyAttachFlow: CallFlow = {
  id: 'lte-emergency-attach',
  name: 'LTE Emergency Attach (No Valid Subscription)',
  description: 'UE without a valid subscription (e.g., no SIM, expired SIM) attaches to LTE for emergency call service only. The network grants limited EPS access for IMS emergency without authentication.',
  ref: 'TS 23.401 §5.3.2, TS 24.301 §5.5.1.2.6',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'Emergency Device',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE without valid credentials requesting emergency-only LTE access.'
    },
    {
      id: 'enb',
      label: 'eNB',
      sublabel: 'E-UTRAN',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'eNB accepting emergency RRC establishment regardless of UE credentials.'
    },
    {
      id: 'mme',
      label: 'MME',
      sublabel: 'Mobility Mgmt Entity',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'MME granting emergency attach without full authentication; creates emergency bearer.'
    },
    {
      id: 'sgw',
      label: 'SGW',
      sublabel: 'Serving Gateway',
      color: '#2dd4bf',
      bgColor: '#042f2e',
      description: 'SGW establishing emergency default bearer.'
    },
    {
      id: 'pgw',
      label: 'PGW',
      sublabel: 'PDN Gateway',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'PGW allocating IP address for emergency IMS PDN connection only.'
    }
  ],
  phases: [
    {
      id: 'attach_req',
      label: 'Emergency Attach',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 1,
      endStep: 3
    },
    {
      id: 'bearer',
      label: 'Emergency Bearer',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 4,
      endStep: 7
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 8,
      endStep: 9
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'enb',
      label: 'Attach Request (Emergency, IMEI)',
      interface: 'Uu',
      protocol: 'NAS/RRC',
      phase: 'attach_req',
      description: 'UE sends an Attach Request with attach type set to EPS Emergency Attach. Identity is the IMEI or random TMSI since no valid IMSI/USIM is available. The request signals to the network that only emergency bearer services are required.',
      details: [
        'Attach Type: EPS Emergency Attach',
        'UE Identity: IMEI (no valid IMSI)',
        'Emergency Bearer Services Requested',
        'No NAS security context available'
      ],
      ref: 'TS 24.301 §5.5.1.2.6',
      color: '#f59e0b'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'enb',
      to: 'mme',
      label: 'Initial UE Message (Emergency Attach)',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'attach_req',
      description: 'eNB forwards the Emergency Attach to MME encapsulated in an S1AP Initial UE Message. The establishment cause is set to emergency, alerting the MME to apply emergency attach handling and bypass normal HSS authentication.',
      details: [
        'NAS-PDU: Emergency Attach Request',
        'Establishment Cause: emergency',
        'Emergency Indication: true',
        'ECGI and TAI: UE location identifiers included'
      ],
      ref: 'TS 36.413',
      color: '#60a5fa'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'mme',
      to: 'mme',
      label: 'Skip HSS auth (unauthenticated emergency)',
      interface: 'S6a',
      protocol: 'Internal',
      phase: 'attach_req',
      description: 'For emergency attach without valid credentials, MME skips HSS authentication query and assigns a GUTI without verifying IMSI. Null integrity and ciphering algorithms (NIA0/NEA0) may be applied per operator policy for the emergency NAS connection.',
      details: [
        'No S6a query performed',
        'GUTI assigned without HSS validation',
        'NAS security: null integrity (NIA0)',
        'Emergency only bearer will be established'
      ],
      ref: 'TS 23.401, TS 33.401 §7.2.4.1',
      color: '#34d399'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'mme',
      to: 'sgw',
      label: 'Create Session Request (Emergency APN)',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'bearer',
      description: 'MME requests SGW to create an emergency PDN connection to the emergency APN (sos). Emergency bearers have pre-configured parameters and are established without a subscriber profile from the HSS.',
      details: [
        'APN: sos (emergency)',
        'IMSI not available (IMEI used)',
        'Emergency Indication',
        'No subscription check',
        'EPS Bearer QoS: default emergency'
      ],
      ref: 'TS 29.274',
      color: '#fb923c'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'sgw',
      to: 'pgw',
      label: 'Create Session Request (sos APN)',
      interface: 'S5S8',
      protocol: 'GTPv2-C',
      phase: 'bearer',
      description: 'SGW forwards the emergency session request to PGW over S5/S8, which connects to the IMS emergency entry point APN. The PGW applies static emergency QoS without PCRF interaction.',
      details: [
        'Emergency APN: sos',
        'No PCRF interaction for emergency',
        'Static emergency QoS',
        'IP address from emergency pool'
      ],
      ref: 'TS 29.274',
      color: '#2dd4bf'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'pgw',
      to: 'sgw',
      label: 'Create Session Response (emergency IP)',
      interface: 'S5S8',
      protocol: 'GTPv2-C',
      phase: 'bearer',
      description: 'PGW allocates an IP address from the emergency pool and returns the GTP-U endpoint to the SGW. No PCRF interaction is performed; emergency QoS parameters are applied from a static local configuration.',
      details: [
        'Emergency UE IP allocated',
        'PGW TEID (S5/S8)',
        'No PCRF (emergency bypass)',
        'APN: sos'
      ],
      ref: 'TS 29.274',
      color: '#2dd4bf'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'sgw',
      to: 'mme',
      label: 'Create Session Response',
      interface: 'S11',
      protocol: 'GTPv2-C',
      phase: 'bearer',
      description: 'SGW confirms the emergency bearer creation to the MME with GTP-U endpoints and cause code. The MME now has all parameters needed to establish the UE context at the eNB and deliver the Attach Accept.',
      details: [
        'Cause: Request Accepted',
        'SGW TEID (S11)',
        'Emergency default bearer established',
        'SGW S1-U TEID for eNB user-plane tunnel'
      ],
      ref: 'TS 29.274',
      color: '#fb923c'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'mme',
      to: 'enb',
      label: 'Initial Context Setup + Attach Accept',
      interface: 'S1-MME',
      protocol: 'S1AP',
      phase: 'completion',
      description: 'MME establishes the UE context at the eNB and sends the Attach Accept with the emergency APN and allocated IP address. The UE is granted limited EPS access restricted to emergency services only and can now initiate an IMS emergency call.',
      details: [
        'Attach Accept: Emergency Bearer',
        'APN: sos',
        'Emergency IP address',
        'GUTI (temporary)',
        'ESM: Activate Default EPS Bearer (emergency QoS)',
        'Restriction: emergency services only'
      ],
      ref: 'TS 24.301',
      color: '#60a5fa'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'ue',
      to: 'mme',
      label: 'Attach Complete',
      interface: 'S1-MME',
      protocol: 'NAS/S1AP',
      phase: 'completion',
      description: 'UE confirms attachment and activation of the emergency default EPS bearer. The UE can now register with IMS emergency services including P-CSCF discovery, SIP REGISTER, and INVITE to urn:service:sos.',
      details: [
        'Attach Complete',
        'Emergency bearer active',
        'UE proceeds to IMS emergency registration and call',
        'ESM: Activate Default EPS Bearer Context Accept'
      ],
      ref: 'TS 24.301',
      color: '#34d399'
    }
  ]
};
