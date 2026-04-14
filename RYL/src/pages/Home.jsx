import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import BikeCard from '../component/BikeCard';
import '../styles/Home.css';

const Home = () => {
  const [topBikes, setTopBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const formatBikePrice = (price) => {
    if (price == null) return '';
    if (typeof price === 'number') return `₹${price} Lakh`;
    const trimmed = price.toString().trim();
    if (trimmed.startsWith('₹')) return trimmed;
    if (/lakh|crore/i.test(trimmed)) return `₹${trimmed}`;
    return `₹${trimmed} Lakh`;
  };

  useEffect(() => {
    fetchTopBikes();
  }, []);

  const fetchTopBikes = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/bikes');
      const result = await response.json();

      if (result.success) {
        // Transform the data to match the expected format and take first 3
        const transformedBikes = result.bikes.slice(0, 3).map(bike => ({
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
        setTopBikes(transformedBikes);
      } else {
        setError('Failed to load featured bikes');
      }
    } catch (error) {
      console.error('Error fetching bikes:', error);
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="home-page">
      <section className="hero-section">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Feel the power, own the road</span>
            <h1>Ride Your Legacy in style.</h1>
            <p>Choose elite bikes, explore expert curation, and experience every journey with confidence.</p>
            <div className="hero-actions">
              <Link to="/bikes" className="btn btn-primary">Explore Bikes</Link>
              <Link to="/bikes" className="btn btn-secondary">Browse Collection</Link>
            </div>
          </div>
          <div className="hero-stats">
            <div className="stat-card">
              <strong>320+</strong>
              <span>Premium models</span>
            </div>
            <div className="stat-card">
              <strong>4.9/5</strong>
              <span>Average rider rating</span>
            </div>
            <div className="stat-card">
              <strong>24/7</strong>
              <span>Roadside support</span>
            </div>
          </div>
        </div>
      </section>

      <section className="showcase-section">
        <div className="section-header">
          <h2>Featured Bikes</h2>
          <Link to="/bikes" className="btn view-all">Browse all</Link>
        </div>
        {loading && <div className="loading">Loading featured bikes...</div>}
        {error && <div className="error-message" style={{color: 'red', textAlign: 'center', margin: '20px'}}>{error}</div>}
        {!loading && !error && (
          <div className="showcase-grid">
            {topBikes.map((bike) => (
              <BikeCard key={bike.id} bike={bike} />
            ))}
          </div>
        )}
      </section>

      <section className="benefits-section">
        <div className="benefits-copy">
          <h2>Why riders choose us</h2>
          <p>We combine premium machines with rich details, trusted support, and unforgettable ride experiences.</p>
        </div>
        <div className="benefits-grid">
          <article className="benefit-card">
            <div className="benefit-card-header">
              <span className="benefit-icon">⚡</span>
              <h3>Quick discovery</h3>
            </div>
            <p>Find premium bikes instantly with clean, curated categories and details.</p>
          </article>
          <article className="benefit-card">
            <div className="benefit-card-header">
              <span className="benefit-icon">🛠️</span>
              <h3>Fully detailed</h3>
            </div>
            <p>Every bike is presented with complete specs and high-quality images.</p>
          </article>
          <article className="benefit-card">
            <div className="benefit-card-header">
              <span className="benefit-icon">⏱️</span>
              <h3>Flexible viewing</h3>
            </div>
            <p>Explore the collection at your own pace across bikes, categories and features.</p>
          </article>
        </div>
      </section>
    </main>
  );
};

export default Home;
