import React, { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  selectNotifications,
  selectUnreadCount,
  markOneReadLocal,
  markAllReadLocal,
} from '../../redux/slices/notificationSlice';
import {
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} from '../../services/notificationApi';

export default function NotificationBell({ className = '' }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const notifications = useSelector(selectNotifications);
  const unreadCount = useSelector(selectUnreadCount);

  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      dispatch(markOneReadLocal(notification._id));
      markRead(notification._id).catch(() => { });
    }
    setOpen(false);
    if (notification.link) {
      navigate(notification.link);
    }
  };

  const handleMarkAllRead = async () => {
    dispatch(markAllReadLocal());
    markAllRead().catch(() => { });
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative p-2 rounded-full hover:bg-black/5 transition-colors focus:outline-none"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-tomato text-white text-[10px] font-bold flex items-center justify-center leading-none shadow-xs">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed left-3 right-3 top-16 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 bg-[#F6F3EC] rounded-2xl shadow-[0_12px_40px_-8px_rgba(20,54,40,0.18)] border border-forest/15 z-50 overflow-hidden text-ink">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-forest/10 bg-[#F6F3EC]">
            <span className="font-bold text-sm font-display text-forest">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="flex items-center gap-1 text-xs font-semibold text-forest hover:text-forest-muted transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-forest/10">
            {notifications.length === 0 ? (
              <div className="py-10 text-center text-sm text-ink-muted flex flex-col items-center gap-2">
                <Bell className="w-6 h-6 text-forest/30" />
                <span>No notifications yet</span>
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => handleNotificationClick(n)}
                  className={`w-full text-left px-4 py-3 hover:bg-[#EDE8DC]/80 transition-colors flex flex-col gap-0.5 ${
                    !n.isRead ? 'bg-[#EDE8DC]' : 'bg-[#F6F3EC]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-forest font-display">
                      {n.title}
                    </span>
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-tomato shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-ink-muted line-clamp-2">
                    {n.message}
                  </p>
                  <span className="text-[10px] text-ink-muted/70 mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
