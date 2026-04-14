import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/main.css';
import '../styles/register.css';

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    agreeToTerms: false,
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [registerError, setRegisterError] = useState('');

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
    if (registerError) {
      setRegisterError('');
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Phone number must be 10 digits';
    }

    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the terms and conditions';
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

    // Simulate registration API call
    setTimeout(() => {
      // For demo purposes, accept any valid registration
      const userData = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        isRegistered: true,
        registeredAt: new Date().toISOString(),
      };

      console.log('Registration successful:', userData);
      setIsLoading(false);

      // Redirect to login page with success message
      navigate('/login?registered=true');
    }, 2000);
  };

  return (
    <div className="register-container">
      <div className="register-wrapper">
        <div className="register-header">
          <h1>Join Ride Your Legacy</h1>
          <p>Create your account to start your journey</p>
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          {registerError && <div className="register-error-message">{registerError}</div>}

          <div className="form-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              className={errors.fullName ? 'input-error' : ''}
              disabled={isLoading}
            />
            {errors.fullName && <span className="error-text">{errors.fullName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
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
            <label htmlFor="phone">Phone Number</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              className={errors.phone ? 'input-error' : ''}
              disabled={isLoading}
            />
            {errors.phone && <span className="error-text">{errors.phone}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create password"
                className={errors.password ? 'input-error' : ''}
                disabled={isLoading}
              />
              {errors.password && <span className="error-text">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm password"
                className={errors.confirmPassword ? 'input-error' : ''}
                disabled={isLoading}
              />
              {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
            </div>
          </div>

          <div className="form-group checkbox-group">
            <input
              type="checkbox"
              id="agreeToTerms"
              name="agreeToTerms"
              checked={formData.agreeToTerms}
              onChange={handleChange}
              disabled={isLoading}
            />
            <label htmlFor="agreeToTerms">
              I agree to the <Link to="#" className="terms-link">Terms and Conditions</Link> and <Link to="#" className="terms-link">Privacy Policy</Link>
            </label>
            {errors.agreeToTerms && <span className="error-text">{errors.agreeToTerms}</span>}
          </div>

          <button
            type="submit"
            className={`register-btn ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="register-footer">
          <p>Already have an account? <Link to="/login">Sign in</Link></p>
        </div>

        <div className="register-benefits">
          <h3>Why Join Us?</h3>
          <div className="benefits-list">
            <div className="benefit-item">
              <span className="benefit-icon">🏍️</span>
              <p>Access to premium bikes</p>
            </div>
            <div className="benefit-item">
              <span className="benefit-icon">⚡</span>
              <p>Fast and easy booking</p>
            </div>
            <div className="benefit-item">
              <span className="benefit-icon">🌍</span>
              <p>Worldwide locations</p>
            </div>
            <div className="benefit-item">
              <span className="benefit-icon">🛡️</span>
              <p>Secure payments</p>
            </div>
          </div>
        </div>
      </div>

      <div className="register-side-image">
        <div className="side-content">
          <h2>Start Your Adventure</h2>
          <p>Join thousands of riders who trust us with their journeys</p>
          <div className="stats">
            <div className="stat-item">
              <h3>10K+</h3>
              <p>Happy Riders</p>
            </div>
            <div className="stat-item">
              <h3>500+</h3>
              <p>Premium Bikes</p>
            </div>
            <div className="stat-item">
              <h3>50+</h3>
              <p>Locations</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
