import { useState } from "react";
import { Package, RefreshCw, Search, XCircle } from "lucide-react";
import api from "../services/api";

function Orders() {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const trackOrder = async (event) => {
    event.preventDefault();

    const id = orderId.trim();
    if (!id) {
      setError("Please enter an order ID");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");
      setOrder(null);

      const response = await api.get(
        `/orders/${encodeURIComponent(id)}`
      );
      setOrder(response.data.order || response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Order not found");
    } finally {
      setLoading(false);
    }
  };

  const cancelOrder = async () => {
    const id = order?._id || order?.id;
    if (!id) return;

    if (!window.confirm("Are you sure you want to cancel this order?")) {
      return;
    }

    try {
      setCancelling(true);
      setError("");
      setMessage("");

      const response = await api.patch(`/orders/${encodeURIComponent(id)}/cancel`);
      setOrder(response.data.order || response.data);
      setMessage("Order cancelled successfully.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to cancel order"
      );
    } finally {
      setCancelling(false);
    }
  };

  const refreshOrder = async () => {
    const id = order?._id || order?.id;
    if (!id) return;

    try {
      setRefreshing(true);
      setError("");
      setMessage("");

      const response = await api.get(
        `/orders/${encodeURIComponent(id)}`
      );
      setOrder(response.data.order || response.data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to refresh order"
      );
    } finally {
      setRefreshing(false);
    }
  };

  const statusClass = (status) =>
    `order-status ${String(status || "").toLowerCase()}`;
  const canCancel =
    order &&
    !["CANCELLED", "DELIVERED", "OUT_FOR_DELIVERY"].includes(order.status);

  return (
    <main className="orders-page">
      <div className="orders-heading">
        <Package size={32} aria-hidden="true" />
        <h1>Track Your Order</h1>
        <p>Enter your order ID to see its latest status.</p>
      </div>

      <form className="track-form" onSubmit={trackOrder}>
        <input
          type="text"
          placeholder="Enter Order ID"
          aria-label="Order ID"
          value={orderId}
          onChange={(event) => setOrderId(event.target.value)}
        />

        <button type="submit" disabled={loading}>
          <Search size={17} aria-hidden="true" />
          {loading ? "Searching..." : "Track Order"}
        </button>
      </form>

      {error && <p className="error-text" role="alert">{error}</p>}
      {message && <p className="success-text" role="status">{message}</p>}

      {order && (
        <section className="order-card" aria-label="Order details">
          <div className="order-card-heading">
            <div>
              <h2>Order Details</h2>
              <p>Order ID: {order._id || order.id}</p>
            </div>

            <span className={statusClass(order.status)}>
              {order.status}
            </span>
          </div>

          <div className="order-details">
            <p>
              <strong>Restaurant ID:</strong> {order.restaurant_id}
            </p>
            <p>
              <strong>Delivery Address:</strong> {order.delivery_address}
            </p>
          </div>

          <h3>Items</h3>
          <div className="order-items">
            {order.items?.map((item) => (
              <div className="order-item" key={item.dish_id}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                <strong>₹{item.price * item.quantity}</strong>
              </div>
            ))}
          </div>

          <div className="order-total">
            <h3>Total: ₹{order.total_amount}</h3>
          </div>

          {canCancel && (
            <button
              className="cancel-order-btn"
              onClick={cancelOrder}
              disabled={cancelling || refreshing}
            >
              <XCircle size={17} aria-hidden="true" />
              {cancelling ? "Cancelling..." : "Cancel Order"}
            </button>
          )}

          <button
            className="refresh-order-btn"
            onClick={refreshOrder}
            disabled={refreshing || cancelling}
          >
            <RefreshCw size={16} aria-hidden="true" />
            {refreshing ? "Refreshing..." : "Refresh Status"}
          </button>
        </section>
      )}
    </main>
  );
}

export default Orders;
