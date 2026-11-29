import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import api from '../services/api';
import { logoutUser } from '../features/authSlice';

import '../Styles/navbar.css';

function Navbar() {
  const { user, loading } = useSelector((state) => state.auth);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [unreadCount, setUnreadCount] = useState(0);

  // Handle old accounts with role "user"
  const userRole = user?.role === 'user' ? 'student' : user?.role;

  // Fetch unread notification count
  useEffect(() => {
    async function fetchUnreadCount() {
      if (!user || loading) {
        setUnreadCount(0);
        return;
      }

      try {
        const response = await api.get('/notifications/unread-count');

        setUnreadCount(response.data.unreadCount || 0);
      } catch (error) {
        console.error('Unable to fetch notification count:', error);
      }
    }

    fetchUnreadCount();
  }, [user, loading, location.pathname]);

  // Logout
  async function handleLogout() {
    try {
      await api.post('/auth/logout');

      setUnreadCount(0);
      dispatch(logoutUser());
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
      alert('Unable to log out. Please try again.');
    }
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark app-navbar">
      <div className="container">

        <Link className="navbar-brand" to="/">
          <span className="brand-icon">M</span>
          MEWA
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">

          <div className="navbar-nav ms-auto align-items-lg-center gap-lg-3">

            <Link className="nav-link" to="/">
              Home
            </Link>

            <Link className="nav-link" to="/lost">
              Lost Items
            </Link>

            <Link className="nav-link" to="/found">
              Found Items
            </Link>

            {!loading && user && (
              <>

                {/* Role-based dashboards */}

                {userRole === 'admin' && (
                  <Link className="nav-link" to="/admin">
                    Admin Dashboard
                  </Link>
                )}

                {userRole === 'faculty' && (
                  <Link className="nav-link" to="/faculty">
                    Faculty Dashboard
                  </Link>
                )}

                {userRole === 'student' && (
                  <Link className="nav-link" to="/dashboard">
                    Student Dashboard
                  </Link>
                )}

                {/* Tracking */}

                <Link className="nav-link" to="/tracking">
                  Tracking
                </Link>

                {/* Notifications */}

                <Link
                  className="nav-link notification-nav-link"
                  to="/notifications"
                  aria-label={`Notifications, ${unreadCount} unread`}
                >
                  <span className="notification-bell">♢</span>
                  Notifications

                  {unreadCount > 0 && (
                    <span className="notification-count">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </Link>

                <span className="navbar-text user-welcome-text">
                  Hi, {user.name}
                </span>

                <button
                  type="button"
                  className="navbar-logout-button"
                  onClick={handleLogout}
                >
                  Logout
                </button>

              </>
            )}

            {!loading && !user && (
              <Link className="btn-brand ms-lg-2" to="/login">
                Login / Register
              </Link>
            )}

          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;