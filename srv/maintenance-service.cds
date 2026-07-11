using portfolio.sap.maintenance as db from '../db/schema';

service MaintenanceService @(path: '/odata/v4/maintenance') {
  entity FunctionalLocations as projection on db.FunctionalLocations;
  entity Equipments as projection on db.Equipments;
  entity SensorReadings as projection on db.SensorReadings;
  entity MaintenanceNotifications as projection on db.MaintenanceNotifications;
  entity MaintenanceOrders as projection on db.MaintenanceOrders;
  entity WorkflowTasks as projection on db.WorkflowTasks;
  entity IntegrationEvents as projection on db.IntegrationEvents;
  entity AiRequests as projection on db.AiRequests;
  entity Recommendations as projection on db.Recommendations;

  action classifyNotification(notificationId: UUID) returns MaintenanceNotifications;
  action generateMaintenanceRecommendation(notificationId: UUID) returns Recommendations;
  action createMaintenanceOrder(notificationId: UUID) returns MaintenanceOrders;
  action markHumanReviewed(recommendationId: UUID, reviewerNote: String) returns Recommendations;
  action retryIntegrationEvent(eventId: UUID) returns IntegrationEvents;

  type EquipmentHealthSummary {
    equipmentId: UUID;
    equipmentNo: String;
    equipmentName: String;
    criticality: String;
    healthScore: Integer;
    riskLevel: String;
    latestTemperatureC: Decimal(9,2);
    latestVibrationMmS: Decimal(9,2);
    latestPressureBar: Decimal(9,2);
    openNotifications: Integer;
    recommendation: String;
  }

  action getEquipmentHealthSummary(equipmentId: UUID) returns EquipmentHealthSummary;
  action resetDemoData() returns String;
}

annotate MaintenanceService.MaintenanceNotifications with @(
  UI.HeaderInfo: {
    TypeName: 'Maintenance Notification',
    TypeNamePlural: 'Maintenance Notifications',
    Title: { Value: notificationNo },
    Description: { Value: shortText }
  },
  UI.SelectionFields: [ status, priority, aiCategory, equipment_ID ],
  UI.LineItem: [
    { Value: notificationNo, Label: 'Notification' },
    { Value: equipment.equipmentNo, Label: 'Equipment' },
    { Value: shortText, Label: 'Issue' },
    { Value: status, Label: 'Status' },
    { Value: priority, Label: 'Priority' },
    { Value: aiCategory, Label: 'AI Category' },
    { Value: riskScore, Label: 'Risk Score' }
  ],
  UI.Facets: [
    { $Type: 'UI.ReferenceFacet', Label: 'Issue', Target: '@UI.FieldGroup#Issue' },
    { $Type: 'UI.ReferenceFacet', Label: 'AI Recommendation', Target: '@UI.FieldGroup#AI' }
  ],
  UI.FieldGroup #Issue: { Data: [
    { Value: notificationNo },
    { Value: equipment.name, Label: 'Equipment' },
    { Value: shortText },
    { Value: description },
    { Value: status },
    { Value: priority }
  ]},
  UI.FieldGroup #AI: { Data: [
    { Value: aiCategory },
    { Value: riskScore },
    { Value: aiRecommendation }
  ]}
);

annotate MaintenanceService.Equipments with @(
  UI.LineItem: [
    { Value: equipmentNo, Label: 'Equipment No.' },
    { Value: name, Label: 'Name' },
    { Value: equipmentType, Label: 'Type' },
    { Value: criticality, Label: 'Criticality' },
    { Value: status, Label: 'Status' },
    { Value: functionalLocation.locationCode, Label: 'Functional Location' }
  ]
);

annotate MaintenanceService.AiRequests with @(
  UI.LineItem: [
    { Value: useCase, Label: 'Use Case' },
    { Value: businessObject, Label: 'Business Object' },
    { Value: status, Label: 'Status' },
    { Value: latencyMs, Label: 'Latency ms' },
    { Value: tokenEstimate, Label: 'Token Estimate' },
    { Value: fallbackUsed, Label: 'Fallback Used' },
    { Value: riskFlags, Label: 'Risk Flags' }
  ]
);
