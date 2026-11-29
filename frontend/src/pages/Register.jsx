import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import AuthVisual from '../components/AuthVisual';

import api from '../services/api';
import { setUser } from '../features/authSlice';

import '../Styles/login.css';

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student'
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();
  const dispatch = useDispatch();

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (!formData.name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (!formData.email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match. Please check them.');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/auth/register', {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role
      });

      // Faculty registration requires Admin approval
      if (response.data.pendingApproval) {
        setSuccess(
          response.data.message ||
          'Registration successful. Please wait for Admin approval before logging in.'
        );

        setFormData({
          name: '',
          email: '',
          password: '',
          confirmPassword: '',
          role: 'faculty'
        });

        return;
      }

      // Student registration logs in automatically
      dispatch(setUser(response.data.user));

      navigate('/dashboard');

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to create your account. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">

      {/* Left visual section */}
      <div className="login-visual">

        <Link to="/" className="login-brand">
          <span className="brand-symbol">M</span>
          MEWA
        </Link>

        <div className="visual-content">
            <AuthVisual/>

          <span className="visual-tag">JOIN THE COMMUNITY</span>

          <h1>
            Be part of
            <br />
            something <span>helpful.</span>
          </h1>

          <p>
            Create your account to report lost belongings,
            share found items, and help people reconnect
            with what matters to them.
          </p>

          <div className="visual-note">

            <span className="note-icon">✦</span>

            <div>
              <strong>One community. More reunions.</strong>
              <p>Your small action could make someone's day.</p>
            </div>

          </div>

        </div>

        <div className="visual-footer">
          <span>MADE FOR COMMUNITY</span>
          <span>© MEWA 2026</span>
        </div>

      </div>


      {/* Right registration section */}
      <div className="login-form-side">

        <div className="mobile-brand">
          <Link to="/" className="login-brand">
            <span className="brand-symbol">M</span>
            MEWA
          </Link>
        </div>

        <div className="login-form-wrap">

          <div className="form-eyebrow">GET STARTED</div>

          <h2>Create your account.</h2>

          <p className="form-subtitle">
            Join MEWA and help lost belongings find their way home.
          </p>


          <form onSubmit={handleSubmit}>

            {/* Full name */}
            <div className="login-field">

              <label htmlFor="name">Full name</label>

              <input
                id="name"
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                maxLength={100}
                required
              />

            </div>


            {/* Email */}
            <div className="login-field">

              <label htmlFor="email">Email address</label>

              <input
                id="email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />

            </div>


            {/* Account role */}
            <div className="login-field">

              <label htmlFor="role">Register as</label>

              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="register-role-select"
              >
                <option value="student">Student</option>
                <option value="faculty">Faculty</option>
              </select>

              {formData.role === 'faculty' && (
                <p className="faculty-approval-note">
                  Faculty accounts require Admin approval before login.
                </p>
              )}

            </div>


            {/* Password */}
            <div className="login-field">

              <label htmlFor="password">Password</label>

              <div className="password-input-wrap">

                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={6}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>

              </div>

            </div>


            {/* Confirm password */}
            <div className="login-field">

              <label htmlFor="confirmPassword">Confirm password</label>

              <input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                placeholder="Enter your password again"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={6}
                required
              />

            </div>


            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="login-success" role="status">
                {success}
              </div>
            )}


            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create account'}

              {!loading && <span>↗</span>}
            </button>

          </form>


          <p className="register-prompt">
            Already have an account?{' '}
            <Link to="/login">Sign in</Link>
          </p>


          <div className="login-security-note">
            <span>◈</span>
            Your account is protected by secure authentication.
          </div>

        </div>

      </div>

    </div>
  );
}

export default Register;