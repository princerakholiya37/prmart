import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaMapMarkedAlt, FaShieldAlt } from "react-icons/fa";
import { getCartItems, saveCartItems } from "../utils/cart";
import {
  createPaymentOrder,
  loadRazorpayScript,
  verifyPayment,
} from "../services/payments";

const initialForm = {
  fullName: "",
  email: "",
  mobile: "",
  address: "",
  landmark: "",
  city: "",
  state: "",
  postalCode: "",
};

export default function Checkout() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const storedUser = sessionStorage.getItem("prideUser");

    if (!storedUser) {
      navigate("/");
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    const items = getCartItems();

    if (!items.length) {
      navigate("/cart");
      return;
    }

    setCartItems(items);
    setFormData((current) => ({
      ...current,
      fullName: parsedUser.name || "",
      email: parsedUser.email || "",
      mobile: parsedUser.mobile || "",
    }));
  }, [navigate]);

  const totalAmount = useMemo(
    () =>
      cartItems.reduce(
        (total, item) => total + Number(item.price) * Number(item.quantity),
        0,
      ),
    [cartItems],
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleCheckout = async () => {
    const requiredFields = [
      "fullName",
      "email",
      "mobile",
      "address",
      "city",
      "state",
      "postalCode",
    ];

    const missingField = requiredFields.find(
      (field) => !String(formData[field] || "").trim(),
    );

    if (missingField) {
      setMessage("Please complete all required checkout details.");
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage("");
      await loadRazorpayScript();

      const orderResponse = await createPaymentOrder({
        amount: totalAmount,
        items: cartItems.map((item) => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
        })),
        customer: {
          name: formData.fullName,
          email: formData.email,
          contact: formData.mobile,
        },
      });

      const paymentObject = new window.Razorpay({
        key: orderResponse.keyId,
        amount: orderResponse.order.amount,
        currency: orderResponse.order.currency,
        name: "PRide",
        description: `Payment for ${cartItems.length} item(s)`,
        order_id: orderResponse.order.id,
        prefill: {
          name: formData.fullName,
          email: formData.email,
          contact: formData.mobile,
        },
        theme: {
          color: "#9d245a",
        },
        modal: {
          ondismiss: () => {
            setIsSubmitting(false);
            setMessage("Checkout was closed before payment completion.");
          },
        },
        handler: async (response) => {
          try {
            const verificationResponse = await verifyPayment({
              ...response,
              amount: totalAmount,
              items: cartItems.map((item) => ({
                id: item.id,
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                image: item.image,
                category: item.category,
              })),
              customer: {
                name: formData.fullName,
                email: formData.email,
                contact: formData.mobile,
              },
              shippingAddress: {
                address: formData.address,
                landmark: formData.landmark,
                city: formData.city,
                state: formData.state,
                postalCode: formData.postalCode,
              },
            });

            setCartItems([]);
            saveCartItems([]);
            navigate(`/orders/${verificationResponse.savedOrderId}/success`);
          } catch (error) {
            setMessage(error.message || "Payment verification failed.");
            setIsSubmitting(false);
          }
        },
      });

      paymentObject.on("payment.failed", (response) => {
        setIsSubmitting(false);
        setMessage(
          response.error?.description || "Payment failed. Please try again.",
        );
      });

      paymentObject.open();
    } catch (error) {
      setIsSubmitting(false);
      setMessage(error.message || "Unable to start checkout right now.");
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#ffe6ee_0%,#fff7fa_45%,#ffffff_100%)] px-4 py-5 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-[2rem] bg-gradient-to-r from-[#7a143d] via-[#9d245a] to-[#c94f82] p-5 text-white shadow-[0_24px_70px_rgba(157,36,90,0.22)] sm:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-rose-100">
                Checkout
              </p>
              <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                Confirm your details before payment
              </h1>
            </div>

            <button
              type="button"
              onClick={() => navigate("/cart")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#9d245a] transition hover:bg-rose-50"
            >
              <FaArrowLeft />
              Back to Cart
            </button>
          </div>
        </header>

        <main className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-[2rem] border border-[#f4dbe5] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff1f6] text-[#9d245a]">
                <FaMapMarkedAlt />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
                  Delivery Details
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">
                  Shipping information
                </h2>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <input name="fullName" value={formData.fullName} onChange={handleChange} placeholder="Full name" className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
              <input name="mobile" value={formData.mobile} onChange={handleChange} placeholder="Mobile number" className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
              <input name="email" value={formData.email} onChange={handleChange} placeholder="Email" className="sm:col-span-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
              <textarea name="address" value={formData.address} onChange={handleChange} rows="4" placeholder="Full address" className="sm:col-span-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
              <input name="landmark" value={formData.landmark} onChange={handleChange} placeholder="Landmark (optional)" className="sm:col-span-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
              <input name="city" value={formData.city} onChange={handleChange} placeholder="City" className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
              <input name="state" value={formData.state} onChange={handleChange} placeholder="State" className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
              <input name="postalCode" value={formData.postalCode} onChange={handleChange} placeholder="Postal code" className="sm:col-span-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
            </div>

            {message && (
              <p className="mt-4 text-sm font-medium text-[#9d245a]">{message}</p>
            )}
          </section>

          <aside className="h-fit rounded-[2rem] border border-[#f4dbe5] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
              Order Summary
            </p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-900">
              Ready for payment
            </h2>

            <div className="mt-6 space-y-3">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[1.4rem] bg-slate-50 p-4 text-sm text-slate-600"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-slate-900">{item.name}</span>
                    <span>Qty {item.quantity}</span>
                  </div>
                  <p className="mt-2 font-semibold text-[#9d245a]">
                    Rs {Number(item.price) * Number(item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-[1.6rem] bg-[#fff5f8] p-4 text-[#7a143d]">
              <div className="flex items-center gap-3 text-sm font-semibold">
                <FaShieldAlt />
                Secure Razorpay payment
              </div>
              <p className="mt-2 text-sm text-[#8a3357]">
                Your order will be confirmed only after successful payment.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-lg font-semibold text-slate-900">
              <span>Total</span>
              <span>Rs {totalAmount}</span>
            </div>

            <button
              type="button"
              disabled={isSubmitting || !cartItems.length}
              onClick={handleCheckout}
              className="mt-6 w-full rounded-[1.4rem] bg-[#9d245a] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#861d4c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Opening Payment..." : "Confirm & Pay"}
            </button>
          </aside>
        </main>
      </div>
    </div>
  );
}
