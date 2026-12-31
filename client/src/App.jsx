import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AppRoutes from './routes/AppRoutes';
import {
  selectCurrentUser,
  selectIsAuthenticated,
  updateUser,
} from './redux/slices/authSlice';
import { useGetMeQuery } from './services/authApi';
import { useGetNotificationsQuery } from './services/notificationApi';
import {
  setNotifications,
  addNotification,
} from './redux/slices/notificationSlice';
import { connectSocket, disconnectSocket } from './utils/socket';
import { useAuthPersistenceSync } from './hooks/useAuthPersistenceSync';
import AiChatWidget from './components/common/AiChatWidget';

function App() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentUser = useSelector(selectCurrentUser);
  const token = useSelector((state) => state.auth.token);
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

  const { data: notificationsData } = useGetNotificationsQuery(undefined, {
    skip: !isAuthenticated,
  });

  useEffect(() => {
    if (notificationsData?.data) {
      dispatch(setNotifications(notificationsData.data));
    }
  }, [notificationsData, dispatch]);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      disconnectSocket();
      return;
    }

    const socket = connectSocket(token);
    if (!socket) return;

    const handleNewNotification = (notification) => {
      dispatch(addNotification(notification));
    };

    socket.on('new_notification', handleNewNotification);
    return () => {
      socket.off('new_notification', handleNewNotification);
    };
  }, [isAuthenticated, token, dispatch]);

  return (
    <div className="min-h-screen bg-oat text-ink">
      <AppRoutes />
      <AiChatWidget />
    </div>
  );
}

export default App;
