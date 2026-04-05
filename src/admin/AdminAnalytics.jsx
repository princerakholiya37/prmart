import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBoxOpen,
  FaChartLine,
  FaClipboardCheck,
  FaCoins,
  FaLayerGroup,
  FaUsers,
} from "react-icons/fa";
import AdminLayout from "./AdminLayout";
import { fetchCustomers } from "../services/customers";
import { fetchAllOrders } from "../services/orders";
import { fetchProducts } from "../services/products";

export default function AdminAnalytics() {
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const loadAnalytics = async () => {
      const storedUser = sessionStorage.getItem("prideUser");

      if (!storedUser) {
        navigate("/");
        return;
      }

      try {
        const parsedUser = JSON.parse(storedUser);

        if (parsedUser?.role !== "admin") {
          navigate("/");
          return;
        }

        setAdminUser(parsedUser);

        const [productList, orderList, customerList] = await Promise.all([
          fetchProducts(),
          fetchAllOrders(),
          fetchCustomers(),
        ]);

        setProducts(productList);
        setOrders(orderList);
        setCustomers(customerList);
      } catch (error) {
        console.error("Failed to load analytics", error);
        setErrorMessage(error.message || "Unable to load analytics right now.");
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, [navigate]);

  const analytics = useMemo(() => {
    const totalRevenue = orders.reduce(
      (total, order) => total + Number(order.amount || 0),
      0,
    );
    const averageOrderValue = orders.length
      ? Math.round(totalRevenue / orders.length)
      : 0;
    const deliveredOrders = orders.filter(
      (order) => order.order_status === "delivered",
    ).length;
    const pendingOrders = orders.filter((order) =>
      ["confirmed", "packed", "shipped"].includes(order.order_status),
    ).length;
    const lowStockProducts = products.filter(
      (product) => product.stock === "Low Stock",
    ).length;
    const inStockProducts = products.filter(
      (product) => product.stock === "In Stock",
    ).length;

    const statusBreakdown = [
      "confirmed",
      "packed",
      "shipped",
      "delivered",
      "cancelled",
    ].map((status) => ({
      status,
      count: orders.filter((order) => order.order_status === status).length,
    }));

    const categoryMap = products.reduce((accumulator, product) => {
      const currentCategory = accumulator[product.category] || {
        count: 0,
        value: 0,
      };

      currentCategory.count += 1;
      currentCategory.value += Number(product.price || 0);
      accumulator[product.category] = currentCategory;
      return accumulator;
    }, {});

    const categoryInsights = Object.entries(categoryMap)
      .map(([category, value]) => ({
        category,
        count: value.count,
        value: value.value,
      }))
      .sort((left, right) => right.count - left.count);

    const topCustomers = [...customers]
      .sort((left, right) => right.total_spent - left.total_spent)
      .slice(0, 5);

    return {
      totalRevenue,
      averageOrderValue,
      deliveredOrders,
      pendingOrders,
      lowStockProducts,
      inStockProducts,
      statusBreakdown,
      categoryInsights,
      topCustomers,
    };
  }, [customers, orders, products]);

  const handleLogout = () => {
    sessionStorage.removeItem("prideUser");
    navigate("/");
  };

  if (!adminUser || loading) {
    return null;
  }

  const statCards = [
    {
      label: "Revenue",
      value: `Rs ${analytics.totalRevenue}`,
      note: "Total paid order value",
      icon: FaCoins,
      color: "bg-[#fff1f6] text-[#9d245a]",
    },
    {
      label: "Average Order",
      value: `Rs ${analytics.averageOrderValue}`,
      note: "Order value performance",
      icon: FaChartLine,
      color: "bg-[#eef8ff] text-[#116a9f]",
    },
    {
      label: "Delivered",
      value: analytics.deliveredOrders,
      note: "Completed customer orders",
      icon: FaClipboardCheck,
      color: "bg-[#eefbf3] text-[#1d8f4e]",
    },
    {
      label: "Customers",
      value: customers.length,
      note: "Registered user accounts",
      icon: FaUsers,
      color: "bg-[#fff7e9] text-[#b97812]",
    },
  ];

  return (
    <AdminLayout
      adminName={adminUser.name || "Admin"}
      adminEmail={adminUser.email || "admin@gmail.com"}
      onLogout={handleLogout}
    >
      <div className="space-y-6">
        <header className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
                Business Analytics
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">
                Store performance with product, order, and customer insights
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-500 sm:text-base">
                Use this page to understand what is selling, where customer value is growing, and which operational areas need attention.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.6rem] bg-[#fff5f8] p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-[#9d245a]">
                  Pending pipeline
                </p>
                <p className="mt-3 text-2xl font-semibold text-slate-900">
                  {analytics.pendingOrders}
                </p>
              </div>
              <div className="rounded-[1.6rem] bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                  Low stock alerts
                </p>
                <p className="mt-3 text-2xl font-semibold text-slate-900">
                  {analytics.lowStockProducts}
                </p>
              </div>
            </div>
          </div>
        </header>

        {errorMessage ? (
          <div className="rounded-[2rem] border border-[#f0c2d4] bg-white p-8 text-center shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            {errorMessage}
          </div>
        ) : (
          <>
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {statCards.map((card) => {
                const Icon = card.icon;

                return (
                  <article
                    key={card.label}
                    className="rounded-[1.8rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                          {card.label}
                        </p>
                        <p className="mt-3 text-3xl font-semibold text-slate-900">
                          {card.value}
                        </p>
                        <p className="mt-2 text-sm text-slate-500">{card.note}</p>
                      </div>
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.color}`}
                      >
                        <Icon />
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
              <article className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef8ff] text-[#116a9f]">
                    <FaChartLine />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                      Order Status Mix
                    </p>
                    <h3 className="mt-1 text-2xl font-semibold text-slate-900">
                      Fulfilment movement
                    </h3>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {analytics.statusBreakdown.map((statusItem) => {
                    const width = orders.length
                      ? (statusItem.count / orders.length) * 100
                      : 0;

                    return (
                      <div key={statusItem.status}>
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-semibold capitalize text-slate-800">
                            {statusItem.status}
                          </span>
                          <span className="text-slate-500">
                            {statusItem.count} orders
                          </span>
                        </div>
                        <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#7a143d] to-[#c94f82]"
                            style={{ width: `${width}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>

              <article className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff1f6] text-[#9d245a]">
                    <FaLayerGroup />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                      Category Insights
                    </p>
                    <h3 className="mt-1 text-2xl font-semibold text-slate-900">
                      Product spread by category
                    </h3>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {analytics.categoryInsights.map((categoryItem) => {
                    const width = products.length
                      ? (categoryItem.count / products.length) * 100
                      : 0;

                    return (
                      <div key={categoryItem.category}>
                        <div className="flex items-center justify-between gap-4 text-sm">
                          <span className="font-semibold text-slate-800">
                            {categoryItem.category}
                          </span>
                          <span className="text-slate-500">
                            {categoryItem.count} items | Rs {categoryItem.value}
                          </span>
                        </div>
                        <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#9d245a] to-[#f18cb5]"
                            style={{ width: `${width}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            </section>

            <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
              <article className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eefbf3] text-[#1d8f4e]">
                    <FaUsers />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                      Top Customers
                    </p>
                    <h3 className="mt-1 text-2xl font-semibold text-slate-900">
                      Highest value buyers
                    </h3>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {analytics.topCustomers.map((customer) => (
                    <div
                      key={customer.id}
                      className="rounded-[1.5rem] border border-slate-100 bg-slate-50 p-4"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-base font-semibold text-slate-900">
                            {customer.name}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {customer.email}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-slate-500">Spent</p>
                          <p className="mt-1 text-lg font-semibold text-[#9d245a]">
                            Rs {customer.total_spent}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-sm text-slate-500">
                        <span>{customer.orders_count} orders</span>
                        <span>{customer.total_items} items bought</span>
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              <article className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff7e9] text-[#b97812]">
                    <FaBoxOpen />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                      Inventory Health
                    </p>
                    <h3 className="mt-1 text-2xl font-semibold text-slate-900">
                      Stock confidence snapshot
                    </h3>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[1.5rem] bg-[#fff5f8] p-4">
                    <p className="text-sm text-slate-500">In Stock</p>
                    <p className="mt-2 text-3xl font-semibold text-slate-900">
                      {analytics.inStockProducts}
                    </p>
                  </div>
                  <div className="rounded-[1.5rem] bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Low Stock</p>
                    <p className="mt-2 text-3xl font-semibold text-slate-900">
                      {analytics.lowStockProducts}
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-[1.6rem] bg-[linear-gradient(135deg,#fffafc_0%,#fff1f6_52%,#fff8ef_100%)] p-5">
                  <p className="text-sm font-semibold text-[#9d245a]">
                    Performance readout
                  </p>
                  <div className="mt-4 space-y-3 text-sm text-slate-600">
                    <div className="rounded-[1.2rem] bg-white/85 px-4 py-3">
                      Product coverage spans {analytics.categoryInsights.length} categories.
                    </div>
                    <div className="rounded-[1.2rem] bg-white/85 px-4 py-3">
                      {analytics.deliveredOrders} delivered orders show fulfilment progress.
                    </div>
                    <div className="rounded-[1.2rem] bg-white/85 px-4 py-3">
                      Average order value is currently Rs {analytics.averageOrderValue}.
                    </div>
                  </div>
                </div>
              </article>
            </section>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
