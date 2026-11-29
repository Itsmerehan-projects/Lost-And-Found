import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../services/api";
import "../Styles/admin-dashboard.css";

const BACKEND_URL = "http://localhost:5000";

function getImageUrl(image) {
  if (!image) return "";

  if (image.startsWith("http")) {
    return image;
  }

  return `${BACKEND_URL}/uploads/${encodeURIComponent(image)}`;
}

function createWhatsAppMessage(item) {
  const itemDate = item.date
    ? new Date(item.date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      })
    : "Not available";

  const itemType = item.status === "Lost" ? "LOST ITEM" : "FOUND ITEM";

  const imageUrl = item.image?.startsWith("http")
    ? item.image
    : "";

  const message = [
    "🔔 *MEWA COMMUNITY ALERT*",
    "",
    `📌 *${itemType}*`,
    "",
    `*${item.name}*`,
    "",
    "📍 *Location:*",
    item.location,
    "",
    "📅 *Date:*",
    itemDate,
    "",
    "📝 *Description:*",
    item.description,
    "",
    `🆔 *Reference ID:* ${item._id}`,
    ...(imageUrl ? ["", "📷 *Item Photo:*", imageUrl] : []),
    "",
    "This report has been verified by MEWA.",
    "Please share this alert to help reunite the item with its owner.",
    "",
    "— *MEWA Smart Lost & Found System*"
  ];

  return message.join("\n");
}

