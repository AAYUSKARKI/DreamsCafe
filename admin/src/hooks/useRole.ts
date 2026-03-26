import { useAuth } from '../contexts/AuthContext';

export const useRole = () => {
  const { user } = useAuth();
  return user?.role || null;
};