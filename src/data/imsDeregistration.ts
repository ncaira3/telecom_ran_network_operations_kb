import { CallFlow } from '../types';

export const imsDeregistrationFlow: CallFlow = {
  id: 'ims-deregistration',
  name: 'IMS Deregistration',
  description: 'UE sends a SIP REGISTER with Expires: 0 to deregister from the IMS core. The S-CSCF updates HSS and terminates third-party registrations at application servers.',
  ref: 'TS 23.228 §5.1.6, TS 24.229 §5.1.1.4',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'IMS Client',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE initiating IMS deregistration, e.g., on power-off or SIM removal.'
    },
    {
      id: 'pcscf',
      label: 'P-CSCF',
      sublabel: 'Proxy CSCF',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'P-CSCF that forwards the REGISTER Expires:0 and cancels QoS reservations.'
    },
    {
      id: 'scscf',
      label: 'S-CSCF',
      sublabel: 'Serving CSCF',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'S-CSCF processing the deregistration, notifying HSS and invoking service logic.'
    },
    {
      id: 'hss',
      label: 'HSS',
      sublabel: 'Home Subscriber Server',
      color: '#f472b6',
      bgColor: '#500724',
      description: 'Stores and removes the SIP registration for the IMPU.'
    },
    {
      id: 'as',
      label: 'AS',
      sublabel: 'Application Server',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'Third-party application server notified of deregistration via iFC-triggered SIP.'
    }
  ],
  phases: [
    {
      id: 'dereg_request',
      label: 'Deregistration',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 1,
      endStep: 3
    },
    {
      id: 'hss_update',
      label: 'HSS Update',
      color: '#fbcfe8',
      bgColor: 'rgba(244,114,182,0.07)',
      startStep: 4,
      endStep: 5
    },
    {
      id: 'third_party',
      label: '3rd Party Notify',
      color: '#c7d2fe',
      bgColor: 'rgba(129,140,248,0.07)',
      startStep: 6,
      endStep: 8
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 9,
      endStep: 10
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'pcscf',
      label: 'SIP REGISTER (Expires: 0)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'dereg_request',
      description: 'UE sends a SIP REGISTER with Expires header set to 0, indicating it wishes to remove all registrations for the public user identity. The request includes the contact to deregister.',
      details: [
        'Method: REGISTER',
        'Expires: 0',
        'Contact: deregistered URI or *',
        'Authorization: valid credentials',
        'P-Access-Network-Info header'
      ],
      ref: 'RFC 3261, TS 24.229 §5.1.1.4',
      color: '#f472b6'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'pcscf',
      to: 'scscf',
      label: 'SIP REGISTER (Expires: 0, forwarded)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'dereg_request',
      description: 'P-CSCF forwards the REGISTER Expires:0 to the S-CSCF. P-CSCF also cancels any resource reservations (e.g., Rx/PCRF QoS) associated with this registration.',
      details: [
        'Forwarded REGISTER Expires:0',
        'P-CSCF removes its binding',
        'Rx session tear-down triggered'
      ],
      ref: 'TS 24.229',
      color: '#f472b6'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'scscf',
      to: 'hss',
      label: 'Cx-SAR (Server-Assignment-Request, TIMEOUT_DEREGISTRATION)',
      interface: 'Cx',
      protocol: 'Diameter',
      phase: 'dereg_request',
      description: 'S-CSCF informs HSS of the deregistration using the Cx Server-Assignment-Request with assignment type USER_DEREGISTRATION.',
      details: [
        'SAR: Server-Assignment-Type = USER_DEREGISTRATION',
        'Public-Identity (IMPU)',
        'Server-Name (S-CSCF URI)'
      ],
      ref: 'TS 29.229 (Cx/Dx)',
      color: '#22d3ee'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'hss',
      to: 'scscf',
      label: 'Cx-SAA (Server-Assignment-Answer, success)',
      interface: 'Cx',
      protocol: 'Diameter',
      phase: 'hss_update',
      description: 'HSS acknowledges the deregistration and clears the S-CSCF assignment for the IMPU. The subscriber is no longer registered in the HSS.',
      details: [
        'SAA: Result-Code = DIAMETER_SUCCESS',
        'User-Data cleared',
        'S-CSCF assignment removed for IMPU'
      ],
      ref: 'TS 29.229',
      color: '#22d3ee'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'scscf',
      to: 'scscf',
      label: 'iFC processing (deregistration service logic)',
      interface: 'ISC',
      protocol: 'Internal',
      phase: 'hss_update',
      description: 'S-CSCF checks the Initial Filter Criteria (iFC) to determine if any application servers need to be notified of the deregistration event.',
      details: [
        'iFC evaluation: deregistration trigger',
        'Matching AS: voicemail, presence, RCS',
        'Third-party REGISTER with Expires:0 to be sent'
      ],
      ref: 'TS 24.229 §5.1.1.4.4',
      color: '#34d399'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'scscf',
      to: 'as',
      label: 'SIP REGISTER (Expires: 0, 3rd party)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'third_party',
      description: 'S-CSCF sends a third-party SIP REGISTER with Expires:0 to any Application Servers that had been notified of registration, allowing them to clean up state.',
      details: [
        'Third-party REGISTER Expires:0',
        'Contact: deregistered',
        'Application Server: voicemail/presence/RCS',
        'AS removes subscriber session'
      ],
      ref: 'TS 24.229',
      color: '#34d399'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'as',
      to: 'scscf',
      label: '200 OK (deregistration acknowledged)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'third_party',
      description: 'Application server acknowledges the deregistration notification and removes any associated state for the subscriber.',
      details: [
        '200 OK',
        'AS state cleared',
        'Active sessions (if any) will be terminated'
      ],
      ref: 'TS 24.229',
      color: '#818cf8'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'scscf',
      to: 'pcscf',
      label: '200 OK',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'third_party',
      description: 'S-CSCF sends 200 OK back to P-CSCF confirming the deregistration has been processed.',
      details: [
        '200 OK',
        'Contact removed',
        'Registration state: deregistered'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'pcscf',
      to: 'ue',
      label: '200 OK (deregistration confirmed)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'completion',
      description: 'P-CSCF delivers the 200 OK to the UE confirming successful IMS deregistration. The UE removes the IMS registration state.',
      details: [
        '200 OK',
        'UE removes P-CSCF association',
        'IMS stack deregistered',
        'IMS PDU session may now be released'
      ],
      ref: 'RFC 3261, TS 24.229',
      color: '#f472b6'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'ue',
      to: 'ue',
      label: 'IMS PDU Session Release (local trigger)',
      interface: 'N1',
      protocol: 'Internal',
      phase: 'completion',
      description: 'UE optionally initiates PDU Session Release for the IMS APN/DNN now that IMS registration is complete, returning the IMS PDU session resources to the network.',
      details: [
        'PDU Session Release Request triggered locally',
        'IMS DNN released',
        'SIP stack shut down'
      ],
      ref: 'TS 23.502 §4.3.4',
      color: '#f59e0b'
    }
  ]
};
