import { CallFlow } from '../types';

// ── 5G Registration & Mobility ──────────────────────────────────────────
import { nrRegistrationFlow } from './nrRegistration';
import { mobilityRegistrationFlow } from './mobilityRegistration';
import { periodicRegistrationFlow } from './periodicRegistration';
import { ueDeregistrationFlow } from './ueDeregistration';
import { networkDeregistrationFlow } from './networkDeregistration';
import { emergencyRegistrationFlow } from './emergencyRegistration';
import { ueConfigUpdateFlow } from './ueConfigUpdate';
import { networkTriggeredServiceRequestFlow } from './networkTriggeredServiceRequest';

// ── 5G Session Management ───────────────────────────────────────────────
import { pduSessionEstablishmentFlow } from './pduSessionEstablishment';
import { pduSessionModificationUeFlow } from './pduSessionModificationUe';
import { pduSessionModificationFlow } from './pduSessionModification';
import { pduSessionReleaseFlow } from './pduSessionRelease';
import { serviceRequestFlow } from './serviceRequest';
import { pduSessionRoamingFlow } from './pduSessionRoaming';
import { pduSessionLocalBreakoutFlow } from './pduSessionLocalBreakout';

// ── 5G Handover ─────────────────────────────────────────────────────────
import { xnHandoverFlow } from './xnHandover';
import { n2HandoverFlow } from './n2Handover';
import { epsTo5gHandoverFlow } from './epsTo5gHandover';
import { fiveGToEpsHandoverFlow } from './fiveGToEpsHandover';

// ── Authentication & Security ───────────────────────────────────────────
import { fiveGAkaAuthFlow } from './fiveGAkaAuth';
import { eapAkaPrimeFlow } from './eapAkaPrime';
import { fiveGReauthFlow } from './fiveGReauth';

// ── 5G Advanced Features ────────────────────────────────────────────────
import { nssaaFlow } from './nssaa';
import { locationServicesFlow } from './locationServices';
import { n3iwfAccessFlow } from './n3iwfAccess';
import { nssfSliceSelectionFlow } from './nssfSliceSelection';
import { nrfDiscoveryFlow } from './nrfDiscovery';
import { amPolicyAssociationFlow } from './amPolicyAssociation';
import { urspDeliveryFlow } from './urspDelivery';
import { chargingSessionFlow } from './chargingSession';
import { v2xPc5SetupFlow } from './v2xPc5Setup';
import { nbIotAttachFlow } from './nbIotAttach';
import { atsssMaPduFlow } from './atsssMaPdu';
import { nwdafDataCollectionFlow } from './nwdafDataCollection';
import { nefEventExposureFlow } from './nefEventExposure';
import { amfN14ContextTransferFlow } from './amfN14ContextTransfer';

// ── IMS / VoLTE ─────────────────────────────────────────────────────────
import { imsRegistrationFlow } from './imsRegistration';
import { imsDeregistrationFlow } from './imsDeregistration';
import { imsVoiceCallFlow } from './imsVoiceCall';
import { imsMtVoiceCallFlow } from './imsMtVoiceCall';
import { imsVideoCallFlow } from './imsVideoCall';
import { imsCallHoldFlow } from './imsCallHold';
import { imsConferenceCallFlow } from './imsConferenceCall';
import { imsCallTransferFlow } from './imsCallTransfer';
import { imsCallWaitingFlow } from './imsCallWaiting';
import { imsReregistrationFlow } from './imsReregistration';
import { imsEmergencyCallFlow } from './imsEmergencyCall';
import { smsOverImsFlow } from './smsOverIms';
import { smsMtOverImsFlow } from './smsMtOverIms';
import { mcpttGroupCallFlow } from './mcpttGroupCall';

// ── LTE EPC ─────────────────────────────────────────────────────────────
import { lteAttachFlow } from './lteAttach';
import { lteIntraMmeTauFlow } from './lteIntraMmeTau';
import { lteTauFlow } from './lteTau';
import { lteX2HandoverFlow } from './lteX2Handover';
import { lteS1HandoverFlow } from './lteS1Handover';
import { lteUeDetachFlow } from './lteUeDetach';
import { lteNetworkDetachFlow } from './lteNetworkDetach';
import { lteDedicatedBearerEstablishmentFlow } from './lteDedicatedBearerEstablishment';
import { lteDedicatedBearerReleaseFlow } from './lteDedicatedBearerRelease';
import { lteBearerModificationFlow } from './lteBearerModification';
import { lteBearerResourceAllocationFlow } from './lteBearerResourceAllocation';
import { lteEmergencyAttachFlow } from './lteEmergencyAttach';
import { lteCsfbFlow } from './lteCsfb';
import { srvccHandoverFlow } from './srvccHandover';
import { lteUtranToLteHoFlow } from './lteUtranToLteHo';
import { lteSmsViaSgsFlow } from './lteSmsViaSgs';
import { epdgWifiCallingFlow } from './epdgWifiCalling';

