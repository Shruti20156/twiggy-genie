import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Checkout() {
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [confirmationId, setConfirmationId] = useState("");
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPreview = async () => {
      try {
        const response = await api.post("/orders/preview");
        const orderData = response.data.order || response.data;
        const id = orderData.confirmation_id || response.data.confirmation_id;

        if (!id) {
          throw new Error("Confirmation ID was not returned by the server");
        }

        setOrder(orderData);
        setConfirmationId(id);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message ||
            requestError.message ||
            "Unable to preview order"
        );
      } finally {
        setLoading(false);
      }
    };

    loadPreview();
  }, []);

  const handleConfirmOrder = async () => {
    try {
      setPlacing(true);
      setError("");

      const response = await api.post("/orders/place", {
        confirmation_id: confirmationId
      });

      setSuccess(response.data.order || response.data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to place order"
      );
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return <p className="checkout-message">Preparing your order...</p>;
  }

  if (success) {
    return (
      <main className="checkout-success">
        <h1>Order placed successfully! 🎉</h1>
        <p>Your order has been confirmed.</p>
        <p>Order ID: {success._id || success.id || "Confirmed"}</p>
        <p>Status: {success.status || "PLACED"}</p>
        <button onClick={() => navigate("/orders")}>View Orders</button>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="checkout-message">
        <p className="error-text">{error}</p>
        <button className="back-cart-btn" onClick={() => navigate("/cart")}>
          Back to Cart
        </button>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <h1>Review Your Order</h1>
      <p className="checkout-subtitle">
        Check your details before confirming.
      </p>

      {error && <p className="error-text" role="alert">{error}</p>}

      <section className="checkout-section">
        <h2>Delivery Address</h2>
        <p>{order.delivery_address || "Address not provided"}</p>
      </section>

      <section className="checkout-section">
        <h2>Order Items</h2>
        {order.items?.map((item) => (
          <div className="checkout-item" key={item.dish_id}>
            <span>
              {item.name} × {item.quantity}
            </span>
            <strong>₹{item.price * item.quantity}</strong>
          </div>
        ))}
      </section>

      <section className="checkout-total">
        <h2>Total: ₹{order.total_amount}</h2>
        <p>Confirmation expires after 5 minutes.</p>
      </section>

      <button
        className="confirm-order-btn"
        onClick={handleConfirmOrder}
        disabled={placing || !confirmationId}
      >
        {placing ? "Placing Order..." : "Confirm Order"}
      </button>

      <button
        className="back-cart-btn"
        onClick={() => navigate("/cart")}
        disabled={placing}
      >
        Back to Cart
      </button>
    </main>
  );
}

export default Checkout;
