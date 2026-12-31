import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AppRoutes from './routes/AppRoutes';
import {
  selectCurrentUser,
  selectIsAuthenticated,
  updateUser,
} from './redux/slices/authSlice';
import { useGetMeQuery } from './services/authApi';
import { useAuthPersistenceSync } from './hooks/useAuthPersistenceSync';
import AiChatWidget from './components/common/AiChatWidget';

function App() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentUser = useSelector(selectCurrentUser);
  const dispatch = useDispatch();

  useAuthPersistenceSync();

  // Revalidate profile if authenticated
  const { data: meData } = useGetMeQuery(undefined, {
    skip: !isAuthenticated,
  });

  useEffect(() => {
    const fetchedUser = meData?.data?.user;
    if (
      isAuthenticated &&
      fetchedUser &&
      (!currentUser?._id || fetchedUser._id === currentUser._id)
    ) {
      dispatch(updateUser(fetchedUser));
    }
  }, [isAuthenticated, meData, currentUser?._id, dispatch]);

  return (
    <div className="min-h-screen bg-oat text-ink">
      <AppRoutes />
      <AiChatWidget />
    </div>
  );
}

export default App;
