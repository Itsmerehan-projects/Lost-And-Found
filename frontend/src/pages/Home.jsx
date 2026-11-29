import { Link } from "react-router-dom";
import "../Styles/home.css";

function Home() {
  return (
    <div className="home-page">

      {/* HERO SECTION */}
      <section className="home-hero">

        <div className="hero-glow hero-glow-one"></div>
        <div className="hero-glow hero-glow-two"></div>

        <div className="home-container hero-container">

          <div className="hero-content">

            <div className="hero-badge">
              <span className="badge-dot"></span>
              Smart Lost & Found Management System
            </div>

            <h1>
              Lost something?
              <br />
              <span>Let's bring it back.</span>
            </h1>

            <p className="hero-description">
              MEWA makes it easier to report lost belongings, discover
              found items, and reconnect people with the things that
              matter to them.
            </p>

            <div className="hero-buttons">
              <Link to="/lost" className="hero-primary-btn">
                Explore Lost Items
                <span>→</span>
              </Link>

              <Link to="/report" className="hero-secondary-btn">
                Report an Item
              </Link>
            </div>

            <div className="hero-trust">
              <div className="trust-icon">✓</div>
              <span>A simple and organized way to find what is missing.</span>
            </div>

          </div>

          {/* HERO VISUAL */}
          <div className="hero-visual">

            <div className="visual-circle circle-one"></div>
            <div className="visual-circle circle-two"></div>

            <div className="visual-main-card">

              <div className="visual-card-top">
                <div>
                  <span className="visual-small-label">MEWA COMMUNITY</span>
                  <h3>Find. Connect. Return.</h3>
                </div>

                <div className="visual-card-icon">✦</div>
              </div>

              <div className="visual-item-list">

                <div className="visual-item">
                  <div className="visual-item-icon wallet-icon">
                    👛
                  </div>

                  <div className="visual-item-info">
                    <h4>Wallet</h4>
                    <p>Library · 2 hours ago</p>
                  </div>

                  <span className="visual-status found-status">
                    Found
                  </span>
                </div>

                <div className="visual-item">
                  <div className="visual-item-icon bag-icon">
                    🎒
                  </div>

                  <div className="visual-item-info">
                    <h4>Backpack</h4>
                    <p>College · Yesterday</p>
                  </div>

                  <span className="visual-status lost-status">
                    Lost
                  </span>
                </div>

                <div className="visual-item">
                  <div className="visual-item-icon phone-icon">
                    📱
                  </div>

                  <div className="visual-item-info">
                    <h4>Mobile Phone</h4>
                    <p>Classroom · Today</p>
                  </div>

                  <span className="visual-status found-status">
                    Found
                  </span>
                </div>

              </div>

              <div className="visual-card-footer">
                <span className="footer-pulse"></span>
                Helping belongings find their way home
              </div>

            </div>

            <div className="floating-card floating-card-top">
              <span className="floating-icon">🔍</span>
              <div>
                <strong>Search items</strong>
                <small>Find what you need</small>
              </div>
            </div>

            <div className="floating-card floating-card-bottom">
              <span className="floating-icon">✓</span>
              <div>
                <strong>Verified reports</strong>
                <small>Admin reviewed</small>
              </div>
            </div>

          </div>

        </div>

        <div className="hero-bottom-fade"></div>

      </section>


      {/* INTRODUCTION STRIP */}
      <section className="home-intro">
        <div className="home-container intro-container">

          <div className="intro-text">
            <span className="section-label">WELCOME TO MEWA</span>
            <h2>
              One platform.
              <span> Two possibilities.</span>
            </h2>
            <p>
              Whether you have lost something or found something,
              MEWA gives you a place to take the next step.
            </p>
          </div>

          <div className="intro-actions">

            <Link to="/lost" className="intro-action-card">
              <div className="intro-action-icon purple-action">
                🔎
              </div>
              <div>
                <h3>I Lost Something</h3>
                <p>Look through reported found items.</p>
              </div>
              <span className="action-arrow">→</span>
            </Link>

            <Link to="/found" className="intro-action-card">
              <div className="intro-action-icon cyan-action">
                📦
              </div>
              <div>
                <h3>I Found Something</h3>
                <p>Help someone get their item back.</p>
              </div>
              <span className="action-arrow">→</span>
            </Link>

          </div>

        </div>
      </section>


      {/* HOW IT WORKS */}
      <section className="home-how">
        <div className="home-container">

          <div className="section-heading">
            <span className="section-label">SIMPLE PROCESS</span>
            <h2>How does MEWA work?</h2>
            <p>
              Getting started is simple. Follow these three steps
              to help reconnect people with their belongings.
            </p>
          </div>

          <div className="steps-grid">

            <div className="step-card">
              <div className="step-number">01</div>
              <div className="step-icon step-purple">📝</div>
              <h3>Report an Item</h3>
              <p>
                Submit details about a lost or found item, including
                its name, location, date and image.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">02</div>
              <div className="step-icon step-cyan">🔍</div>
              <h3>Explore Reports</h3>
              <p>
                Browse reported items and check whether something
                matches what you are looking for.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">03</div>
              <div className="step-icon step-green">🤝</div>
              <h3>Connect & Claim</h3>
              <p>
                Submit a claim for a found item and let the
                platform's process help with its return.
              </p>
            </div>

          </div>

        </div>
      </section>


      {/* FEATURES */}
      <section className="home-features">
        <div className="home-container">

          <div className="section-heading">
            <span className="section-label">BUILT FOR ORGANIZATION</span>
            <h2>Everything in one place.</h2>
            <p>
              MEWA provides useful features to keep the lost and
              found process organized.
            </p>
          </div>

          <div className="features-grid">

            <div className="feature-card">
              <div className="feature-icon feature-purple">🛡️</div>
              <h3>Admin Verification</h3>
              <p>
                Reported items can be reviewed by an administrator
                before appearing as approved listings.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon feature-cyan">👤</div>
              <h3>User Accounts</h3>
              <p>
                Create an account to report items and manage
                your activity on the platform.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon feature-green">📋</div>
              <h3>Claim Management</h3>
              <p>
                Submit claims for found belongings and let
                administrators manage claim requests.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon feature-orange">📸</div>
              <h3>Image Reports</h3>
              <p>
                Add item photographs to make reports easier
                to recognize and understand.
              </p>
            </div>

          </div>

        </div>
      </section>


      {/* FINAL CTA */}
      <section className="home-cta">
        <div className="home-container">

          <div className="cta-box">
            <div className="cta-glow"></div>

            <div className="cta-content">
              <span className="section-label">BE PART OF THE SOLUTION</span>

              <h2>
                Every lost item
                <br />
                deserves a second chance.
              </h2>

              <p>
                Start using MEWA today. Report an item or explore
                existing reports to help someone find what they lost.
              </p>

              <div className="cta-buttons">
                <Link to="/lost" className="hero-primary-btn">
                  Explore Lost Items <span>→</span>
                </Link>

                <Link to="/found" className="cta-secondary-btn">
                  Explore Found Items
                </Link>
              </div>
            </div>

            <div className="cta-decoration">✦</div>
          </div>

        </div>
      </section>


      {/* FOOTER */}
      <footer className="home-footer">
        <div className="home-container footer-container">

          <div className="footer-brand">
            <h3>ME<span>WA</span></h3>
            <p>
              Making lost and found management simpler,
              smarter and more organized.
            </p>
          </div>

          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/lost">Lost Items</Link>
            <Link to="/found">Found Items</Link>
            <Link to="/report">Report an Item</Link>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} MEWA. All rights reserved.</span>
            <span>Lost & Found Management System</span>
          </div>

        </div>
      </footer>

    </div>
  );
}

export default Home;