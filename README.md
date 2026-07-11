# SAP CAP AI Maintenance Cockpit

A self-built SAP-oriented portfolio demo for **AI-assisted predictive maintenance and process automation** in SAP PM / energy-sector scenarios.

This is an **Arbeitsprobe / portfolio case study**, not a customer reference and not a real SAP BTP or SAP S/4HANA tenant. It is designed to show practical familiarity with SAP-adjacent enterprise concepts: CAP, OData, Fiori-style annotations, equipment data, maintenance notifications, IoT-like sensor readings, AI recommendations, workflow tasks, integration monitoring and AI observability.

## Why this project

The project is intentionally aligned with recurring SAP freelance requirements around:

- SAP CAP Node.js and clean domain modeling;
- OData APIs and service actions;
- Fiori Elements-ready annotations;
- SAP PM / EAM maintenance processes;
- SAP BTP-style side-by-side extension patterns;
- AI/GenAI service integration concepts;
- process automation and human-in-the-loop review;
- Integration Suite / Event Mesh / API Management-style monitoring;
- observability, fallback handling and reliable business outputs.

## Business scenario

An energy or industrial maintenance team wants to reduce downtime by prioritizing maintenance notifications using equipment criticality, sensor readings and AI-assisted recommendations.

The demo models a small SAP PM-style cockpit that can:

- read equipment and functional-location data;
- ingest IoT-like sensor readings;
- classify maintenance notifications;
- calculate risk and priority;
- generate a recommended next action;
- calculate equipment health summaries from sensor readings, criticality and open notifications;
- create workflow tasks for human review;
- create maintenance-order style records;
- log AI requests for observability;
- track integration events and retries.

## Implemented MVP

### Domain model

- Functional Locations
- Equipments
- Sensor Readings
- Maintenance Notifications
- Maintenance Orders
- Workflow Tasks
- Integration Events
- AI Requests / Observability Records
- Recommendations

### OData service

Base path:

```text
/odata/v4/maintenance
```

Example endpoints:

```text
/odata/v4/maintenance/Equipments
/odata/v4/maintenance/MaintenanceNotifications
/odata/v4/maintenance/SensorReadings
/odata/v4/maintenance/IntegrationEvents
/odata/v4/maintenance/AiRequests
/odata/v4/maintenance/$metadata
```

### Service actions

- `classifyNotification`
- `generateMaintenanceRecommendation`
- `createMaintenanceOrder`
- `markHumanReviewed`
- `retryIntegrationEvent`
- `getEquipmentHealthSummary`
- `resetDemoData`

### Equipment Health Summary

The `getEquipmentHealthSummary` action combines SAP PM-style master data, IoT-like sensor readings and open maintenance notifications into a deterministic health KPI:

```json
{
  "equipmentNo": "WT-1001",
  "healthScore": 30,
  "riskLevel": "Critical",
  "openNotifications": 1,
  "recommendation": "Create or review urgent maintenance order and inspect latest sensor anomalies immediately."
}
```

This is useful as a portfolio proof point for predictive-maintenance scenarios: the demo does not only store notifications, it derives a business-readable equipment health status from operational data.

### AI implementation

The MVP uses a **local/mock AI rule layer** so it is fully free and safe:

- no paid SAP BTP account;
- no SAP AI Core subscription;
- no external LLM API key;
- no customer data.

The local logic still demonstrates enterprise AI patterns:

- prompt construction;
- structured response;
- fallback used flag;
- latency/token estimate;
- risk flags;
- human review requirement;
- recommendation records.

## Tech stack

- Node.js
- SAP Cloud Application Programming Model (`@sap/cds`)
- SQLite via `@cap-js/sqlite`
- OData V4
- CDS/Fiori-style annotations
- Local deterministic AI simulation

## Run locally

### One-click Windows launcher

Double-click:

```text
Start_SAP_CAP_Demo.bat
```

It installs dependencies if needed, deploys the local SQLite demo database, starts the CAP server and opens the visual demo page.

### Manual start

```bash
npm install
npm run deploy
npm start
```

Open:

- **SAP-style dashboard:** http://localhost:4004/
- Service index: http://localhost:4004/odata/v4/maintenance
- Equipments: http://localhost:4004/odata/v4/maintenance/Equipments
- Notifications: http://localhost:4004/odata/v4/maintenance/MaintenanceNotifications
- AI observability: http://localhost:4004/odata/v4/maintenance/AiRequests
- Metadata: http://localhost:4004/odata/v4/maintenance/$metadata

