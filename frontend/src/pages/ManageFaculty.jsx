import { useEffect, useState } from 'react';
import api from '../services/api';
import '../Styles/manage-faculty.css';

function ManageFaculty() {
  const [faculty, setFaculty] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  const fetchFaculty = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/admin/faculty');

      setFaculty(
        Array.isArray(response.data)
          ? response.data
          : response.data.faculty || []
      );
    } catch (error) {
      setError(error.response?.data?.message || 'Unable to load faculty.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, []);

  const handleAction = async (person, action) => {
    try {
      setUpdatingId(person._id);
      setError('');
      setMessage('');

      if (action === 'delete') {
        const confirmed = window.confirm(
          `Permanently delete ${person.name}'s account?`
        );

        if (!confirmed) {
          setUpdatingId('');
          return;
        }

        await api.delete(`/admin/faculty/${person._id}`);

        setFaculty((previous) =>
          previous.filter((member) => member._id !== person._id)
        );

        setMessage('Faculty account deleted successfully.');
        return;
      }

      await api.patch(`/admin/faculty/${person._id}/${action}`);

      const messages = {
        approve: 'Faculty account approved.',
        reject: 'Faculty account rejected.',
        block: 'Faculty account blocked.',
        unblock: 'Faculty account unblocked.'
      };

      setMessage(messages[action]);
      await fetchFaculty();

    } catch (error) {
      setError(
        error.response?.data?.message || 'Unable to update faculty account.'
      );
    } finally {
      setUpdatingId('');
    }
  };

  const filteredFaculty = faculty.filter(
    (person) => filter === 'All' || person.accountStatus === filter
  );

  const count = (status) =>
    faculty.filter((person) => person.accountStatus === status).length;

  return (
    <div className="manage-faculty-page">
      <div className="manage-faculty-container">

        <header className="faculty-page-heading">
          <div>
            <span className="faculty-eyebrow">ADMINISTRATION</span>
            <h1>Manage Faculty</h1>
            <p>Approve, block, unblock and manage faculty accounts.</p>
          </div>

          <button
            className="faculty-refresh-btn"
            onClick={fetchFaculty}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </header>

        <section className="faculty-stats">
          <div className="faculty-stat-card">
            <span>Total Faculty</span>
            <h2>{faculty.length}</h2>
          </div>

          <div className="faculty-stat-card pending-stat">
            <span>Pending</span>
            <h2>{count('Pending')}</h2>
          </div>

          <div className="faculty-stat-card approved-stat">
            <span>Approved</span>
            <h2>{count('Approved')}</h2>
          </div>

          <div className="faculty-stat-card rejected-stat">
            <span>Rejected</span>
            <h2>{count('Rejected')}</h2>
          </div>

          <div className="faculty-stat-card blocked-stat">
            <span>Blocked</span>
            <h2>{count('Blocked')}</h2>
          </div>
        </section>

        {message && <div className="faculty-success-message">{message}</div>}
        {error && <div className="faculty-error-message">{error}</div>}

        <section className="faculty-filter-section">
          <div>
            <h2>Faculty Accounts</h2>
            <p>Control faculty access to MEWA.</p>
          </div>

          <div className="faculty-filter-buttons">
            {['All', 'Pending', 'Approved', 'Rejected', 'Blocked'].map(
              (status) => (
                <button
                  key={status}
                  className={filter === status ? 'active' : ''}
                  onClick={() => setFilter(status)}
                >
                  {status}
                </button>
              )
            )}
          </div>
        </section>

        {loading ? (
          <div className="faculty-empty-state">Loading faculty...</div>
        ) : filteredFaculty.length === 0 ? (
          <div className="faculty-empty-state">
            <h3>No faculty accounts found</h3>
          </div>
        ) : (
          <div className="faculty-table-wrapper">
            <table className="faculty-table">
              <thead>
                <tr>
                  <th>Faculty</th>
                  <th>Email</th>
                  <th>Registration Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredFaculty.map((person) => (
                  <tr key={person._id}>
                    <td>
                      <div className="faculty-name-cell">
                        <div className="faculty-avatar">
                          {person.name?.charAt(0).toUpperCase() || 'F'}
                        </div>
                        <span>{person.name}</span>
                      </div>
                    </td>

                    <td>{person.email}</td>

                    <td>
                      {person.createdAt
                        ? new Date(person.createdAt).toLocaleDateString('en-IN')
                        : 'Not available'}
                    </td>

                    <td>
                      <span className={`faculty-status ${person.accountStatus?.toLowerCase()}`}>
                        {person.accountStatus}
                      </span>
                    </td>

                    <td>
                      <div className="faculty-action-buttons">

                        {person.accountStatus === 'Pending' && (
                          <>
                            <button
                              className="faculty-approve-btn"
                              disabled={updatingId === person._id}
                              onClick={() => handleAction(person, 'approve')}
                            >
                              Approve
                            </button>

                            <button
                              className="faculty-reject-btn"
                              disabled={updatingId === person._id}
                              onClick={() => handleAction(person, 'reject')}
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {person.accountStatus === 'Approved' && (
                          <button
                            className="faculty-block-btn"
                            disabled={updatingId === person._id}
                            onClick={() => handleAction(person, 'block')}
                          >
                            Block
                          </button>
                        )}

                        {person.accountStatus === 'Blocked' && (
                          <button
                            className="faculty-unblock-btn"
                            disabled={updatingId === person._id}
                            onClick={() => handleAction(person, 'unblock')}
                          >
                            Unblock
                          </button>
                        )}

                        <button
                          className="faculty-delete-btn"
                          disabled={updatingId === person._id}
                          onClick={() => handleAction(person, 'delete')}
                        >
                          Delete
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}

export default ManageFaculty;