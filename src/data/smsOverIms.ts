import { CallFlow } from '../types';

export const smsOverImsFlow: CallFlow = {
  id: 'sms-over-ims',
  name: 'SMS over IMS (SIP MESSAGE)',
  description: 'UE sends an SMS message via the IMS core using SIP MESSAGE. The S-CSCF routes to the IP-SM-GW which converts the SIP message to MAP/SMPP toward the SMSC for delivery to the recipient.',
  ref: 'TS 24.341, TS 23.228 §5.4.7a',
  nodes: [
    {
      id: 'ue_a',
      label: 'UE-A',
      sublabel: 'Sending UE',
      color: '#f59e0b',
      bgColor: '#451a03',
      description: 'UE sending an SMS message via IMS using the SIP MESSAGE method.'
    },
    {
      id: 'pcscf',
      label: 'P-CSCF',
      sublabel: 'Proxy CSCF',
      color: '#60a5fa',
      bgColor: '#172554',
      description: 'P-CSCF forwarding the SIP MESSAGE toward S-CSCF.'
    },
    {
      id: 'scscf',
      label: 'S-CSCF',
      sublabel: 'Serving CSCF',
      color: '#34d399',
      bgColor: '#052e16',
      description: 'S-CSCF routing SIP MESSAGE to the IP-SM-GW via iFC trigger.'
    },
    {
      id: 'ipsmgw',
      label: 'IP-SM-GW',
      sublabel: 'IP Short Msg Gateway',
      color: '#a78bfa',
      bgColor: '#2e1065',
      description: 'Interworking gateway converting SIP MESSAGE to MAP Submit toward the SMSC.'
    },
    {
      id: 'smsc',
      label: 'SMSC',
      sublabel: 'Short Msg Service Centre',
      color: '#fb923c',
      bgColor: '#431407',
      description: 'SMS Service Centre storing and forwarding the message to the recipient.'
    }
  ],
  phases: [
    {
      id: 'submission',
      label: 'SMS Submission',
      color: '#93c5fd',
      bgColor: 'rgba(96,165,250,0.07)',
      startStep: 1,
      endStep: 4
    },
    {
      id: 'smsc_delivery',
      label: 'SMSC Processing',
      color: '#fdba74',
      bgColor: 'rgba(251,146,60,0.07)',
      startStep: 5,
      endStep: 6
    },
    {
      id: 'ims_response',
      label: 'IMS Response',
      color: '#6ee7b7',
      bgColor: 'rgba(52,211,153,0.07)',
      startStep: 7,
      endStep: 9
    },
    {
      id: 'delivery_report',
      label: 'Delivery Report',
      color: '#fde68a',
      bgColor: 'rgba(251,191,36,0.07)',
      startStep: 10,
      endStep: 12
    }
  ],
  messages: [
    {
      id: 'msg-1',
      step: 1,
      from: 'ue_a',
      to: 'pcscf',
      label: 'SIP MESSAGE (SMS content)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'submission',
      description: 'UE sends a SIP MESSAGE request carrying the SMS payload. The Content-Type is application/vnd.3gpp.sms and the body contains the SMS Submit TPDU.',
      details: [
        'Method: SIP MESSAGE',
        'To: recipient URI (tel:+1234567890 or sip:)',
        'Content-Type: application/vnd.3gpp.sms',
        'Body: SMS-SUBMIT TPDU (TP-DA, TP-UD)',
        'P-Asserted-Identity: sender'
      ],
      ref: 'TS 24.341 §5.3.1, RFC 3428',
      color: '#f472b6'
    },
    {
      id: 'msg-2',
      step: 2,
      from: 'pcscf',
      to: 'scscf',
      label: 'SIP MESSAGE (forwarded)',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'submission',
      description: 'P-CSCF forwards the SIP MESSAGE to S-CSCF. P-CSCF adds the P-Access-Network-Info header.',
      details: [
        'Method: SIP MESSAGE forwarded',
        'P-Access-Network-Info: access type + cell-id',
        'Record-Route: P-CSCF inserted'
      ],
      ref: 'TS 24.229',
      color: '#f472b6'
    },
    {
      id: 'msg-3',
      step: 3,
      from: 'scscf',
      to: 'scscf',
      label: 'iFC: route to IP-SM-GW',
      interface: 'ISC',
      protocol: 'Internal',
      phase: 'submission',
      description: 'S-CSCF evaluates the iFC and matches the SMS trigger point, routing the SIP MESSAGE to the IP-SM-GW as a third-party server.',
      details: [
        'iFC trigger: Method=MESSAGE',
        'Service Point Trigger matched',
        'Route to IP-SM-GW SIP URI',
        'Third-party registration applies'
      ],
      ref: 'TS 24.229, TS 24.341',
      color: '#34d399'
    },
    {
      id: 'msg-4',
      step: 4,
      from: 'scscf',
      to: 'ipsmgw',
      label: 'SIP MESSAGE (ISC leg)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'submission',
      description: 'S-CSCF forwards the SIP MESSAGE to the IP-SM-GW via the ISC interface. The IP-SM-GW will convert it to a traditional MAP SMS Submit.',
      details: [
        'Method: SIP MESSAGE to IP-SM-GW',
        'SMS-SUBMIT TPDU in body',
        'Originating address',
        'Destination number'
      ],
      ref: 'TS 24.341',
      color: '#34d399'
    },
    {
      id: 'msg-5',
      step: 5,
      from: 'ipsmgw',
      to: 'smsc',
      label: 'MAP MO-Forward-SM (SMS Submit)',
      interface: 'MAP',
      protocol: 'SS7/SIGTRAN',
      phase: 'smsc_delivery',
      description: 'IP-SM-GW converts the SIP MESSAGE to a MAP Mobile-Originated-Forward-Short-Message (or SMPP Submit_SM) and submits it to the SMSC.',
      details: [
        'Operation: MAP MO-Forward-SM',
        'TP-DA: destination address',
        'TP-OA: originating address from IMS',
        'SMS text: TP-UD payload',
        'SMPP alternative for IP-connected SMSC'
      ],
      ref: 'TS 29.002 (MAP), SMPP v3.4',
      color: '#a78bfa'
    },
    {
      id: 'msg-6',
      step: 6,
      from: 'smsc',
      to: 'ipsmgw',
      label: 'MAP Forward-SM ack (or SMPP Submit_SM_resp)',
      interface: 'MAP',
      protocol: 'SS7/SIGTRAN',
      phase: 'smsc_delivery',
      description: 'SMSC acknowledges receipt of the SMS and returns a message reference number. The SMSC will now attempt delivery to the recipient.',
      details: [
        'Operation: MAP MO-Forward-SM ack',
        'Message-Reference: assigned by SMSC',
        'SMSC status: queued for delivery',
        'Delivery attempt initiated'
      ],
      ref: 'TS 29.002',
      color: '#fb923c'
    },
    {
      id: 'msg-7',
      step: 7,
      from: 'ipsmgw',
      to: 'scscf',
      label: '200 OK (SMS accepted)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'ims_response',
      description: 'IP-SM-GW returns 200 OK to the S-CSCF confirming the SMS has been submitted to the SMSC.',
      details: [
        'Status: 200 OK',
        'SMS accepted by SMSC',
        'Message-Reference included in response body'
      ],
      ref: 'TS 24.341',
      color: '#34d399'
    },
    {
      id: 'msg-8',
      step: 8,
      from: 'scscf',
      to: 'pcscf',
      label: '200 OK',
      interface: 'Mw',
      protocol: 'SIP',
      phase: 'ims_response',
      description: 'S-CSCF propagates the 200 OK back toward the UE.',
      details: [
        'Status: 200 OK forwarded'
      ],
      ref: 'RFC 3261',
      color: '#f472b6'
    },
    {
      id: 'msg-9',
      step: 9,
      from: 'pcscf',
      to: 'ue_a',
      label: '200 OK (SMS submitted)',
      interface: 'Gm',
      protocol: 'SIP/TLS',
      phase: 'ims_response',
      description: 'UE receives 200 OK confirming the SMS has been successfully submitted to the network. The sending UE shows the message as sent.',
      details: [
        'Status: 200 OK',
        'Message sent confirmation',
        'Optional: Message-Reference for delivery report correlation'
      ],
      ref: 'RFC 3261, TS 24.341',
      color: '#f472b6'
    },
    {
      id: 'msg-10',
      step: 10,
      from: 'smsc',
      to: 'ipsmgw',
      label: 'MAP MT-Forward-SM Status (delivery report)',
      interface: 'MAP',
      protocol: 'SS7/SIGTRAN',
      phase: 'delivery_report',
      description: 'After delivering the SMS to the recipient, the SMSC sends a delivery report back to the IP-SM-GW if the sender requested one (TP-SRR=1).',
      details: [
        'Operation: MAP MT-Forward-SM ack or Status Report',
        'TP-ST: delivered/failed',
        'Delivery timestamp',
        'Recipient address'
      ],
      ref: 'TS 29.002',
      color: '#fb923c'
    },
    {
      id: 'msg-11',
      step: 11,
      from: 'ipsmgw',
      to: 'scscf',
      label: 'SIP MESSAGE (Delivery Report)',
      interface: 'ISC',
      protocol: 'SIP',
      phase: 'delivery_report',
      description: 'IP-SM-GW encapsulates the SMS status report in a new SIP MESSAGE and sends it toward the originating UE via S-CSCF.',
      details: [
        'Method: SIP MESSAGE',
        'Content-Type: application/vnd.3gpp.sms',
        'Body: SMS-STATUS-REPORT TPDU',
        'TP-MR: message reference'
      ],
      ref: 'TS 24.341',
      color: '#34d399'
    },
    {
      id: 'msg-12',
      step: 12,
      from: 'scscf',
      to: 'ue_a',
      label: 'SIP MESSAGE (Delivery Report) via P-CSCF',
      interface: 'ISC',
      protocol: 'SIP/TLS',
      phase: 'delivery_report',
      description: 'Delivery report reaches UE-A confirming the message was delivered to the recipient. UE updates the message status to delivered.',
      details: [
        'Method: SIP MESSAGE delivery report',
        'TP-ST: 0x00 (short message received by SME)',
        'UE shows: delivered tick/checkmark'
      ],
      ref: 'TS 24.341',
      color: '#f472b6'
    }
  ]
};
