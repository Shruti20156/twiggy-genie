import { useEffect, useState } from "react";
import { LoaderCircle, Search } from "lucide-react";
import api from "../services/api";
import RestaurantCard from "../components/RestaurantCard";

const getRestaurantList = async ({ city, cuisine, minRating }) => {
  const params = {};
  if (city.trim()) params.city = city.trim();
  if (cuisine.trim()) params.cuisine = cuisine.trim();
  if (minRating) params.minRating = minRating;

  const response = await api.get("/restaurants", { params });
  const data = response.data;
  const list = Array.isArray(data) ? data : data?.restaurants;

  if (!Array.isArray(list)) {
    throw new Error("The server returned an invalid restaurant list.");
  }

  return list;
};

const getRequestErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Unable to load restaurants. Please try again.";

function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [city, setCity] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [minRating, setMinRating] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRestaurants = async (filters) => {
    try {
      setLoading(true);
      setError("");
      setRestaurants(await getRestaurantList(filters));
    } catch (error) {
      setError(getRequestErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    getRestaurantList({ city: "", cuisine: "", minRating: "" })
      .then((list) => {
        if (!cancelled) setRestaurants(list);
      })
      .catch((error) => {
        if (!cancelled) setError(getRequestErrorMessage(error));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    fetchRestaurants({ city, cuisine, minRating });
  };

  return (
    <main className="restaurants-page">
      <div className="restaurants-heading">
        <h1>Discover Restaurants</h1>
        <p>Find delicious food from restaurants near you.</p>
      </div>

      <form className="restaurant-filters" onSubmit={handleSearch}>
        <input
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Enter city"
          aria-label="Filter by city"
        />

        <input
          value={cuisine}
          onChange={(event) => setCuisine(event.target.value)}
          placeholder="Cuisine (e.g. South Indian)"
          aria-label="Filter by cuisine"
        />

        <select
          value={minRating}
          onChange={(event) => setMinRating(event.target.value)}
          aria-label="Filter by minimum rating"
        >
          <option value="">Any rating</option>
          <option value="3">3+ stars</option>
          <option value="4">4+ stars</option>
          <option value="4.5">4.5+ stars</option>
        </select>

        <button type="submit" disabled={loading}>
          <Search size={18} aria-hidden="true" />
          Search
        </button>
      </form>

      {loading && (
        <div className="loading-message" role="status">
          <LoaderCircle className="spinner" size={18} aria-hidden="true" />
          Loading restaurants...
        </div>
      )}

      {!loading && error && <p className="error-message">{error}</p>}

      {!loading && !error && restaurants.length === 0 && (
        <p className="empty-message">No restaurants found.</p>
      )}

      {!loading && !error && restaurants.length > 0 && (
        <div className="restaurant-grid">
          {restaurants.map((restaurant, index) => (
            <RestaurantCard
              key={restaurant._id || restaurant.id || index}
              restaurant={restaurant}
            />
          ))}
        </div>
      )}
    </main>
  );
}

export default Restaurants;