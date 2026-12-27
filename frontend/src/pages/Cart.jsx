import { useEffect, useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Cart() {
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchCart = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/cart");
      setCart(response.data.cart || null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load cart");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQuantity = async (dish_id, quantity) => {
    if (quantity < 1) {
      await removeItem(dish_id);
      return;
    }

    try {
      setUpdating(true);
      setError("");
      const response = await api.put("/cart/update", { dish_id, quantity });
      setCart(response.data.cart);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not update quantity"
      );
    } finally {
      setUpdating(false);
    }
  };

  const removeItem = async (dish_id) => {
    try {
      setUpdating(true);
      setError("");
      const response = await api.delete("/cart/remove", {
        data: { dish_id }
      });
      setCart(response.data.cart || null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not remove item");
    } finally {
      setUpdating(false);
    }
  };

  const clearCart = async () => {
    try {
      setUpdating(true);
      setError("");
      await api.delete("/cart/clear");
      setCart(null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not clear cart");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <p className="cart-message">Loading cart...</p>;
  }

  if (error && !cart) {
    return <p className="error-text cart-message">{error}</p>;
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="empty-cart">
        <h2>Your cart is empty 🛒</h2>
        <p>Add some delicious dishes to get started.</p>
        {error && <p className="error-text">{error}</p>}
      </div>
    );
  }

  return (
    <main className="cart-page">
      <div className="cart-heading">
        <div>
          <h1>Your Cart</h1>
          <p>{cart.items.length} item(s)</p>
        </div>

        <button
          className="clear-btn"
          onClick={clearCart}
          disabled={updating}
        >
          <Trash2 size={16} aria-hidden="true" /> Clear Cart
        </button>
      </div>

      {error && <p className="error-text" role="alert">{error}</p>}

      <div className="cart-items">
        {cart.items.map((item) => (
          <div className="cart-item" key={item.dish_id}>
            <div className="cart-item-info">
              <h3>{item.name}</h3>
              <p>₹{item.price} each</p>
              <strong>₹{item.price * item.quantity}</strong>
            </div>

            <div className="cart-item-actions">
              <div className="quantity-control">
                <button
                  onClick={() =>
                    updateQuantity(item.dish_id, item.quantity - 1)
                  }
                  disabled={updating}
                  aria-label={`Decrease ${item.name} quantity`}
                >
                  <Minus size={15} aria-hidden="true" />
                </button>

                <span>{item.quantity}</span>

                <button
                  onClick={() =>
                    updateQuantity(item.dish_id, item.quantity + 1)
                  }
                  disabled={updating}
                  aria-label={`Increase ${item.name} quantity`}
                >
                  <Plus size={15} aria-hidden="true" />
                </button>
              </div>

              <button
                className="remove-btn"
                onClick={() => removeItem(item.dish_id)}
                disabled={updating}
              >
                <Trash2 size={16} aria-hidden="true" /> Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="cart-total">
        <h2>Total: ₹{cart.total_amount}</h2>
        <p>Review your delivery details before placing your order.</p>
        <button
          className="checkout-btn"
          onClick={() => navigate("/checkout")}
        >
          Proceed to Checkout
        </button>
      </div>
    </main>
  );
}

export default Cart;