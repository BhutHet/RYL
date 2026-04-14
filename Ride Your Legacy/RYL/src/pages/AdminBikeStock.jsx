import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminDashboard.css';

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
          price: `₹${bike.price} Lakh`,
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
    <div className="admin-dashboard">
      <div className="admin-header">
        <div className="header-content">
          <h1>Manage Bike Stock</h1>
          <button onClick={() => navigate('/admin/dashboard')} className="back-btn">Back to Dashboard</button>
        </div>
      </div>

      <div className="dashboard-content">
        {loading && <div className="loading">Loading bikes...</div>}
        {error && <div className="error-message" style={{color: 'red', marginBottom: '20px', padding: '10px', backgroundColor: '#ffe6e6', borderRadius: '5px'}}>{error}</div>}

        <div className="bike-stock-container">
          <div className="stock-header">
            <h2>All Bikes ({bikeList.length})</h2>
            <button onClick={() => navigate('/admin/add-bike')} className="add-bike-btn">Add New Bike</button>
          </div>

          <div className="bikes-table">
            <div className="table-header">
              <div>Image</div>
              <div>Name</div>
              <div>Category</div>
              <div>Price</div>
              <div>Status</div>
              <div>Actions</div>
            </div>

            {bikeList.map((bike) => (
              <div key={bike.id} className="table-row">
                {editingBike === bike.id ? (
                  <>
                    <div className="edit-cell">
                      <img src={bike.image} alt={bike.name} className="bike-thumb" />
                    </div>
                    <div className="edit-cell">
                      <input
                        type="text"
                        name="name"
                        value={editForm.name}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="edit-cell">
                      <select
                        name="category"
                        value={editForm.category}
                        onChange={handleInputChange}
                      >
                        <option value="Sport">Sport</option>
                        <option value="Cruiser">Cruiser</option>
                        <option value="Touring">Touring</option>
                        <option value="Adventure">Adventure</option>
                        <option value="Naked">Naked</option>
                      </select>
                    </div>
                    <div className="edit-cell">
                      <input
                        type="number"
                        name="price"
                        value={editForm.price}
                        onChange={handleInputChange}
                        placeholder="Price in Lakhs"
                      />
                    </div>
                    <div className="edit-cell">
                      <label>
                        <input
                          type="checkbox"
                          name="isLimited"
                          checked={editForm.isLimited}
                          onChange={handleInputChange}
                        />
                        Limited
                      </label>
                    </div>
                    <div className="edit-cell actions">
                      <button onClick={() => handleSave(bike.id)} className="save-btn">Save</button>
                      <button onClick={handleCancel} className="cancel-btn">Cancel</button>
                    </div>
                  </>
                ) : (
                  <>
                    <div><img src={bike.image} alt={bike.name} className="bike-thumb" /></div>
                    <div>{bike.name}</div>
                    <div>{bike.category}</div>
                    <div>₹{bike.price}</div>
                    <div>
                      <span className={`status ${bike.isLimited ? 'limited' : 'available'}`}>
                        {bike.isLimited ? 'Limited Edition' : 'Available'}
                      </span>
                    </div>
                    <div className="actions">
                      <button onClick={() => handleEdit(bike)} className="edit-btn">Edit</button>
                      <button onClick={() => handleDelete(bike.id)} className="delete-btn">Delete</button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminBikeStock;