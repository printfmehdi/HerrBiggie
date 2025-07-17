const SESSION_KEY = 'sessionId';

export function getSessionId() {
  let sessionId = localStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      sessionId = crypto.randomUUID();
    } else {
      sessionId = `sid_${Date.now()}_${Math.random().toString(16).slice(2)}`;
    }
    localStorage.setItem(SESSION_KEY, sessionId);
  }
  return sessionId;
}
