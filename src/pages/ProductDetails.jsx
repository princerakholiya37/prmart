import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaHeart, FaShoppingBag, FaStar, FaTruck } from "react-icons/fa";
import { addItemToCart, getCartItems } from "../utils/cart";
import { fetchProducts } from "../services/products";
import { getWishlistItems, toggleWishlistItem } from "../utils/wishlist";

export default function ProductDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [message, setMessage] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const loadProductDetails = async () => {
      const storedUser = sessionStorage.getItem("prideUser");

      if (!storedUser) {
        navigate("/");
        return;
      }

      try {
        const cartItems = getCartItems();
        setCartCount(cartItems.reduce((total, item) => total + item.quantity, 0));
        const wishlistItems = getWishlistItems();
        setWishlistCount(wishlistItems.length);
        const productList = await fetchProducts();
        setProducts(productList);
      } catch (error) {
        console.error("Failed to load product details", error);
        setErrorMessage("Unable to load product details right now.");
      } finally {
        setLoading(false);
      }
    };

    loadProductDetails();
  }, [navigate]);

  const product = useMemo(
    () => products.find((item) => String(item.id) === id),
    [id, products],
  );

  useEffect(() => {
    if (!loading && !product) {
      navigate("/products");
    }
  }, [loading, navigate, product]);

  useEffect(() => {
    if (!product) {
      return;
    }

    const wishlistItems = getWishlistItems();
    setIsWishlisted(wishlistItems.some((item) => item.id === product.id));
  }, [product]);

  const handleWishlistToggle = () => {
    const result = toggleWishlistItem(product);
    setIsWishlisted(result.isWishlisted);
    setWishlistCount(result.items.length);
    setMessage(
      result.isWishlisted
        ? "Product added to wishlist successfully."
        : "Product removed from wishlist.",
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-[radial-gradient(circle_at_top,#ffe6ee_0%,#fff8fb_46%,#ffffff_100%)] px-4 text-slate-900">
        <div className="rounded-[2rem] border border-[#f4dbe5] bg-white p-8 text-center shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          <h2 className="text-2xl font-semibold">Loading product...</h2>
          <p className="mt-3 text-sm text-slate-500">
            Fetching details from the database.
          </p>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="min-h-screen grid place-items-center bg-[radial-gradient(circle_at_top,#ffe6ee_0%,#fff8fb_46%,#ffffff_100%)] px-4 text-slate-900">
        <div className="rounded-[2rem] border border-[#f0c2d4] bg-white p-8 text-center shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          <h2 className="text-2xl font-semibold">Unable to load product</h2>
          <p className="mt-3 text-sm text-slate-500">{errorMessage}</p>
          <button
            type="button"
            onClick={() => navigate("/products")}
            className="mt-5 rounded-2xl bg-[#9d245a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#861d4c]"
          >
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  const handleAddToCart = () => {
    const updatedCart = addItemToCart(product);
    setCartCount(updatedCart.reduce((total, item) => total + item.quantity, 0));
    setMessage("Product added to cart successfully.");
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#ffe6ee_0%,#fff8fb_46%,#ffffff_100%)] px-4 py-5 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-[2rem] bg-gradient-to-r from-[#7a143d] via-[#9d245a] to-[#c94f82] p-5 text-white shadow-[0_24px_70px_rgba(157,36,90,0.22)] sm:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-rose-100">
                Product Details
              </p>
              <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                {product.name}
              </h1>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate("/products")}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#9d245a] transition hover:bg-rose-50"
              >
                <FaArrowLeft />
                Back to Products
              </button>
              <button
                type="button"
                onClick={() => navigate("/cart")}
                className="rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                Cart ({cartCount})
              </button>
              <button
                type="button"
                onClick={() => navigate("/wishlist")}
                className="rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                Wishlist ({wishlistCount})
              </button>
            </div>
          </div>
        </header>

        <main className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="overflow-hidden rounded-[2rem] border border-[#f4dbe5] bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            <div className="bg-[linear-gradient(180deg,#fff7fa_0%,#fff1f6_100%)] p-4 sm:p-6">
              <img
                src={product.image}
                alt={product.name}
                className="max-h-[520px] w-full rounded-[1.5rem] object-contain"
              />
            </div>

            <div className="border-t border-[#f4dbe5] bg-[linear-gradient(135deg,#fffafc_0%,#fff1f6_52%,#fff8ef_100%)] p-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-white/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#9d245a] shadow-sm">
                  {product.category}
                </span>
                <span className="rounded-full bg-white/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-slate-600 shadow-sm">
                  {product.tag}
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {product.highlights.slice(0, 3).map((item) => (
                  <div
                    key={item}
                    className="rounded-[1.2rem] border border-white/80 bg-white/80 px-4 py-3 text-sm font-medium text-slate-600 shadow-sm backdrop-blur"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-[2rem] border border-[#f4dbe5] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#fff1f6] px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#9d245a]">
                {product.category}
              </span>
              <span className="rounded-full bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-600">
                <FaStar className="mr-1 inline-block text-xs" />
                {product.rating}
              </span>
              <span className="rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">
                {product.tag}
              </span>
            </div>

            <h2 className="mt-5 text-3xl font-semibold text-slate-900">
              Rs {product.price}
            </h2>
            <p className="mt-2 text-sm font-medium text-slate-500">
              {product.stock}
            </p>

            <p className="mt-5 text-sm leading-7 text-slate-600">
              {product.description}
            </p>

            <div className="mt-6 rounded-[1.6rem] bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">
                Product highlights
              </p>
              <div className="mt-4 space-y-3">
                {product.highlights.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 text-sm text-slate-600"
                  >
                    <span className="h-2 w-2 rounded-full bg-[#9d245a]" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-[1.6rem] bg-[#fff5f8] p-4 text-[#7a143d]">
              <div className="flex items-center gap-3 text-sm font-semibold">
                <FaTruck />
                Delivery in 2-4 business days
              </div>
              <p className="mt-2 text-sm leading-6 text-[#8a3357]">
                Secure packaging and reliable doorstep delivery for all orders.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleWishlistToggle}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-[1.4rem] px-5 py-4 text-sm font-semibold transition ${
                  isWishlisted
                    ? "bg-[#fff1f6] text-[#9d245a] hover:bg-[#ffe4ee]"
                    : "border border-[#e5bfd0] bg-[#fff7fa] text-[#9d245a] hover:bg-[#fff0f5]"
                }`}
              >
                <FaHeart />
                {isWishlisted ? "Saved in Wishlist" : "Add to Wishlist"}
              </button>
              <button
                type="button"
                onClick={handleAddToCart}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-[1.4rem] bg-[#9d245a] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#861d4c]"
              >
                <FaShoppingBag />
                Add to Cart
              </button>
              <button
                type="button"
                onClick={() => navigate("/cart")}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-[1.4rem] border border-[#e5bfd0] bg-[#fff7fa] px-5 py-4 text-sm font-semibold text-[#9d245a] transition hover:bg-[#fff0f5]"
              >
                Go to Cart
              </button>
            </div>

            {message && (
              <p className="mt-4 text-sm font-medium text-green-600">{message}</p>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
