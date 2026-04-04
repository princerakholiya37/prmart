import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaHeart, FaShoppingBag, FaTrashAlt } from "react-icons/fa";
import { getWishlistItems, saveWishlistItems } from "../utils/wishlist";

export default function Wishlist() {
  const navigate = useNavigate();
  const [wishlistItems, setWishlistItems] = useState([]);

  useEffect(() => {
    const storedUser = sessionStorage.getItem("prideUser");

    if (!storedUser) {
      navigate("/");
      return;
    }

    setWishlistItems(getWishlistItems());
  }, [navigate]);

  const removeFromWishlist = (productId) => {
    const updatedWishlist = wishlistItems.filter((item) => item.id !== productId);
    setWishlistItems(updatedWishlist);
    saveWishlistItems(updatedWishlist);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#ffe6ee_0%,#fff7fa_45%,#ffffff_100%)] px-4 py-5 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-[2rem] bg-gradient-to-r from-[#7a143d] via-[#9d245a] to-[#c94f82] p-5 text-white shadow-[0_24px_70px_rgba(157,36,90,0.22)] sm:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-rose-100">
                Wishlist
              </p>
              <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                Your saved favorite products
              </h1>
            </div>

            <button
              type="button"
              onClick={() => navigate("/products")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#9d245a] transition hover:bg-rose-50"
            >
              <FaArrowLeft />
              Back to Products
            </button>
          </div>
        </header>

        <main className="mt-6">
          {wishlistItems.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-[#e6bfd0] bg-white p-10 text-center shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fff1f6] text-[#9d245a]">
                <FaHeart className="text-2xl" />
              </div>
              <h2 className="mt-5 text-2xl font-semibold text-slate-900">
                Your wishlist is empty
              </h2>
              <p className="mt-3 text-sm text-slate-500">
                Tap the heart icon on products to save them here for later.
              </p>
              <button
                type="button"
                onClick={() => navigate("/products")}
                className="mt-5 rounded-2xl bg-[#9d245a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#861d4c]"
              >
                Explore Products
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {wishlistItems.map((product) => (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-[2rem] border border-[#f4dbe5] bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]"
                >
                  <div className="relative h-56 bg-slate-100">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product.id)}
                      className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#9d245a] shadow transition hover:bg-white"
                    >
                      <FaTrashAlt />
                    </button>
                  </div>

                  <div className="p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                      {product.category}
                    </p>
                    <h2 className="mt-2 text-lg font-semibold text-slate-900">
                      {product.name}
                    </h2>
                    <p className="mt-3 text-2xl font-semibold text-[#9d245a]">
                      Rs {product.price}
                    </p>
                    <p className="mt-2 text-sm text-slate-500">{product.stock}</p>

                    <div className="mt-5 flex gap-3">
                      <button
                        type="button"
                        onClick={() => navigate(`/products/${product.id}`)}
                        className="inline-flex flex-1 items-center justify-center rounded-[1.3rem] bg-[#9d245a] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#861d4c]"
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate("/cart")}
                        className="inline-flex items-center justify-center rounded-[1.3rem] border border-[#e5bfd0] bg-[#fff7fa] px-4 py-3 text-[#9d245a] transition hover:bg-[#fff0f5]"
                      >
                        <FaShoppingBag />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
