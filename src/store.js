const fs = require('node:fs');
const path = require('node:path');
const file = path.join(__dirname, '..', 'data', 'moderation.json');
fs.mkdirSync(path.dirname(file), { recursive: true });
let db = { history: {}, scores: {}, cases: {}, appeals: {} };
try { if (fs.existsSync(file)) db = { ...db, ...JSON.parse(fs.readFileSync(file, 'utf8')) }; } catch (e) { console.error('履歴読込エラー:', e); }
function save() { fs.writeFileSync(file, JSON.stringify(db, null, 2)); }
function add(guildId, userId, item) {
  const key = `${guildId}:${userId}`;
  db.history[key] ||= []; db.history[key].unshift({ at: new Date().toISOString(), ...item });
  db.history[key] = db.history[key].slice(0, 50); save();
}
function history(guildId, userId) { return db.history[`${guildId}:${userId}`] || []; }
function score(guildId, userId) {
  const key = `${guildId}:${userId}`; const s = db.scores[key] || { points: 0, updatedAt: Date.now(), reasons: [] };
  const hours = Math.max(0, (Date.now() - s.updatedAt) / 3600000);
  s.points = Math.max(0, s.points - hours * 2); s.updatedAt = Date.now(); db.scores[key] = s; save(); return s;
}
function addScore(guildId, userId, points, reason) {
  const s = score(guildId, userId); s.points = Math.min(100, s.points + points);
  s.reasons.unshift({ points, reason, at: new Date().toISOString() }); s.reasons = s.reasons.slice(0, 10); s.updatedAt = Date.now(); save(); return s;
}
function createCase(item) { db.cases[item.id] = { ...item, createdAt: new Date().toISOString() }; save(); return db.cases[item.id]; }
function getCase(id) { return db.cases[id] || null; }
function createAppeal(item) { db.appeals[item.caseId] = { ...item, status: '審査中', createdAt: new Date().toISOString() }; save(); return db.appeals[item.caseId]; }
function getAppeal(caseId) { return db.appeals[caseId] || null; }
function updateAppeal(caseId, patch) { if (!db.appeals[caseId]) return null; Object.assign(db.appeals[caseId], patch, { updatedAt: new Date().toISOString() }); save(); return db.appeals[caseId]; }
module.exports = { add, history, score, addScore, createCase, getCase, createAppeal, getAppeal, updateAppeal };
