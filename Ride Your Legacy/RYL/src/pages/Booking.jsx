import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { bikes } from '../data/Bikes';
import '../styles/main.css';
import '../styles/booking.css';

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const bike = id ? bikes.find((b) => b.id === parseInt(id)) : null;

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    bookingDate: '',
    rentalDays: '1',
    pickupLocation: '',
    dropoffLocation: '',
    notes: '',
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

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
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Phone number must be 10 digits';
    }
    if (!formData.bookingDate) {
      newErrors.bookingDate = 'Booking date is required';
    }
    if (!formData.rentalDays || formData.rentalDays < 1) {
      newErrors.rentalDays = 'Rental days must be at least 1';
    }
    if (!formData.pickupLocation.trim()) {
      newErrors.pickupLocation = 'Pickup location is required';
    }
    if (!formData.dropoffLocation.trim()) {
      newErrors.dropoffLocation = 'Dropoff location is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (validateForm()) {
      // Store booking data (you can later send this to a server)
      const bookingData = {
        ...formData,
        bikeId: id,
        bikeName: bike?.name || 'Unknown',
        bookingTime: new Date().toISOString(),
      };

      console.log('Booking submitted:', bookingData);
      setIsSubmitted(true);

      // Redirect after 3 seconds
      setTimeout(() => {
        navigate('/profile');
      }, 3000);
    }
  };

  if (isSubmitted) {
    return (
      <div className="booking-container">
        <div className="success-message">
          <div className="success-icon">✓</div>
          <h2>Booking Confirmed!</h2>
          <p>Thank you for booking {bike?.name || 'a bike'}!</p>
          <p>A confirmation email has been sent to {formData.email}</p>
          <p>Booking successful! Redirecting to your profile in 3 seconds...</p>
          <Link to="/profile">
            <button className="book-btn">Go to Profile</button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-container">
      <Link to={bike ? `/bikes/${bike.id}` : '/bikes'}>
        <button className="back-btn">← Back</button>
      </Link>

      <div className="booking-form-wrapper">
        <h1>Book Your Ride</h1>

        {bike && (
          <div className="selected-bike">
            <img src={bike.image} alt={bike.name} />
            <div className="bike-info">
              <h3>{bike.name}</h3>
              <p><strong>Price:</strong> {bike.price}</p>
              <p><strong>Category:</strong> {bike.category}</p>
              <p><strong>Engine:</strong> {bike.engine}</p>
              <p><strong>Horsepower:</strong> {bike.horsepower}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="booking-form">
          <div className="form-group">
            <label htmlFor="fullName">Full Name *</label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              className={errors.fullName ? 'input-error' : ''}
            />
            {errors.fullName && <span className="error-text">{errors.fullName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              className={errors.email ? 'input-error' : ''}
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone Number *</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              className={errors.phone ? 'input-error' : ''}
            />
            {errors.phone && <span className="error-text">{errors.phone}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="bookingDate">Booking Date *</label>
              <input
                type="date"
                id="bookingDate"
                name="bookingDate"
                value={formData.bookingDate}
                onChange={handleChange}
                className={errors.bookingDate ? 'input-error' : ''}
              />
              {errors.bookingDate && <span className="error-text">{errors.bookingDate}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="rentalDays">Rental Days *</label>
              <input
                type="number"
                id="rentalDays"
                name="rentalDays"
                value={formData.rentalDays}
                onChange={handleChange}
                min="1"
                placeholder="Number of days"
                className={errors.rentalDays ? 'input-error' : ''}
              />
              {errors.rentalDays && <span className="error-text">{errors.rentalDays}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="pickupLocation">Pickup Location *</label>
            <input
              type="text"
              id="pickupLocation"
              name="pickupLocation"
              value={formData.pickupLocation}
              onChange={handleChange}
              placeholder="Enter pickup location or address"
              className={errors.pickupLocation ? 'input-error' : ''}
            />
            {errors.pickupLocation && <span className="error-text">{errors.pickupLocation}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="dropoffLocation">Dropoff Location *</label>
            <input
              type="text"
              id="dropoffLocation"
              name="dropoffLocation"
              value={formData.dropoffLocation}
              onChange={handleChange}
              placeholder="Enter dropoff location or address"
              className={errors.dropoffLocation ? 'input-error' : ''}
            />
            {errors.dropoffLocation && <span className="error-text">{errors.dropoffLocation}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="notes">Additional Notes (Optional)</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Any special requests or notes?"
              rows="4"
            ></textarea>
          </div>

          <button type="submit" className="submit-btn">
            Confirm Booking
          </button>
        </form>
      </div>
    </div>
  );
};

export default Booking;
