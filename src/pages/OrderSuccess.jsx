import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaBoxOpen, FaCheckCircle, FaShippingFast, FaTruck } from "react-icons/fa";
import { cancelOrder, fetchOrderById } from "../services/orders";

const timelineSteps = [
  { key: "confirmed", label: "Order Confirmed", icon: FaCheckCircle },
  { key: "packed", label: "Packed", icon: FaBoxOpen },
  { key: "shipped", label: "Shipped", icon: FaShippingFast },
  { key: "delivered", label: "Delivered", icon: FaTruck },
];

const statusRank = {
  confirmed: 1,
  packed: 2,
  shipped: 3,
  delivered: 4,
  cancelled: 0,
};

export default function OrderSuccess() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const [user, setUser] = useState(null);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    const loadOrder = async () => {
      const storedUser = sessionStorage.getItem("prideUser");

      if (!storedUser) {
        navigate("/");
        return;
      }

      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);

        const orderDetails = await fetchOrderById(orderId);
        setOrder(orderDetails);
      } catch (error) {
        console.error("Failed to load order success page", error);
        setMessage(error.message || "Unable to load your order.");
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [navigate, orderId]);

  useEffect(() => {
    if (!orderId) {
      return undefined;
    }

    const intervalId = window.setInterval(async () => {
      try {
        const latestOrder = await fetchOrderById(orderId);
        setOrder(latestOrder);
      } catch (error) {
        console.error("Failed to refresh order status", error);
      }
    }, 15000);

    return () => window.clearInterval(intervalId);
  }, [orderId]);

  const canCancel = useMemo(() => {
    if (!order) {
      return false;
    }

    return !["packed", "shipped", "delivered", "cancelled"].includes(
      order.order_status,
    );
  }, [order]);

  const handleCancel = async () => {
    if (!order || !user?.email || !canCancel) {
      return;
    }

    try {
      setIsCancelling(true);
      const updatedOrder = await cancelOrder(order.id, user.email);
      setOrder(updatedOrder);
      setMessage("Your order has been cancelled successfully.");
    } catch (error) {
      setMessage(error.message || "Unable to cancel this order.");
    } finally {
      setIsCancelling(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen grid place-items-center">Loading order...</div>;
  }

  if (!order) {
    return <div className="min-h-screen grid place-items-center">{message || "Order not found."}</div>;
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#ffe6ee_0%,#fff7fa_45%,#ffffff_100%)] px-4 py-5 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-[2rem] bg-gradient-to-r from-[#7a143d] via-[#9d245a] to-[#c94f82] p-6 text-white shadow-[0_24px_70px_rgba(157,36,90,0.22)]">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-rose-100">
            Order Success
          </p>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
            Payment successful and your order is confirmed
          </h1>
          <p className="mt-3 text-sm text-rose-50/90">
            Order ID: {order.id}
          </p>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1fr_0.95fr]">
          <article className="rounded-[2rem] border border-[#f4dbe5] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
                  Tracking Timeline
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">
                  Live order status
                </h2>
              </div>
              <div className="rounded-full bg-[#fff1f6] px-4 py-2 text-sm font-semibold text-[#9d245a]">
                {order.order_status}
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {timelineSteps.map((step) => {
                const Icon = step.icon;
                const isDone = statusRank[order.order_status] >= statusRank[step.key];
                const isCancelled = order.order_status === "cancelled";

                return (
                  <div
                    key={step.key}
                    className={`flex items-center gap-4 rounded-[1.5rem] border p-4 ${
                      isCancelled
                        ? "border-slate-200 bg-slate-50 text-slate-400"
                        : isDone
                          ? "border-[#f4dbe5] bg-[#fff5f8] text-[#9d245a]"
                          : "border-slate-200 bg-slate-50 text-slate-500"
                    }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white">
                      <Icon />
                    </div>
                    <div>
                      <p className="text-base font-semibold">{step.label}</p>
                      <p className="mt-1 text-sm">
                        {isCancelled
                          ? "This order was cancelled before dispatch."
                          : isDone
                            ? "Completed"
                            : "Waiting for this step"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {message && (
              <p className="mt-4 text-sm font-medium text-[#9d245a]">{message}</p>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate("/orders")}
                className="flex-1 rounded-[1.3rem] border border-[#e5bfd0] bg-[#fff7fa] px-5 py-4 text-sm font-semibold text-[#9d245a] transition hover:bg-[#fff0f5]"
              >
                View All Orders
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={!canCancel || isCancelling}
                className="flex-1 rounded-[1.3rem] bg-[#9d245a] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#861d4c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {order.order_status === "cancelled"
                  ? "Order Cancelled"
                  : isCancelling
                    ? "Cancelling..."
                    : canCancel
                      ? "Cancel Before Packing"
                      : "Cannot Cancel Now"}
              </button>
            </div>
          </article>

          <aside className="rounded-[2rem] border border-[#f4dbe5] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
              Delivery Info
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">
              Shipping details
            </h2>

            <div className="mt-6 rounded-[1.5rem] bg-slate-50 p-4 text-sm leading-7 text-slate-600">
              <p className="font-semibold text-slate-900">{order.customer_name}</p>
              <p>{order.shipping_address}</p>
              <p>
                {order.city}, {order.state} - {order.postal_code}
              </p>
              {order.landmark && <p>Landmark: {order.landmark}</p>}
              <p className="mt-2">{order.customer_mobile}</p>
            </div>

            <div className="mt-6 space-y-3">
              {order.items.map((item, index) => (
                <div
                  key={`${order.id}-${item.product_id || index}`}
                  className="rounded-[1.4rem] bg-[#fff5f8] p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                    <p className="text-sm font-semibold text-[#9d245a]">
                      Rs {Number(item.price) * Number(item.quantity)}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-slate-500">
                    Qty {item.quantity}
                  </p>
                </div>
              ))}
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}
