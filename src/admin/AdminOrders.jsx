import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { FaClipboardList, FaReceipt } from "react-icons/fa";
import { fetchAllOrders, updateOrderStatus } from "../services/orders";

export default function AdminOrders() {
  const visibleOrderCount = 6;
  const { adminUser } = useOutletContext();
  const [orders, setOrders] = useState([]);
  const [orderWindowStart, setOrderWindowStart] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const orderList = await fetchAllOrders();
        setOrders(orderList);
      } catch (error) {
        console.error("Failed to load admin orders", error);
        setErrorMessage(error.message || "Unable to load orders right now.");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const totalRevenue = useMemo(
    () => orders.reduce((total, order) => total + Number(order.amount || 0), 0),
    [orders],
  );

  useEffect(() => {
    const maxStartIndex = Math.max(orders.length - visibleOrderCount, 0);

    if (orderWindowStart > maxStartIndex) {
      setOrderWindowStart(maxStartIndex);
    }
  }, [orders.length, orderWindowStart, visibleOrderCount]);

  const visibleOrders = useMemo(
    () =>
      orders.slice(orderWindowStart, orderWindowStart + visibleOrderCount),
    [orders, orderWindowStart, visibleOrderCount],
  );

  const canSlideOrders = orders.length > visibleOrderCount;
  const maxOrderStartIndex = Math.max(orders.length - visibleOrderCount, 0);

  const handleStatusChange = async (orderId, status) => {
    try {
      setActionMessage("");
      const updatedOrder = await updateOrderStatus(orderId, status);
      setOrders((current) =>
        current.map((order) => (order.id === orderId ? updatedOrder : order)),
      );
      setActionMessage(`Order ${orderId} updated to ${status}.`);
    } catch (error) {
      setActionMessage(error.message || "Unable to update order status.");
    }
  };

  if (!adminUser || loading) {
    return null;
  }

  return (
      <div className="space-y-6">
        <header className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
                Order Management
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">
                Paid orders from all customers
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.6rem] bg-[#fff5f8] p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-[#9d245a]">
                  Total orders
                </p>
                <p className="mt-3 text-2xl font-semibold text-slate-900">
                  {orders.length}
                </p>
              </div>
              <div className="rounded-[1.6rem] bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                  Revenue
                </p>
                <p className="mt-3 text-2xl font-semibold text-slate-900">
                  Rs {totalRevenue}
                </p>
              </div>
            </div>
          </div>
        </header>

        {errorMessage ? (
          <div className="rounded-[2rem] border border-[#f0c2d4] bg-white p-8 text-center shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            {errorMessage}
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-[#e6bfd0] bg-white p-10 text-center shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fff1f6] text-[#9d245a]">
              <FaClipboardList className="text-2xl" />
            </div>
            <h2 className="mt-5 text-2xl font-semibold text-slate-900">
              No paid orders yet
            </h2>
          </div>
        ) : (
          <section className="space-y-4">
            {actionMessage && (
              <div className="rounded-[1.5rem] border border-[#f4dbe5] bg-[#fff5f8] px-5 py-4 text-sm font-medium text-[#9d245a]">
                {actionMessage}
              </div>
            )}
            {visibleOrders.map((order) => (
              <article
                key={order.id}
                className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                      Customer
                    </p>
                    <h3 className="mt-2 text-xl font-semibold text-slate-900">
                      {order.customer_name || "Unknown customer"}
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                      {order.customer_email || "No email"} |{" "}
                      {order.customer_mobile || "No mobile"}
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[1.4rem] bg-[#fff1f6] px-4 py-3">
                      <p className="text-xs uppercase tracking-[0.2em] text-[#9d245a]">
                        Amount
                      </p>
                      <p className="mt-1 text-xl font-semibold text-slate-900">
                        Rs {order.amount}
                      </p>
                    </div>
                    <div className="rounded-[1.4rem] bg-slate-50 px-4 py-3">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                        Status
                      </p>
                      <select
                        value={order.order_status}
                        onChange={(event) =>
                          handleStatusChange(order.id, event.target.value)
                        }
                        disabled={order.order_status === "cancelled"}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none disabled:cursor-not-allowed disabled:bg-slate-100"
                      >
                        <option value="confirmed">confirmed</option>
                        <option value="packed">packed</option>
                        <option value="shipped">shipped</option>
                        <option value="delivered">delivered</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-[1.5rem] bg-slate-50 p-4 text-sm text-slate-600">
                  <p className="font-semibold text-slate-900">Shipping address</p>
                  <p className="mt-2">{order.shipping_address}</p>
                  <p>
                    {order.city}, {order.state} - {order.postal_code}
                  </p>
                  {order.landmark && <p>Landmark: {order.landmark}</p>}
                </div>

                <div className="mt-5 grid gap-3">
                  {order.items.map((item, index) => (
                    <div
                      key={`${order.id}-${item.product_id || index}`}
                      className="flex flex-col gap-4 rounded-[1.5rem] border border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <FaReceipt className="text-slate-300" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {item.name}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {item.category || "General"} | Qty {item.quantity}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-[#9d245a]">
                        Rs {Number(item.price) * Number(item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            ))}

            {canSlideOrders && (
              <div className="rounded-[1.6rem] border border-slate-100 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-medium text-slate-600">
                    Showing {orderWindowStart + 1}-
                    {Math.min(orderWindowStart + visibleOrderCount, orders.length)}{" "}
                    of {orders.length} orders
                  </p>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setOrderWindowStart((current) => Math.max(current - 1, 0))
                      }
                      disabled={orderWindowStart === 0}
                      className="rounded-[1rem] border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setOrderWindowStart((current) =>
                          Math.min(current + 1, maxOrderStartIndex),
                        )
                      }
                      disabled={orderWindowStart >= maxOrderStartIndex}
                      className="rounded-[1rem] bg-[#9d245a] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#861d4c] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>

                <input
                  type="range"
                  min="0"
                  max={maxOrderStartIndex}
                  step="1"
                  value={orderWindowStart}
                  onChange={(event) =>
                    setOrderWindowStart(Number(event.target.value))
                  }
                  className="mt-4 w-full accent-[#9d245a]"
                />
              </div>
            )}
          </section>
        )}
      </div>
  );
}
