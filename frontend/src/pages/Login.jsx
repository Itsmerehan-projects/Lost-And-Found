import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { GoogleLogin } from '@react-oauth/google';
import AuthVisual from '../components/AuthVisual';

import api from '../services/api';
import { setUser } from '../features/authSlice';

import '../Styles/login.css';

function getDashboardPath(user) {
  const role = user?.role === 'user' ? 'student' : user?.role;

  if (role === 'admin') {
    return '/admin';
  }

  if (role === 'faculty') {
    return '/faculty';
  }

  return '/dashboard';
}

function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const dispatch = useDispatch();

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  // Email and password login
  async function handleSubmit(e) {
    e.preventDefault();

    setError('');

    if (!formData.email.trim() || !formData.password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/auth/login', {
        email: formData.email.trim(),
        password: formData.password
      });

      dispatch(setUser(response.data.user));

      navigate(getDashboardPath(response.data.user));

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to log in. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  // Google login
  async function handleGoogleLogin(credentialResponse) {
    setError('');
    setGoogleLoading(true);

    try {
      const response = await api.post('/auth/google', {
        credential: credentialResponse.credential
      });

      dispatch(setUser(response.data.user));

      navigate(getDashboardPath(response.data.user));

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Google login failed. Please try again.'
      );
    } finally {
      setGoogleLoading(false);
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

          <span className="visual-tag">LOST SOMETHING?</span>

          <h1>
            Every lost item
            <br />
            has a <span>way home.</span>
          </h1>

          <p>
            A community that helps lost belongings find their
            owners. Your next reunion could be just one click away.
          </p>

          <div className="visual-note">

            <span className="note-icon">✦</span>

            <div>
              <strong>Little things matter.</strong>
              <p>Help someone find what matters to them.</p>
            </div>

          </div>

        </div>

        <div className="visual-footer">
          <span>MADE FOR COMMUNITY</span>
          <span>© MEWA 2026</span>
        </div>

      </div>


      {/* Right login section */}
      <div className="login-form-side">

        <div className="mobile-brand">
          <Link to="/" className="login-brand">
            <span className="brand-symbol">M</span>
            MEWA
          </Link>
        </div>

        <div className="login-form-wrap">

          <div className="form-eyebrow">WELCOME BACK</div>

          <h2>Good to see you.</h2>

          <p className="form-subtitle">
            Sign in to continue your journey with MEWA.
          </p>


          {/* Email and password form */}
          <form onSubmit={handleSubmit}>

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


            <div className="login-field">

              <label htmlFor="password">Password</label>

              <div className="password-input-wrap">

                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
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


            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}


            <button
              type="submit"
              className="login-submit"
              disabled={loading || googleLoading}
            >
              {loading ? 'Signing you in...' : 'Sign in'}

              {!loading && <span>↗</span>}
            </button>

          </form>


          {/* Divider */}
          <div className="login-divider">
            <span></span>
            <p>OR CONTINUE WITH</p>
            <span></span>
          </div>


          {/* Google login */}
          <div className="google-login-wrap">

            <GoogleLogin
              onSuccess={handleGoogleLogin}
              onError={() => {
                setError('Google login was unsuccessful.');
              }}
              theme="outline"
              size="large"
              shape="rectangular"
              text="continue_with"
              width="100%"
            />

          </div>

          {googleLoading && (
            <p className="google-loading">
              Signing in with Google...
            </p>
          )}


          <p className="register-prompt">
            New to MEWA?{' '}
            <Link to="/register">Create an account</Link>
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

export default Login;