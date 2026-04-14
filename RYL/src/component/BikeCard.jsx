import { Link } from "react-router-dom";
import "../styles/bikes.css";

function BikeCard({ bike }) {
  return (
    <div className="card">
      <div className="card-image">
        <img src={bike.image} alt={bike.name} />
        {bike.category && <span className="badge">{bike.category}</span>}
        {bike.isLimited && <span className="badge limited">Limited</span>}
      </div>
      <div className="card-content">
        <h3>{bike.name}</h3>
        <p className="bike-price">{bike.price}</p>
        <div className="bike-meta">
          {bike.type && <span>{bike.type}</span>}
          {bike.horsepower && <span>{bike.horsepower}</span>}
        </div>
        <p className="bike-description">{bike.description}</p>
        <Link to={`/bikes/${bike.id}`} className="view-link">
          View Details
        </Link>
      </div>
    </div>
  );
}

export default BikeCard;