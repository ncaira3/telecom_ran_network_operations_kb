import { CallFlow } from '../types';

export const imsRegistrationFlow: CallFlow = {
  id: 'ims-registration',
  name: 'IMS Registration',
  description: 'SIP REGISTER procedure for a UE to register with the IMS core, including P-CSCF discovery, I-CSCF query to HSS for S-CSCF assignment, and mutual authentication via IMS-AKA.',
  ref: 'TS 23.228 §5.1, TS 24.229 §5.1',
  nodes: [
    {
      id: 'ue',
      label: 'UE',
      sublabel: 'IMS Client',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE (VoLTE/VoNR capable) initiating SIP REGISTER to obtain IMS registration.'
    },
    {
      id: 'pcscf',
      label: 'P-CSCF',
      sublabel: 'Proxy CSCF',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'Proxy/entry point into the IMS core; provides SIP compression and performs integrity protection.'
    },
    {
      id: 'icscf',
      label: 'I-CSCF',
      sublabel: 'Interrogating CSCF',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'Queries HSS to find or assign an appropriate S-CSCF for the subscriber.'
    },
    {
      id: 'hss',
      label: 'HSS',
      sublabel: 'Home Subscriber Server',
      color: '#f472b6',
      bgColor: '#500724',
      description: 'Stores IMS subscriber profile and authentication vectors; provides S-CSCF assignment info.'
    },
    {
      id: 'scscf',
      label: 'S-CSCF',
      sublabel: 'Serving CSCF',
      color: '#a78bfa',
      bgColor: '#2e1065',
      description: 'Serves the registered UE; performs SIP session control and service invocation.'
    }
  ],
  phases: [
    {
      id: 'initial_reg',
      label: 'Initial REGISTER',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 3
    },
    {
      id: 'auth_challenge',
      label: 'Auth Challenge',
      color: '#fca5a5',
      bgColor: 'rgba(239,68,68,0.07)',
      startStep: 4,
      endStep: 7
    },
    {
      id: 'auth_reg',
      label: 'Auth REGISTER',
      color: '#c4b5fd',
      bgColor: 'rgba(167,139,250,0.07)',
      startStep: 8,
      endStep: 11
    },
    {
      id: 'completion',
      label: 'Completion',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 12,
      endStep: 14
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue',
      to: 'pcscf',
      label: 'SIP REGISTER (initial, no auth)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'initial_reg',
      description: 'The UE sends an initial SIP REGISTER to the P-CSCF without any Authorization header, announcing its public and private user identities. This bootstraps the registration process and prompts the IMS core to issue an authentication challenge.',
      details: [
        'Method: REGISTER',
        'From: sip:user@home.net',
        'To: sip:user@home.net',
        'Contact: sip:user@ue-ip',
        'No Authorization header present',
        'Via: SIP/2.0/TLS pcscf-addr'
      ],
      ref: 'TS 24.229 §5.1.1.1',
      color: '#f472b6'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'pcscf',
      to: 'icscf',
      label: 'SIP REGISTER (forwarded)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'initial_reg',
      description: 'The P-CSCF forwards the REGISTER to the I-CSCF in the home network after adding a Path header identifying itself. This hand-off transfers responsibility for S-CSCF selection to the interrogating function.',
      details: [
        'Path header added by P-CSCF',
        'Route: icscf.home.net',
        'P-Visited-Network-ID inserted',
        'Forwarded over Mw interface',
        'P-CSCF address recorded in Path'
      ],
      ref: 'TS 24.229 §5.1.1.2',
      color: '#f472b6'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'icscf',
      to: 'hss',
      label: 'Cx-UAR (User-Authorization-Request)',
      interface: 'Cx',
      protocol: 'Diameter',
      phase: 'initial_reg',
      description: 'The I-CSCF sends a User-Authorization-Request to the HSS to determine which S-CSCF should serve this subscriber, or to retrieve existing S-CSCF assignment. The HSS uses the public user identity and visited network ID to make this determination.',
      details: [
        'Command-Code: 300 (UAR)',
        'Public-Identity: sip:user@home.net',
        'Visited-Network-Identifier: visited.net',
        'User-Authorization-Type: REGISTRATION',
        'Auth-Session-State: NO_STATE_MAINTAINED'
      ],
      ref: 'TS 29.228 §6.1.1',
      color: '#22d3ee'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'hss',
      to: 'icscf',
      label: 'Cx-UAA (S-CSCF name/capabilities)',
      interface: 'Cx',
      protocol: 'Diameter',
      phase: 'auth_challenge',
      description: 'The HSS responds with a User-Authorization-Answer containing either the name of an already-assigned S-CSCF or the required S-CSCF capabilities for selection. The I-CSCF uses this information to route the REGISTER to the correct S-CSCF.',
      details: [
        'Command-Code: 300 (UAA)',
        'Result-Code: DIAMETER_SUCCESS (2001)',
        'Server-Name: sip:scscf.home.net (if assigned)',
        'Server-Capabilities: optional capability set',
        'Experimental-Result: may indicate first registration'
      ],
      ref: 'TS 29.228 §6.1.2',
      color: '#22d3ee'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'icscf',
      to: 'scscf',
      label: 'SIP REGISTER (with S-CSCF assigned)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'auth_challenge',
      description: 'The I-CSCF routes the SIP REGISTER to the assigned or selected S-CSCF based on the HSS response. The S-CSCF will now initiate the IMS-AKA authentication procedure with the HSS.',
      details: [
        'Route: sip:scscf.home.net',
        'Original From/To/Contact preserved',
        'Path header carried through',
        'I-CSCF acts as stateless proxy',
        'Request-URI: sip:scscf.home.net'
      ],
      ref: 'TS 24.229 §5.1.1.3',
      color: '#f472b6'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'scscf',
      to: 'hss',
      label: 'Cx-MAR (Multimedia-Auth-Request)',
      interface: 'Cx',
      protocol: 'Diameter',
      phase: 'auth_challenge',
      description: 'The S-CSCF requests IMS-AKA authentication vectors from the HSS via a Multimedia-Auth-Request. This retrieves the RAND, AUTN, XRES, and CK/IK tuple needed to challenge the UE and verify its response.',
      details: [
        'Command-Code: 303 (MAR)',
        'Public-Identity: sip:user@home.net',
        'Private-User-Identity: user@home.net',
        'SIP-Auth-Data-Item: IMS-AKA scheme',
        'SIP-Number-Auth-Items: 1',
        'Server-Name: sip:scscf.home.net'
      ],
      ref: 'TS 29.228 §6.1.5',
      color: '#22d3ee'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'hss',
      to: 'scscf',
      label: 'Cx-MAA (IMS-AKA auth vectors)',
      interface: 'Cx',
      protocol: 'Diameter',
      phase: 'auth_challenge',
      description: 'The HSS returns a Multimedia-Auth-Answer containing the IMS-AKA authentication quintuplet (RAND, AUTN, XRES, CK, IK). The S-CSCF stores XRES and CK/IK to verify the UE\'s subsequent response.',
      details: [
        'Command-Code: 303 (MAA)',
        'Result-Code: DIAMETER_SUCCESS (2001)',
        'SIP-Auth-Data-Item: IMS_AKA',
        'RAND: 128-bit random challenge',
        'AUTN: authentication token',
        'XRES / CK / IK included'
      ],
      ref: 'TS 29.228 §6.1.6',
      color: '#22d3ee'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'scscf',
      to: 'icscf',
      label: '401 Unauthorized (WWW-Authenticate)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'auth_reg',
      description: 'The S-CSCF sends a 401 Unauthorized response carrying the WWW-Authenticate header with the IMS-AKA challenge (RAND and AUTN). The UE must use these values to compute RES and re-register with its credentials.',
      details: [
        'Status: 401 Unauthorized',
        'WWW-Authenticate: Digest algorithm=AKAv1-MD5',
        'realm: home.net',
        'nonce: base64(RAND + AUTN)',
        'ck / ik attributes carried'
      ],
      ref: 'TS 24.229 §5.1.1.4',
      color: '#f472b6'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'icscf',
      to: 'pcscf',
      label: '401 Unauthorized',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'auth_reg',
      description: 'The I-CSCF transparently forwards the 401 Unauthorized response toward the P-CSCF. The I-CSCF acts as a stateless proxy at this stage, preserving the Via and Record-Route path.',
      details: [
        'Status: 401 Unauthorized',
        'WWW-Authenticate header preserved',
        'Via headers decremented',
        'Forwarded over Mw interface',
        'Record-Route maintained'
      ],
      ref: 'TS 24.229 §5.1.1.4',
      color: '#f472b6'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'pcscf',
      to: 'ue',
      label: '401 Unauthorized (challenge)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'auth_reg',
      description: 'The P-CSCF delivers the 401 Unauthorized challenge to the UE over the secure Gm interface. The UE\'s IMS client extracts RAND and AUTN to authenticate the network and compute its RES using the USIM.',
      details: [
        'Status: 401 Unauthorized',
        'WWW-Authenticate: IMS-AKA challenge',
        'RAND: extracted by USIM for RES computation',
        'AUTN: used to authenticate the network',
        'CK/IK: derived for IPsec SA setup'
      ],
      ref: 'TS 24.229 §5.1.1.4',
      color: '#f472b6'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'ue',
      to: 'pcscf',
      label: 'SIP REGISTER (with Authorization header)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'auth_reg',
      description: 'The UE re-sends the SIP REGISTER including an Authorization header with the computed RES value. The P-CSCF forwards this authenticated request back into the IMS core for verification by the S-CSCF.',
      details: [
        'Method: REGISTER',
        'Authorization: Digest username, realm, nonce, uri, response=RES',
        'RES computed by USIM from RAND',
        'IPsec SA established using CK/IK',
        'CSeq incremented from initial attempt'
      ],
      ref: 'TS 24.229 §5.1.1.5',
      color: '#f472b6'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'pcscf',
      to: 'icscf',
      label: 'SIP REGISTER (authenticated)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'completion',
      description: 'The P-CSCF forwards the authenticated SIP REGISTER to the I-CSCF with the Authorization header intact. The I-CSCF will again query the HSS or use cached routing to direct the request to the correct S-CSCF.',
      details: [
        'Authorization header forwarded',
        'Path header re-included',
        'Route: icscf.home.net',
        'P-Visited-Network-ID present',
        'Forwarded over Mw interface'
      ],
      ref: 'TS 24.229 §5.1.1.5',
      color: '#f472b6'
    },
    {
      id: 'msg-13',
      step: 13,
      from: 'icscf',
      to: 'scscf',
      label: 'SIP REGISTER (routed to S-CSCF)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'completion',
      description: 'The I-CSCF routes the authenticated REGISTER to the S-CSCF, which verifies RES against the stored XRES and completes the IMS-AKA mutual authentication. Upon success, the S-CSCF downloads the subscriber profile from the HSS.',
      details: [
        'Route: sip:scscf.home.net',
        'Authorization header carried for RES check',
        'S-CSCF verifies RES == XRES',
        'Cx-SAR (Server-Assignment-Request) triggered to HSS',
        'Subscriber profile downloaded on success'
      ],
      ref: 'TS 24.229 §5.1.1.5',
      color: '#f472b6'
    },
    {
      id: 'msg-14',
      step: 14,
      from: 'scscf',
      to: 'ue',
      label: '200 OK (Registration successful)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'completion',
      description: 'The S-CSCF sends a 200 OK back to the UE via the I-CSCF and P-CSCF, confirming successful IMS registration. The response includes the registration expiry and the P-Associated-URI set for the subscriber.',
      details: [
        'Status: 200 OK',
        'Contact: registered UE contact with expires',
        'P-Associated-URI: list of associated public identities',
        'Service-Route: S-CSCF route for subsequent requests',
        'Expires: registration validity period in seconds',
        'P-CSCF forwards response to UE over TLS'
      ],
      ref: 'TS 24.229 §5.1.1.6',
      color: '#f472b6'
    }
  ]
};
