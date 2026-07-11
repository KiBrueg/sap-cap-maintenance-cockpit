const http = require('node:http')

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const body = options.body ? JSON.stringify(options.body) : null
    const req = http.request({
      hostname: 'localhost',
      port: 4004,
      path,
      method: options.method || 'GET',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        ...(options.headers || {}),
        ...(body ? { 'content-length': Buffer.byteLength(body) } : {})
      }
    }, res => {
      let data = ''
      res.on('data', chunk => { data += chunk })
      res.on('end', () => resolve({ status: res.statusCode, body: data }))
    })
    req.on('error', reject)
    if (body) req.write(body)
    req.end()
  })
}

async function expectJson(path, expectedCount) {
  const res = await request(path)
  if (res.status !== 200) throw new Error(`${path} returned HTTP ${res.status}: ${res.body.slice(0, 300)}`)
  const json = JSON.parse(res.body)
  if (typeof expectedCount === 'number' && json.value.length < expectedCount) {
    throw new Error(`${path} expected at least ${expectedCount} records, got ${json.value.length}`)
  }
  console.log(`${path}: ${json.value.length} records`)
  return json
}

async function expectAction(path, body, label) {
  const res = await request(path, { method: 'POST', body })
  if (res.status !== 200) throw new Error(`${label} returned HTTP ${res.status}: ${res.body.slice(0, 500)}`)
  const json = JSON.parse(res.body)
  console.log(`${label}: OK`)
  return json
}

async function expectHtml(path, requiredSnippets) {
  const res = await request(path, { headers: { accept: 'text/html' } })
  if (res.status !== 200) throw new Error(`${path} returned HTTP ${res.status}: ${res.body.slice(0, 300)}`)
  for (const snippet of requiredSnippets) {
    if (!res.body.includes(snippet)) throw new Error(`${path} is missing required snippet: ${snippet}`)
  }
  console.log(`${path}: demo page OK`)
}

async function main() {
  await expectHtml('/', [
    'AI Maintenance Cockpit',
    'Maintenance Notification Worklist',
    'Practical Business Use Cases',
    'Integration Monitor',
    'AI Observability',
    'Reset demo data'
  ])

  await expectJson('/odata/v4/maintenance/Equipments', 3)
  await expectJson('/odata/v4/maintenance/MaintenanceNotifications', 3)
  await expectJson('/odata/v4/maintenance/SensorReadings', 4)
  await expectJson('/odata/v4/maintenance/IntegrationEvents', 3)

  const notificationId = '40000000-0000-0000-0000-000000000001'
  const classified = await expectAction('/odata/v4/maintenance/classifyNotification', { notificationId }, 'classifyNotification')
  if (!classified.riskScore || !classified.aiCategory) throw new Error('classification did not update AI fields')

  const rec = await expectAction('/odata/v4/maintenance/generateMaintenanceRecommendation', { notificationId }, 'generateMaintenanceRecommendation')
  if (!rec.content || rec.humanReviewed !== false) throw new Error('recommendation payload invalid')

  await expectAction('/odata/v4/maintenance/markHumanReviewed', { recommendationId: rec.ID, reviewerNote: 'Demo smoke review passed' }, 'markHumanReviewed')
  await expectAction('/odata/v4/maintenance/createMaintenanceOrder', { notificationId }, 'createMaintenanceOrder')

  const health = await expectAction('/odata/v4/maintenance/getEquipmentHealthSummary', { equipmentId: '20000000-0000-0000-0000-000000000001' }, 'getEquipmentHealthSummary')
  if (!health.equipmentNo || !health.riskLevel || typeof health.healthScore !== 'number') {
    throw new Error('equipment health summary payload invalid')
  }
  if (health.openNotifications < 1) throw new Error('equipment health summary did not count open notifications')

  const ai = await expectJson('/odata/v4/maintenance/AiRequests')
  if (ai.value.length < 2) throw new Error('AI observability records were not created')

  await expectAction('/odata/v4/maintenance/resetDemoData', {}, 'resetDemoData')
  const resetNotifications = await expectJson('/odata/v4/maintenance/MaintenanceNotifications', 3)
  if (!resetNotifications.value.every(n => n.status === 'New' && n.priority === 'Medium' && Number(n.riskScore || 0) === 0)) {
    throw new Error('resetDemoData did not restore notifications to clean demo state')
  }
  const resetOrders = await expectJson('/odata/v4/maintenance/MaintenanceOrders', 0)
  if (resetOrders.value.length !== 0) throw new Error('resetDemoData did not clear generated orders')
  const resetAi = await expectJson('/odata/v4/maintenance/AiRequests', 0)
  if (resetAi.value.length !== 0) throw new Error('resetDemoData did not clear AI observability records')
}

main().catch(err => {
  console.error(err.message || err)
  process.exit(1)
})
