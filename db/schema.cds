namespace portfolio.sap.maintenance;

using { cuid, managed } from '@sap/cds/common';

type NotificationStatus : String enum {
  New;
  Classified;
  InReview;
  OrderCreated;
  Closed;
}

type WorkStatus : String enum {
  Open;
  InProgress;
  Done;
  Blocked;
}

type IntegrationStatus : String enum {
  Received;
  Mapped;
  Failed;
  Retried;
  Sent;
}

entity FunctionalLocations : cuid, managed {
  locationCode : String(40) @mandatory;
  name         : String(120);
  plant        : String(40);
  area         : String(80);
  equipments   : Association to many Equipments on equipments.functionalLocation = $self;
}

entity Equipments : cuid, managed {
  equipmentNo        : String(40) @mandatory;
  name               : String(120);
  equipmentType      : String(60);
  criticality        : String(20);
  status             : String(30);
  functionalLocation : Association to FunctionalLocations;
  sensorReadings     : Composition of many SensorReadings on sensorReadings.equipment = $self;
  notifications      : Association to many MaintenanceNotifications on notifications.equipment = $self;
}

entity SensorReadings : cuid {
  equipment     : Association to Equipments;
  timestamp     : Timestamp;
  temperatureC  : Decimal(9,2);
  vibrationMmS  : Decimal(9,2);
  pressureBar   : Decimal(9,2);
  runtimeHours  : Integer;
}

entity MaintenanceNotifications : cuid, managed {
  notificationNo  : String(40) @mandatory;
  equipment       : Association to Equipments;
  shortText       : String(160);
  description     : String(1000);
  status          : NotificationStatus default 'New';
  priority        : String(20) default 'Medium';
  aiCategory      : String(80);
  riskScore       : Integer default 0;
  aiRecommendation: String(1000);
  orders          : Composition of many MaintenanceOrders on orders.notification = $self;
  workflowTasks   : Composition of many WorkflowTasks on workflowTasks.notification = $self;
  recommendations : Composition of many Recommendations on recommendations.notification = $self;
}

entity MaintenanceOrders : cuid, managed {
  orderNo       : String(40);
  notification  : Association to MaintenanceNotifications;
  plannedStart  : Date;
  technician    : String(80);
  status        : WorkStatus default 'Open';
  workSummary   : String(500);
}

entity WorkflowTasks : cuid, managed {
  notification : Association to MaintenanceNotifications;
  assignee     : String(80);
  taskType     : String(60);
  status       : WorkStatus default 'Open';
  dueDate      : Date;
  notes        : String(500);
}

entity IntegrationEvents : cuid, managed {
  sourceSystem   : String(80);
  targetSystem   : String(80);
  payloadType    : String(80);
  businessObject : String(80);
  status         : IntegrationStatus default 'Received';
  retryCount     : Integer default 0;
  lastError      : String(500);
}

entity AiRequests : cuid, managed {
  useCase       : String(80);
  businessObject: String(80);
  prompt        : LargeString;
  response      : LargeString;
  status        : String(30);
  latencyMs     : Integer;
  tokenEstimate : Integer;
  fallbackUsed  : Boolean default false;
  riskFlags     : String(500);
}

entity Recommendations : cuid, managed {
  notification : Association to MaintenanceNotifications;
  title        : String(160);
  content      : String(1000);
  confidence   : Decimal(5,2);
  humanReviewed: Boolean default false;
  reviewerNote : String(500);
}
