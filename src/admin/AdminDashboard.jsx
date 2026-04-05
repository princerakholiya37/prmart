import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBoxOpen,
  FaCartPlus,
  FaChartLine,
  FaClipboardList,
  FaExclamationTriangle,
  FaLayerGroup,
  FaUsers,
} from "react-icons/fa";
import AdminLayout from "./AdminLayout";
import { getCartItems } from "../utils/cart";
import { getWishlistItems } from "../utils/wishlist";
import { fetchProducts } from "../services/products";
import { fetchAllOrders } from "../services/orders";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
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
        setCartItems(getCartItems());
        setWishlistItems(getWishlistItems());
        const productList = await fetchProducts();
        const orderList = await fetchAllOrders();
        setProducts(productList);
        setOrders(orderList);
      } catch (error) {
        console.error("Failed to restore admin session", error);
        sessionStorage.removeItem("prideUser");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  const dashboardStats = useMemo(() => {
    const totalInventoryValue = products.reduce(
      (total, product) => total + Number(product.price),
      0,
    );
    const lowStockProducts = products.filter(
      (product) => product.stock === "Low Stock",
    );
    const categoryCount = new Set(products.map((product) => product.category)).size;
    const totalCartUnits = cartItems.reduce(
      (total, item) => total + item.quantity,
      0,
    );
    const totalRevenue = orders.reduce(
      (total, order) => total + Number(order.amount || 0),
      0,
    );

    return {
      totalProducts: products.length,
      totalInventoryValue,
      lowStockProducts,
      categoryCount,
      totalCartUnits,
      totalRevenue,
    };
  }, [cartItems, orders, products]);

  const handleLogout = () => {
    sessionStorage.removeItem("prideUser");
    navigate("/");
  };

  if (!adminUser || loading) {
    return null;
  }

  const statCards = [
    {
      label: "Total Products",
      value: dashboardStats.totalProducts,
      note: "Managed inventory items",
      icon: FaBoxOpen,
      color: "bg-[#fff1f6] text-[#9d245a]",
    },
    {
      label: "Categories",
      value: dashboardStats.categoryCount,
      note: "Category-wise organization",
      icon: FaLayerGroup,
      color: "bg-[#eef8ff] text-[#116a9f]",
    },
    {
      label: "Cart Activity",
      value: dashboardStats.totalCartUnits,
      note: "Units currently in cart",
      icon: FaCartPlus,
      color: "bg-[#eefbf3] text-[#1d8f4e]",
    },
    {
      label: "Orders",
      value: orders.length,
      note: "Paid orders recorded",
      icon: FaClipboardList,
      color: "bg-[#fff7e9] text-[#b97812]",
    },
  ];

  const categoryPerformance = [...new Set(products.map((product) => product.category))];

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
                Dashboard Overview
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">
                Welcome back, {adminUser.name || "Admin"}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-500 sm:text-base">
                This admin dashboard gives you a clean summary of product catalog,
                customer activity, wishlist interest, and quick business insights
                from the current app data.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.6rem] bg-[#fff5f8] p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-[#9d245a]">
                  Revenue collected
                </p>
                <p className="mt-3 text-2xl font-semibold text-slate-900">
                  Rs {dashboardStats.totalRevenue}
                </p>
              </div>
              <div className="rounded-[1.6rem] bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                  Stock alerts
                </p>
                <p className="mt-3 text-2xl font-semibold text-slate-900">
                  {dashboardStats.lowStockProducts.length}
                </p>
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <article key={card.label} className="rounded-[1.8rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">{card.label}</p>
                    <p className="mt-3 text-3xl font-semibold text-slate-900">{card.value}</p>
                    <p className="mt-2 text-sm text-slate-500">{card.note}</p>
                  </div>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.color}`}>
                    <Icon />
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <article className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">Product Snapshot</p>
                <h3 className="mt-2 text-2xl font-semibold text-slate-900">Catalog highlights</h3>
              </div>
              <div className="rounded-full bg-[#eefbf3] px-4 py-2 text-sm font-semibold text-[#1d8f4e]">Active inventory</div>
            </div>

            <div className="mt-6 space-y-4">
              {products.slice(0, 5).map((product) => (
                <div key={product.id} className="flex flex-col gap-4 rounded-[1.6rem] border border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 overflow-hidden rounded-2xl bg-white">
                      <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">{product.category}</p>
                      <h4 className="mt-1 text-lg font-semibold text-slate-900">{product.name}</h4>
                      <p className="mt-1 text-sm text-slate-500">{product.stock}</p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-sm text-slate-500">Price</p>
                    <p className="mt-1 text-xl font-semibold text-[#9d245a]">Rs {product.price}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <div className="space-y-6">
            <article className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff7e9] text-[#b97812]">
                  <FaExclamationTriangle />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Attention Needed</p>
                  <h3 className="mt-1 text-xl font-semibold text-slate-900">Low stock products</h3>
                </div>
              </div>
              <div className="mt-6 space-y-3">
                {dashboardStats.lowStockProducts.map((product) => (
                  <div key={product.id} className="rounded-[1.4rem] bg-[#fffaf2] p-4">
                    <p className="text-sm font-semibold text-slate-900">{product.name}</p>
                    <p className="mt-1 text-sm text-[#b97812]">{product.stock}</p>
                  </div>
                ))}
              </div>
            </article>

            <article className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef8ff] text-[#116a9f]">
                  <FaChartLine />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Category Insights</p>
                  <h3 className="mt-1 text-xl font-semibold text-slate-900">Performance by category</h3>
                </div>
              </div>
              <div className="mt-6 space-y-4">
                {categoryPerformance.map((category) => {
                  const categoryProducts = products.filter((product) => product.category === category);
                  const totalCategoryValue = categoryProducts.reduce((total, product) => total + Number(product.price), 0);
                  return (
                    <div key={category}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold text-slate-800">{category}</span>
                        <span className="text-slate-500">{categoryProducts.length} items | Rs {totalCategoryValue}</span>
                      </div>
                      <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-gradient-to-r from-[#7a143d] to-[#c94f82]" style={{ width: `${products.length ? (categoryProducts.length / products.length) * 100 : 0}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>

            <article className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eefbf3] text-[#1d8f4e]">
                  <FaUsers />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Customer Signals</p>
                  <h3 className="mt-1 text-xl font-semibold text-slate-900">Live engagement</h3>
                </div>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[1.5rem] bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Wishlist products</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{wishlistItems.length}</p>
                </div>
                <div className="rounded-[1.5rem] bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Cart units</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{dashboardStats.totalCartUnits}</p>
                </div>
              </div>
            </article>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