## Smoke test

Start the server first:

```bash
npm start
```

Then run in another terminal:

```bash
npm run smoke
```

Current verified output:

```text
/: demo page OK
/odata/v4/maintenance/Equipments: 3 records
/odata/v4/maintenance/MaintenanceNotifications: 3 records
/odata/v4/maintenance/SensorReadings: 4 records
/odata/v4/maintenance/IntegrationEvents: 3 records
classifyNotification: OK
generateMaintenanceRecommendation: OK
markHumanReviewed: OK
createMaintenanceOrder: OK
getEquipmentHealthSummary: OK
/odata/v4/maintenance/AiRequests: 2 records
resetDemoData: OK
/odata/v4/maintenance/MaintenanceNotifications: 3 records
/odata/v4/maintenance/MaintenanceOrders: 0 records
/odata/v4/maintenance/AiRequests: 0 records
```

## Demo flow for recruiters / clients

Open the dashboard at `http://localhost:4004/` and show this 2-minute flow:

1. **Overview KPI tiles** — explain that the cockpit gives a SAP PM planner a quick view of assets, open notifications, high-risk cases, created maintenance orders and AI observability.
2. **Maintenance Notification Worklist** — select `MN-1000001` and show the SAP-style worklist/object-page pattern.
3. **Classify notification** — demonstrate AI-assisted prioritization from issue text, equipment criticality and sensor readings.
4. **Generate recommendation** — show the human-in-the-loop recommendation and workflow task.
5. **Create maintenance order** — show that the business result is not just text: a maintenance-order-like record and integration event are created.
6. **Monitoring / AI Observability** — show integration status, failed event example, fallback flag, latency and token estimate.
7. **Reset demo data** — reset generated orders/workflow/AI logs so the demo can be repeated cleanly.
8. **Technical Proof tab** — open OData metadata/entities to prove this is a working CAP/OData service, not a screenshot.

Practical result to mention:

```text
A SAP PM planner can see which equipment is risky, why the system recommends action,
who must review it, and whether the follow-up integration reached the target system.
```

## German portfolio description

**SAP-nahe CAP/OData-Demoanwendung für Predictive Maintenance und AI-gestützte Prozessautomatisierung im SAP-PM-/Energiesektor-Umfeld**

Eigenständig entwickelte Arbeitsprobe mit SAP CAP, OData V4, SQLite und Fiori-Elements-nahen UI-Annotationen. Das Projekt modelliert technische Plätze, Equipments, Wartungsmeldungen, Sensordaten, KI-gestützte Klassifikation/Priorisierung, Equipment-Health-Scoring, Workflow-Aufgaben, Wartungsaufträge, Integrationsmonitoring und AI-Observability. Die KI-Logik ist lokal/mock-basiert umgesetzt, sodass keine kostenpflichtigen SAP- oder AI-Services benötigt werden.

Dieses Projekt enthält keine echten Kundendaten und ist keine Kundenreferenz.

## Suggested recruiter wording

```text
Als Arbeitsprobe kann ich eine eigene SAP-nahe CAP/OData-Demo zeigen: eine lokale CAP-Node.js-Anwendung für Predictive Maintenance und AI-gestützte Prozessautomatisierung im SAP-PM-/Energiesektor-Umfeld.

Das Projekt modelliert technische Plätze, Equipments, Wartungsmeldungen, Sensordaten, KI-gestützte Priorisierung, Equipment-Health-Scoring, Workflow-Aufgaben, Wartungsaufträge, Integrationsmonitoring und AI-Observability. Es zeigt CAP Data Modeling, OData-Actions, Fiori-nahe Annotationen, Human Review, Fallback-Handling und BTP-Side-by-Side-Extension-Patterns – lokal/mock-basiert, ohne Kundendaten und ohne kostenpflichtige SAP- oder AI-Services.
```

## Next improvements

- Add screenshots and a short walkthrough video.
- Add generated Fiori Elements app shell.
- Add Event Mesh-style publish/subscribe simulation.
- Add SAP IS-U smart-meter rollout module later if targeting energy AI lab roles.
- Add GitHub Actions smoke test.