function AdminDashboard() {
  const { user, loading: authLoading } = useSelector((state) => state.auth);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);
  const [message, setMessage] = useState("");

  const [auditLogs, setAuditLogs] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsError, setLogsError] = useState("");

  // WhatsApp sharing states
  const [shareLink, setShareLink] = useState("");

  // Load pending reports
  async function fetchPendingItems() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/pending");

      const pendingItems = Array.isArray(response.data)
        ? response.data
        : response.data.items || [];

      setItems(pendingItems);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load pending reports."
      );
    } finally {
      setLoading(false);
    }
  }

  // Load audit and activity logs
  async function fetchLogs() {
    setLogsLoading(true);
    setLogsError("");

    try {
      const [auditResponse, activityResponse] = await Promise.all([
        api.get("/admin/logs/audit"),
        api.get("/admin/logs/activity"),
      ]);

      const auditData = auditResponse.data;
      const activityData = activityResponse.data;

      setAuditLogs(
        Array.isArray(auditData) ? auditData : auditData.logs || []
      );

      setActivityLogs(
        Array.isArray(activityData)
          ? activityData
          : activityData.logs || []
      );
    } catch (err) {
      setLogsError(
        err.response?.data?.message ||
          "Unable to load audit and activity logs."
      );
    } finally {
      setLogsLoading(false);
    }
  }

  // Load dashboard data after authentication
  useEffect(() => {
    if (!authLoading && user?.role === "admin") {
      fetchPendingItems();
      fetchLogs();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, user]);

  // Approve or reject a report
  async function handleReview(item, decision) {
    setActionId(item._id);
    setError("");
    setMessage("");
    setShareLink("");

    // Open a blank tab immediately during the click.
    // This helps prevent browser popup blocking.
    const whatsappWindow =
      decision === "approve"
        ? window.open("about:blank", "_blank")
        : null;

    try {
      await api.patch(`/admin/items/${item._id}/${decision}`);

      setItems((currentItems) =>
        currentItems.filter((currentItem) => currentItem._id !== item._id)
      );

      if (decision === "approve") {
        const whatsappMessage = createWhatsAppMessage(item);

        const whatsappUrl =
          `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`;

        setMessage(
          "Report approved successfully. WhatsApp sharing is ready."
        );

        if (whatsappWindow) {
          whatsappWindow.location.href = whatsappUrl;
        } else {
          // Show a manual sharing link if popup was blocked.
          setShareLink(whatsappUrl);
        }
      } else {
        if (whatsappWindow) {
          whatsappWindow.close();
        }

        setMessage("Report rejected successfully.");
      }

      await fetchLogs();
    } catch (err) {
      if (whatsappWindow) {
        whatsappWindow.close();
      }

      setError(
        err.response?.data?.message ||
          `Unable to ${decision} this report.`
      );
    } finally {
      setActionId(null);
    }
  }

  // Refresh reports and logs
  async function refreshDashboard() {
    await Promise.all([fetchPendingItems(), fetchLogs()]);
  }

  // Authentication loading state
  if (authLoading) {
    return (
      <div className="admin-page">
        <div className="admin-state">
          <span className="admin-spinner"></span>
          <p>Checking your account...</p>
        </div>
      </div>
    );
  }

  // Protect the admin page
  if (!user || user.role !== "admin") {
    return (
      <div className="admin-page">
        <div className="admin-access-card">
          <span className="admin-lock">🔒</span>
          <h1>Admin access required</h1>
          <p>You need an administrator account to review reports.</p>

          <Link to="/" className="admin-back-link">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-background-glow admin-glow-one"></div>
      <div className="admin-background-glow admin-glow-two"></div>

      <main className="admin-content">
        <header className="admin-header">
          <div className="admin-heading-content">
            <span className="admin-eyebrow">
              <span className="admin-eyebrow-dot"></span>
              MEWA CONTROL CENTRE
            </span>

            <h1>
              Admin <span>Dashboard.</span>
            </h1>

            <p>
              Review community reports and monitor application activity from
              one place.
            </p>
          </div>

          <div className="admin-header-actions">
            <Link to="/admin/items" className="admin-manage-items">
              <span>▣</span> Manage Items
            </Link>

            <Link to="/admin/claims" className="admin-manage-claims">
              <span>♧</span> Manage Claims
            </Link>

            <Link to="/admin/faculty" className="admin-manage-faculty">
              <span>♙</span> Manage Faculty
            </Link>

            <button
              type="button"
              className="admin-refresh"
              onClick={refreshDashboard}
              disabled={loading || logsLoading || actionId !== null}
            >
              <span>↻</span> Refresh
            </button>
          </div>
        </header>

        <section className="admin-summary">
          <article className="admin-summary-card summary-purple">
            <div className="summary-card-top">
              <span className="summary-icon">▣</span>
              <span className="summary-caption">Needs attention</span>
            </div>
            <span className="summary-label">Pending Reports</span>
            <strong>{items.length}</strong>
            <small>Awaiting your review</small>
          </article>

          <article className="admin-summary-card summary-cyan">
            <div className="summary-card-top">
              <span className="summary-icon">◷</span>
              <span className="summary-caption">System records</span>
            </div>
            <span className="summary-label">Audit Logs</span>
            <strong>{auditLogs.length}</strong>
            <small>Administrative records</small>
          </article>

          <article className="admin-summary-card summary-blue">
            <div className="summary-card-top">
              <span className="summary-icon">⌁</span>
              <span className="summary-caption">Recent events</span>
            </div>
            <span className="summary-label">Activity Logs</span>
            <strong>{activityLogs.length}</strong>
            <small>Recorded events</small>
          </article>

          <article className="admin-summary-card summary-green">
            <div className="summary-card-top">
              <span className="summary-icon">♙</span>
              <span className="summary-caption">Account status</span>
            </div>
            <span className="summary-label">Administrator</span>
            <strong className="admin-user-name">{user.name}</strong>
            <small>Signed in as admin</small>
          </article>
        </section>

        {message && (
          <div className="admin-success" role="status">
            <span>✓</span> {message}
          </div>
        )}

        {error && (
          <div className="admin-error" role="alert">
            <span>!</span> {error}
          </div>
        )}

        {/* WhatsApp fallback when popup is blocked */}
        {shareLink && (
          <div className="admin-success" role="status">
            WhatsApp popup was blocked.{" "}
            <a
              href={shareLink}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "inherit", fontWeight: "700" }}
            >
              Click here to share on WhatsApp
            </a>
          </div>
        )}

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-section-eyebrow">REVIEW CENTRE</span>
              <h2>Reports awaiting review</h2>
              <p>Approve genuine reports or reject unsuitable ones.</p>
            </div>

            <span className="admin-count">{items.length} pending</span>
          </div>

          {loading ? (
            <div className="admin-state">
              <span className="admin-spinner"></span>
              <p>Loading reports...</p>
            </div>
          ) : error && items.length === 0 ? (
            <div className="admin-state">
              <p>
                Reports could not be loaded. Check the error above and try
                refreshing.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="admin-empty">
              <span className="admin-empty-icon">✓</span>
              <h3>You're all caught up!</h3>
              <p>There are no pending reports to review right now.</p>
            </div>
          ) : (
            <div className="admin-report-grid">
              {items.map((item) => (
                <article className="admin-report-card" key={item._id}>
                  <div className="admin-report-image">
                    {item.image ? (
                      <img
                        src={getImageUrl(item.image)}
                        alt={item.name || "Reported item"}
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="admin-no-image">
                        <span>▧</span>
                        No image provided
                      </div>
                    )}

                    <span
                      className={`admin-type-badge ${
                        item.status === "Lost" ? "lost" : "found"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="admin-report-content">
                    <div className="admin-report-topline">
                      <span className="admin-pending-badge">
                        <span></span> Pending review
                      </span>

                      <small>
                        {item.date
                          ? new Date(item.date).toLocaleDateString("en-IN")
                          : "Date not provided"}
                      </small>
                    </div>

                    <h3>{item.name}</h3>

                    <p className="admin-report-description">
                      {item.description || "No description provided."}
                    </p>

                    <div className="admin-report-location">
                      <span>⌖</span>
                      {item.location || "Location not provided"}
                    </div>

                    <div className="admin-report-actions">
                      <button
                        type="button"
                        className="admin-approve"
                        onClick={() => handleReview(item, "approve")}
                        disabled={actionId !== null}
                      >
                        {actionId === item._id
                          ? "Processing..."
                          : "✓ Approve"}
                      </button>

                      <button
                        type="button"
                        className="admin-reject"
                        onClick={() => handleReview(item, "reject")}
                        disabled={actionId !== null}
                      >
                        {actionId === item._id
                          ? "Processing..."
                          : "✕ Reject"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Audit logs */}
        <section className="admin-section admin-logs-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-section-eyebrow">ADMINISTRATION</span>
              <h2>Audit Logs</h2>
              <p>
                Important administrative actions, including approvals,
                rejections and deletions.
              </p>
            </div>

            <span className="admin-count">{auditLogs.length} records</span>
          </div>

          {logsLoading ? (
            <div className="admin-state">
              <span className="admin-spinner"></span>
              <p>Loading audit logs...</p>
            </div>
          ) : auditLogs.length === 0 ? (
            <div className="admin-empty">
              <h3>No audit logs yet</h3>
              <p>New records will appear when logged actions occur.</p>
            </div>
          ) : (
            <div className="admin-log-list">
              {auditLogs.map((log) => (
                <article className="admin-log-card" key={log._id}>
                  <div className="admin-log-main">
                    <span className="admin-log-label">
                      Administrative action
                    </span>

                    <strong className="admin-log-action">
                      {(log.action || "Action recorded").replaceAll("_", " ")}
                    </strong>

                    <p className="admin-log-detail">
                      Item: {log.itemName || "Unknown item"}
                    </p>

                    <div className="admin-log-meta">
                      <span>Admin: {log.actor?.name || "Unknown"}</span>
                      <span>
                        Image cleanup:{" "}
                        {log.imageCleanupStatus || "Not recorded"}
                      </span>
                    </div>
                  </div>

                  <time className="admin-log-time">
                    {log.createdAt
                      ? new Date(log.createdAt).toLocaleString("en-IN")
                      : "Time unavailable"}
                  </time>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Activity logs */}
        <section className="admin-section admin-logs-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-section-eyebrow">USER EVENTS</span>
              <h2>Activity Logs</h2>
              <p>Recorded actions from users and administrators.</p>
            </div>

            <span className="admin-count">
              {activityLogs.length} records
            </span>
          </div>

          {logsLoading ? (
            <div className="admin-state">
              <span className="admin-spinner"></span>
              <p>Loading activity logs...</p>
            </div>
          ) : activityLogs.length === 0 ? (
            <div className="admin-empty">
              <h3>No activity logs yet</h3>
              <p>Activity appears here after the backend records events.</p>
            </div>
          ) : (
            <div className="admin-log-list">
              {activityLogs.map((log) => (
                <article className="admin-log-card" key={log._id}>
                  <div className="admin-log-main">
                    <span className="admin-log-label">
                      Application activity
                    </span>

                    <strong className="admin-log-action">
                      {(log.action || "Activity recorded").replaceAll(
                        "_",
                        " "
                      )}
                    </strong>

                    <p className="admin-log-detail">
                      {log.details || "No additional details."}
                    </p>

                    <div className="admin-log-meta">
                      <span>User: {log.user?.name || "Unknown"}</span>
                      {log.item?.name && (
                        <span>Item: {log.item.name}</span>
                      )}
                    </div>
                  </div>

                  <time className="admin-log-time">
                    {log.createdAt
                      ? new Date(log.createdAt).toLocaleString("en-IN")
                      : "Time unavailable"}
                  </time>
                </article>
              ))}
            </div>
          )}
        </section>

        {logsError && (
          <div className="admin-error" role="alert">
            <span>{logsError}</span>

            <button
              type="button"
              className="admin-refresh"
              onClick={fetchLogs}
              disabled={logsLoading}
            >
              Retry loading logs
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;