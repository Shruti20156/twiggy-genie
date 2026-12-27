import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    city: "",
    address: "",
    diet: "veg"
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await api.post("/auth/signup", form);
      const token = response.data.token;

      if (token) {
        localStorage.setItem("token", token);
        navigate("/", { replace: true });
      } else {
        navigate("/login", { replace: true });
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Create Account</h1>
        <p>Join Twiggy Genie today!</p>

        {error && <div className="auth-error" role="alert">{error}</div>}

        <label htmlFor="signup-name">Full Name</label>
        <input
          id="signup-name"
          name="name"
          placeholder="Enter your name"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <label htmlFor="signup-email">Email</label>
        <input
          id="signup-email"
          type="email"
          name="email"
          placeholder="Enter your email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label htmlFor="signup-password">Password</label>
        <input
          id="signup-password"
          type="password"
          name="password"
          placeholder="Create a password"
          autoComplete="new-password"
          minLength={6}
          value={form.password}
          onChange={handleChange}
          required
        />

        <label htmlFor="signup-city">City</label>
        <input
          id="signup-city"
          name="city"
          placeholder="Enter your city"
          autoComplete="address-level2"
          value={form.city}
          onChange={handleChange}
          required
        />

        <label htmlFor="signup-address">Delivery Address</label>
        <input
          id="signup-address"
          name="address"
          placeholder="Enter your address"
          autoComplete="street-address"
          value={form.address}
          onChange={handleChange}
          required
        />

        <label htmlFor="signup-diet">Food Preference</label>
        <select
          id="signup-diet"
          name="diet"
          value={form.diet}
          onChange={handleChange}
        >
          <option value="veg">Vegetarian</option>
          <option value="jain">Jain</option>
          <option value="eggetarian">Eggetarian</option>
          <option value="nonveg">Non-Vegetarian</option>
        </select>

        <button type="submit" disabled={loading}>
          {loading ? "Creating Account..." : "Sign Up"}
        </button>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </main>
  );
}

export default Signup;
