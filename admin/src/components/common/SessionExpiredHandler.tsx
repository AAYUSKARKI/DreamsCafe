import { useSessionExpired } from '../../hooks/useSessionExpired';

/**
 * Component that handles session expiration globally
 * Must be placed inside a Router context
 */
export const SessionExpiredHandler = () => {
  // Initialize session expiration listener
  useSessionExpired();
  
  // This component doesn't render anything
  return null;
};
