import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaShoppingBag, FaTrashAlt } from "react-icons/fa";
import { getCartItems, saveCartItems } from "../utils/cart";
export default function Cart() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const storedUser = sessionStorage.getItem("prideUser");

    if (!storedUser) {
      navigate("/");
      return;
    }

    setCartItems(getCartItems());
  }, [navigate]);

  const totalAmount = useMemo(
    () =>
      cartItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
      ),
    [cartItems],
  );

  const updateQuantity = (id, nextQuantity) => {
    const updatedCart = cartItems
      .map((item) =>
        item.id === id ? { ...item, quantity: Math.max(1, nextQuantity) } : item,
      );
    setCartItems(updatedCart);
    saveCartItems(updatedCart);
  };

  const removeItem = (id) => {
    const updatedCart = cartItems.filter((item) => item.id !== id);
    setCartItems(updatedCart);
    saveCartItems(updatedCart);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#ffe6ee_0%,#fff7fa_45%,#ffffff_100%)] px-4 py-5 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-[2rem] bg-gradient-to-r from-[#7a143d] via-[#9d245a] to-[#c94f82] p-5 text-white shadow-[0_24px_70px_rgba(157,36,90,0.22)] sm:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-rose-100">
                Shopping Cart
              </p>
              <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                Your selected products
              </h1>
            </div>
            <button
              type="button"
              onClick={() => navigate("/products")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#9d245a] transition hover:bg-rose-50"
            >
              <FaArrowLeft />
              Continue Shopping
            </button>
          </div>
        </header>

        <main className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <section className="space-y-4">
            {cartItems.length === 0 ? (
              <div className="rounded-[2rem] border border-dashed border-[#e6bfd0] bg-white p-10 text-center shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fff1f6] text-[#9d245a]">
                  <FaShoppingBag className="text-2xl" />
                </div>
                <h2 className="mt-5 text-2xl font-semibold text-slate-900">
                  Your cart is empty
                </h2>
                <p className="mt-3 text-sm text-slate-500">
                  Add products from the details page and they will appear here.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/products")}
                  className="mt-5 rounded-2xl bg-[#9d245a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#861d4c]"
                >
                  Browse Products
                </button>
              </div>
            ) : (
              cartItems.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 rounded-[2rem] border border-[#f4dbe5] bg-white p-4 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:flex-row"
                >
                  <div className="h-40 w-full overflow-hidden rounded-[1.5rem] bg-slate-100 sm:w-44">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                          {item.category}
                        </p>
                        <h2 className="mt-2 text-xl font-semibold text-slate-900">
                          {item.name}
                        </h2>
                        <p className="mt-2 text-sm text-slate-500">{item.stock}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="inline-flex items-center gap-2 self-start rounded-xl bg-[#fff1f6] px-4 py-2 text-sm font-semibold text-[#9d245a] transition hover:bg-[#ffe4ee]"
                      >
                        <FaTrashAlt />
                        Remove
                      </button>
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="h-10 w-10 rounded-full bg-slate-100 text-lg font-semibold text-slate-700"
                        >
                          -
                        </button>
                        <span className="min-w-8 text-center text-sm font-semibold text-slate-800">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="h-10 w-10 rounded-full bg-slate-100 text-lg font-semibold text-slate-700"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-sm text-slate-500">Subtotal</p>
                        <p className="text-2xl font-semibold text-[#9d245a]">
                          Rs {item.price * item.quantity}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              ))
            )}
          </section>

          <aside className="h-fit rounded-[2rem] border border-[#f4dbe5] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
              Summary
            </p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-900">
              Order overview
            </h2>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>Total items</span>
                <span>{cartItems.reduce((total, item) => total + item.quantity, 0)}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>Delivery</span>
                <span>Free</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-base font-semibold text-slate-900">
                <span>Total</span>
                <span>Rs {totalAmount}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate("/checkout")}
              disabled={!cartItems.length}
              className="mt-6 w-full rounded-[1.4rem] bg-[#9d245a] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#861d4c]"
            >
              Proceed to Checkout
            </button>
          </aside>
        </main>
      </div>
    </div>
  );
}
