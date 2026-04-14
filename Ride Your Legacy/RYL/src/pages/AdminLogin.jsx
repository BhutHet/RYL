import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/main.css';
import '../styles/AdminLogin.css';

const AdminLogin = () => {
  const navigate = useNavigate();

  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
  };

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    // Check if admin is already logged in
    const adminSession = getCookie('adminSession');
    if (adminSession) {
      const adminData = JSON.parse(adminSession);
      if (adminData.isAdmin) {
        navigate('/admin/dashboard');
      }
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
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

    if (!formData.username.trim()) {
      newErrors.username = 'Email is required';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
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

    // Simulate admin login API call
    setTimeout(() => {
      // Check admin credentials (demo credentials)
      const adminCredentials = {
        username: 'admin@gmail.com',
        password: 'admin123'
      };

      if (formData.username === adminCredentials.username &&
          formData.password === adminCredentials.password) {

        // Store admin session
        const adminData = {
          username: formData.username,
          isAdmin: true,
          loginTime: new Date().toISOString(),
        };

        document.cookie = `adminSession=${encodeURIComponent(JSON.stringify(adminData))}; path=/; max-age=86400`;
        console.log('Admin login successful:', adminData);

        setIsLoading(false);
        navigate('/admin/dashboard');
      } else {
        setLoginError('Invalid admin credentials. Access denied.');
        setIsLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-wrapper">
        <div className="admin-header">
          <div className="admin-icon">🔐</div>
          <h1>Admin Access</h1>
          <p>Authorized personnel only</p>
        </div>

        <form onSubmit={handleSubmit} className="admin-login-form">
          {loginError && <div className="admin-error-message">{loginError}</div>}

          <div className="form-group">
            <label htmlFor="username">Admin Email</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter admin email"
              className={errors.username ? 'input-error' : ''}
              disabled={isLoading}
            />
            {errors.username && <span className="error-text">{errors.username}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Admin Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter admin password"
              className={errors.password ? 'input-error' : ''}
              disabled={isLoading}
            />
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          <button
            type="submit"
            className={`admin-login-btn ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? 'Authenticating...' : 'Access Admin Panel'}
          </button>
        </form>

        <div className="admin-info">
          <div className="security-notice">
            <h4>🔒 Security Notice</h4>
            <p>This area is restricted to authorized administrators only.</p>
            <p>Unauthorized access attempts are logged and monitored.</p>
          </div>

          <div className="demo-credentials">
            <h4>Demo Credentials</h4>
            <p><strong>Email:</strong> admin@gmail.com</p>
            <p><strong>Password:</strong> admin123</p>
          </div>
        </div>

        <div className="back-to-site">
          <button
            onClick={() => navigate('/')}
            className="back-btn"
          >
            ← Back to Website
          </button>
        </div>
      </div>

      <div className="admin-side-panel">
        <div className="side-content">
          <h2>Admin Control Center</h2>
          <p>Manage bikes, bookings, and user data</p>

          <div className="admin-features">
            <div className="feature-item">
              <span className="feature-icon">🏍️</span>
              <p>Manage Bike Inventory</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📊</span>
              <p>View Analytics</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">👥</span>
              <p>User Management</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📋</span>
              <p>Booking Oversight</p>
            </div>
          </div>

          <div className="access-level">
            <h3>Access Level: Administrator</h3>
            <p>Full system control and data management</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
