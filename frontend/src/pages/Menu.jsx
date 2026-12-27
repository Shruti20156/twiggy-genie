import { useEffect, useState } from "react";
import { ArrowLeft, LoaderCircle, Utensils } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import DishCard from "../components/DishCard";
import api from "../services/api";

function Menu() {
  const { id } = useParams();
  const [menuState, setMenuState] = useState({
    restaurantId: null,
    dishes: [],
    loading: true,
    error: ""
  });

  const isCurrentMenu = menuState.restaurantId === id;
  const dishes = isCurrentMenu ? menuState.dishes : [];
  const loading = !isCurrentMenu || menuState.loading;
  const error = isCurrentMenu ? menuState.error : "";

  useEffect(() => {
    let cancelled = false;

    const fetchMenu = async () => {
      try {
        const response = await api.get(
          `/restaurants/${encodeURIComponent(id)}/menu`
        );
        const data = response.data;
        const menu = Array.isArray(data) ? data : data?.dishes;

        if (!Array.isArray(menu)) {
          throw new Error("The server returned an invalid menu.");
        }

        if (!cancelled) {
          setMenuState({
            restaurantId: id,
            dishes: menu,
            loading: false,
            error: ""
          });
        }
      } catch (requestError) {
        if (!cancelled) {
          setMenuState({
            restaurantId: id,
            dishes: [],
            loading: false,
            error:
              requestError.response?.data?.message ||
              requestError.message ||
              "Unable to load this menu."
          });
        }
      }
    };

    fetchMenu();

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <main className="menu-page">
      <Link to="/restaurants" className="back-link">
        <ArrowLeft size={18} aria-hidden="true" />
        Back to restaurants
      </Link>

      <div className="menu-heading">
        <Utensils size={25} aria-hidden="true" />
        <div>
          <h1>Restaurant Menu</h1>
          <p>Choose your favourite dishes.</p>
        </div>
      </div>

      {loading && (
        <p className="loading-message" role="status">
          <LoaderCircle className="spinner" size={18} aria-hidden="true" />
          Loading menu...
        </p>
      )}

      {!loading && error && <p className="error-message">{error}</p>}

      {!loading && !error && dishes.length === 0 && (
        <p className="empty-message">No dishes available.</p>
      )}

      {!loading && !error && dishes.length > 0 && (
        <div className="dish-grid">
          {dishes.map((dish, index) => (
            <DishCard key={dish._id || dish.id || index} dish={dish} />
          ))}
        </div>
      )}
    </main>
  );
}

export default Menu;
