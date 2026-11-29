import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

import api from '../services/api';
import '../Styles/tracking.css';

function Tracking() {
  const { user, loading: authLoading } = useSelector(
    (state) => state.auth
  );

  const userRole = user?.role === 'user' ? 'student' : user?.role;

  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchTrackingData() {
      if (authLoading) return;

      if (!user) {
        setLoading(false);
        return;
      }

      let endpoint = '';

      if (userRole === 'student') {
        endpoint = '/tracking/student';
      } else if (userRole === 'faculty') {
        endpoint = '/tracking/faculty';
      } else if (userRole === 'admin') {
        endpoint = '/tracking/admin';
      } else {
        setError('Your account role is not supported.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        const response = await api.get(endpoint);

        setTrackingData(response.data);
      } catch (error) {
        console.error('Tracking error:', error);

        setError(
          error.response?.data?.message ||
          'Unable to load tracking information.'
        );
      } finally {
        setLoading(false);
      }
    }

    fetchTrackingData();
  }, [user, userRole, authLoading]);

  function formatDate(date) {
    if (!date) return 'Date unavailable';

    return new Date(date).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function getStatusClass(status) {
    if (!status) return 'tracking-status';

    return `tracking-status ${status.toLowerCase()}`;
  }

  function getActionTitle(action) {
    if (!action) return 'Activity recorded';

    return action
      .replaceAll('_', ' ')
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  if (authLoading || loading) {
    return (
      <div className="tracking-page">
        <div className="tracking-loading">
          Loading tracking information...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="tracking-page">
        <div className="tracking-empty">
          <h2>Login Required</h2>
          <p>Please log in to view your tracking information.</p>
          <Link to="/login" className="tracking-primary-btn">
            Login
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tracking-page">
        <div className="tracking-error">
          <h3>Unable to load tracking</h3>
          <p>{error}</p>
          <button
            className="tracking-primary-btn"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!trackingData) return null;

  return (
    <div className="tracking-page">

      <div className="tracking-header">
        <div>
          <span className="tracking-label">MEWA ACTIVITY CENTER</span>

          <h1>
            {userRole === 'student' && 'My Tracking'}
            {userRole === 'faculty' && 'Faculty Tracking'}
            {userRole === 'admin' && 'System Tracking'}
          </h1>

          <p>
            Monitor reports, claims, decisions and recent activities.
          </p>
        </div>

        <div className="tracking-user-card">
          <span>Logged in as</span>
          <strong>{user.name}</strong>
          <small>{userRole}</small>
        </div>
      </div>

      {/* STUDENT TRACKING */}

      {userRole === 'student' && (
        <StudentTracking
          data={trackingData}
          formatDate={formatDate}
          getStatusClass={getStatusClass}
          getActionTitle={getActionTitle}
        />
      )}

      {/* FACULTY TRACKING */}

      {userRole === 'faculty' && (
        <FacultyTracking
          data={trackingData}
          formatDate={formatDate}
          getStatusClass={getStatusClass}
          getActionTitle={getActionTitle}
        />
      )}

      {/* ADMIN TRACKING */}

      {userRole === 'admin' && (
        <AdminTracking
          data={trackingData}
          formatDate={formatDate}
          getStatusClass={getStatusClass}
          getActionTitle={getActionTitle}
        />
      )}

    </div>
  );
}


// STUDENT TRACKING COMPONENT

function StudentTracking({
  data,
  formatDate,
  getStatusClass,
  getActionTitle
}) {
  const items = data.items || [];
  const claims = data.claims || [];
  const activities = data.activities || [];

  return (
    <>
      <div className="tracking-stats">

        <StatCard title="My Reports" value={items.length} />

        <StatCard title="My Claims" value={claims.length} />

        <StatCard
          title="Pending Reports"
          value={items.filter((item) =>
            item.approvalStatus === 'Pending'
          ).length}
        />

        <StatCard
          title="Approved Reports"
          value={items.filter((item) =>
            item.approvalStatus === 'Approved'
          ).length}
        />

      </div>

      <section className="tracking-section">
        <div className="tracking-section-heading">
          <div>
            <h2>My Reported Items</h2>
            <p>Track the review status of your lost and found reports.</p>
          </div>

          <Link to="/report" className="tracking-secondary-btn">
            + Report Item
          </Link>
        </div>

        {items.length === 0 ? (
          <EmptyMessage message="You haven't reported any items yet." />
        ) : (
          <div className="tracking-table-wrapper">
            <table className="tracking-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Type</th>
                  <th>Review Status</th>
                  <th>Reported On</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>{item.status}</td>
                    <td>
                      <span className={getStatusClass(item.approvalStatus)}>
                        {item.approvalStatus}
                      </span>
                    </td>
                    <td>{formatDate(item.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="tracking-section">
        <div className="tracking-section-heading">
          <div>
            <h2>My Claims</h2>
            <p>Check the progress of claims submitted by you.</p>
          </div>
        </div>

        {claims.length === 0 ? (
          <EmptyMessage message="You haven't submitted any claims yet." />
        ) : (
          <div className="tracking-table-wrapper">
            <table className="tracking-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Claim Status</th>
                  <th>Submitted On</th>
                </tr>
              </thead>

              <tbody>
                {claims.map((claim) => (
                  <tr key={claim._id}>
                    <td>{claim.item?.name || 'Item no longer available'}</td>
                    <td>
                      <span className={getStatusClass(claim.status)}>
                        {claim.status}
                      </span>
                    </td>
                    <td>{formatDate(claim.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ActivityTimeline
        activities={activities}
        formatDate={formatDate}
        getActionTitle={getActionTitle}
      />
    </>
  );
}


// FACULTY TRACKING COMPONENT

function FacultyTracking({
  data,
  formatDate,
  getStatusClass,
  getActionTitle
}) {
  const activities = data.activities || [];
  const pendingItems = data.pendingItems || [];
  const pendingClaims = data.pendingClaims || [];

  return (
    <>
      <div className="tracking-stats">

        <StatCard title="Pending Items" value={pendingItems.length} />

        <StatCard title="Pending Claims" value={pendingClaims.length} />

        <StatCard title="My Actions" value={activities.length} />

      </div>

      <section className="tracking-section">
        <div className="tracking-section-heading">
          <div>
            <h2>Pending Item Reviews</h2>
            <p>Items waiting for faculty or admin review.</p>
          </div>

          <Link to="/admin/items" className="tracking-secondary-btn">
            Manage Items
          </Link>
        </div>

        {pendingItems.length === 0 ? (
          <EmptyMessage message="No pending item reports." />
        ) : (
          <div className="tracking-table-wrapper">
            <table className="tracking-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Type</th>
                  <th>Reported By</th>
                  <th>Reported On</th>
                </tr>
              </thead>

              <tbody>
                {pendingItems.map((item) => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>{item.status}</td>
                    <td>{item.owner?.name || 'Unknown'}</td>
                    <td>{formatDate(item.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="tracking-section">
        <div className="tracking-section-heading">
          <div>
            <h2>Pending Claims</h2>
            <p>Claims waiting for review.</p>
          </div>

          <Link to="/admin/claims" className="tracking-secondary-btn">
            Manage Claims
          </Link>
        </div>

        {pendingClaims.length === 0 ? (
          <EmptyMessage message="No pending claims." />
        ) : (
          <div className="tracking-table-wrapper">
            <table className="tracking-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Claimant</th>
                  <th>Submitted On</th>
                </tr>
              </thead>

              <tbody>
                {pendingClaims.map((claim) => (
                  <tr key={claim._id}>
                    <td>{claim.item?.name || 'Item unavailable'}</td>
                    <td>{claim.claimant?.name || 'Unknown'}</td>
                    <td>{formatDate(claim.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ActivityTimeline
        activities={activities}
        formatDate={formatDate}
        getActionTitle={getActionTitle}
      />
    </>
  );
}


// ADMIN TRACKING COMPONENT

function AdminTracking({
  data,
  formatDate,
  getStatusClass,
  getActionTitle
}) {
  const summary = data.summary || {};
  const activities = data.activities || [];
  const auditLogs = data.auditLogs || [];

  return (
    <>
      <div className="tracking-stats">

        <StatCard
          title="Total Students"
          value={summary.totalStudents || 0}
        />

        <StatCard
          title="Approved Faculty"
          value={summary.totalFaculty || 0}
        />

        <StatCard
          title="Pending Items"
          value={summary.pendingItems || 0}
        />

        <StatCard
          title="Pending Claims"
          value={summary.pendingClaims || 0}
        />

        <StatCard
          title="Pending Faculty"
          value={summary.pendingFaculty || 0}
        />

      </div>

      <section className="tracking-section">
        <div className="tracking-section-heading">
          <div>
            <h2>System Activity</h2>
            <p>Recent activities performed across MEWA.</p>
          </div>
        </div>

        <ActivityTimeline
          activities={activities}
          formatDate={formatDate}
          getActionTitle={getActionTitle}
        />
      </section>

      <section className="tracking-section">
        <div className="tracking-section-heading">
          <div>
            <h2>Audit History</h2>
            <p>Administrative actions and important system changes.</p>
          </div>
        </div>

        {auditLogs.length === 0 ? (
          <EmptyMessage message="No audit records available." />
        ) : (
          <div className="tracking-table-wrapper">
            <table className="tracking-table">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Performed By</th>
                  <th>Details</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log._id}>
                    <td>{getActionTitle(log.action)}</td>
                    <td>{log.actor?.name || 'System'}</td>
                    <td>{log.details || log.itemName || '-'}</td>
                    <td>{formatDate(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}


// REUSABLE STATISTICS CARD

function StatCard({ title, value }) {
  return (
    <div className="tracking-stat-card">
      <span>{title}</span>
      <h2>{value}</h2>
    </div>
  );
}


// REUSABLE ACTIVITY TIMELINE

function ActivityTimeline({
  activities,
  formatDate,
  getActionTitle
}) {
  return (
    <section className="tracking-section">
      <div className="tracking-section-heading">
        <div>
          <h2>Recent Activity</h2>
          <p>Your activity history and important updates.</p>
        </div>
      </div>

      {activities.length === 0 ? (
        <EmptyMessage message="No activity has been recorded yet." />
      ) : (
        <div className="tracking-timeline">

          {activities.map((activity) => (
            <div className="tracking-timeline-item" key={activity._id}>

              <div className="tracking-timeline-dot"></div>

              <div className="tracking-timeline-content">
                <h3>{getActionTitle(activity.action)}</h3>

                <p>
                  {activity.details ||
                    activity.itemName ||
                    'An activity was recorded in MEWA.'}
                </p>

                <span>{formatDate(activity.createdAt)}</span>
              </div>

            </div>
          ))}

        </div>
      )}
    </section>
  );
}


// REUSABLE EMPTY MESSAGE

function EmptyMessage({ message }) {
  return (
    <div className="tracking-empty-message">
      {message}
    </div>
  );
}

export default Tracking;