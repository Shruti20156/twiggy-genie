import { Link } from "react-router-dom";
import { Clock, MapPin, Star, Utensils } from "lucide-react";

function RestaurantCard({ restaurant }) {
  const restaurantId = restaurant.id;

  return (
    <Link
      to={`/restaurants/${encodeURIComponent(restaurantId)}/menu`}
      className="restaurant-card-link"
    >
      <article className="restaurant-card">
        <div className="restaurant-image">
          <Utensils size={40} aria-hidden="true" />
        </div>

        <div className="restaurant-info">
          <h3>{restaurant.name}</h3>

          <p className="restaurant-cuisine">
            {restaurant.cuisine || "Multi-cuisine"}
          </p>

          <div className="restaurant-details">
            <span>
              <Star size={15} aria-hidden="true" />
              {restaurant.rating ?? "N/A"}
            </span>
            <span>
              <MapPin size={15} aria-hidden="true" />
              {restaurant.city || "City unavailable"}
            </span>
            {restaurant.eta_minutes != null && (
              <span>
                <Clock size={15} aria-hidden="true" />
                {restaurant.eta_minutes} min
              </span>
            )}
          </div>

          <p className="restaurant-price">
            Price: {restaurant.price_band ?? "See menu"}
          </p>
          <p className="view-menu">View Menu →</p>
        </div>
      </article>
    </Link>
  );
}

export default RestaurantCard;