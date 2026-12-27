import { useState } from "react";
import { Check, Clock, Leaf, Plus, Star } from "lucide-react";
import api from "../services/api";

function DishCard({ dish }) {
  const isVeg = dish.veg_type === "veg";
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");

  const handleAddToCart = async () => {
    try {
      setLoading(true);
      setError("");
      setAdded(false);

      await api.post("/cart/add", {
        dish_id: dish.id,
        quantity: 1
      });

      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not add item");
    } finally {
      setLoading(false);
    }
  };

  return (
    <article className="dish-card">
      <div className="dish-image">
        <Leaf size={35} aria-hidden="true" />
        <span className={isVeg ? "veg-label" : "nonveg-label"}>
          {dish.veg_type || "Food"}
        </span>
      </div>

      <div className="dish-info">
        <h3>{dish.name}</h3>

        <div className="dish-meta">
          {dish.rating != null && (
            <span>
              <Star size={15} aria-hidden="true" />
              {dish.rating}
            </span>
          )}

          {dish.prep_minutes != null && (
            <span>
              <Clock size={15} aria-hidden="true" />
              {dish.prep_minutes} min
            </span>
          )}
        </div>

        <p className="dish-price">
          ₹{Number(dish.price || 0).toFixed(2)}
        </p>

        <div className="dish-tags">
          {dish.jain_friendly && <span>Jain Friendly</span>}
          {dish.spice_level != null && (
            <span>Spice: {dish.spice_level}/5</span>
          )}
        </div>

        {dish.allergens?.length > 0 && (
          <p className="dish-allergens">
            Allergens: {dish.allergens.join(", ")}
          </p>
        )}
      </div>

      <div className="dish-action">
        <button onClick={handleAddToCart} disabled={loading}>
          {loading ? (
            "Adding..."
          ) : added ? (
            <>
              <Check size={16} aria-hidden="true" /> Added
            </>
          ) : (
            <>
              <Plus size={16} aria-hidden="true" /> Add
            </>
          )}
        </button>
        {error && (
          <small className="error-text" role="alert">
            {error}
          </small>
        )}
      </div>
    </article>
  );
}

export default DishCard;