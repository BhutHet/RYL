import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/main.css';
import '../styles/AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [adminData, setAdminData] = useState(null);
  const [bikes, setBikes] = useState([]);
  const [bookings, setBookings] = useState([]);

  const formatBikePrice = (price) => {
    if (price == null) return '';
    if (typeof price === 'number') return `₹${price} Lakh`;
    const trimmed = price.toString().trim();
    if (trimmed.startsWith('₹')) return trimmed;
    if (/lakh|crore/i.test(trimmed)) return `₹${trimmed}`;
    return `₹${trimmed} Lakh`;
  };
  const [stats, setStats] = useState({
    totalBikes: 0,
    totalBookings: 0,
    totalLoggedInUsers: 0
  });

  const getSession = (name) => {
    return localStorage.getItem(name);
  };

  useEffect(() => {
    // Check if admin is logged in
    const session = getSession('adminSession');
    if (!session) {
      navigate('/admin/login');
      return;
    }

    const adminSession = JSON.parse(session);
    if (!adminSession.isAdmin) {
      navigate('/admin/login');
      return;
    }

    setAdminData(adminSession);

    // Fetch bikes from API
    const fetchBikes = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/bikes');
        const result = await response.json();
        if (result.success) {
          setBikes(result.bikes);
          setStats(prev => ({
            ...prev,
            totalBikes: result.bikes.length
          }));
        }
      } catch (error) {
        console.error('Error fetching bikes:', error);
      }
    };

    fetchBikes();

    // Fetch total logged-in users
    const fetchTotalUsers = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/users/count/total');
        const result = await response.json();
        if (result.success) {
          setStats(prev => ({
            ...prev,
            totalLoggedInUsers: result.totalUsers
          }));
        }
      } catch (error) {
        console.error('Error fetching user count:', error);
      }
    };

    fetchTotalUsers();

    // Fetch all bookings
    const fetchBookings = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/bookings/');
        const result = await response.json();
        if (result.success) {
          setBookings(result.bookings);
          setStats(prev => ({
            ...prev,
            totalBookings: result.bookings.length
          }));
        }
      } catch (error) {
        console.error('Error fetching bookings:', error);
      }
    };

    fetchBookings();
  }, [navigate]);

  const handleLogout = () => {
    // Clear admin session
    localStorage.removeItem('adminSession');
    navigate('/login');
  };

  if (!adminData) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div className="header-content">
          <div className="header-left">
            <h1>Admin Dashboard</h1>
            <p className="header-subtitle">
              Manage bikes, bookings, and users with powerful controls and instant insights.
            </p>
          </div>
          <div className="admin-actions">
            <div className="welcome-chip">Welcome, Admin</div>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">🏍️</div>
            <div className="stat-info">
              <h3>{stats.totalBikes}</h3>
              <p>Total Bikes</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-info">
              <h3>{stats.totalBookings}</h3>
              <p>Total Bookings</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">�</div>
            <div className="stat-info">
              <h3>{stats.totalLoggedInUsers}</h3>
              <p>Total Users</p>
            </div>
          </div>
        </div>

        <div className="dashboard-sections">
          <div className="section">
            <h2>Bike Management</h2>
            <div className="section-content">
              <div className="action-buttons">
                <button className="action-btn primary" onClick={() => navigate('/admin/add-bike')}>Add New Bike</button>
                <button className="action-btn secondary" onClick={() => navigate('/admin/bike-stock')}>Manage Bike Stock</button>
              </div>

              <div className="recent-bikes">
                <h3>Recent Bikes</h3>
                <div className="bike-card-grid">
                  {bikes.slice(0, 3).map((bike) => (
                    <div key={bike._id} className="bike-card">
                      <div className="bike-card-top">
                        <img src={bike.image && bike.image.length > 0 ? `http://localhost:8000${bike.image[0]}` : 'http://localhost:8000/bike-default.jpg'} alt={bike.name} />
                        <div>
                          <h4>{bike.name}</h4>
                          <p>{bike.category}</p>
                        </div>
                      </div>
                      <div className="bike-card-meta">
                        <span>{formatBikePrice(bike.price)}</span>
                        <span className={`status ${bike.isLimited ? 'limited' : 'available'}`}>
                          {bike.isLimited ? 'Limited Edition' : 'Available'}
                        </span>
                      </div>
                    </div>
                  ))}
                  {bikes.length === 0 && <p className="empty-state">No bikes available yet.</p>}
                </div>
              </div>
            </div>
          </div>

          <div className="section">
            <h2>Booking Management</h2>
            <div className="section-content">
              <div className="action-buttons">
                <button className="action-btn primary" onClick={() => navigate('/admin/bookings')}>View All Bookings</button>
              </div>

              <div className="recent-bookings">
                <h3>Recent Bookings</h3>
                <div className="booking-card-grid">
                  {bookings.slice(0, 3).map((booking) => (
                    <div key={booking._id} className="booking-card">
                      <div className="booking-card-left">
                        <h4>{booking.bike?.name || 'N/A'}</h4>
                        <p>{booking.user?.name || 'N/A'}</p>
                        <p className="booking-email">{booking.user?.email || 'N/A'}</p>
                      </div>
                      <div className="booking-card-right">
                        <p>{booking.totalDays} days</p>
                        <p>₹{booking.totalAmount?.toLocaleString() || '0'}</p>
                        <span className={`booking-status ${booking.status}`}>{booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}</span>
                      </div>
                    </div>
                  ))}
                  {bookings.length === 0 && (
                    <p className="no-bookings">No bookings yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
