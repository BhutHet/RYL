import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/main.css';
import '../styles/profile.css';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: ''
  });
  const [settingsForm, setSettingsForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    emailNotifications: true,
    smsNotifications: false
  });

  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setIsEditing(false); // Reset editing state when switching tabs
  };

  // Mock user data - in a real app, this would come from an API/context
  const mockUser = {
    id: 1,
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+91 9876543210',
    address: '123 MG Road',
    city: 'Bangalore',
    state: 'Karnataka',
    joinDate: '2024-01-15',
    totalBookings: 5,
    avatar: 'https://via.placeholder.com/120x120/333/fff?text=User'
  };

  // Mock booking history
  const [bookingHistory] = useState([
    {
      id: 1,
      bikeName: 'Ducati Panigale V4 R',
      bookingDate: '2024-01-20',
      status: 'completed',
      amount: '₹70,000'
    },
    {
      id: 2,
      bikeName: 'Kawasaki Ninja H2R',
      bookingDate: '2024-01-15',
      status: 'completed',
      amount: '₹80,000'
    },
    {
      id: 3,
      bikeName: 'BMW HP4 Race',
      bookingDate: '2024-02-01',
      status: 'upcoming',
      amount: '₹85,000'
    }
  ]);

  useEffect(() => {
    // Check if user is logged in
    const userSession = getCookie('user');
    if (!userSession) {
      navigate('/login');
      return;
    }

    // In a real app, fetch user data from API
    setUser(mockUser);
    setEditForm({
      name: mockUser.name,
      email: mockUser.email,
      phone: mockUser.phone,
      address: mockUser.address,
      city: mockUser.city,
      state: mockUser.state
    });
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveProfile = () => {
    // In a real app, this would update the user via API
    setUser(prev => ({ ...prev, ...editForm }));
    setIsEditing(false);
    alert('Profile updated successfully!');
  };

  const handleCancelEdit = () => {
    if (!user) {
      // In case the user data is not loaded yet, avoid a crash
      setEditForm({
        name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: ''
      });
      setIsEditing(false);
      return;
    }

    setEditForm({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      address: user.address || '',
      city: user.city || '',
      state: user.state || ''
    });
    setIsEditing(false);
  };

  const handleSettingsInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettingsForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSaveSettings = () => {
    // Validate password change
    if (settingsForm.newPassword) {
      if (settingsForm.newPassword !== settingsForm.confirmPassword) {
        alert('New passwords do not match!');
        return;
      }
      if (settingsForm.newPassword.length < 6) {
        alert('Password must be at least 6 characters long!');
        return;
      }
    }

    // In a real app, this would update user settings via API
    alert('Settings updated successfully!');
    
    // Reset form
    setSettingsForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
      emailNotifications: settingsForm.emailNotifications,
      smsNotifications: settingsForm.smsNotifications
    });
  };

  const handleLogout = () => {
    document.cookie = 'user=; path=/; max-age=0';
    navigate('/login');
  };

  if (!user) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar">
          <img src={user.avatar} alt={user.name} />
          <div className="avatar-overlay">
            <button className="change-avatar-btn">Change Photo</button>
          </div>
        </div>
        <div className="profile-info">
          <h1>{user.name}</h1>
          <p className="member-since">Member since {new Date(user.joinDate).toLocaleDateString()}</p>
          <div className="profile-stats">
            <div className="stat">
              <span className="stat-number">{user.totalBookings}</span>
              <span className="stat-label">Total Bookings</span>
            </div>
          </div>
        </div>
      </div>

      <div className="profile-content">
        <div className="profile-sidebar">
          <nav className="profile-nav">
            <button 
              className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`} 
              onClick={() => handleTabChange('profile')}
            >
              Profile Information
            </button>
            <button 
              className={`nav-item ${activeTab === 'bookings' ? 'active' : ''}`} 
              onClick={() => handleTabChange('bookings')}
            >
              Booking History
            </button>
            <button 
              className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`} 
              onClick={() => handleTabChange('settings')}
            >
              Account Settings
            </button>
            <button className="nav-item logout" onClick={handleLogout}>Logout</button>
          </nav>
        </div>

        <div className="profile-main">
          {activeTab === 'profile' && (
            <div className="profile-section">
              <div className="section-header">
                <h2>Profile Information</h2>
                {!isEditing ? (
                  <button className="edit-btn" onClick={() => setIsEditing(true)}>
                    Edit Profile
                  </button>
                ) : (
                  <div className="edit-actions">
                    <button className="save-btn" onClick={handleSaveProfile}>Save</button>
                    <button className="cancel-btn" onClick={handleCancelEdit}>Cancel</button>
                  </div>
                )}
              </div>

              <div className="profile-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name</label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="name"
                        value={editForm.name}
                        onChange={handleInputChange}
                      />
                    ) : (
                      <p>{user.name}</p>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Email Address</label>
                    {isEditing ? (
                      <input
                        type="email"
                        name="email"
                        value={editForm.email}
                        onChange={handleInputChange}
                      />
                    ) : (
                      <p>{user.email}</p>
                    )}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Phone Number</label>
                    {isEditing ? (
                      <input
                        type="tel"
                        name="phone"
                        value={editForm.phone}
                        onChange={handleInputChange}
                      />
                    ) : (
                      <p>{user.phone}</p>
                    )}
                  </div>
                  <div className="form-group">
                    <label>City</label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="city"
                        value={editForm.city}
                        onChange={handleInputChange}
                      />
                    ) : (
                      <p>{user.city}</p>
                    )}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>State</label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="state"
                        value={editForm.state}
                        onChange={handleInputChange}
                      />
                    ) : (
                      <p>{user.state}</p>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Address</label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="address"
                        value={editForm.address}
                        onChange={handleInputChange}
                      />
                    ) : (
                      <p>{user.address}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'bookings' && (
            <div className="profile-section">
              <div className="section-header">
                <h2>Booking History</h2>
                <Link to="/bikes" className="view-all-link">Book New Bike</Link>
              </div>

              <div className="booking-history">
                {bookingHistory.map((booking) => (
                  <div key={booking.id} className="booking-item">
                    <div className="booking-info">
                      <h3>{booking.bikeName}</h3>
                      <p>Booked on {new Date(booking.bookingDate).toLocaleDateString()}</p>
                    </div>
                    <div className="booking-details">
                      <span className={`status ${booking.status}`}>
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </span>
                      <span className="amount">{booking.amount}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="profile-section">
              <div className="section-header">
                <h2>Account Settings</h2>
              </div>

              <div className="settings-content">
                <div className="settings-section">
                  <h3>Change Password</h3>
                  <div className="settings-form">
                    <div className="form-group">
                      <label>Current Password</label>
                      <input
                        type="password"
                        name="currentPassword"
                        value={settingsForm.currentPassword}
                        onChange={handleSettingsInputChange}
                        placeholder="Enter current password"
                      />
                    </div>
                    <div className="form-group">
                      <label>New Password</label>
                      <input
                        type="password"
                        name="newPassword"
                        value={settingsForm.newPassword}
                        onChange={handleSettingsInputChange}
                        placeholder="Enter new password"
                      />
                    </div>
                    <div className="form-group">
                      <label>Confirm New Password</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={settingsForm.confirmPassword}
                        onChange={handleSettingsInputChange}
                        placeholder="Confirm new password"
                      />
                    </div>
                  </div>
                </div>

                <div className="settings-section">
                  <h3>Notification Preferences</h3>
                  <div className="settings-form">
                    <div className="form-group checkbox-group">
                      <input
                        type="checkbox"
                        id="emailNotifications"
                        name="emailNotifications"
                        checked={settingsForm.emailNotifications}
                        onChange={handleSettingsInputChange}
                      />
                      <label htmlFor="emailNotifications">Email notifications for bookings</label>
                    </div>
                    <div className="form-group checkbox-group">
                      <input
                        type="checkbox"
                        id="smsNotifications"
                        name="smsNotifications"
                        checked={settingsForm.smsNotifications}
                        onChange={handleSettingsInputChange}
                      />
                      <label htmlFor="smsNotifications">SMS notifications for bookings</label>
                    </div>
                  </div>
                </div>

                <div className="settings-actions">
                  <button className="save-btn" onClick={handleSaveSettings}>Save Settings</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;