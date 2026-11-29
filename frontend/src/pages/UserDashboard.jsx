import { Link, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import "../Styles/user-dashboard.css";

function UserDashboard() {
  const { user, loading } = useSelector((state) => state.auth);

  if (loading) {
    return (
      <div className="user-dashboard-loading">
        <div className="dashboard-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return (
    <main className="user-dashboard">
      <div className="dashboard-glow dashboard-glow-one"></div>
      <div className="dashboard-glow dashboard-glow-two"></div>

      <div className="user-dashboard-content">
        {/* Welcome Section */}

        <section className="user-welcome">
          <div className="welcome-content">
            <span className="user-dashboard-label">
              <span className="welcome-dot"></span>
              YOUR PERSONAL DASHBOARD
            </span>

            <h1>
              Welcome back,
              <span> {user.name}!</span>
            </h1>

            <p>
              Manage your Lost & Found activity and help reunite
              people with their belongings.
            </p>

            <Link to="/report" className="user-primary-button">
              <span>+</span> Report an Item
            </Link>
          </div>

          <div className="welcome-visual">
            <div className="welcome-orbit orbit-one"></div>
            <div className="welcome-orbit orbit-two"></div>

            <div className="welcome-main-icon">🔍</div>

            <div className="welcome-floating-icon floating-icon-one">
              🎒
            </div>

            <div className="welcome-floating-icon floating-icon-two">
              🔑
            </div>

            <div className="welcome-floating-icon floating-icon-three">
              📱
            </div>
          </div>
        </section>

        {/* Quick Actions */}

        <section className="user-actions-section">
          <div className="user-section-heading">
            <div>
              <span className="user-section-label">QUICK ACCESS</span>
              <h2>What would you like to do?</h2>
              <p>Choose an action to get started.</p>
            </div>
          </div>

          <div className="user-dashboard-grid">
            <article className="user-dashboard-card">
              <div className="user-card-top">
                <div className="user-card-icon purple-icon">
                  🔎
                </div>
                <span className="user-card-number">01</span>
              </div>

              <h3>Lost Items</h3>

              <p>
                Browse items reported lost by students and help
                someone find their belongings.
              </p>

              <Link to="/lost" className="user-card-link">
                Browse Lost Items <span>→</span>
              </Link>
            </article>

            <article className="user-dashboard-card">
              <div className="user-card-top">
                <div className="user-card-icon green-icon">
                  🎒
                </div>
                <span className="user-card-number">02</span>
              </div>

              <h3>Found Items</h3>

              <p>
                Explore found belongings and submit a claim if
                you recognise something as yours.
              </p>

              <Link to="/found" className="user-card-link">
                Browse Found Items <span>→</span>
              </Link>
            </article>

            <article className="user-dashboard-card">
              <div className="user-card-top">
                <div className="user-card-icon blue-icon">
                  📝
                </div>
                <span className="user-card-number">03</span>
              </div>

              <h3>Report an Item</h3>

              <p>
                Report something you lost or something you
                found to help the community.
              </p>

              <Link to="/report" className="user-card-link">
                Create a Report <span>→</span>
              </Link>
            </article>
          </div>
        </section>

        {/* Profile Section */}

        <section className="user-profile-card">
          <div className="profile-heading">
            <div className="profile-icon">👤</div>

            <div>
              <span className="user-section-label">ACCOUNT DETAILS</span>
              <h2>Your Profile</h2>
            </div>
          </div>

          <div className="user-profile-details">
            <div className="user-profile-row">
              <div>
                <span>Full Name</span>
                <strong>{user.name}</strong>
              </div>
              <span className="profile-detail-icon">👤</span>
            </div>

            <div className="user-profile-row">
              <div>
                <span>Email Address</span>
                <strong>{user.email}</strong>
              </div>
              <span className="profile-detail-icon">✉️</span>
            </div>

            <div className="user-profile-row">
              <div>
                <span>Account Type</span>
                <strong>Student</strong>
              </div>
              <span className="profile-detail-icon">🎓</span>
            </div>
          </div>

          <div className="profile-footer">
            <span className="profile-online-dot"></span>
            Your account is active
          </div>
        </section>
      </div>
    </main>
  );
}

export default UserDashboard;