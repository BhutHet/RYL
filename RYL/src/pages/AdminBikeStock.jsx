import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminBikeStock.css';

const AdminBikeStock = () => {
  const navigate = useNavigate();
  const [bikeList, setBikeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingBike, setEditingBike] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    category: '',
    type: '',
    price: '',
    description: '',
    engine: '',
    horsepower: '',
    launchDate: '',
    piecesInTheWorld: '',
    isLimited: false
  });

  useEffect(() => {
    fetchBikes();
  }, []);

  const formatBikePrice = (price) => {
    if (price == null) return '';
    if (typeof price === 'number') return `₹${price} Lakh`;
    const trimmed = price.toString().trim();
    if (trimmed.startsWith('₹')) return trimmed;
    if (/lakh|crore/i.test(trimmed)) return `₹${trimmed}`;
    return `₹${trimmed} Lakh`;
  };

  const parsePrice = (price) => {
    if (price == null) return '';
    if (typeof price === 'number') return price.toString();
    return price.toString().replace(/[^0-9.]/g, '').trim();
  };

  const fetchBikes = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/bikes');
      const result = await response.json();

      if (result.success) {
        // Transform the data to match the expected format
        const transformedBikes = result.bikes.map(bike => ({
          id: bike._id,
          name: bike.name,
          category: bike.category,
          type: bike.type,
          price: formatBikePrice(bike.price),
          image: bike.image && bike.image.length > 0 ? `http://localhost:8000${bike.image[0]}` : 'http://localhost:8000/bike-default.jpg',
          description: bike.description,
          engine: bike.engine,
          horsepower: bike.horsepower,
          launchDate: bike.launchDate,
          piecesInTheWorld: bike.piecesInTheWorld,
          isLimited: bike.isLimited
        }));
        setBikeList(transformedBikes);
      } else {
        setError('Failed to load bikes');
      }
    } catch (error) {
      console.error('Error fetching bikes:', error);
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (bike) => {
    setEditingBike(bike.id);
    setEditForm({
      name: bike.name,
      category: bike.category,
      type: bike.type || '',
      price: parsePrice(bike.price),
      description: bike.description,
      engine: bike.engine || '',
      horsepower: bike.horsepower || '',
      launchDate: bike.launchDate || '',
      piecesInTheWorld: bike.piecesInTheWorld || '',
      isLimited: bike.isLimited || false
    });
  };

  const handleSave = async (id) => {
    try {
      const updateData = {
        name: editForm.name,
        category: editForm.category,
        type: editForm.type,
        price: parseFloat(editForm.price),
        description: editForm.description,
        engine: editForm.engine,
        horsepower: editForm.horsepower,
        launchDate: editForm.launchDate,
        piecesInTheWorld: parseInt(editForm.piecesInTheWorld) || 0,
        isLimited: editForm.isLimited
      };

      const response = await fetch(`http://localhost:8000/api/bikes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData)
      });

      const result = await response.json();

      if (result.success) {
        // Refresh the bike list
        await fetchBikes();
        setEditingBike(null);
        alert('Bike updated successfully!');
      } else {
        alert('Failed to update bike: ' + result.message);
      }
    } catch (error) {
      console.error('Error updating bike:', error);
      alert('Failed to update bike. Please try again.');
    }
  };

  const handleCancel = () => {
    setEditingBike(null);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this bike? This action cannot be undone.')) {
      try {
        const response = await fetch(`http://localhost:8000/api/bikes/${id}`, {
          method: 'DELETE',
        });

        const result = await response.json();

        if (result.success) {
          // Refresh the bike list
          await fetchBikes();
          alert('Bike deleted successfully!');
        } else {
          alert('Failed to delete bike: ' + result.message);
        }
      } catch (error) {
        console.error('Error deleting bike:', error);
        alert('Failed to delete bike. Please try again.');
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="admin-bikestock">
      <div className="stock-page-header">
        <div className="stock-header-content">
          <h1>Manage Bike Stock</h1>
          <div className="header-actions">
            <button onClick={() => navigate('/admin/dashboard')} className="back-btn">← Back to Dashboard</button>
          </div>
        </div>
      </div>

      <div className="stock-page-content">
        {loading && <div className="loading">🔄 Loading bikes...</div>}
        {error && <div className="error-message">⚠️ {error}</div>}

        <div className="stock-controls">
          <div className="stock-info">
            <h2>All Bikes</h2>
            <span className="bike-count-badge">{bikeList.length} Total</span>
          </div>
          <button onClick={() => navigate('/admin/add-bike')} className="add-bike-btn">+ Add New Bike</button>
        </div>

        <div className="bikes-grid">
          {bikeList.map((bike) => (
            <div key={bike.id} className={`bike-stock-card ${editingBike === bike.id ? 'bike-edit-mode' : ''}`}>
              {editingBike === bike.id ? (
                <div className="bike-stock-content">
                  <div style={{ marginBottom: '15px' }}>
                    <img src={bike.image} alt={bike.name} className="bike-thumb" style={{ borderRadius: '8px', maxHeight: '150px', objectFit: 'cover', width: '100%' }} />
                  </div>
                  
                  <div className="edit-form-group">
                    <label>Bike Name</label>
                    <input
                      type="text"
                      name="name"
                      value={editForm.name}
                      onChange={handleInputChange}
                      className="edit-form-input"
                    />
                  </div>

                  <div className="edit-form-group">
                    <label>Category</label>
                    <select
                      name="category"
                      value={editForm.category}
                      onChange={handleInputChange}
                      className="edit-form-select"
                    >
                      <option value="">Select Category</option>
                      <option value="Sport">Sport</option>
                      <option value="Cruiser">Cruiser</option>
                      <option value="Touring">Touring</option>
                      <option value="Adventure">Adventure</option>
                      <option value="Naked">Naked</option>
                    </select>
                  </div>

                  <div className="edit-form-group">
                    <label>Type</label>
                    <input
                      type="text"
                      name="type"
                      value={editForm.type}
                      onChange={handleInputChange}
                      className="edit-form-input"
                    />
                  </div>

                  <div className="edit-form-group">
                    <label>Price (Lakhs)</label>
                    <input
                      type="number"
                      name="price"
                      value={editForm.price}
                      onChange={handleInputChange}
                      className="edit-form-input"
                    />
                  </div>

                  <div className="edit-form-group">
                    <label>Engine</label>
                    <input
                      type="text"
                      name="engine"
                      value={editForm.engine}
                      onChange={handleInputChange}
                      className="edit-form-input"
                    />
                  </div>

                  <div className="edit-form-group">
                    <label>Horsepower</label>
                    <input
                      type="number"
                      name="horsepower"
                      value={editForm.horsepower}
                      onChange={handleInputChange}
                      className="edit-form-input"
                    />
                  </div>

                  <div className="edit-form-group">
                    <label>Launch Date</label>
                    <input
                      type="date"
                      name="launchDate"
                      value={editForm.launchDate}
                      onChange={handleInputChange}
                      className="edit-form-input"
                    />
                  </div>

                  <div className="edit-form-group">
                    <label>Pieces in The World</label>
                    <input
                      type="number"
                      name="piecesInTheWorld"
                      value={editForm.piecesInTheWorld}
                      onChange={handleInputChange}
                      className="edit-form-input"
                    />
                  </div>

                  <div className="edit-form-group">
                    <label>
                      <input
                        type="checkbox"
                        name="isLimited"
                        checked={editForm.isLimited}
                        onChange={handleInputChange}
                      />
                      Limited Edition
                    </label>
                  </div>

                  <div className="edit-form-group">
                    <label>Description</label>
                    <input
                      type="text"
                      name="description"
                      value={editForm.description}
                      onChange={handleInputChange}
                      className="edit-form-input"
                      placeholder="Enter bike description"
                    />
                  </div>

                  <div className="bike-stock-actions">
                    <button onClick={() => handleSave(bike.id)} className="save-btn">Save</button>
                    <button onClick={handleCancel} className="cancel-btn">Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="bike-stock-image">
                    <img src={bike.image} alt={bike.name} />
                    <span className={`status-badge ${bike.isLimited ? 'limited' : 'available'}`}>
                      {bike.isLimited ? '🏆 Limited' : '✓ Available'}
                    </span>
                  </div>
                  <div className="bike-stock-content">
                    <h3 className="bike-stock-title">{bike.name}</h3>
                    
                    <div className="bike-stock-meta">
                      <span className="bike-stock-category">{bike.category}</span>
                      <span className="bike-stock-price">{bike.price}</span>
                    </div>

                    {bike.description && (
                      <p className="bike-stock-description">{bike.description}</p>
                    )}

                    <div className="bike-specs">
                      {bike.type && (
                        <div className="bike-spec">
                          <span className="bike-spec-label">Type</span>
                          <span className="bike-spec-value">{bike.type}</span>
                        </div>
                      )}
                      {bike.engine && (
                        <div className="bike-spec">
                          <span className="bike-spec-label">Engine</span>
                          <span className="bike-spec-value">{bike.engine}</span>
                        </div>
                      )}
                      {bike.horsepower && (
                        <div className="bike-spec">
                          <span className="bike-spec-label">Horsepower</span>
                          <span className="bike-spec-value">{bike.horsepower}</span>
                        </div>
                      )}
                      {bike.launchDate && (
                        <div className="bike-spec">
                          <span className="bike-spec-label">Launch</span>
                          <span className="bike-spec-value">{new Date(bike.launchDate).getFullYear()}</span>
                        </div>
                      )}
                      {bike.piecesInTheWorld && (
                        <div className="bike-spec">
                          <span className="bike-spec-label">Rarity</span>
                          <span className="bike-spec-value">{bike.piecesInTheWorld}</span>
                        </div>
                      )}
                    </div>

                    <div className="bike-stock-actions">
                      <button onClick={() => handleEdit(bike)} className="edit-btn">✎ Edit</button>
                      <button onClick={() => handleDelete(bike.id)} className="delete-btn">🗑 Delete</button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminBikeStock;