import { Link, useNavigate } from "react-router-dom";
import {
  LogOut,
  ShoppingCart,
  MessageCircle,
  Utensils
} from "lucide-react";

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  return (
    <nav className="navbar" aria-label="Main navigation">
      <Link to="/" className="logo">
        <Utensils size={25} aria-hidden="true" />
        Twiggy Genie
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/restaurants">Restaurants</Link>
        <Link to="/cart">
          <ShoppingCart size={18} aria-hidden="true" /> Cart
        </Link>
        <Link to="/orders">Orders</Link>

        {token ? (
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" /> Logout
          </button>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup" className="chat-link">
              Sign Up
            </Link>
          </>
        )}
      </div>

      <Link to="/" className="chat-link">
        <MessageCircle size={18} aria-hidden="true" /> Ask Genie
      </Link>
    </nav>
  );
}

export default Navbar;
