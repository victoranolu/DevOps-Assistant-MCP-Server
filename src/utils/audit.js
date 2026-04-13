// utils/audit.js
function auditLog(action, user, payload) {
  console.log({
    action,
    user,
    payload,
    timestamp: new Date(),
  });
}

module.exports = auditLog;