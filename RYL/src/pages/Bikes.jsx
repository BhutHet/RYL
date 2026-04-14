import { useEffect, useState } from "react";
import BikeCard from "../component/BikeCard";
import { Link } from "react-router-dom";
import "../styles/bikes.css";

function Bikes() {
  const [bikeList, setBikeList] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const formatBikePrice = (price) => {
      if (price == null) return '';
      if (typeof price === 'number') return `₹${price} Lakh`;
      const trimmed = price.toString().trim();
      if (trimmed.startsWith('₹')) return trimmed;
      if (/lakh|crore/i.test(trimmed)) return `₹${trimmed}`;
      return `₹${trimmed} Lakh`;
    };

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

          const uniqueCategories = [
            "All",
            ...Array.from(new Set(result.bikes.map((bike) => bike.category).filter(Boolean)))
          ];
          setCategories(uniqueCategories);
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

  const visibleBikes =
    selectedCategory === "All"
      ? bikeList
      : bikeList.filter((bike) => bike.category === selectedCategory);

  return (
    <div className="bikes-container">
      <div className="bikes-hero">
        <div className="hero-copy">
          <p className="hero-tag">Premium rides, crafted for every road.</p>
          <h1>Explore the Bike Collection</h1>
          <p className="hero-description">
            Discover powerful machines with stunning style, intelligent engineering, and unforgettable performance.
          </p>
        </div>
        <Link to="/profile" className="profile-link">
          <button className="profile-btn">Go to Profile</button>
        </Link>
      </div>

      <div className="bike-controls">
        {categories.map((category) => (
          <button
            key={category}
            className={`category-pill ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {visibleBikes.length === 0 ? (
        <div className="empty-state">
          <p>No bikes found for this category.</p>
          <span>Try another category or refresh the page.</span>
        </div>
      ) : (
        <div className="grid">
          {visibleBikes.map((b) => (
            <BikeCard bike={b} key={b.id} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Bikes;