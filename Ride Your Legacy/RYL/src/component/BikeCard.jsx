import { Link } from "react-router-dom";
import "../styles/bikes.css";

function BikeCard({ bike }) {
  return (
    <div className="card">
      <img src={bike.image} />
      <h3>{bike.name}</h3>
      <p>{bike.price}</p>
      <Link to={`/bikes/${bike.id}`}>
        <button>View</button>
      </Link>
    </div>
  );
}

export default BikeCard;