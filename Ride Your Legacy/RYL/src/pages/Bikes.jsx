import { useEffect, useState } from "react";
import BikeCard from "../component/BikeCard";
import { Link } from "react-router-dom";
import "../styles/bikes.css";

function Bikes() {
  const [bikeList, setBikeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBikes = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/bikes');
        const result = await response.json();

        if (result.success) {
          // Transform the data to match the expected format for BikeCard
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

    fetchBikes();
  }, []);

  if (loading) {
    return (
      <div className="bikes-container">
        <div className="loading">Loading bikes...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bikes-container">
        <div className="error-message" style={{color: 'red', textAlign: 'center', padding: '20px'}}>
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="bikes-container">
      <div className="bikes-header">
        <h1>Our Premium Bike Fleet</h1>
        <Link to="/profile" className="profile-link">
          <button className="profile-btn">My Profile</button>
        </Link>
      </div>
      <div className="grid">
        {bikeList.map((b) => (
          <BikeCard bike={b} key={b.id} />
        ))}
      </div>
    </div>
  );
}

export default Bikes;