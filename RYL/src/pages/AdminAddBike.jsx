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
      // Create FormData to handle file upload
      const uploadData = new FormData();
      uploadData.append('name', formData.name);
      uploadData.append('category', formData.category || 'General');
      uploadData.append('type', formData.type || formData.category || 'General');
      uploadData.append('price', parseFloat(formData.price) || 0);
      uploadData.append('description', formData.description);
      uploadData.append('engine', formData.engine || 'Not specified');
      uploadData.append('horsepower', formData.horsepower || 'Not specified');
      uploadData.append('launchDate', formData.launchDate || new Date().getFullYear().toString());
      uploadData.append('piecesInTheWorld', parseInt(formData.piecesInTheWorld) || 0);
      uploadData.append('isLimited', formData.isLimited);
      
      // Append the image file
      if (formData.image) {
        uploadData.append('image', formData.image);
      }

      // Make API call to backend with FormData
      const response = await fetch('http://localhost:8000/api/bikes', {
        method: 'POST',
        body: uploadData
        // Don't set Content-Type header - browser will set it correctly with boundary
      });

      const result = await response.json();

      if (result.success) {
        console.log('Bike added to database:', result.bike);
        alert('Bike added successfully!');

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
        <div className="add-bike-page">
          {error && <div className="form-error">{error}</div>}

          <div className="add-bike-grid">
            <div className="add-bike-panel">
              <div className="panel-header">
                <div>
                  <p className="panel-label">New bike listing</p>
                  <h2>Add a fresh bike to the collection</h2>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-grid">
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

                  <div className="form-group form-group-full">
                    <label htmlFor="description">Description</label>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows="5"
                      required
                    />
                  </div>

                  <div className="form-group form-group-full">
                    <label htmlFor="image">Bike Image</label>
                    <input
                      type="file"
                      id="image"
                      name="image"
                      accept="image/*"
                      onChange={handleImageChange}
                      required
                    />
                  </div>

                  <div className="form-group checkbox-group form-group-full">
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
                </div>

                <div className="form-actions">
                  <button type="submit" className="submit-btn" disabled={isLoading}>
                    {isLoading ? 'Adding Bike...' : 'Add Bike'}
                  </button>
                  <button type="button" onClick={() => navigate('/admin/dashboard')} className="cancel-btn">Cancel</button>
                </div>
              </form>
            </div>

            <div className="add-bike-preview">
              <div className="preview-card">
                <div className="preview-badge">
                  {formData.isLimited ? 'Limited Edition' : 'Standard'}
                </div>
                <img
                  src={imagePreview || 'http://localhost:8000/bike-default.jpg'}
                  alt="Bike preview"
                />
                <div className="preview-content">
                  <h3>{formData.name || 'Bike Name'}</h3>
                  <p>{formData.category || 'Category'} • {formData.type || 'Type'}</p>
                  <div className="preview-stats">
                    <span>{formData.engine || 'Engine info'}</span>
                    <span>{formData.horsepower || 'Horsepower'}</span>
                  </div>
                  <div className="preview-price">{formData.price ? `₹${formData.price} Lakh` : 'Price'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAddBike;