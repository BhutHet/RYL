import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { bikes as defaultBikes } from "../data/Bikes";
import "../styles/main.css";
import "../styles/bikesDetails.css";

function BikesDetails() {
  const { id } = useParams();
  const [bike, setBike] = useState(null);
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

  const transformBike = (bikeData) => ({
    id: bikeData._id || bikeData.id,
    _id: bikeData._id || bikeData.id,
    name: bikeData.name,
    category: bikeData.category,
    type: bikeData.type,
    price: formatBikePrice(bikeData.price),
    image: bikeData.image && Array.isArray(bikeData.image) && bikeData.image.length > 0
      ? `http://localhost:8000${bikeData.image[0]}`
      : 'http://localhost:8000/bike-default.jpg',
    description: bikeData.description,
    engine: bikeData.engine,
    horsepower: bikeData.horsepower,
    launchDate: bikeData.launchDate,
    piecesInTheWorld: bikeData.piecesInTheWorld,
    isLimited: bikeData.isLimited
  });

  useEffect(() => {
    const storedBikes = JSON.parse(localStorage.getItem('addedBikes')) || [];
    const removedIds = JSON.parse(localStorage.getItem('removedBikeIds')) || [];
    const bikeId = String(id);

    const fallbackBike = [...defaultBikes, ...storedBikes]
      .filter((bikeItem) => !removedIds.includes(bikeItem.id))
      .find((b) => String(b.id) === bikeId || String(b._id) === bikeId);

    const fetchBike = async () => {
      try {
        const response = await fetch(`http://localhost:8000/api/bikes/${id}`);
        const result = await response.json();

        if (response.ok && result.success && result.bike) {
          setBike(transformBike(result.bike));
        } else if (fallbackBike) {
          setBike(fallbackBike);
        } else {
          setError(result.message || 'Bike not found');
        }
      } catch (fetchError) {
        console.error('Error fetching bike:', fetchError);
        if (fallbackBike) {
          setBike(fallbackBike);
        } else {
          setError('Failed to load bike details');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBike();
  }, [id]);

  if (loading) {
    return (
      <div className="details-container">
        <h2>Loading bike details...</h2>
      </div>
    );
  }

  if (error || !bike) {
    return (
      <div className="details-container">
        <h2>{error || 'Bike not found!'}</h2>
        <Link to="/bikes">
          <button>Back to Bikes</button>
        </Link>
      </div>
    );
  }

  return (
    <div className="details-container">
      <Link to="/bikes">
        <button className="back-btn">← Back to Bikes</button>
      </Link>

      <div className="bike-details">
        <div className="details-image">
          <img src={bike.image} alt={bike.name} />
        </div>

        <div className="details-content">
          <h1>{bike.name}</h1>
          
          <div className="details-grid">
            <div className="detail-item">
              <label>Price:</label>
              <p>{bike.price}</p>
            </div>

            <div className="detail-item">
              <label>Category:</label>
              <p>{bike.category}</p>
            </div>

            <div className="detail-item">
              <label>Type:</label>
              <p>{bike.type}</p>
            </div>

            <div className="detail-item">
              <label>Engine:</label>
              <p>{bike.engine}</p>
            </div>

            <div className="detail-item">
              <label>Horsepower:</label>
              <p>{bike.horsepower}</p>
            </div>

            <div className="detail-item">
              <label>Launch Date:</label>
              <p>{bike.launchDate}</p>
            </div>

            <div className="detail-item">
              <label>Pieces in the World:</label>
              <p>{bike.piecesInTheWorld}</p>
            </div>

            <div className="detail-item">
              <label>Limited Edition:</label>
              <p>{bike.isLimited ? "Yes ✓" : "No"}</p>
            </div>
          </div>

          <div className="description-section">
            <h3>Description:</h3>
            <p>{bike.description}</p>
          </div>

          <div className="action-buttons">
            <Link to={`/booking/${bike.id}`}>
              <button className="book-btn">Book Now</button>
            </Link>
            <Link to="/profile">
              <button className="profile-btn">My Profile</button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BikesDetails;
