import { CallFlow } from '../types';

export const e2eSmsJourneyFlow: CallFlow = {
  id: 'e2e-sms-journey',
  name: 'E2E: SMS Journey (UE to UE via IMS + SMSC)',
  description: 'Complete SMS lifecycle from sender typing a message through IMS SIP MESSAGE delivery, IP-SM-GW conversion to MAP, SMSC storage and delivery, and final delivery report back to the sender — across two IMS-registered UEs.',
  ref: 'TS 24.341, TS 23.228, TS 23.040',
  nodes: [
    {
      id: 'ue_a',
      label: 'UE-A',
      sublabel: 'SMS Sender',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE sending an SMS message via IMS.'
    },
    {
      id: 'pcscf_a',
      label: 'P-CSCF-A',
      sublabel: 'Proxy CSCF',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'P-CSCF forwarding SIP MESSAGE toward S-CSCF.'
    },
    {
      id: 'scscf',
      label: 'S-CSCF',
      sublabel: 'Serving CSCF',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'S-CSCF routing SIP MESSAGE to IP-SM-GW via iFC.'
    },
    {
      id: 'ipsmgw',
      label: 'IP-SM-GW',
      sublabel: 'SMS Gateway',
      color: '#a78bfa',
      bgColor: '#2e1065',
      description: 'IP-SM-GW converting SIP MESSAGE to MAP for SMSC submission and vice versa.'
    },
    {
      id: 'smsc',
      label: 'SMSC',
      sublabel: 'SMS Centre',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'SMSC storing and delivering the SMS to the recipient UE.'
    },
    {
      id: 'ue_b',
      label: 'UE-B',
      sublabel: 'SMS Recipient',
      color: '#818cf8',
      bgColor: '#1e1b4b',
      description: 'Recipient UE receiving the SMS via IMS SIP MESSAGE from IP-SM-GW.'
    }
  ],
  phases: [
    {
      id: 'mo_send',
      label: 'MO Submission',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 5
    },
    {
      id: 'smsc_store',
      label: 'SMSC Processing',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 6,
      endStep: 8
    },
    {
      id: 'mt_deliver',
      label: 'MT Delivery',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 9,
      endStep: 13
    },
    {
      id: 'dr',
      label: 'Delivery Report',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 14,
      endStep: 17
    }
  ],
  messages: [
    {
      id: 'm1',
      step: 1,
      from: 'ue_a',
      to: 'pcscf_a',
      label: 'SIP MESSAGE (SMS-SUBMIT TPDU)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'mo_send',
      color: '#f472b6',
      description: 'UE-A sends SMS via SIP MESSAGE. Body contains SMS-SUBMIT TPDU with destination number and text. The TP-SRR flag is set to request a delivery report.',
      details: [
        'SIP MESSAGE',
        'Content-Type: application/vnd.3gpp.sms',
        'Body: SMS-SUBMIT (TP-DA TP-UD TP-VP TP-SRR=1)',
        'P-Asserted-Identity: UE-A'
      ],
      ref: 'TS 24.341'
    },
    {
      id: 'm2',
      step: 2,
      from: 'pcscf_a',
      to: 'scscf',
      label: 'SIP MESSAGE (forwarded)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'mo_send',
      color: '#f472b6',
      description: 'P-CSCF-A forwards the SIP MESSAGE to S-CSCF. P-Access-Network-Info header is appended to carry access-type and cell identity. Record-Route is maintained.',
      details: [
        'SIP MESSAGE forwarded',
        'P-Access-Network-Info: 3GPP-NR or IEEE-802.11'
      ],
      ref: 'TS 24.229'
    },
    {
      id: 'm3',
      step: 3,
      from: 'scscf',
      to: 'ipsmgw',
      label: 'SIP MESSAGE (iFC route to IP-SM-GW)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'mo_send',
      color: '#34d399',
      description: 'S-CSCF evaluates initial Filter Criteria and routes the SIP MESSAGE to the IP-SM-GW for SMS interworking. The IP-SM-GW is configured as a third-party application server.',
      details: [
        'iFC trigger: Method=MESSAGE',
        'Route to IP-SM-GW',
        'SMS-SUBMIT TPDU in body'
      ],
      ref: 'TS 24.229'
    },
    {
      id: 'm4',
      step: 4,
      from: 'ipsmgw',
      to: 'smsc',
      label: 'MAP MO-Forward-SM (Submit)',
      interface: 'MAP',
      protocol: 'SS7/SIGTRAN',
      phase: 'mo_send',
      color: '#a78bfa',
      description: 'IP-SM-GW converts the SIP MESSAGE to a MAP MO-Forward-Short-Message and submits it to the SMSC. Originating address is derived from P-Asserted-Identity.',
      details: [
        'MAP MO-Forward-SM',
        'SM-RP-OA: sender MSISDN (from P-A-I)',
        'SM-RP-DA: SMSC address',
        'TPDU: SMS-SUBMIT'
      ],
      ref: 'TS 29.002'
    },
    {
      id: 'm5',
      step: 5,
      from: 'smsc',
      to: 'ipsmgw',
      label: 'MAP MO-Forward-SM ack',
      interface: 'MAP',
      protocol: 'SS7/SIGTRAN',
      phase: 'mo_send',
      color: '#fb923c',
      description: 'SMSC acknowledges receipt of the MO-Forward-SM operation. A Message-Reference is assigned for subsequent delivery report correlation. SMSC queues the message for delivery.',
      details: [
        'MAP ack',
        'Message-Reference for delivery report correlation',
        'SMSC queues for delivery'
      ],
      ref: 'TS 29.002'
    },
    {
      id: 'm6',
      step: 6,
      from: 'ipsmgw',
      to: 'scscf',
      label: '200 OK (SMS accepted)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'smsc_store',
      color: '#34d399',
      description: 'IP-SM-GW returns 200 OK to S-CSCF confirming the SMSC accepted the message. The 200 OK propagates back toward UE-A via the SIP dialog path.',
      details: [
        '200 OK',
        'Message accepted by SMSC',
        'UE-A will receive 200 OK'
      ],
      ref: 'TS 24.341'
    },
    {
      id: 'm7',
      step: 7,
      from: 'scscf',
      to: 'ue_a',
      label: '200 OK via P-CSCF (sent confirmation)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'smsc_store',
      color: '#f472b6',
      description: '200 OK is forwarded through P-CSCF-A and reaches UE-A. The sending UE marks the message as sent and awaits a delivery report.',
      details: [
        '200 OK',
        'UE-A: SMS sent status shown'
      ],
      ref: 'RFC 3261'
    },
    {
      id: 'm8',
      step: 8,
      from: 'smsc',
      to: 'smsc',
      label: 'Store + deliver attempt to UE-B',
      interface: 'MAP',
      protocol: 'Internal',
      phase: 'smsc_store',
      color: '#fb923c',
      description: 'SMSC attempts delivery to UE-B. It first queries the HLR for UE-B routing information to determine the serving MSC/SGSN or IP-SM-GW address.',
      details: [
        'SMSC: Send-Routing-Info-for-SM to HLR',
        'HLR: returns IMSI + MSC address',
        'SMSC: routes via MAP MT-Forward-SM'
      ],
      ref: 'TS 23.040'
    },
    {
      id: 'm9',
      step: 9,
      from: 'smsc',
      to: 'ipsmgw',
      label: 'MAP MT-Forward-SM (deliver to UE-B)',
      interface: 'MAP',
      protocol: 'SS7/SIGTRAN',
      phase: 'mt_deliver',
      color: '#fb923c',
      description: 'SMSC delivers the SMS to UE-B via the IP-SM-GW, which handles IMS-registered subscribers. The TPDU contains SMS-DELIVER with originating address and message body.',
      details: [
        'MAP MT-Forward-SM',
        'TPDU: SMS-DELIVER (sender TP-OA text)',
        'Delivered to IP-SM-GW for IMS routing'
      ],
      ref: 'TS 29.002'
    },
    {
      id: 'm10',
      step: 10,
      from: 'ipsmgw',
      to: 'scscf',
      label: 'SIP MESSAGE (SMS-DELIVER to UE-B)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'mt_deliver',
      color: '#a78bfa',
      description: 'IP-SM-GW sends a SIP MESSAGE containing the SMS-DELIVER TPDU toward UE-B via S-CSCF. The Request-URI is set to UE-B IMPU derived from routing info.',
      details: [
        'SIP MESSAGE',
        'To: UE-B IMPU',
        'Content-Type: application/vnd.3gpp.sms',
        'Body: SMS-DELIVER TPDU'
      ],
      ref: 'TS 24.341'
    },
    {
      id: 'm11',
      step: 11,
      from: 'scscf',
      to: 'pcscf_a',
      label: 'SIP MESSAGE (routed to UE-B P-CSCF)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'mt_deliver',
      color: '#f472b6',
      description: 'S-CSCF looks up UE-B registration and routes the SIP MESSAGE to the P-CSCF currently serving UE-B. The path follows UE-B service route.',
      details: [
        'SIP MESSAGE',
        'Routed to UE-B P-CSCF'
      ],
      ref: 'TS 24.229'
    },
    {
      id: 'm12',
      step: 12,
      from: 'pcscf_a',
      to: 'ue_b',
      label: 'SIP MESSAGE (incoming SMS)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'mt_deliver',
      color: '#f472b6',
      description: 'UE-B receives the SIP MESSAGE over the secured Gm interface. It extracts the SMS text from the SMS-DELIVER TPDU and presents a notification to the user.',
      details: [
        'SIP MESSAGE delivered',
        'Content-Type: application/vnd.3gpp.sms',
        'SMS-DELIVER: sender number + text body',
        'UE-B: notification shown'
      ],
      ref: 'RFC 3428'
    },
    {
      id: 'm13',
      step: 13,
      from: 'ue_b',
      to: 'ipsmgw',
      label: '200 OK (SMS received)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'mt_deliver',
      color: '#818cf8',
      description: 'UE-B returns 200 OK confirming receipt and storage of the incoming SIP MESSAGE. The response propagates back to the IP-SM-GW via S-CSCF.',
      details: [
        '200 OK',
        'SMS stored in UE-B inbox',
        'Delivery confirmed to IP-SM-GW'
      ],
      ref: 'RFC 3261'
    },
    {
      id: 'm14',
      step: 14,
      from: 'ipsmgw',
      to: 'smsc',
      label: 'MAP MT-Forward-SM ack (delivered)',
      interface: 'MAP',
      protocol: 'SS7/SIGTRAN',
      phase: 'dr',
      color: '#a78bfa',
      description: 'IP-SM-GW returns the MAP MT-Forward-SM acknowledgement to the SMSC confirming successful delivery to UE-B. SMSC can now generate a status report.',
      details: [
        'MT-Forward-SM ack',
        'SM delivered',
        'SMSC generates status report'
      ],
      ref: 'TS 29.002'
    },
    {
      id: 'm15',
      step: 15,
      from: 'smsc',
      to: 'ipsmgw',
      label: 'MAP SMS-STATUS-REPORT',
      interface: 'MAP',
      protocol: 'SS7/SIGTRAN',
      phase: 'dr',
      color: '#fb923c',
      description: 'SMSC sends the delivery status report back toward UE-A because TP-SRR=1 was set in the original submit. The Message-Reference correlates the report to the original message.',
      details: [
        'SMS-STATUS-REPORT',
        'TP-ST: 0x00 (short message received)',
        'Message-Reference correlated',
        'Forwarded toward UE-A'
      ],
      ref: 'TS 23.040'
    },
    {
      id: 'm16',
      step: 16,
      from: 'ipsmgw',
      to: 'scscf',
      label: 'SIP MESSAGE (status report to UE-A)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'dr',
      color: '#a78bfa',
      description: 'IP-SM-GW encapsulates the SMS-STATUS-REPORT TPDU in a new SIP MESSAGE and routes it toward UE-A via S-CSCF. The TP-MR field references the original submission.',
      details: [
        'SIP MESSAGE',
        'SMS-STATUS-REPORT TPDU',
        'TP-MR: message reference',
        'Routed to UE-A via S-CSCF'
      ],
      ref: 'TS 24.341'
    },
    {
      id: 'm17',
      step: 17,
      from: 'scscf',
      to: 'ue_a',
      label: 'SIP MESSAGE (delivery report)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'dr',
      color: '#f472b6',
      description: 'UE-A receives the delivery confirmation via SIP MESSAGE forwarded through P-CSCF-A. The SMS client updates the message status to delivered. End-to-end SMS journey is complete.',
      details: [
        'SIP MESSAGE: delivery report',
        'TP-ST: delivered',
        'UE-A shows: delivered tick/checkmark',
        'End-to-end SMS delivered'
      ],
      ref: 'TS 24.341'
    }
  ]
};
