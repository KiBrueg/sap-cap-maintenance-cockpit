# Demo-Script: SAP CAP AI Maintenance Cockpit

## Kurzpositionierung

```text
Ich habe eine eigene SAP-nahe Arbeitsprobe vorbereitet: ein lokales SAP-CAP/OData-Demo für Predictive Maintenance und AI-gestützte Prozessautomatisierung im SAP-PM-/Energiesektor-Umfeld.
```

## 2-Minuten-Demoablauf

### 1. Dashboard öffnen

URL lokal:

```text
http://localhost:4004/
```

Sagen:

```text
Das ist kein Kundensystem und keine Kundenreferenz, sondern eine bewusst lokal gebaute Arbeitsprobe ohne Kundendaten und ohne kostenpflichtige SAP- oder AI-Services.
```

### 2. KPI Tiles zeigen

Zeigen:

- Equipments
- Open Notifications
- High / Urgent Risk
- Orders Created
- AI Observability

Sagen:

```text
Ein SAP-PM-Planer sieht sofort, wie viele Anlagen betroffen sind, welche Meldungen offen sind, wo hohes Risiko besteht und ob AI-/Integrationsschritte nachvollziehbar protokolliert wurden.
```

### 3. Notification Worklist zeigen

Zeigen:

- `MN-1000001`
- Equipment `EQ-WT-1001`
- Status / Priority / Risk
- Object Page rechts

Sagen:

```text
Die Oberfläche ist bewusst an SAP-Fiori-Patterns angelehnt: Worklist links, Object-Page-Details rechts, semantische Statusfarben und klare Aktionen.
```

### 4. AI Classification ausführen

Button:

```text
Classify notification
```

Sagen:

```text
Die Demo klassifiziert die Meldung anhand von Meldungstext, Equipment-Kritikalität und Sensordaten. Das Ergebnis ist eine nachvollziehbare Priorität, Kategorie und Risikobewertung.
```

Sichtbares Ergebnis:

- status becomes `Classified`
- risk score changes
- AI category is filled
- AI observability record is created

### 5. Recommendation + Human Review ausführen

Button:

```text
Generate recommendation
```

Sagen:

```text
Die Empfehlung wird nicht blind ausgeführt. Es entsteht ein Human-in-the-Loop-Schritt für Planner oder Maintenance Lead.
```

Sichtbares Ergebnis:

- recommendation record
- workflow task
- AI observability entry

### 6. Maintenance Order erstellen

Button:

```text
Create maintenance order
```

Sagen:

```text
Das Ergebnis ist nicht nur ein AI-Text, sondern ein ausführbarer Prozessschritt: eine Wartungsauftrags-artige Struktur und ein Integrationsereignis Richtung SAP-PM-Mock.
```

Sichtbares Ergebnis:

- Orders Created KPI increases
- notification status becomes `OrderCreated`
- Integration Monitor shows a sent event

### 7. Monitoring / AI Observability zeigen

Zeigen:

- Integration Monitor
- failed technician app event
- sent SAP PM mock event
- AI request logs with fallback, token estimate and latency

Sagen:

```text
Für produktionsnahe Enterprise-AI ist Observability wichtig: Was wurde angefragt, welche Business Object ID war betroffen, gab es Fallback, wie lange hat es gedauert und welches Ergebnis wurde erzeugt.
```

### 8. Reset für nächsten Durchlauf

Button:

```text
Reset demo data
```

Sagen:

```text
Für wiederholbare Demos kann ich alle generierten Orders, Workflow Tasks und AI Logs zurücksetzen und wieder mit einem sauberen Ausgangszustand starten.
```

## Technische Punkte, die erwähnt werden können

- SAP CAP Node.js
- OData V4
- CDS data model
- Fiori-style annotations
- SQLite local persistence
- SAP PM/EAM-like domain objects
- mock AI service / deterministic fallback
- human-in-the-loop workflow
- integration-event monitoring
- AI observability
- local, free, no customer data

## Antwort auf mögliche Rückfragen

### Ist das echtes SAP BTP?

```text
Nein, bewusst nicht. Die Arbeitsprobe ist lokal umgesetzt, orientiert sich aber an BTP-Side-by-Side-Extension-Patterns mit CAP/OData, Prozessaktionen, Monitoring und AI-Integration. Dadurch ist sie ohne Trial Account, Kreditkarte oder Kundendaten vorführbar.
```

### Ist das echte SAP AI Core / Joule?

```text
Nein. Die AI-Schicht ist lokal/mock-basiert, damit das Demo reproduzierbar und kostenfrei bleibt. Der Fokus liegt auf dem Integrationspattern: Prompt/Context, Fallback, Human Review, Observability und Business Action.
```

### Ist das eine Kundenreferenz?

```text
Nein. Es ist eine eigene Arbeitsprobe / technische Case Study ohne Kundendaten. Kundenreferenzen und Referenzgeber würde ich aus Datenschutz- und Vertraulichkeitsgründen nur nach vorheriger Zustimmung der jeweiligen Personen weitergeben.
```
