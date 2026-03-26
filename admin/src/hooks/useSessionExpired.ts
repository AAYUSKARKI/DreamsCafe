import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';
import { onSessionExpired } from '../services/api/sessionEvents';

/**
 * Hook to handle session expiration
 * Shows a toast message, logs out the user, and redirects to login
 */
export const useSessionExpired = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    // Subscribe to session expired event
    const unsubscribe = onSessionExpired(() => {
      const handleSessionExpiry = async () => {
        toast.error('Session expired. Please login again.', {
          position: 'top-right',
          autoClose: 5000,
        });

        await logout();
        navigate('/login', { replace: true });
      };

      void handleSessionExpiry();
    });

    // Cleanup subscription on unmount
    return unsubscribe;
  }, [logout, navigate]);
};
