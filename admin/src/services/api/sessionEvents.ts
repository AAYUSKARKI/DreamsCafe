/**
 * Session expiration event system
 * Used to notify the app when the session has expired
 */

type SessionExpiredListener = () => void;

const listeners: Set<SessionExpiredListener> = new Set();

/**
 * Emit session expired event
 */
export const emitSessionExpired = () => {
  listeners.forEach((listener) => listener());
};

/**
 * Subscribe to session expired event
 */
export const onSessionExpired = (callback: SessionExpiredListener) => {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
};

/**
 * Clear all listeners (useful for cleanup)
 */
export const clearSessionExpiredListeners = () => {
  listeners.clear();
};