// ── RAN Procedures ──────────────────────────────────────────────────────
import { rachProcedureFlow } from './rachProcedure';
import { rrcConnectionEstablishmentFlow } from './rrcConnectionEstablishment';
import { rrcReestablishmentFlow } from './rrcReestablishment';
import { enDcSetupFlow } from './enDcSetup';
import { nrDualConnectivityFlow } from './nrDualConnectivity';
import { nrBeamManagementFlow } from './nrBeamManagement';
import { carrierAggregationFlow } from './carrierAggregation';

// ── O-RAN ───────────────────────────────────────────────────────────────
import { xappE2SubscriptionFlow } from './xappE2Subscription';
import { a1PolicyManagementFlow } from './a1PolicyManagement';
import { openFronthaulSyncFlow } from './openFronthaulSync';
import { energySavingXappFlow } from './energySavingXapp';
import { oranE2NodeSetupFlow } from './oranE2NodeSetup';

// ── End-to-End Flows ────────────────────────────────────────────────────
import { e2e5gVoiceCallFlow } from './e2e5gVoiceCall';
import { e2eDataSessionFlow } from './e2eDataSession';
import { e2eWifiCallingFlow } from './e2eWifiCalling';
import { e2eSmsJourneyFlow } from './e2eSmsJourney';
import { e2eVolteSessionFlow } from './e2eVolteSession';

// ── Flat list (all 79 flows) ────────────────────────────────────────────
export const ALL_FLOWS: CallFlow[] = [
  // 5G Registration & Mobility
  nrRegistrationFlow, mobilityRegistrationFlow, periodicRegistrationFlow,
  ueDeregistrationFlow, networkDeregistrationFlow, emergencyRegistrationFlow,
  ueConfigUpdateFlow, networkTriggeredServiceRequestFlow,
  // 5G Session Management
  pduSessionEstablishmentFlow, pduSessionModificationUeFlow, pduSessionModificationFlow,
  pduSessionReleaseFlow, serviceRequestFlow, pduSessionRoamingFlow, pduSessionLocalBreakoutFlow,
  // 5G Handover
  xnHandoverFlow, n2HandoverFlow, epsTo5gHandoverFlow, fiveGToEpsHandoverFlow,
  // Authentication & Security
  fiveGAkaAuthFlow, eapAkaPrimeFlow, fiveGReauthFlow,
  // 5G Advanced Features
  nssaaFlow, locationServicesFlow, n3iwfAccessFlow, nssfSliceSelectionFlow,
  nrfDiscoveryFlow, amPolicyAssociationFlow, urspDeliveryFlow, chargingSessionFlow,
  v2xPc5SetupFlow, nbIotAttachFlow, atsssMaPduFlow, nwdafDataCollectionFlow,
  nefEventExposureFlow, amfN14ContextTransferFlow,
  // IMS / VoLTE
  imsRegistrationFlow, imsDeregistrationFlow, imsVoiceCallFlow, imsMtVoiceCallFlow,
  imsVideoCallFlow, imsCallHoldFlow, imsConferenceCallFlow, imsCallTransferFlow,
  imsCallWaitingFlow, imsReregistrationFlow, imsEmergencyCallFlow,
  smsOverImsFlow, smsMtOverImsFlow, mcpttGroupCallFlow,
  // LTE EPC
  lteAttachFlow, lteIntraMmeTauFlow, lteTauFlow, lteX2HandoverFlow, lteS1HandoverFlow,
  lteUeDetachFlow, lteNetworkDetachFlow, lteDedicatedBearerEstablishmentFlow,
  lteDedicatedBearerReleaseFlow, lteBearerModificationFlow, lteBearerResourceAllocationFlow,
  lteEmergencyAttachFlow, lteCsfbFlow, srvccHandoverFlow, lteUtranToLteHoFlow,
  lteSmsViaSgsFlow, epdgWifiCallingFlow,
  // RAN Procedures
  rachProcedureFlow, rrcConnectionEstablishmentFlow, rrcReestablishmentFlow,
  enDcSetupFlow, nrDualConnectivityFlow, nrBeamManagementFlow, carrierAggregationFlow,
  // End-to-End Flows
  e2e5gVoiceCallFlow, e2eDataSessionFlow, e2eWifiCallingFlow,
  e2eSmsJourneyFlow, e2eVolteSessionFlow,
  // O-RAN
  oranE2NodeSetupFlow, xappE2SubscriptionFlow, a1PolicyManagementFlow,
  energySavingXappFlow, openFronthaulSyncFlow,
];

