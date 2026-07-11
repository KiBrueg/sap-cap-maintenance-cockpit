# Portfolio Direction Decision

## Decision

Use the first Berkan Öksüz / Amoria Bond listing as the main orientation:

**SAP BTP Implementierung im SAP PM Umfeld mit KI-gestützter Lösung**

But build a simpler, reusable project that also overlaps with the other listings.

## Why this listing is the anchor

- This is likely the customer/recruiter who replied and asked for references.
- It is in the energy sector, which repeats in another Berkan listing.
- It combines SAP BTP, SAP PM, AI, workflow, IoT data, Fiori apps, Integration Suite and monitoring.
- It is broad enough to build a credible portfolio demo without needing paid SAP services.

## Common requirements across inspected listings

The recurring, reusable market demand is not “install SAP”. It is:

1. **SAP CAP / Node.js / OData**
   - CAP data modeling
   - OData APIs
   - service actions
   - Fiori-ready annotations

2. **AI / GenAI integration**
   - prompt templates
   - external or mock AI service
   - business recommendations
   - agentic workflows
   - human-in-the-loop review

3. **Workflow and process automation**
   - task creation
   - status handling
   - exception queues
   - approval/review steps

4. **Monitoring / observability**
   - integration status
   - retries/errors
   - AI request logs
   - latency/token/mock-cost/risk flags

5. **Energy / SAP PM / SAP IS-U style domain**
   - maintenance notifications
   - equipment / functional locations
   - sensor readings
   - smart meters / installation orders later

## Recommended project

# SAP CAP AI Maintenance Cockpit

A local/free SAP-oriented demo that combines the anchor listing with the common needs from other listings.

## MVP scope

Build one coherent module first:

**SAP PM Predictive Maintenance + AI Services Cockpit**

Entities:
- FunctionalLocations
- Equipments
- SensorReadings
- MaintenanceNotifications
- MaintenanceOrders
- WorkflowTasks
- IntegrationEvents
- AiRequests
- Recommendations

Actions:
- classifyNotification
- generateMaintenanceRecommendation
- createMaintenanceOrder
- markHumanReviewed
- retryIntegrationEvent

Technical features:
- SAP CAP Node.js
- SQLite local DB
- OData V4 endpoints
- Fiori-ready annotations
- rule-based/mock AI provider, no paid API
- AI observability table
- fallback handling
- human review workflow
- integration monitoring

## Why this is simpler than trying to cover everything

Do not build separate projects for Sales Cloud, Payroll, Finance, LSMW, ABAP modernization and smart meters now.

Instead, build one common technical core:

- CAP/OData backend
- AI service layer
- workflow/action logic
- observability
- energy/SAP PM domain

This one project can be pitched differently:

- For Berkan SAP PM/BTP/AI: Predictive Maintenance Cockpit.
- For Berkan KI-Lab: Energy AI lab pattern, AI use case automation.
- For Nemensis CAP/AI: CAP/OData + AI services + agentic + observability.
- For WorkGenius AI-native SAP PoC: context/pipeline/AI workflow thinking.
- For Sales Cloud/Joule roles: same AI extension pattern, but not direct Sales Cloud claim.

## Positioning

German:

```text
SAP-nahe CAP/OData-Demoanwendung für Predictive Maintenance und AI-gestützte Prozessautomatisierung im SAP-PM-/Energiesektor-Umfeld. Das Projekt modelliert technische Plätze, Equipments, Wartungsmeldungen, Sensordaten, KI-gestützte Priorisierung, Workflow-Aufgaben, Integrationsmonitoring und AI-Observability. Es ist lokal/mock-basiert umgesetzt und benötigt keine kostenpflichtigen SAP- oder AI-Services.
```

English:

```text
A local SAP CAP/OData portfolio demo for AI-assisted predictive maintenance and process automation. It models SAP PM-style equipment, maintenance notifications, sensor readings, workflow tasks, integration events, AI recommendations, fallback handling and observability without customer data or paid SAP/AI services.
```

## Next implementation step

Replace the current invoice model with the SAP PM + AI Services model and verify:

- `npm install`
- `npm run deploy`
- `npm start`
- `npm run smoke`

Target endpoints:

- `/odata/v4/maintenance/Equipments`
- `/odata/v4/maintenance/MaintenanceNotifications`
- `/odata/v4/maintenance/SensorReadings`
- `/odata/v4/maintenance/AiRequests`
- `/odata/v4/maintenance/IntegrationEvents`
