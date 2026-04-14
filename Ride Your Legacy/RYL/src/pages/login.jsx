import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import '../styles/main.css';
import '../styles/login.css';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
  };

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    // Check if user is already logged in
    const userSession = getCookie('user');
    if (userSession) {
      navigate('/profile');
    }

    // Check if user was redirected from registration
    const urlParams = new URLSearchParams(location.search);
    if (urlParams.get('registered') === 'true') {
      setSuccessMessage('Registration successful! Please sign in with your credentials.');
    }
  }, [location, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
    // Clear error for this field
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
    if (loginError) {
      setLoginError('');
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const trimmedEmail = formData.email.trim();
    const isAdminLogin = trimmedEmail.toLowerCase() === 'admin';

    if (!trimmedEmail) {
      newErrors.email = 'Email/ID is required';
    } else if (!isAdminLogin && !/\S+@\S+\.\S+/.test(trimmedEmail)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (!isAdminLogin && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    // Simulate login API call
    setTimeout(() => {
      const isAdminAttempt =
        formData.email.trim().toLowerCase() === 'admin' &&
        formData.password === 'admin123';

      if (isAdminAttempt) {
        const adminData = {
          username: 'admin',
          isAdmin: true,
          loginTime: new Date().toISOString(),
        };

        document.cookie = `adminSession=${encodeURIComponent(JSON.stringify(adminData))}; path=/; max-age=86400`;
        console.log('Admin login successful:', adminData);
        setIsLoading(false);
        navigate('/admin/dashboard');
        return;
      }

      // For demo purposes, accept any valid email and password as regular users
      const userData = {
        email: formData.email,
        isLoggedIn: true,
        rememberMe: formData.rememberMe,
      };

      document.cookie = `user=${encodeURIComponent(JSON.stringify(userData))}; path=/; max-age=${formData.rememberMe ? 604800 : 86400}`;
      console.log('Login successful:', userData);
      setIsLoading(false);

      navigate('/profile');
    }, 1500);
  };

  return (
    <div className="login-container">
      <div className="login-wrapper">
        <div className="login-header">
          <h1>Ride Your Legacy</h1>
          <p>Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {successMessage && <div className="login-success-message">{successMessage}</div>}
          {loginError && <div className="login-error-message">{loginError}</div>}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="text"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email or admin"
              className={errors.email ? 'input-error' : ''}
              disabled={isLoading}
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className={errors.password ? 'input-error' : ''}
              disabled={isLoading}
            />
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          <div className="form-group checkbox-group">
            <input
              type="checkbox"
              id="rememberMe"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={handleChange}
              disabled={isLoading}
            />
            <label htmlFor="rememberMe">Remember me</label>
          </div>

          <button
            type="submit"
            className={`login-btn ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="login-footer">
          <Link to="#" className="forgot-password">Forgot password?</Link>
        </div>

        <div className="signup-link">
          <p>Don't have an account? <Link to="/register">Create one</Link></p>
        </div>

        <div className="demo-info">
          <p><strong>Demo Credentials:</strong></p>
          <p>Email: demo@example.com</p>
          <p>Password: password123</p>
        </div>
      </div>

      <div className="login-side-image">
        <div className="side-content">
          <h2>Experience the Thrill</h2>
          <p>Explore the world's most legendary bikes</p>
          <div className="features">
            <div className="feature-item">
              <span className="feature-icon">🏍️</span>
              <p>Premium Fleet</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">⚡</span>
              <p>Fast Booking</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🌍</span>
              <p>Worldwide</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