// ── Grouped for sidebar (9 categories) ─────────────────────────────────
export const FLOW_GROUPS: { category: string; flows: CallFlow[] }[] = [
  {
    category: '5G Registration & Mobility',
    flows: [
      nrRegistrationFlow, mobilityRegistrationFlow, periodicRegistrationFlow,
      ueDeregistrationFlow, networkDeregistrationFlow, emergencyRegistrationFlow,
      ueConfigUpdateFlow, networkTriggeredServiceRequestFlow,
    ],
  },
  {
    category: '5G Session Management',
    flows: [
      pduSessionEstablishmentFlow, pduSessionModificationUeFlow, pduSessionModificationFlow,
      pduSessionReleaseFlow, serviceRequestFlow, pduSessionRoamingFlow, pduSessionLocalBreakoutFlow,
    ],
  },
  {
    category: '5G Handover',
    flows: [xnHandoverFlow, n2HandoverFlow, epsTo5gHandoverFlow, fiveGToEpsHandoverFlow],
  },
  {
    category: 'Authentication & Security',
    flows: [fiveGAkaAuthFlow, eapAkaPrimeFlow, fiveGReauthFlow],
  },
  {
    category: '5G Advanced Features',
    flows: [
      nssaaFlow, locationServicesFlow, n3iwfAccessFlow, nssfSliceSelectionFlow,
      nrfDiscoveryFlow, amPolicyAssociationFlow, urspDeliveryFlow, chargingSessionFlow,
      v2xPc5SetupFlow, nbIotAttachFlow, atsssMaPduFlow, nwdafDataCollectionFlow,
      nefEventExposureFlow, amfN14ContextTransferFlow,
    ],
  },
  {
    category: 'IMS / VoLTE',
    flows: [
      imsRegistrationFlow, imsDeregistrationFlow, imsVoiceCallFlow, imsMtVoiceCallFlow,
      imsVideoCallFlow, imsCallHoldFlow, imsConferenceCallFlow, imsCallTransferFlow,
      imsCallWaitingFlow, imsReregistrationFlow, imsEmergencyCallFlow,
      smsOverImsFlow, smsMtOverImsFlow, mcpttGroupCallFlow,
    ],
  },
  {
    category: 'LTE EPC',
    flows: [
      lteAttachFlow, lteIntraMmeTauFlow, lteTauFlow, lteX2HandoverFlow, lteS1HandoverFlow,
      lteUeDetachFlow, lteNetworkDetachFlow, lteDedicatedBearerEstablishmentFlow,
      lteDedicatedBearerReleaseFlow, lteBearerModificationFlow, lteBearerResourceAllocationFlow,
      lteEmergencyAttachFlow, lteCsfbFlow, srvccHandoverFlow, lteUtranToLteHoFlow,
      lteSmsViaSgsFlow, epdgWifiCallingFlow,
    ],
  },
  {
    category: 'RAN Procedures',
    flows: [
      rachProcedureFlow, rrcConnectionEstablishmentFlow, rrcReestablishmentFlow,
      enDcSetupFlow, nrDualConnectivityFlow, nrBeamManagementFlow, carrierAggregationFlow,
    ],
  },
  {
    category: 'End-to-End Flows',
    flows: [
      e2e5gVoiceCallFlow, e2eDataSessionFlow, e2eWifiCallingFlow,
      e2eSmsJourneyFlow, e2eVolteSessionFlow,
    ],
  },
  {
    category: 'O-RAN',
    flows: [oranE2NodeSetupFlow, xappE2SubscriptionFlow, a1PolicyManagementFlow, energySavingXappFlow, openFronthaulSyncFlow],
  },
];
