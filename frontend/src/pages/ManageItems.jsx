import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import '../Styles/manage-items.css';

const BACKEND_URL = 'http://localhost:5000';

function getImageUrl(image) {
  if (!image) return '';
  if (image.startsWith('http')) return image;

  return `${BACKEND_URL}/uploads/${encodeURIComponent(image)}`;
}

function ManageItems() {
  const { user, loading: authLoading } = useSelector(
    (state) => state.auth
  );

  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState('');

  const userRole = user?.role === 'user' ? 'student' : user?.role;
  const dashboardPath = userRole === 'faculty' ? '/faculty' : '/admin';

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/admin/items');

      setItems(
        Array.isArray(response.data)
          ? response.data
          : response.data.items || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load items.'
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

    fetchItems();
  }, [user, userRole, authLoading, navigate, fetchItems]);

  const handleDecision = async (itemId, decision) => {
    const approvalStatus =
      decision === 'approve' ? 'Approved' : 'Rejected';

    try {
      setUpdatingId(itemId);
      setError('');
      setMessage('');

      await api.patch(`/admin/items/${itemId}/${decision}`);

      setItems((previousItems) =>
        previousItems.map((item) =>
          item._id === itemId
            ? { ...item, approvalStatus }
            : item
        )
      );

      setMessage(`Item report ${approvalStatus.toLowerCase()} successfully.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update this item report.'
      );
    } finally {
      setUpdatingId('');
    }
  };

  const filteredItems = items.filter((item) => {
    return filter === 'All' || item.approvalStatus === filter;
  });

  if (
    authLoading ||
    !user ||
    (userRole !== 'admin' && userRole !== 'faculty')
  ) {
    return null;
  }

  return (
    <div className="manage-items-page">
      <div className="manage-items-glow items-glow-one"></div>
      <div className="manage-items-glow items-glow-two"></div>

      <main className="manage-items-content">

        <header className="manage-items-header">
          <div>
            <p className="manage-items-eyebrow">
              <span></span>
              MEWA {userRole === 'admin' ? 'ADMIN' : 'FACULTY'} PANEL
            </p>

            <h1>Manage <span>Items.</span></h1>

            <p>
              Review, approve and reject lost and found reports submitted on MEWA.
            </p>
          </div>

          <div className="manage-items-header-actions">
            <Link to={dashboardPath} className="items-back-button">
              ← Back to Dashboard
            </Link>

            <button
              className="manage-items-refresh"
              onClick={fetchItems}
              disabled={loading}
            >
              ↻ {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>
        </header>

        <section className="manage-items-stats">

          <div className="manage-item-stat">
            <span>Total Reports</span>
            <strong>{items.length}</strong>
          </div>

          <div className="manage-item-stat">
            <span>Pending</span>
            <strong>
              {items.filter((item) => item.approvalStatus === 'Pending').length}
            </strong>
          </div>

          <div className="manage-item-stat">
            <span>Approved</span>
            <strong>
              {items.filter((item) => item.approvalStatus === 'Approved').length}
            </strong>
          </div>

          <div className="manage-item-stat">
            <span>Rejected</span>
            <strong>
              {items.filter((item) => item.approvalStatus === 'Rejected').length}
            </strong>
          </div>

        </section>

        <section className="manage-items-toolbar">
          <div>
            <p>REPORT OVERVIEW</p>
            <h2>All Reported Items</h2>
          </div>

          <select
            id="item-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter items by approval status"
          >
            <option value="All">All Items</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </section>

        {message && (
          <div className="manage-items-success" role="status">
            {message}
          </div>
        )}

        {error && (
          <div className="manage-items-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="manage-items-state">
            <div className="manage-items-spinner"></div>
            <p>Loading reported items...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="manage-items-state">
            <div className="manage-items-empty-icon">▤</div>
            <h3>No items found</h3>
            <p>No reports are available for this filter.</p>
          </div>
        ) : (
          <div className="manage-items-grid">

            {filteredItems.map((item) => (
              <article className="manage-item-card" key={item._id}>

                <div className="manage-item-image-wrapper">
                  {item.image ? (
                    <img
                      className="manage-item-image"
                      src={getImageUrl(item.image)}
                      alt={item.name}
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="manage-item-no-image">
                      <span>▧</span>
                      <p>No image uploaded</p>
                    </div>
                  )}

                  <span
                    className={`manage-item-approval ${item.approvalStatus?.toLowerCase()}`}
                  >
                    {item.approvalStatus || 'Unknown'}
                  </span>
                </div>

                <div className="manage-item-body">

                  <div className="manage-item-title-row">
                    <div>
                      <span className="manage-item-label">REPORTED ITEM</span>
                      <h3>{item.name}</h3>
                    </div>

                    <span
                      className={`manage-item-type ${item.status?.toLowerCase()}`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <p className="manage-item-description">
                    {item.description || 'No description provided.'}
                  </p>

                  <div className="manage-item-information">

                    <div>
                      <span>⌖</span>
                      <p>{item.location || 'Location unavailable'}</p>
                    </div>

                    <div>
                      <span>▦</span>
                      <p>
                        {item.date
                          ? new Date(item.date).toLocaleDateString('en-IN')
                          : 'Date not provided'}
                      </p>
                    </div>

                  </div>

                  <div className="manage-item-footer">
                    <span>Approval status</span>
                    <strong>{item.approvalStatus || 'Unknown'}</strong>
                  </div>

                  {item.approvalStatus === 'Pending' && (
                    <div className="manage-item-review-actions">
                      <button
                        className="manage-item-approve-button"
                        onClick={() => handleDecision(item._id, 'approve')}
                        disabled={updatingId === item._id}
                      >
                        {updatingId === item._id ? 'Updating...' : '✓ Approve'}
                      </button>

                      <button
                        className="manage-item-reject-button"
                        onClick={() => handleDecision(item._id, 'reject')}
                        disabled={updatingId === item._id}
                      >
                        {updatingId === item._id ? 'Updating...' : '× Reject'}
                      </button>
                    </div>
                  )}

                </div>
              </article>
            ))}

          </div>
        )}

      </main>
    </div>
  );
}

export default ManageItems;