import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { bikes } from '../data/Bikes';
import '../styles/main.css';
import '../styles/AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [adminData, setAdminData] = useState(null);
  const [stats, setStats] = useState({
    totalBikes: 0,
    totalBookings: 0,
    totalUsers: 0,
    revenue: 0
  });

  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
  };

  useEffect(() => {
    // Check if admin is logged in
    const session = getCookie('adminSession');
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

    // Calculate stats
    setStats({
      totalBikes: bikes.length,
      totalBookings: 47, // Mock data
      totalUsers: 1234, // Mock data
      revenue: 250000 // Mock data
    });
  }, [navigate]);

  const handleLogout = () => {
    document.cookie = 'adminSession=; path=/; max-age=0';
    navigate('/login');
  };

  if (!adminData) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div className="header-content">
          <h1>Admin Dashboard</h1>
          <div className="admin-info">
            <span>Welcome, {adminData.username}</span>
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
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <h3>{stats.totalUsers}</h3>
              <p>Registered Users</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div className="stat-info">
              <h3>₹{stats.revenue.toLocaleString()}</h3>
              <p>Total Revenue</p>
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
                <button className="action-btn secondary" onClick={() => navigate('/admin/bookings')}>View All Bookings</button>
              </div>

              <div className="recent-bikes">
                <h3>Recent Bikes</h3>
                <div className="bikes-list">
                  {bikes.slice(0, 3).map((bike) => (
                    <div key={bike.id} className="bike-item">
                      <img src={bike.image} alt={bike.name} />
                      <div className="bike-details">
                        <h4>{bike.name}</h4>
                        <p>{bike.category} • {bike.price}</p>
                        <span className={`status ${bike.isLimited ? 'limited' : 'available'}`}>
                          {bike.isLimited ? 'Limited Edition' : 'Available'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="section">
            <h2>Booking Management</h2>
            <div className="section-content">
              <div className="action-buttons">
                <button className="action-btn primary" onClick={() => navigate('/admin/bookings')}>View All Bookings</button>
                <button className="action-btn secondary">Pending Approvals</button>
                <button className="action-btn secondary">Booking History</button>
              </div>

              <div className="recent-bookings">
                <h3>Recent Bookings</h3>
                <div className="bookings-list">
                  <div className="booking-item">
                    <div className="booking-info">
                      <h4>Ducati Panigale V4 R</h4>
                      <p>John Doe • 2 days • ₹1,40,000</p>
                    </div>
                    <span className="booking-status confirmed">Confirmed</span>
                  </div>
                  <div className="booking-item">
                    <div className="booking-info">
                      <h4>Kawasaki Ninja H2R</h4>
                      <p>Jane Smith • 3 days • ₹2,40,000</p>
                    </div>
                    <span className="booking-status pending">Pending</span>
                  </div>
                  <div className="booking-item">
                    <div className="booking-info">
                      <h4>BMW HP4 Race</h4>
                      <p>Mike Johnson • 1 day • ₹1,70,000</p>
                    </div>
                    <span className="booking-status confirmed">Confirmed</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="section">
            <h2>User Management</h2>
            <div className="section-content">
              <div className="action-buttons">
                <button className="action-btn primary">View All Users</button>
                <button className="action-btn secondary">User Reports</button>
                <button className="action-btn secondary">Manage Roles</button>
              </div>

              <div className="user-stats">
                <div className="user-stat">
                  <h3>1,234</h3>
                  <p>Total Users</p>
                </div>
                <div className="user-stat">
                  <h3>89</h3>
                  <p>Active Today</p>
                </div>
                <div className="user-stat">
                  <h3>45</h3>
                  <p>New This Month</p>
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
