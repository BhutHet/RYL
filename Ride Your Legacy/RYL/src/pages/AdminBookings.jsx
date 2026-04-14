import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminDashboard.css';

const AdminBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    // Mock booking data - in a real app, this would come from an API
    const mockBookings = [
      {
        id: 1,
        bikeName: 'Ducati Panigale V4 R',
        bikeImage: '/src/assets/bike1.jpg',
        userName: 'John Doe',
        userEmail: 'john.doe@example.com',
        userPhone: '+91 9876543210',
        userAddress: '123 MG Road, Bangalore, Karnataka - 560001',
        bookingDate: '2024-01-15',
        startDate: '2024-01-20',
        endDate: '2024-01-22',
        totalDays: 3,
        totalAmount: 210000,
        status: 'confirmed',
        paymentStatus: 'paid'
      },
      {
        id: 2,
        bikeName: 'Kawasaki Ninja H2R',
        bikeImage: '/src/assets/bike2.jpg',
        userName: 'Jane Smith',
        userEmail: 'jane.smith@example.com',
        userPhone: '+91 8765432109',
        userAddress: '456 Brigade Road, Mumbai, Maharashtra - 400001',
        bookingDate: '2024-01-14',
        startDate: '2024-01-25',
        endDate: '2024-01-27',
        totalDays: 3,
        totalAmount: 240000,
        status: 'pending',
        paymentStatus: 'pending'
      },
      {
        id: 3,
        bikeName: 'BMW HP4 Race',
        bikeImage: '/src/assets/bike3.jpg',
        userName: 'Mike Johnson',
        userEmail: 'mike.johnson@example.com',
        userPhone: '+91 7654321098',
        userAddress: '789 Park Street, Kolkata, West Bengal - 700016',
        bookingDate: '2024-01-13',
        startDate: '2024-01-18',
        endDate: '2024-01-19',
        totalDays: 2,
        totalAmount: 170000,
        status: 'confirmed',
        paymentStatus: 'paid'
      },
      {
        id: 4,
        bikeName: 'Honda CBR1000RR-R',
        bikeImage: '/src/assets/bike1.jpg',
        userName: 'Sarah Wilson',
        userEmail: 'sarah.wilson@example.com',
        userPhone: '+91 6543210987',
        userAddress: '321 Connaught Place, Delhi, Delhi - 110001',
        bookingDate: '2024-01-12',
        startDate: '2024-01-30',
        endDate: '2024-02-01',
        totalDays: 3,
        totalAmount: 120000,
        status: 'cancelled',
        paymentStatus: 'refunded'
      }
    ];
    setBookings(mockBookings);
  }, []);

  const filteredBookings = bookings.filter(booking => {
    if (filter === 'all') return true;
    return booking.status === filter;
  });

  const handleStatusChange = (id, newStatus) => {
    setBookings(prev => prev.map(booking =>
      booking.id === id ? { ...booking, status: newStatus } : booking
    ));
    alert(`Booking status updated to ${newStatus}`);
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
            <h2>All Bookings ({filteredBookings.length})</h2>
            <div className="filter-controls">
              <label>Filter by Status:</label>
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All Bookings</option>
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="bookings-list">
            {filteredBookings.map((booking) => (
              <div key={booking.id} className="booking-card">
                <div className="booking-header">
                  <div className="bike-info">
                    <img src={booking.bikeImage} alt={booking.bikeName} className="bike-image" />
                    <div>
                      <h3>{booking.bikeName}</h3>
                      <p>Booking ID: #{booking.id}</p>
                    </div>
                  </div>
                  <div className="booking-status">
                    <span className={`status ${getStatusColor(booking.status)}`}>
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </span>
                  </div>
                </div>

                <div className="booking-details">
                  <div className="user-details">
                    <h4>User Information</h4>
                    <div className="user-info-grid">
                      <div><strong>Name:</strong> {booking.userName}</div>
                      <div><strong>Email:</strong> {booking.userEmail}</div>
                      <div><strong>Phone:</strong> {booking.userPhone}</div>
                      <div><strong>Address:</strong> {booking.userAddress}</div>
                    </div>
                  </div>

                  <div className="booking-info">
                    <h4>Booking Details</h4>
                    <div className="booking-info-grid">
                      <div><strong>Booking Date:</strong> {new Date(booking.bookingDate).toLocaleDateString()}</div>
                      <div><strong>Start Date:</strong> {new Date(booking.startDate).toLocaleDateString()}</div>
                      <div><strong>End Date:</strong> {new Date(booking.endDate).toLocaleDateString()}</div>
                      <div><strong>Duration:</strong> {booking.totalDays} days</div>
                      <div><strong>Total Amount:</strong> ₹{booking.totalAmount.toLocaleString()}</div>
                      <div><strong>Payment Status:</strong> {booking.paymentStatus.charAt(0).toUpperCase() + booking.paymentStatus.slice(1)}</div>
                    </div>
                  </div>
                </div>

                <div className="booking-actions">
                  {booking.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleStatusChange(booking.id, 'confirmed')}
                        className="action-btn confirm"
                      >
                        Confirm Booking
                      </button>
                      <button
                        onClick={() => handleStatusChange(booking.id, 'cancelled')}
                        className="action-btn cancel"
                      >
                        Cancel Booking
                      </button>
                    </>
                  )}
                  {booking.status === 'confirmed' && (
                    <button
                      onClick={() => handleStatusChange(booking.id, 'cancelled')}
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