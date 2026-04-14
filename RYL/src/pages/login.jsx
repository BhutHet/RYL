import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/main.css';
import '../styles/login.css';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isUserLoggedIn, isAdminLoggedIn, login, adminLogin } = useAuth();
  
  const getSession = (name) => {
    return localStorage.getItem(name);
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
    if (isUserLoggedIn) {
      navigate('/profile');
      return;
    }

    if (isAdminLoggedIn) {
      navigate('/admin/dashboard');
      return;
    }

    // Check if user was redirected from registration
    const urlParams = new URLSearchParams(location.search);
    if (urlParams.get('registered') === 'true') {
      setSuccessMessage('Registration successful! Please sign in with your credentials.');
    }
  }, [location, navigate, isUserLoggedIn, isAdminLoggedIn]);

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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Check if admin login
      const isAdminAttempt =
        formData.email.trim().toLowerCase() === 'admin@gmail.com' &&
        formData.password === 'admin@123';

      if (isAdminAttempt) {
        adminLogin({
          username: 'admin@gmail.com',
          isAdmin: true,
        });
        console.log('Admin login successful');
        setIsLoading(false);
        navigate('/admin/dashboard');
        return;
      }

      // Regular user login - call backend API
      const response = await fetch('http://localhost:8000/api/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password
        })
      });

      const result = await response.json();

      if (result.success) {
        login({
          id: result.user.id,
          email: result.user.email,
          name: result.user.name,
          rememberMe: formData.rememberMe,
        });
        console.log('Login successful');
        setIsLoading(false);
        alert(`Welcome back, ${result.user.name}!`);
        navigate('/profile');
      } else {
        setLoginError(result.message || 'Invalid credentials. Please try again.');
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error during login:', error);
      setLoginError('Failed to connect to server. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>Welcome</h1>
          <p>Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {successMessage && <div className="login-success-message">{successMessage}</div>}
          {loginError && <div className="login-error-message">{loginError}</div>}

          <div className="form-group">
            <label htmlFor="email">Email or Username</label>
            <input
              type="text"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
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

        <div className="login-links">
          <Link to="/register" className="signup-link">Create account</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;