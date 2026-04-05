import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaFilter,
  FaHeart,
  FaSearch,
  FaStar,
  FaTags,
} from "react-icons/fa";
import { getWishlistItems, toggleWishlistItem } from "../utils/wishlist";
import { fetchProducts } from "../services/products";

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-low-high", label: "Price: Low to High" },
  { value: "price-high-low", label: "Price: High to Low" },
  { value: "rating-high-low", label: "Rating" },
  { value: "name-a-z", label: "Name: A to Z" },
];

export default function Products() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [priceLimit, setPriceLimit] = useState(2000);
  const [sortBy, setSortBy] = useState("featured");
  const [wishlistItems, setWishlistItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const maxAvailablePrice = useMemo(() => {
    if (!products.length) {
      return 2000;
    }

    return Math.max(...products.map((product) => Number(product.price)), 2000);
  }, [products]);

  useEffect(() => {
    setPriceLimit(maxAvailablePrice);
  }, [maxAvailablePrice]);

  useEffect(() => {
    const loadProducts = async () => {
      const storedUser = sessionStorage.getItem("prideUser");

      if (!storedUser) {
        navigate("/");
        return;
      }

      try {
        setWishlistItems(getWishlistItems());
        const productList = await fetchProducts();
        setProducts(productList);
      } catch (error) {
        console.error("Failed to load products", error);
        setErrorMessage("Unable to load products right now.");
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [navigate]);

  const handleWishlistToggle = (product) => {
    const result = toggleWishlistItem(product);
    setWishlistItems(result.items);
  };

  const wishlistCount = wishlistItems.length;

  const categories = useMemo(
    () => ["All", ...new Set(products.map((product) => product.category))],
    [products],
  );

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesSearch =
        !normalizedSearch ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.category.toLowerCase().includes(normalizedSearch) ||
        product.tag.toLowerCase().includes(normalizedSearch);

      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      const matchesPrice = product.price <= priceLimit;

      return matchesSearch && matchesCategory && matchesPrice;
    });

    const sorted = [...filtered];

    switch (sortBy) {
      case "price-low-high":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-high-low":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating-high-low":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "name-a-z":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }

    return sorted;
  }, [priceLimit, products, search, selectedCategory, sortBy]);

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("All");
    setPriceLimit(maxAvailablePrice);
    setSortBy("featured");
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#ffe6ee_0%,#fff7fa_45%,#ffffff_100%)] text-slate-900">
      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <header className="rounded-[2rem] bg-gradient-to-r from-[#7a143d] via-[#9d245a] to-[#c94f82] p-5 text-white shadow-[0_24px_70px_rgba(157,36,90,0.22)] sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-rose-100">
                Product Gallery
              </p>
              <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                All products in one clean, filterable page.
              </h1>
              <p className="mt-3 text-sm text-rose-50/90 sm:text-base">
                Search products, filter by category, adjust max price, and sort
                results instantly on mobile and desktop.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate("/user")}
                className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#9d245a] transition hover:bg-rose-50"
              >
                Back to Home
              </button>
              <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-sm">
                Showing {filteredProducts.length} of {products.length} items
              </div>
              <button
                type="button"
                onClick={() => navigate("/wishlist")}
                className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                Wishlist ({wishlistCount})
              </button>
            </div>
          </div>
        </header>

        <section className="mt-6 grid gap-6 lg:grid-cols-[300px_1fr]">
          <aside className="h-fit rounded-[2rem] border border-[#f3d3df] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ffe5ef] text-[#9d245a]">
                <FaFilter />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#9d245a]">
                  Filters
                </p>
                <h2 className="mt-1 text-xl font-semibold">Refine products</h2>
              </div>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Search
                </label>
                <div className="relative">
                  <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search by name, tag, category"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#9d245a]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Category
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                        selectedCategory === category
                          ? "bg-[#9d245a] text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-4">
                  <label className="text-sm font-semibold text-slate-700">
                    Max Price
                  </label>
                  <span className="text-sm font-semibold text-[#9d245a]">
                    Rs {priceLimit}
                  </span>
                </div>
                <input
                  type="range"
                  min="200"
                  max={maxAvailablePrice}
                  step="100"
                  value={priceLimit}
                  onChange={(event) => setPriceLimit(Number(event.target.value))}
                  className="w-full accent-[#9d245a]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="w-full rounded-2xl border border-[#e8bfd0] bg-[#fff5f8] px-4 py-3 text-sm font-semibold text-[#9d245a] transition hover:bg-[#ffeaf2]"
              >
                Reset Filters
              </button>
            </div>
          </aside>

          <div className="space-y-5">
            {errorMessage && (
              <div className="rounded-[1.6rem] border border-[#f0c2d4] bg-[#fff5f8] px-5 py-4 text-sm font-medium text-[#9d245a]">
                {errorMessage}
              </div>
            )}

            {loading ? (
              <div className="rounded-[2rem] border border-[#f4dbe5] bg-white p-10 text-center shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
                <h3 className="text-2xl font-semibold text-slate-900">
                  Loading products...
                </h3>
                <p className="mt-3 text-sm text-slate-500">
                  Fetching the latest catalog from the database.
                </p>
              </div>
            ) : (
              <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-[2rem] border border-[#f4dbe5] bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)] transition hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(157,36,90,0.15)]"
                >
                  <div className="relative h-56 overflow-hidden bg-slate-100">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#9d245a] shadow">
                      {product.tag}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleWishlistToggle(product)}
                      className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#9d245a] shadow transition hover:bg-white"
                    >
                      <FaHeart
                        className={
                          wishlistItems.some((item) => item.id === product.id)
                            ? "fill-[#9d245a] text-[#9d245a]"
                            : "text-[#9d245a]"
                        }
                      />
                    </button>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">
                          {product.category}
                        </p>
                        <h3 className="mt-2 text-lg font-semibold text-slate-900">
                          {product.name}
                        </h3>
                      </div>
                      <div className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-600">
                        <FaStar className="text-xs" />
                        {product.rating}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-2xl font-semibold text-[#9d245a]">
                          Rs {product.price}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {product.stock}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#fff1f6] px-3 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#9d245a]">
                        <FaTags className="inline-block" /> Deal
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/products/${product.id}`)}
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-[1.3rem] bg-[#9d245a] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#861d4c]"
                    >
                      View Details
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="rounded-[2rem] border border-dashed border-[#e6bfd0] bg-white p-10 text-center shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
                <h3 className="text-2xl font-semibold text-slate-900">
                  No products found
                </h3>
                <p className="mt-3 text-sm text-slate-500">
                  Try changing the search text, category, or price range.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 rounded-2xl bg-[#9d245a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#861d4c]"
                >
                  Clear Filters
                </button>
              </div>
            )}
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
