
import { Navigate, Outlet } from 'react-router-dom';

import LoadingIndicator from '../../../app/components/LoadingIndicator';
import { useAuth } from '../context/useAuth';

export const PublicOnlyRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <LoadingIndicator
        fullScreen
        label="Preparing your experience..."
      />
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};
