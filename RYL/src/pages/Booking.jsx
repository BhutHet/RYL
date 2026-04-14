import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { bikes } from '../data/Bikes';
import '../styles/main.css';
import '../styles/booking.css';

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const initialBike = id
    ? bikes.find((b) => String(b.id) === String(id) || String(b._id) === String(id))
    : null;
  const [selectedBike, setSelectedBike] = useState(initialBike);
  const [availableBikes, setAvailableBikes] = useState([]);
  const [loadingBikes, setLoadingBikes] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    bookingDate: '',
    rentalDays: '1',
    pickupLocation: '',
    dropoffLocation: '',
    notes: '',
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  const getSession = (name) => {
    return localStorage.getItem(name);
  };

  const fetchAvailableBikes = async () => {
    setLoadingBikes(true);
    try {
      const response = await fetch('http://localhost:8000/api/bikes');
      const result = await response.json();

      if (result.success) {
        const transformedBikes = result.bikes.map(bike => ({
          id: bike._id,
          name: bike.name,
          category: bike.category,
          type: bike.type,
          price: typeof bike.price === 'number' ? `₹${bike.price} Lakh` : bike.price,
          image: bike.image && bike.image.length > 0 ? `http://localhost:8000${bike.image[0]}` : 'http://localhost:8000/bike-default.jpg',
          description: bike.description,
          engine: bike.engine,
          horsepower: bike.horsepower,
          launchDate: bike.launchDate,
          piecesInTheWorld: bike.piecesInTheWorld,
          isLimited: bike.isLimited
        }));
        setAvailableBikes(transformedBikes);
      }
    } catch (error) {
      console.error('Error fetching bikes:', error);
      // Fallback to local bikes
      setAvailableBikes(bikes);
    } finally {
      setLoadingBikes(false);
    }
  };

  const parseBikePrice = (price) => {
    if (typeof price === 'number') return price;
    if (!price) return 0;

    const normalized = price.toString().trim();
    const value = parseFloat(normalized.replace(/[^0-9.]/g, ''));
    if (Number.isNaN(value)) return 0;

    if (/lakh/i.test(normalized)) {
      return value * 100000;
    }
    if (/crore/i.test(normalized)) {
      return value * 10000000;
    }
    return value;
  };

  // Fetch and prefill user data if logged in
  useEffect(() => {
    const userSession = getSession('user');
    if (userSession) {
      try {
        const userData = JSON.parse(userSession);
        
        // Fetch full user profile from API
        const fetchUserProfile = async () => {
          try {
            const response = await fetch(`http://localhost:8000/api/users/profile/${userData.id}`);
            const result = await response.json();
            
            if (result.success) {
              setFormData(prev => ({
                ...prev,
                fullName: result.user.name || '',
                email: result.user.email || '',
                phone: result.user.phone || '',
                address: result.user.address1 || '',
              }));
            }
          } catch (error) {
            console.error('Error fetching user profile:', error);
          }
        };
        
        fetchUserProfile();
      } catch (error) {
        console.error('Error parsing user session:', error);
      }
    }
  }, []);

  useEffect(() => {
    if (!id) {
      // No bike ID provided, fetch available bikes for selection
      fetchAvailableBikes();
    } else {
      // Bike ID provided, try to find it locally or fetch from backend
      const localBike = bikes.find(
        (b) => String(b.id) === String(id) || String(b._id) === String(id)
      );

      if (localBike) {
        setSelectedBike(localBike);
      } else {
        const fetchBikeDetails = async () => {
          try {
            const response = await fetch(`http://localhost:8000/api/bikes/${id}`);
            const result = await response.json();

            if (response.ok && result.success && result.bike) {
              const bikeData = result.bike;
              setSelectedBike({
                id: bikeData._id || bikeData.id,
                name: bikeData.name,
                price: typeof bikeData.price === 'number' ? `₹${bikeData.price} Lakh` : bikeData.price,
                category: bikeData.category,
                type: bikeData.type,
                image:
                  bikeData.image && Array.isArray(bikeData.image) && bikeData.image.length > 0
                    ? `http://localhost:8000${bikeData.image[0]}`
                    : bikeData.image || '/bike-default.jpg',
                description: bikeData.description,
                engine: bikeData.engine,
                horsepower: bikeData.horsepower,
                launchDate: bikeData.launchDate,
                piecesInTheWorld: bikeData.piecesInTheWorld,
                isLimited: bikeData.isLimited,
              });
            }
          } catch (error) {
            console.error('Error fetching bike details for booking:', error);
          }
        };

        fetchBikeDetails();
      }
    }
  }, [id]);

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

  const updateUserAddress = async (userId, address) => {
    if (!address?.trim()) {
      return { success: true };
    }

    try {
      const response = await fetch(`http://localhost:8000/api/users/profile/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ address1: address.trim() })
      });

      return await response.json();
    } catch (error) {
      console.error('Error updating user profile address:', error);
      return {
        success: false,
        message: 'Unable to update address on profile'
      };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const userSession = getSession('user');
    if (!userSession) {
      alert('Please login before booking a bike.');
      navigate('/login');
      return;
    }

    const userData = JSON.parse(userSession);
    const totalDays = Number(formData.rentalDays);
    const numericPrice = parseBikePrice(selectedBike?.price);
    const totalAmount = numericPrice > 0 ? numericPrice * totalDays : 0;
    const bookingDate = formData.bookingDate;
    const startDate = bookingDate;
    const endDate = new Date(bookingDate);
    endDate.setDate(endDate.getDate() + totalDays - 1);

    const bookingPayload = {
      userId: userData.id,
      bike: {
        name: selectedBike?.name || 'Unknown Bike',
        price: selectedBike?.price || 0,
        category: selectedBike?.category || '',
        engine: selectedBike?.engine || '',
        horsepower: selectedBike?.horsepower || '',
        image: selectedBike?.image ? [selectedBike.image] : [],
        description: selectedBike?.description || ''
      },
      bookingDate,
      startDate,
      endDate,
      totalDays,
      totalAmount,
      pickupLocation: formData.pickupLocation,
      dropoffLocation: formData.dropoffLocation,
      notes: formData.notes,
      status: 'pending',
      userAddress: formData.address
    };

    const profileUpdateResult = await updateUserAddress(userData.id, formData.address);
    if (!profileUpdateResult.success) {
      console.warn('Could not update profile address:', profileUpdateResult.message);
    }

    try {
      const response = await fetch('http://localhost:8000/api/bookings/place', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(bookingPayload)
      });

      const result = await response.json();
      if (result.success) {
        console.log('Booking submitted:', result.booking);
        setIsSubmitted(true);

        setTimeout(() => {
          navigate('/profile');
        }, 3000);
      } else {
        alert('Failed to place booking: ' + result.message);
      }
    } catch (error) {
      console.error('Error placing booking:', error);
      alert('Failed to place booking. Please try again.');
    }
  };

  if (isSubmitted) {
    return (
      <div className="booking-page booking-container">
        <div className="success-message">
          <div className="success-icon">✓</div>
          <h2>Booking Confirmed!</h2>
          <p>Thank you for booking {selectedBike?.name || 'a bike'}!</p>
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
    <div className="booking-page booking-container">
      <div className="booking-header">
        <Link to={selectedBike ? `/bikes/${selectedBike.id}` : '/bikes'}>
          <button className="back-btn">← Back</button>
        </Link>
        <div className="booking-header-copy">
          <p className="booking-tagline">Fast, easy and memorable bike rentals</p>
          <h1>{selectedBike ? 'Ready to ride?' : 'Choose your next ride'}</h1>
          <p className="booking-description">
            {selectedBike
              ? 'Review your bike details, enter booking information, and lock in your reservation.'
              : 'Browse available bikes and select the perfect one before filling out your booking details.'}
          </p>
        </div>
      </div>

      <div className="booking-form-wrapper">
        <div className="booking-layout">
          <aside className="booking-side">
            {!selectedBike && (
              <div className="booking-panel">
                <h2>Select Your Bike</h2>
                {loadingBikes ? (
                  <div className="loading-bikes">
                    <p>Loading available bikes...</p>
                  </div>
                ) : availableBikes.length > 0 ? (
                  <div className="bikes-grid">
                    {availableBikes.map((bike) => (
                      <div key={bike.id} className="bike-selection-card" onClick={() => setSelectedBike(bike)}>
                        <img src={bike.image} alt={bike.name} />
                        <div className="bike-selection-info">
                          <h3>{bike.name}</h3>
                          <p className="bike-price">{bike.price}</p>
                          <p className="bike-category">{bike.category}</p>
                          <button className="select-bike-btn">Select This Bike</button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="no-bikes">
                    <p>No bikes available for booking at the moment.</p>
                    <Link to="/bikes">
                      <button className="view-bikes-btn">View All Bikes</button>
                    </Link>
                  </div>
                )}
              </div>
            )}

            {selectedBike && (
              <div className="booking-panel selected-bike-panel">
                <div className="selected-bike">
                  <img src={selectedBike.image} alt={selectedBike.name} />
                  <div className="bike-info">
                    <div className="bike-header">
                      <h3>{selectedBike.name}</h3>
                      <button
                        className="change-bike-btn"
                        onClick={() => {
                          setSelectedBike(null);
                          fetchAvailableBikes();
                        }}
                      >
                        Change Bike
                      </button>
                    </div>
                    <div className="bike-specs">
                      <p><strong>Price:</strong> {selectedBike.price}</p>
                      <p><strong>Category:</strong> {selectedBike.category}</p>
                      {selectedBike.type && <p><strong>Type:</strong> {selectedBike.type}</p>}
                      {selectedBike.engine && <p><strong>Engine:</strong> {selectedBike.engine}</p>}
                      {selectedBike.horsepower && <p><strong>Horsepower:</strong> {selectedBike.horsepower}</p>}
                      {selectedBike.launchDate && <p><strong>Launch Date:</strong> {selectedBike.launchDate}</p>}
                      {selectedBike.piecesInTheWorld && <p><strong>Pieces:</strong> {selectedBike.piecesInTheWorld}</p>}
                      {selectedBike.isLimited !== undefined && <p><strong>Limited Edition:</strong> {selectedBike.isLimited ? 'Yes' : 'No'}</p>}
                    </div>
                    {selectedBike.description && (
                      <div className="bike-description">
                        <strong>Description:</strong>
                        <p>{selectedBike.description}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {!selectedBike && (
              <div className="booking-panel info-panel">
                <h3>How it works</h3>
                <ul>
                  <li>Select a bike from the list.</li>
                  <li>Fill in your contact and travel details.</li>
                  <li>Confirm booking to reserve your ride.</li>
                </ul>
              </div>
            )}
          </aside>

          <main className="booking-main">
            {selectedBike ? (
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

                <div className="form-group">
                  <label htmlFor="address">Address</label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter your address"
                    className={errors.address ? 'input-error' : ''}
                  />
                  {errors.address && <span className="error-text">{errors.address}</span>}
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
            ) : (
              <div className="booking-panel placeholder-panel">
                <h3>Choose a bike first</h3>
                <p>Pick one of the available bikes on the left to continue with your booking.</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Booking;
