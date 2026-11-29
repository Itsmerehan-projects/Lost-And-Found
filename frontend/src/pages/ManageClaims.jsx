import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import '../Styles/manage-claims.css';

function ManageClaims() {
  const { user, loading: authLoading } = useSelector(
    (state) => state.auth
  );

  const navigate = useNavigate();

  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState('');

  const userRole = user?.role === 'user' ? 'student' : user?.role;
  const dashboardPath = userRole === 'faculty' ? '/faculty' : '/admin';

  const fetchClaims = useCallback(async () => {
    try {
      setLoading(true);
      setMessage('');

      const response = await api.get('/admin/claims');

      setClaims(
        Array.isArray(response.data)
          ? response.data
          : response.data.claims || []
      );
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Could not load claims. Check the backend routes.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      navigate('/login');
      return;
    }

    if (userRole !== 'admin' && userRole !== 'faculty') {
      navigate('/dashboard');
      return;
    }

    fetchClaims();
  }, [user, userRole, authLoading, navigate, fetchClaims]);

  const updateClaim = async (claimId, status) => {
    try {
      setUpdatingId(claimId);
      setMessage('');

      await api.patch(
        `/admin/claims/${claimId}/${status.toLowerCase()}`
      );

      await fetchClaims();

      setMessage(`Claim ${status.toLowerCase()} successfully.`);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Could not update this claim.'
      );
    } finally {
      setUpdatingId('');
    }
  };

 const createEmailLink = (claim) => {
  const studentEmail = claim.claimant?.email;

  if (!studentEmail) return '#';

  const subject = `MEWA - Regarding Your Claim for ${claim.item?.name || 'an item'}`;

  const body = `Hello ${claim.claimant?.name || 'Student'},

I am contacting you regarding your claim submitted through MEWA.

Item: ${claim.item?.name || 'Not available'}

Please reply to this email if you have any additional information.

Regards,
MEWA Faculty`;

  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(studentEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};
  const filteredClaims =
    filter === 'All'
      ? claims
      : claims.filter((claim) => claim.status === filter);

  if (
    authLoading ||
    !user ||
    (userRole !== 'admin' && userRole !== 'faculty')
  ) {
    return null;
  }

  return (
    <div className="manage-claims-page">
      <div className="claims-glow claims-glow-one"></div>
      <div className="claims-glow claims-glow-two"></div>

      <main className="claims-content">

        <header className="claims-header">
          <div>
            <p className="claims-subtitle">
              <span></span>
              MEWA {userRole === 'admin' ? 'ADMIN' : 'FACULTY'} PANEL
            </p>

            <h1>Manage <span>Claims.</span></h1>

            <p className="claims-description">
              Review and manage requests submitted by students to recover their belongings.
            </p>
          </div>

          <div className="claims-header-actions">
            <Link to={dashboardPath} className="claims-back-button">
              ← Dashboard
            </Link>

            <button
              className="claims-refresh-button"
              onClick={fetchClaims}
              disabled={loading}
            >
              <span>↻</span>
              {loading ? 'Loading...' : 'Refresh Claims'}
            </button>
          </div>
        </header>

        <section className="claims-summary">

          <div className="claim-stat">
            <div className="claim-stat-icon purple-stat">▤</div>
            <span>Total Claims</span>
            <strong>{claims.length}</strong>
          </div>

          <div className="claim-stat">
            <div className="claim-stat-icon orange-stat">◷</div>
            <span>Pending</span>
            <strong>
              {claims.filter((claim) => claim.status === 'Pending').length}
            </strong>
          </div>

          <div className="claim-stat">
            <div className="claim-stat-icon green-stat">✓</div>
            <span>Approved</span>
            <strong>
              {claims.filter((claim) => claim.status === 'Approved').length}
            </strong>
          </div>

          <div className="claim-stat">
            <div className="claim-stat-icon red-stat">×</div>
            <span>Rejected</span>
            <strong>
              {claims.filter((claim) => claim.status === 'Rejected').length}
            </strong>
          </div>

        </section>

        <section className="claims-toolbar">
          <div>
            <p className="claims-section-label">CLAIM MANAGEMENT</p>
            <h2>Submitted Claims</h2>
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter claims by status"
          >
            <option value="All">All Claims</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </section>

        {message && (
          <div className="claims-message" role="status">
            {message}
          </div>
        )}

        {loading ? (
          <div className="claims-empty">
            <div className="claims-spinner"></div>
            <p>Loading claims...</p>
          </div>
        ) : filteredClaims.length === 0 ? (
          <div className="claims-empty">
            <div className="claims-empty-icon">▤</div>
            <h3>No claims found</h3>
            <p>Claims submitted by students will appear here.</p>
          </div>
        ) : (
          <div className="claims-list">

            {filteredClaims.map((claim) => (
              <article className="claim-card" key={claim._id}>

                <div className="claim-card-header">
                  <div>
                    <span className="claim-label">CLAIMED ITEM</span>
                    <h3>{claim.item?.name || 'Item unavailable'}</h3>
                  </div>

                  <span
                    className={`claim-status ${claim.status?.toLowerCase()}`}
                  >
                    {claim.status}
                  </span>
                </div>

                <div className="claim-details">

                  <div className="claim-detail-row">
                    <span>Student Name</span>
                    <strong>{claim.claimant?.name || 'Unknown student'}</strong>
                  </div>

                  <div className="claim-detail-row">
                    <span>Student Email</span>
                    <strong>{claim.claimant?.email || 'Not available'}</strong>
                  </div>

                  <div className="claim-detail-row">
                    <span>Item Location</span>
                    <strong>{claim.item?.location || 'Not available'}</strong>
                  </div>

                  <div className="claim-detail-row">
                    <span>Submitted</span>
                    <strong>
                      {claim.createdAt
                        ? new Date(claim.createdAt).toLocaleDateString('en-IN')
                        : 'Not available'}
                    </strong>
                  </div>

                </div>

                <div className="claim-contact-section">
                  <div>
                    <span className="claim-contact-label">
                      STUDENT CONTACT
                    </span>
                    <p>
                      Need more information? Contact the student directly.
                    </p>
                  </div>

                  {claim.claimant?.email ? (
                    <a
                      href={createEmailLink(claim)}
                      className="claim-contact-button"
                    >
                      ✉ Email Student
                    </a>
                  ) : (
                    <span className="claim-no-email">
                      Email unavailable
                    </span>
                  )}
                </div>

                <div className="claim-message">
                  <span>CLAIM MESSAGE</span>
                  <p>{claim.message || 'No message provided.'}</p>
                </div>

                {claim.status === 'Pending' && (
                  <div className="claim-actions">

                    <button
                      className="claim-approve-button"
                      disabled={updatingId === claim._id}
                      onClick={() => updateClaim(claim._id, 'approve')}
                    >
                      {updatingId === claim._id ? 'Updating...' : '✓ Approve'}
                    </button>

                    <button
                      className="claim-reject-button"
                      disabled={updatingId === claim._id}
                      onClick={() => updateClaim(claim._id, 'reject')}
                    >
                      {updatingId === claim._id ? 'Updating...' : '× Reject'}
                    </button>

                  </div>
                )}

              </article>
            ))}

          </div>
        )}

      </main>
    </div>
  );
}

export default ManageClaims;