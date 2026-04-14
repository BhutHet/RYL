import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/main.css';
import '../styles/profile.css';

const Profile = () => {
  const navigate = useNavigate();
  const { user: authUser, logout, isUserLoggedIn, loading } = useAuth();
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    address1: ''
  });
  const [settingsForm, setSettingsForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    emailNotifications: true,
    smsNotifications: false
  });
  const [bookingHistory, setBookingHistory] = useState([]);

  const getRandomAvatarUrl = (seedValue) => {
    const maxImageIndex = 70;
    const seedString = String(seedValue || Math.random()).toLowerCase();
    const seedSum = [...seedString].reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const imageId = (seedSum % maxImageIndex) + 1;
    return `https://i.pravatar.cc/200?img=${imageId}`;
  };

  const handleChangeAvatar = () => {
    setUser(prev => ({
      ...prev,
      avatar: getRandomAvatarUrl(prev.email || prev.name || Date.now())
    }));
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setIsEditing(false); // Reset editing state when switching tabs
  };

  const fetchBookingHistory = async (userId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/bookings/user/${userId}`);
      const result = await response.json();
      if (result.success) {
        setBookingHistory(result.bookings || []);
      } else {
        console.error('Failed to fetch booking history:', result.message);
      }
    } catch (error) {
      console.error('Error fetching booking history:', error);
    }
  };

  useEffect(() => {
    // Check if user is logged in using auth context
    if (!loading && !isUserLoggedIn) {
      navigate('/login');
      return;
    }

    // If still loading, wait
    if (loading) {
      return;
    }

    // Fetch full user profile from API
    const fetchUserProfile = async () => {
      try {
        if (!authUser?.id) return;

        const response = await fetch(`http://localhost:8000/api/users/profile/${authUser.id}`);
        const result = await response.json();

        if (result.success) {
          setUser({
            ...result.user,
            joinDate: '2024-01-15',
            avatar: getRandomAvatarUrl(result.user.email || result.user.name || Date.now())
          });
          setEditForm({
            name: result.user.name || '',
            email: result.user.email || '',
            phone: result.user.phone || '',
            address1: result.user.address1 || ''
          });
          fetchBookingHistory(authUser.id);
        } else {
          console.error('Failed to fetch user profile:', result.message);
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      }
    };

    fetchUserProfile();
  }, [navigate, isUserLoggedIn, loading, authUser?.id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveProfile = async () => {
    try {
      if (!authUser?.id) {
        alert('User not found. Please login again.');
        return;
      }

      const response = await fetch(`http://localhost:8000/api/users/profile/${authUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editForm)
      });

      const result = await response.json();

      if (result.success) {
        setUser(prev => ({ ...prev, ...editForm }));
        setIsEditing(false);
        alert('Profile updated successfully!');
      } else {
        alert('Failed to update profile: ' + result.message);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    }
  };

  const handleCancelEdit = () => {
    if (!user) {
      // In case the user data is not loaded yet, avoid a crash
      setEditForm({
        name: '',
        email: '',
        phone: '',
        address1: ''
      });
      setIsEditing(false);
      return;
    }

    setEditForm({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      address1: user.address1 || ''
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

  const handleSaveSettings = async () => {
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

      // Call backend API to change password
      try {
        if (!authUser?.id) {
          alert('User not found. Please login again.');
          return;
        }

        const response = await fetch(`http://localhost:8000/api/users/change-password/${authUser.id}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            currentPassword: settingsForm.currentPassword,
            newPassword: settingsForm.newPassword
          })
        });

        const result = await response.json();

        if (result.success) {
          alert('Password changed successfully!');
          setSettingsForm({
            currentPassword: '',
            newPassword: '',
            confirmPassword: '',
            emailNotifications: settingsForm.emailNotifications,
            smsNotifications: settingsForm.smsNotifications
          });
        } else {
          alert('Failed to change password: ' + result.message);
        }
      } catch (error) {
        console.error('Error changing password:', error);
        alert('Failed to change password. Please try again.');
      }
    } else {
      // If no password change, just update notifications
      alert('Settings updated successfully!');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading || !user) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar">
          <img src={user.avatar} alt={user.name} />
          <div className="avatar-overlay">
            <button className="change-avatar-btn" onClick={handleChangeAvatar}>Change Photo</button>
          </div>
        </div>
        <div className="profile-info">
          <h1>{user.name}</h1>
          <p className="member-since">Member since {new Date(user.joinDate).toLocaleDateString()}</p>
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
                    <label>Address 1</label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="address1"
                        value={editForm.address1}
                        onChange={handleInputChange}
                      />
                    ) : (
                      <p>{user.address1}</p>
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
                {bookingHistory.length === 0 ? (
                  <div className="no-bookings">You have no bookings yet.</div>
                ) : (
                  bookingHistory.map((booking) => (
                    <div key={booking._id} className="booking-item">
                      <div className="booking-info">
                        <h3>{booking.bike?.name || 'Bike details unavailable'}</h3>
                        <p>Booked on {new Date(booking.bookingDate).toLocaleDateString()}</p>
                        <p className="bike-meta">{booking.bike?.category || 'Category N/A'} • {booking.bike?.engine || 'Engine N/A'} • {booking.bike?.horsepower || 'HP N/A'}</p>
                      </div>
                      <div className="booking-details">
                        <span className={`status ${booking.status}`}>
                          {booking.status?.charAt(0).toUpperCase() + booking.status?.slice(1)}
                        </span>
                        <span className="amount">₹{booking.totalAmount?.toLocaleString() || '0'}</span>
                      </div>
                    </div>
                  ))
                )}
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