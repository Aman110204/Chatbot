'use strict';

/**
 * In-memory session store.
 * For production, replace with Redis or DB-backed sessions.
 * Pluggable: swap the Map for any KV store — the interface stays the same.
 */
const sessions = new Map();

function getSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {
      sessionId,
      context: {
        budget_max: null,
        budget_min: null,
        purpose: null,
        brand: null,
        ram: null,
        storage: null,
        maxWeight: null,
        minBattery: null,
        gpu_type: null,
        gpu_keyword: null,
      },
      history: [],
      lastLaptops: [],
      lastViewedLaptop: null,
      messageCount: 0,
      createdAt: new Date().toISOString(),
    });
  }
  return sessions.get(sessionId);
}

function updateSession(sessionId, updates) {
  const session = getSession(sessionId);
  const updated = {
    ...session,
    context: { ...session.context, ...(updates.context || {}) },
    history: updates.history !== undefined ? updates.history : session.history,
    lastLaptops: updates.lastLaptops !== undefined ? updates.lastLaptops : session.lastLaptops,
    lastViewedLaptop: updates.lastViewedLaptop !== undefined ? updates.lastViewedLaptop : session.lastViewedLaptop,
    messageCount: session.messageCount + 1,
    updatedAt: new Date().toISOString(),
  };
  sessions.set(sessionId, updated);
  return updated;
}

function deleteSession(sessionId) {
  sessions.delete(sessionId);
}

function listSessions() {
  return Array.from(sessions.values()).map(s => ({
    sessionId: s.sessionId,
    messageCount: s.messageCount,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  }));
}

module.exports = { getSession, updateSession, deleteSession, listSessions };
