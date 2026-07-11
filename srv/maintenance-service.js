const cds = require('@sap/cds')

module.exports = cds.service.impl(async function () {
  const {
    Equipments,
    SensorReadings,
    MaintenanceNotifications,
    MaintenanceOrders,
    WorkflowTasks,
    IntegrationEvents,
    AiRequests,
    Recommendations
  } = this.entities

  function todayPlus(days) {
    const d = new Date()
    d.setDate(d.getDate() + days)
    return d.toISOString().slice(0, 10)
  }

  function asId(value) {
    if (!value) return value
    if (typeof value === 'string') return value
    if (typeof value === 'object') return value.val || value.ID || value.id || String(value)
    return String(value)
  }

  function estimateTokens(text) {
    return Math.max(20, Math.ceil(String(text || '').length / 4))
  }

  async function latestReading(tx, equipmentId) {
    const rows = await tx.run(SELECT.from(SensorReadings))
    return rows
      .filter(row => row.equipment_ID === equipmentId)
      .sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)))[0]
  }

  async function getNotification(tx, notificationId) {
    const notifications = await tx.run(SELECT.from(MaintenanceNotifications))
    const notification = notifications.find(row => row.ID === notificationId)
    if (!notification) return null
    const equipments = await tx.run(SELECT.from(Equipments))
    notification.equipment = equipments.find(row => row.ID === notification.equipment_ID)
    return notification
  }

  function classifyWithRules(notification, reading) {
    const text = `${notification.shortText || ''} ${notification.description || ''}`.toLowerCase()
    let category = 'General Maintenance'
    let riskScore = 35
    const reasons = []

    if (text.includes('vibration') || text.includes('bearing') || text.includes('noise') || Number(reading?.vibrationMmS || 0) > 8) {
      category = 'Mechanical / Bearing Risk'
      riskScore += 35
      reasons.push('vibration/bearing signal detected')
    }

    if (text.includes('temperature') || text.includes('heat') || text.includes('overheat') || Number(reading?.temperatureC || 0) > 85) {
      category = category === 'General Maintenance' ? 'Thermal Risk' : `${category} + Thermal Risk`
      riskScore += 25
      reasons.push('temperature threshold exceeded')
    }

    if (text.includes('pressure') || Number(reading?.pressureBar || 0) < 1.5) {
      category = category === 'General Maintenance' ? 'Pressure / Fluid Risk' : `${category} + Pressure Risk`
      riskScore += 15
      reasons.push('pressure anomaly detected')
    }

    if ((notification.equipment?.criticality || '').toLowerCase() === 'high') {
      riskScore += 15
      reasons.push('high criticality equipment')
    }

    riskScore = Math.min(100, riskScore)
    const priority = riskScore >= 85 ? 'Urgent' : riskScore >= 70 ? 'High' : riskScore >= 50 ? 'Medium' : 'Low'
    const recommendation = priority === 'Urgent'
      ? 'Create urgent maintenance order, assign senior technician, inspect within 24 hours and monitor sensor trend until resolved.'
      : priority === 'High'
        ? 'Schedule inspection, prepare spare parts and keep notification under human review.'
        : 'Monitor sensor trend and plan preventive maintenance if anomaly persists.'

    return { category, riskScore, priority, recommendation, reasons }
  }

  function healthRiskLevel(score) {
    if (score <= 30) return 'Critical'
    if (score <= 50) return 'High'
    if (score <= 75) return 'Medium'
    return 'Low'
  }

  function healthRecommendation(riskLevel, openNotifications) {
    if (riskLevel === 'Critical') return 'Create or review urgent maintenance order and inspect latest sensor anomalies immediately.'
    if (riskLevel === 'High') return 'Schedule priority inspection and prepare parts before the next operating window.'
    if (openNotifications > 0) return 'Keep existing notification under planner review and monitor the next sensor reading.'
    return 'No immediate action required; continue normal preventive maintenance monitoring.'
  }

  async function logAiRequest(tx, useCase, businessObject, prompt, response, fallbackUsed, riskFlags, startedAt) {
    await tx.run(INSERT.into(AiRequests).entries({
      useCase,
      businessObject,
      prompt,
      response,
      status: 'Completed',
      latencyMs: Date.now() - startedAt,
      tokenEstimate: estimateTokens(prompt) + estimateTokens(response),
      fallbackUsed,
      riskFlags
    }))
  }

  this.on('classifyNotification', async req => {
    const tx = cds.tx(req)
    const startedAt = Date.now()
    const notificationId = asId(req.data.notificationId)
    const notification = await getNotification(tx, notificationId)
    if (!notification) return req.reject(404, `Maintenance notification ${notificationId} not found`)

    const reading = await latestReading(tx, notification.equipment_ID)
    const result = classifyWithRules(notification, reading)
    const prompt = `Classify SAP PM notification ${notification.notificationNo}. Text: ${notification.shortText}. Equipment: ${notification.equipment?.equipmentNo}. Latest sensor reading: ${JSON.stringify(reading || {})}`
    const response = JSON.stringify(result, null, 2)

    await tx.run(UPDATE(MaintenanceNotifications).set({
      status: 'Classified',
      priority: result.priority,
      aiCategory: result.category,
      riskScore: result.riskScore,
      aiRecommendation: result.recommendation
    }).where`ID = ${notificationId}`)

    await logAiRequest(tx, 'Notification Classification', notification.notificationNo, prompt, response, true, result.reasons.join('; '), startedAt)
    return getNotification(tx, notificationId)
  })

  this.on('generateMaintenanceRecommendation', async req => {
    const tx = cds.tx(req)
    const startedAt = Date.now()
    const notificationId = asId(req.data.notificationId)
    let notification = await getNotification(tx, notificationId)
    if (!notification) return req.reject(404, `Maintenance notification ${notificationId} not found`)

    if (!notification.aiRecommendation) {
      const reading = await latestReading(tx, notification.equipment_ID)
      const result = classifyWithRules(notification, reading)
      await tx.run(UPDATE(MaintenanceNotifications).set({
        status: 'Classified',
        priority: result.priority,
        aiCategory: result.category,
        riskScore: result.riskScore,
        aiRecommendation: result.recommendation
      }).where`ID = ${notificationId}`)
      notification = await getNotification(tx, notificationId)
    }

    const title = `${notification.priority} recommendation for ${notification.notificationNo}`
    const content = `${notification.aiRecommendation} Category: ${notification.aiCategory}. Risk score: ${notification.riskScore}. Human review required before execution.`
    const confidence = Math.min(0.95, 0.55 + Number(notification.riskScore || 0) / 250)

    const recId = cds.utils.uuid()
    await tx.run(INSERT.into(Recommendations).entries({
      ID: recId,
      notification_ID: notificationId,
      title,
      content,
      confidence,
      humanReviewed: false
    }))

    await tx.run(INSERT.into(WorkflowTasks).entries({
      notification_ID: notificationId,
      assignee: notification.priority === 'Urgent' ? 'Maintenance Lead' : 'Planner',
      taskType: 'Human Review',
      status: 'Open',
      dueDate: notification.priority === 'Urgent' ? todayPlus(1) : todayPlus(3),
      notes: 'Review AI recommendation before creating or dispatching a maintenance order.'
    }))

    await logAiRequest(tx, 'Maintenance Recommendation', notification.notificationNo, `Generate recommendation for ${notification.notificationNo}`, content, true, 'human-in-the-loop required', startedAt)
    return tx.run(SELECT.one.from(Recommendations).where`ID = ${recId}`)
  })

  this.on('createMaintenanceOrder', async req => {
    const tx = cds.tx(req)
    const notificationId = asId(req.data.notificationId)
    const notification = await getNotification(tx, notificationId)
    if (!notification) return req.reject(404, `Maintenance notification ${notificationId} not found`)

    const orderId = cds.utils.uuid()
    const orderNo = `MO-${Date.now().toString().slice(-8)}`
    await tx.run(INSERT.into(MaintenanceOrders).entries({
      ID: orderId,
      orderNo,
      notification_ID: notificationId,
      plannedStart: notification.priority === 'Urgent' ? todayPlus(1) : todayPlus(5),
      technician: notification.priority === 'Urgent' ? 'Senior Field Technician' : 'Maintenance Technician',
      status: 'Open',
      workSummary: notification.aiRecommendation || 'Inspect equipment and resolve maintenance notification.'
    }))

    await tx.run(UPDATE(MaintenanceNotifications).set({ status: 'OrderCreated' }).where`ID = ${notificationId}`)
    await tx.run(INSERT.into(IntegrationEvents).entries({
      sourceSystem: 'CAP AI Maintenance Cockpit',
      targetSystem: 'SAP PM Mock',
      payloadType: 'MaintenanceOrder',
      businessObject: orderNo,
      status: 'Sent',
      retryCount: 0,
      lastError: null
    }))

    return tx.run(SELECT.one.from(MaintenanceOrders).where`ID = ${orderId}`)
  })

  this.on('markHumanReviewed', async req => {
    const tx = cds.tx(req)
    const recommendationId = asId(req.data.recommendationId)
    const { reviewerNote } = req.data
    await tx.run(UPDATE(Recommendations).set({ humanReviewed: true, reviewerNote }).where`ID = ${recommendationId}`)
    const rec = await tx.run(SELECT.one.from(Recommendations).where`ID = ${recommendationId}`)
    if (!rec) return req.reject(404, `Recommendation ${recommendationId} not found`)
    return rec
  })

  this.on('retryIntegrationEvent', async req => {
    const tx = cds.tx(req)
    const eventId = asId(req.data.eventId)
    const event = await tx.run(SELECT.one.from(IntegrationEvents).where`ID = ${eventId}`)
    if (!event) return req.reject(404, `Integration event ${eventId} not found`)
    await tx.run(UPDATE(IntegrationEvents).set({
      status: 'Retried',
      retryCount: Number(event.retryCount || 0) + 1,
      lastError: null
    }).where`ID = ${eventId}`)
    return tx.run(SELECT.one.from(IntegrationEvents).where`ID = ${eventId}`)
  })

  this.on('getEquipmentHealthSummary', async req => {
    const tx = cds.tx(req)
    const equipmentId = asId(req.data.equipmentId)
    const equipments = await tx.run(SELECT.from(Equipments))
    const equipment = equipments.find(row => row.ID === equipmentId)
    if (!equipment) return req.reject(404, `Equipment ${equipmentId} not found`)

    const reading = await latestReading(tx, equipmentId)
    const notifications = await tx.run(SELECT.from(MaintenanceNotifications))
    const openNotifications = notifications.filter(row =>
      row.equipment_ID === equipmentId && row.status !== 'Closed'
    ).length

    let healthScore = 100
    if (Number(reading?.temperatureC || 0) > 85) healthScore -= 25
    if (Number(reading?.vibrationMmS || 0) > 8) healthScore -= 30
    if (Number(reading?.pressureBar || 0) < 1.5) healthScore -= 20
    if ((equipment.criticality || '').toLowerCase() === 'high') healthScore -= 10
    healthScore -= Math.min(15, openNotifications * 5)
    healthScore = Math.max(0, healthScore)

    const riskLevel = healthRiskLevel(healthScore)
    return {
      equipmentId,
      equipmentNo: equipment.equipmentNo,
      equipmentName: equipment.name,
      criticality: equipment.criticality,
      healthScore,
      riskLevel,
      latestTemperatureC: reading?.temperatureC ?? null,
      latestVibrationMmS: reading?.vibrationMmS ?? null,
      latestPressureBar: reading?.pressureBar ?? null,
      openNotifications,
      recommendation: healthRecommendation(riskLevel, openNotifications)
    }
  })

  this.on('resetDemoData', async req => {
    const tx = cds.tx(req)
    await tx.run(DELETE.from(MaintenanceOrders))
    await tx.run(DELETE.from(WorkflowTasks))
    await tx.run(DELETE.from(Recommendations))
    await tx.run(DELETE.from(AiRequests))

    const events = await tx.run(SELECT.from(IntegrationEvents))
    for (const event of events) {
      if (event.sourceSystem === 'CAP AI Maintenance Cockpit') {
        await tx.run(DELETE.from(IntegrationEvents).where`ID = ${event.ID}`)
      }
    }

    const notifications = await tx.run(SELECT.from(MaintenanceNotifications))
    for (const notification of notifications) {
      await tx.run(UPDATE(MaintenanceNotifications).set({
        status: 'New',
        priority: 'Medium',
        aiCategory: null,
        riskScore: 0,
        aiRecommendation: null
      }).where`ID = ${notification.ID}`)
    }

    return 'Demo data reset: notifications are New, generated AI records/workflow tasks/orders were cleared.'
  })
})
