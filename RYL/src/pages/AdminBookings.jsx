import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminDashboard.css';

const AdminBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/bookings/');
        const result = await response.json();
        if (result.success) {
          setBookings(result.bookings || []);
        } else {
          console.error('Failed to fetch bookings:', result.message);
        }
      } catch (error) {
        console.error('Error fetching bookings:', error);
      }
    };

    fetchBookings();
  }, []);

  const filteredBookings = bookings.filter(booking => {
    if (filter === 'all') return true;
    return booking.status === filter;
  });

  const totalBookings = bookings.length;
  const confirmedBookings = bookings.filter(b => b.status === 'confirmed').length;
  const pendingBookings = bookings.filter(b => b.status === 'pending').length;
  const cancelledBookings = bookings.filter(b => b.status === 'cancelled').length;

  const handleStatusChange = async (id, newStatus) => {
    try {
      const response = await fetch(`http://localhost:8000/api/bookings/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });
      const result = await response.json();
      if (result.success) {
        setBookings(prev => prev.map(booking =>
          booking._id === id ? { ...booking, status: newStatus } : booking
        ));
        alert(`Booking status updated to ${newStatus}`);
      } else {
        alert('Failed to update booking status: ' + result.message);
      }
    } catch (error) {
      console.error('Error updating booking status:', error);
      alert('Unable to update status. Please try again.');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'confirmed';
      case 'pending': return 'pending';
      case 'cancelled': return 'cancelled';
      default: return '';
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div className="header-content">
          <h1>Manage Bookings</h1>
          <button onClick={() => navigate('/admin/dashboard')} className="back-btn">Back to Dashboard</button>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="bookings-container">
          <div className="bookings-header">
            <div>
              <h2>Manage Bookings</h2>
              <p className="subtext">Review reservations, update booking status, and keep track of your latest orders.</p>
            </div>
            <div className="filter-controls">
              <label>Filter by Status</label>
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All Bookings</option>
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="booking-overview">
            <div className="overview-card total">
              <p>Total Bookings</p>
              <h3>{totalBookings}</h3>
            </div>
            <div className="overview-card confirmed">
              <p>Confirmed</p>
              <h3>{confirmedBookings}</h3>
            </div>
            <div className="overview-card pending">
              <p>Pending</p>
              <h3>{pendingBookings}</h3>
            </div>
            <div className="overview-card cancelled">
              <p>Cancelled</p>
              <h3>{cancelledBookings}</h3>
            </div>
          </div>

          <div className="bookings-list">
            {filteredBookings.map((booking) => (
              <div key={booking._id} className="booking-card">
                <div className="booking-header">
                  <div className="bike-info">
                    <img src={booking.bike?.image?.[0] || '/src/assets/bike1.jpg'} alt={booking.bike?.name || 'Booked Bike'} className="bike-image" />
                    <div>
                      <h3>{booking.bike?.name || 'Booked Bike'}</h3>
                      <p>Booking ID: #{booking._id}</p>
                    </div>
                  </div>
                  <div className="booking-status">
                    <span className={`status ${getStatusColor(booking.status)}`}>
                      {booking.status?.charAt(0).toUpperCase() + booking.status?.slice(1)}
                    </span>
                  </div>
                </div>

                <div className="booking-details">
                  <div className="user-details">
                    <h4>User Information</h4>
                    <div className="user-info-grid">
                      <div><strong>Name:</strong> {booking.user?.name || 'N/A'}</div>
                      <div><strong>Email:</strong> {booking.user?.email || 'N/A'}</div>
                      <div><strong>Phone:</strong> {booking.user?.phone || 'N/A'}</div>
                      <div><strong>Address:</strong> {booking.pickupLocation || 'N/A'}</div>
                    </div>
                  </div>

                  <div className="booking-info">
                    <h4>Booking Details</h4>
                    <div className="booking-info-grid">
                      <div><strong>Booking Date:</strong> {booking.bookingDate ? new Date(booking.bookingDate).toLocaleDateString() : 'N/A'}</div>
                      <div><strong>Start Date:</strong> {booking.startDate ? new Date(booking.startDate).toLocaleDateString() : 'N/A'}</div>
                      <div><strong>End Date:</strong> {booking.endDate ? new Date(booking.endDate).toLocaleDateString() : 'N/A'}</div>
                      <div><strong>Duration:</strong> {booking.totalDays || 0} days</div>
                      <div><strong>Total Amount:</strong> ₹{booking.totalAmount?.toLocaleString() || '0'}</div>
                    </div>
                  </div>
                </div>

                <div className="booking-actions">
                  {booking.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleStatusChange(booking._id, 'confirmed')}
                        className="action-btn confirm"
                      >
                        Confirm Booking
                      </button>
                      <button
                        onClick={() => handleStatusChange(booking._id, 'cancelled')}
                        className="action-btn cancel"
                      >
                        Cancel Booking
                      </button>
                    </>
                  )}
                  {booking.status === 'confirmed' && (
                    <button
                      onClick={() => handleStatusChange(booking._id, 'cancelled')}
                      className="action-btn cancel"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminBookings;