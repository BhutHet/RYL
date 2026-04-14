import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminDashboard.css';

const AdminAddBike = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    type: '',
    price: '',
    description: '',
    engine: '',
    horsepower: '',
    launchDate: '',
    piecesInTheWorld: '',
    image: null,
    isLimited: false
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (error) setError('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, image: file }));
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Prepare bike data for API
      const bikeData = {
        name: formData.name,
        category: formData.category || 'General',
        type: formData.type || formData.category || 'General',
        price: parseFloat(formData.price) || 0,
        description: formData.description,
        engine: formData.engine || 'Not specified',
        horsepower: formData.horsepower || 'Not specified',
        launchDate: formData.launchDate || new Date().getFullYear().toString(),
        piecesInTheWorld: parseInt(formData.piecesInTheWorld) || 0,
        isLimited: formData.isLimited,
        image: formData.image ? ['/bike1.jpg'] : ['/bike-default.jpg'] // Use existing images for now
      };

      // Make API call to backend
      const response = await fetch('http://localhost:8000/api/bikes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bikeData)
      });

      const result = await response.json();

      if (result.success) {
        console.log('Bike added to database:', result.bike);
        alert('Bike added successfully to database!');

        // Reset form
        setFormData({
          name: '',
          category: '',
          type: '',
          price: '',
          description: '',
          engine: '',
          horsepower: '',
          launchDate: '',
          piecesInTheWorld: '',
          image: null,
          isLimited: false
        });
        setImagePreview(null);

        navigate('/admin/dashboard');
      } else {
        setError(result.message || 'Failed to add bike');
      }
    } catch (error) {
      console.error('Error adding bike:', error);
      setError('Failed to connect to server. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div className="header-content">
          <h1>Add New Bike</h1>
          <button onClick={() => navigate('/admin/dashboard')} className="back-btn">Back to Dashboard</button>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="add-bike-form">
          {error && <div className="error-message" style={{color: 'red', marginBottom: '20px', padding: '10px', backgroundColor: '#ffe6e6', borderRadius: '5px'}}>{error}</div>}
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Bike Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Category</option>
                <option value="Sport">Sport</option>
                <option value="Cruiser">Cruiser</option>
                <option value="Touring">Touring</option>
                <option value="Adventure">Adventure</option>
                <option value="Naked">Naked</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="type">Type</label>
              <input
                type="text"
                id="type"
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                placeholder="e.g. Sports"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="engine">Engine</label>
              <input
                type="text"
                id="engine"
                name="engine"
                value={formData.engine}
                onChange={handleInputChange}
                placeholder="e.g. 998cc Liquid-cooled"
              />
            </div>

            <div className="form-group">
              <label htmlFor="horsepower">Horsepower</label>
              <input
                type="text"
                id="horsepower"
                name="horsepower"
                value={formData.horsepower}
                onChange={handleInputChange}
                placeholder="e.g. 300 hp"
              />
            </div>

            <div className="form-group">
              <label htmlFor="launchDate">Launch Date</label>
              <input
                type="text"
                id="launchDate"
                name="launchDate"
                value={formData.launchDate}
                onChange={handleInputChange}
                placeholder="e.g. 2015"
              />
            </div>

            <div className="form-group">
              <label htmlFor="piecesInTheWorld">Pieces In The World</label>
              <input
                type="number"
                id="piecesInTheWorld"
                name="piecesInTheWorld"
                value={formData.piecesInTheWorld}
                onChange={handleInputChange}
                placeholder="e.g. 300"
              />
            </div>

            <div className="form-group">
              <label htmlFor="price">Price (in Lakhs)</label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                placeholder="e.g. 70"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="image">Bike Image</label>
              <input
                type="file"
                id="image"
                name="image"
                accept="image/*"
                onChange={handleImageChange}
                required
              />
              {imagePreview && (
                <div className="image-preview">
                  <img src={imagePreview} alt="Bike preview" />
                </div>
              )}
            </div>

            <div className="form-group checkbox-group">
              <label htmlFor="isLimited">
                <input
                  type="checkbox"
                  id="isLimited"
                  name="isLimited"
                  checked={formData.isLimited}
                  onChange={handleInputChange}
                />
                Limited Edition
              </label>
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-btn" disabled={isLoading}>
                {isLoading ? 'Adding Bike...' : 'Add Bike'}
              </button>
              <button type="button" onClick={() => navigate('/admin/dashboard')} className="cancel-btn">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminAddBike;