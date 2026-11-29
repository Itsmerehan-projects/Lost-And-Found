import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import '../Styles/faculty-dashboard.css';

function FacultyDashboard() {
  const { user, loading: authLoading } = useSelector((state) => state.auth);

  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'faculty') {
      navigate(
        user.role === 'admin'
          ? '/admin'
          : '/dashboard'
      );
      return;
    }

    fetchDashboardData();
  }, [user, authLoading, navigate]);

  async function fetchDashboardData() {
    try {
      setLoading(true);
      setError('');

      const [itemsResponse, claimsResponse] = await Promise.all([
        api.get('/admin/pending'),
        api.get('/admin/claims')
      ]);

      const itemData = itemsResponse.data;
      const claimData = claimsResponse.data;

      setItems(
        Array.isArray(itemData)
          ? itemData
          : itemData.items || []
      );

      setClaims(
        Array.isArray(claimData)
          ? claimData
          : claimData.claims || []
      );

    } catch (error) {
      console.error('Faculty dashboard error:', error);

      setError(
        error.response?.data?.message ||
        'Unable to load dashboard information.'
      );

    } finally {
      setLoading(false);
    }
  }

  const pendingItems = items.filter(
    (item) => item.approvalStatus === 'Pending'
  );

  const pendingClaims = claims.filter(
    (claim) => claim.status === 'Pending'
  );

  if (authLoading || !user || user.role !== 'faculty') {
    return null;
  }

  return (
    <div className="faculty-dashboard-page">

      <div className="faculty-dashboard-container">

        <section className="faculty-welcome-section">

          <div>
            <span className="faculty-eyebrow">
              FACULTY PANEL
            </span>

            <h1>
              Welcome back, {user.name}
            </h1>

            <p>
              Review reported items and manage student claims
              from your faculty dashboard.
            </p>
          </div>

          <div className="faculty-welcome-icon">
            <span>♙</span>
          </div>

        </section>

        {error && (
          <div className="faculty-error">
            {error}
          </div>
        )}

        <section className="faculty-stats-grid">

          <div className="faculty-stat-card">
            <div className="faculty-stat-icon purple">
              ◈
            </div>

            <div>
              <p>Pending Reports</p>
              <h2>
                {loading ? '...' : pendingItems.length}
              </h2>
            </div>
          </div>

          <div className="faculty-stat-card">
            <div className="faculty-stat-icon cyan">
              ♧
            </div>

            <div>
              <p>Pending Claims</p>
              <h2>
                {loading ? '...' : pendingClaims.length}
              </h2>
            </div>
          </div>

          <div className="faculty-stat-card">
            <div className="faculty-stat-icon orange">
              ✓
            </div>

            <div>
              <p>Total Reports to Review</p>
              <h2>
                {loading
                  ? '...'
                  : pendingItems.length + pendingClaims.length}
              </h2>
            </div>
          </div>

        </section>

        <section className="faculty-management-section">

          <div className="faculty-section-heading">
            <div>
              <h2>Management</h2>
              <p>Choose what you want to review.</p>
            </div>
          </div>

          <div className="faculty-management-grid">

            <div className="faculty-management-card">

              <div className="faculty-card-icon purple">
                ◈
              </div>

              <h3>Manage Items</h3>

              <p>
                Review lost and found item reports submitted
                by students. Approve or reject reports.
              </p>

              <div className="faculty-card-bottom">
                <span>
                  {loading ? 'Loading...' : `${pendingItems.length} Pending Reports`}
                </span>

                <Link to="/admin/items">
                  Review Items →
                </Link>
              </div>

            </div>

            <div className="faculty-management-card">

              <div className="faculty-card-icon cyan">
                ♧
              </div>

              <h3>Manage Claims</h3>

              <p>
                Check student claims and decide whether
                the submitted claims should be approved.
              </p>

              <div className="faculty-card-bottom">
                <span>
                  {loading ? 'Loading...' : `${pendingClaims.length} Pending Claims`}
                </span>

                <Link to="/admin/claims">
                  Review Claims →
                </Link>
              </div>

            </div>

          </div>

        </section>

        <section className="faculty-recent-section">

          <div className="faculty-section-heading">
            <div>
              <h2>Pending Item Reports</h2>
              <p>Recently submitted reports waiting for review.</p>
            </div>

            <Link to="/admin/items">
              View All →
            </Link>
          </div>

          {loading ? (
            <div className="faculty-empty-state">
              Loading reports...
            </div>
          ) : pendingItems.length === 0 ? (
            <div className="faculty-empty-state">
              <span>✓</span>
              <h3>All caught up!</h3>
              <p>There are no pending item reports right now.</p>
            </div>
          ) : (
            <div className="faculty-recent-list">

              {pendingItems.slice(0, 5).map((item) => (
                <div className="faculty-recent-item" key={item._id}>

                  <div className="faculty-item-info">
                    <h4>{item.name}</h4>
                    <p>{item.location || 'Location unavailable'}</p>
                  </div>

                  <span className="faculty-pending-badge">
                    Pending
                  </span>

                </div>
              ))}

            </div>
          )}

        </section>

      </div>

    </div>
  );
}

export default FacultyDashboard;