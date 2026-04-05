import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaBoxOpen, FaReceipt } from "react-icons/fa";
import { fetchMyOrders } from "../services/orders";

export default function MyOrders() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      const storedUser = sessionStorage.getItem("prideUser");

      if (!storedUser) {
        navigate("/");
        return;
      }

      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);

        if (!parsedUser?.email) {
          throw new Error("User email is missing.");
        }

        const orderList = await fetchMyOrders(parsedUser.email);
        setOrders(orderList);
      } catch (error) {
        console.error("Failed to load user orders", error);
        setErrorMessage(error.message || "Unable to load your orders right now.");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [navigate]);

  const totalSpent = useMemo(
    () => orders.reduce((total, order) => total + Number(order.amount || 0), 0),
    [orders],
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#ffe6ee_0%,#fff7fa_45%,#ffffff_100%)] px-4 py-5 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-[2rem] bg-gradient-to-r from-[#7a143d] via-[#9d245a] to-[#c94f82] p-5 text-white shadow-[0_24px_70px_rgba(157,36,90,0.22)] sm:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-rose-100">
                My Orders
              </p>
              <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                Orders placed by {user?.name?.split(" ")[0] || "you"}
              </h1>
            </div>

            <button
              type="button"
              onClick={() => navigate("/user")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#9d245a] transition hover:bg-rose-50"
            >
              <FaArrowLeft />
              Back to Home
            </button>
          </div>
        </header>

        <section className="mt-6 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <aside className="h-fit rounded-[2rem] border border-[#f4dbe5] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
              Summary
            </p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-900">
              Order overview
            </h2>

            <div className="mt-6 space-y-4">
              <div className="rounded-[1.4rem] bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                  Total orders
                </p>
                <p className="mt-2 text-3xl font-semibold text-slate-900">
                  {orders.length}
                </p>
              </div>
              <div className="rounded-[1.4rem] bg-[#fff1f6] p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-[#9d245a]">
                  Total spent
                </p>
                <p className="mt-2 text-3xl font-semibold text-slate-900">
                  Rs {totalSpent}
                </p>
              </div>
            </div>
          </aside>

          <main className="space-y-4">
            {loading ? (
              <div className="rounded-[2rem] border border-[#f4dbe5] bg-white p-10 text-center shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
                Loading orders...
              </div>
            ) : errorMessage ? (
              <div className="rounded-[2rem] border border-[#f0c2d4] bg-white p-10 text-center shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
                {errorMessage}
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-[2rem] border border-dashed border-[#e6bfd0] bg-white p-10 text-center shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fff1f6] text-[#9d245a]">
                  <FaBoxOpen className="text-2xl" />
                </div>
                <h2 className="mt-5 text-2xl font-semibold text-slate-900">
                  No orders yet
                </h2>
                <p className="mt-3 text-sm text-slate-500">
                  Once you complete checkout, your paid orders will appear here.
                </p>
              </div>
            ) : (
              orders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-[2rem] border border-[#f4dbe5] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                        Order ID
                      </p>
                      <h3 className="mt-2 text-lg font-semibold text-slate-900">
                        {order.id}
                      </h3>
                      <p className="mt-2 text-sm text-slate-500">
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                    </div>

                    <div className="rounded-[1.3rem] bg-[#fff1f6] px-4 py-3 text-right">
                      <p className="text-xs uppercase tracking-[0.2em] text-[#9d245a]">
                        {order.order_status}
                      </p>
                      <p className="mt-1 text-2xl font-semibold text-slate-900">
                        Rs {order.amount}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3">
                    {order.items.map((item, index) => (
                      <div
                        key={`${order.id}-${item.product_id || index}`}
                        className="flex flex-col gap-4 rounded-[1.5rem] bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"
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
                              Qty {item.quantity} | Rs {item.price}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm font-semibold text-[#9d245a]">
                          Rs {Number(item.price) * Number(item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => navigate(`/orders/${order.id}/success`)}
                      className="rounded-[1.3rem] bg-[#9d245a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#861d4c]"
                    >
                      Track This Order
                    </button>
                    <div className="rounded-[1.3rem] border border-[#e5bfd0] bg-[#fff7fa] px-5 py-3 text-sm font-semibold text-[#9d245a]">
                      {["packed", "shipped", "delivered", "cancelled"].includes(
                        order.order_status,
                      )
                        ? "Cancellation locked"
                        : "You can cancel this order until packing starts"}
                    </div>
                  </div>
                </article>
              ))
            )}
          </main>
        </section>
      </div>
    </div>
  );
}
