const WorkerProfile = require('../models/WorkerProfile');
const { getCityInfo } = require('./locationHelper');

async function generateUniqueWorkerId(city = 'IND') {
  const info = getCityInfo(city);
  const prefix = `KS-${info.code}`;
  for (let attempt = 0; attempt < 15; attempt++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const candidate = `${prefix}-${num}`;
    const exists = await WorkerProfile.exists({ workerId: candidate });
    if (!exists) return candidate;
  }
  return `${prefix}-${Date.now().toString().slice(-5)}`;
}

module.exports = { generateUniqueWorkerId };
