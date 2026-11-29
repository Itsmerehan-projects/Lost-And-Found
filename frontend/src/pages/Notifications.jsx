import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

import api from '../services/api';
import '../Styles/notifications.css';

function Notifications() {
  const { user, loading: authLoading } = useSelector(
    (state) => state.auth
  );

  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  // Fetch notifications
  async function fetchNotifications() {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/notifications');

      setNotifications(response.data.notifications || []);
    } catch (error) {
      console.error('Notification fetch error:', error);

      setError(
        error.response?.data?.message ||
        'Unable to load notifications.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setLoading(false);
      return;
    }

    fetchNotifications();
  }, [user, authLoading]);

  // Mark one notification as read
  async function markAsRead(notificationId) {
    try {
      await api.patch(`/notifications/${notificationId}/read`);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

    } catch (error) {
      console.error('Mark as read error:', error);
      alert('Unable to update notification.');
    }
  }

  // Mark all notifications as read
  async function markAllAsRead() {
    try {
      setUpdating(true);

      await api.patch('/notifications/read-all');

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true
        }))
      );

    } catch (error) {
      console.error('Mark all as read error:', error);
      alert('Unable to update notifications.');
    } finally {
      setUpdating(false);
    }
  }

  // Open notification and mark it as read
  async function openNotification(notification) {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }

    navigate(notification.link || '/');
  }

  // Format notification date
  function formatDate(date) {
    if (!date) return '';

    return new Date(date).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Notification icon
  function getNotificationIcon(type) {
    switch (type) {
      case 'item':
        return '📦';

      case 'claim':
        return '🔍';

      case 'faculty':
        return '🎓';

      default:
        return '🔔';
    }
  }

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  if (authLoading || loading) {
    return (
      <div className="notifications-page">
        <div className="notifications-loading">
          Loading notifications...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="notifications-page">
        <div className="notifications-empty">
          <h2>Login Required</h2>
          <p>Please log in to view your notifications.</p>

          <button
            className="notification-primary-btn"
            onClick={() => navigate('/login')}
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="notifications-page">

      {/* Header */}

      <div className="notifications-header">

        <div>
          <span className="notifications-label">
            MEWA ACTIVITY CENTER
          </span>

          <h1>Notifications</h1>

          <p>
            Stay updated about your reports, claims and account.
          </p>
        </div>

        <div className="notifications-header-count">
          <strong>{unreadCount}</strong>
          <span>Unread Notifications</span>
        </div>

      </div>

      {/* Notification actions */}

      <div className="notifications-toolbar">

        <div>
          <h2>All Notifications</h2>
          <span>{notifications.length} total updates</span>
        </div>

        <button
          className="mark-all-btn"
          onClick={markAllAsRead}
          disabled={unreadCount === 0 || updating}
        >
          {updating ? 'Updating...' : 'Mark All as Read'}
        </button>

      </div>

      {/* Error */}

      {error && (
        <div className="notifications-error">
          <p>{error}</p>

          <button onClick={fetchNotifications}>
            Try Again
          </button>
        </div>
      )}

      {/* Notification list */}

      {!error && notifications.length === 0 && (
        <div className="notifications-empty">
          <div className="empty-notification-icon">🔔</div>

          <h2>No Notifications Yet</h2>

          <p>
            Updates about your reports and claims will appear here.
          </p>
        </div>
      )}

      {!error && notifications.length > 0 && (
        <div className="notifications-list">

          {notifications.map((notification) => (

            <div
              className={`notification-card ${
                notification.isRead ? 'read' : 'unread'
              }`}
              key={notification._id}
            >

              <div className="notification-icon">
                {getNotificationIcon(notification.type)}
              </div>

              <div className="notification-content">

                <div className="notification-title-row">
                  <h3>{notification.title}</h3>

                  {!notification.isRead && (
                    <span className="unread-indicator">
                      New
                    </span>
                  )}
                </div>

                <p>{notification.message}</p>

                <span className="notification-date">
                  {formatDate(notification.createdAt)}
                </span>

                <div className="notification-actions">

                  <button
                    className="open-notification-btn"
                    onClick={() => openNotification(notification)}
                  >
                    View Details
                  </button>

                  {!notification.isRead && (
                    <button
                      className="mark-read-btn"
                      onClick={() => markAsRead(notification._id)}
                    >
                      Mark as Read
                    </button>
                  )}

                </div>

              </div>

            </div>

          ))}

        </div>
      )}

    </div>
  );
}

export default Notifications;