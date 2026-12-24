import { Navigate, Outlet, useLocation } from 'react-router-dom';

import LoadingIndicator from '../../../app/components/LoadingIndicator';
import { useAuth } from '../context/useAuth';

export const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <LoadingIndicator
        fullScreen
        label="Checking your session..."
      />
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
};
