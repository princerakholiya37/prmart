import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaIdBadge, FaMapMarkerAlt, FaSave, FaUserCircle } from "react-icons/fa";
import { fetchUserProfile, updateUserProfile } from "../services/users";

const initialForm = {
  name: "",
  email: "",
  mobile: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
};

export default function Profile() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      const storedUser = sessionStorage.getItem("prideUser");

      if (!storedUser) {
        navigate("/");
        return;
      }

      try {
        const parsedUser = JSON.parse(storedUser);
        const profile = await fetchUserProfile(parsedUser.email);
        setFormData({
          name: profile.name || "",
          email: profile.email || "",
          mobile: profile.mobile || "",
          address: profile.address || "",
          city: profile.city || "",
          state: profile.state || "",
          postalCode: profile.postalCode || "",
        });
      } catch (error) {
        console.error("Failed to load profile", error);
        setMessage(error.message || "Unable to load profile right now.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      const updatedUser = await updateUserProfile(formData);

      const storedUser = sessionStorage.getItem("prideUser");
      const parsedUser = storedUser ? JSON.parse(storedUser) : {};

      sessionStorage.setItem(
        "prideUser",
        JSON.stringify({
          ...parsedUser,
          name: updatedUser.name,
          email: updatedUser.email,
          mobile: updatedUser.mobile,
        }),
      );

      setFormData({
        name: updatedUser.name || "",
        email: updatedUser.email || "",
        mobile: updatedUser.mobile || "",
        address: updatedUser.address || "",
        city: updatedUser.city || "",
        state: updatedUser.state || "",
        postalCode: updatedUser.postalCode || "",
      });
      setMessage("Profile updated successfully.");
    } catch (error) {
      setMessage(error.message || "Unable to update profile right now.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-[radial-gradient(circle_at_top,#ffe6ee_0%,#fff7fa_45%,#ffffff_100%)]">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#ffe7ef_0%,#fff8fb_42%,#fff_100%)] px-4 py-5 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-[2rem] bg-gradient-to-r from-[#7a143d] via-[#9d245a] to-[#c94f82] p-5 text-white shadow-[0_24px_70px_rgba(157,36,90,0.22)] sm:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-rose-100">
                My Profile
              </p>
              <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                View and update your full profile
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

        <main className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <aside className="rounded-[2rem] border border-[#f3d3df] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <div className="flex items-center gap-4">
              <div className="grid h-16 w-16 place-items-center rounded-3xl bg-[#fff1f6] text-[#9d245a]">
                <FaUserCircle className="text-4xl" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9d245a]">
                  Account Card
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">
                  {formData.name || "PRide User"}
                </h2>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="rounded-[1.4rem] bg-slate-50 p-4">
                <div className="flex items-center gap-3 text-[#9d245a]">
                  <FaIdBadge />
                  <p className="text-sm font-semibold">Primary Contact</p>
                </div>
                <p className="mt-3 text-sm text-slate-700">{formData.email}</p>
                <p className="mt-1 text-sm text-slate-700">{formData.mobile}</p>
              </div>

              <div className="rounded-[1.4rem] bg-[#fff5f8] p-4">
                <div className="flex items-center gap-3 text-[#9d245a]">
                  <FaMapMarkerAlt />
                  <p className="text-sm font-semibold">Saved Address</p>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-700">
                  {formData.address
                    ? `${formData.address}, ${formData.city}, ${formData.state} - ${formData.postalCode}`
                    : "No address saved yet"}
                </p>
              </div>
            </div>
          </aside>

          <section className="rounded-[2rem] border border-[#f3d3df] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
              Edit Profile
            </p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-900">
              Keep your details up to date
            </h2>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <input name="name" value={formData.name} onChange={handleChange} placeholder="Full name" className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
                <input name="mobile" value={formData.mobile} onChange={handleChange} placeholder="Mobile number" className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
                <input name="email" value={formData.email} readOnly className="sm:col-span-2 rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500 outline-none" />
                <textarea name="address" value={formData.address} onChange={handleChange} rows="4" placeholder="Full address" className="sm:col-span-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
                <input name="city" value={formData.city} onChange={handleChange} placeholder="City" className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
                <input name="state" value={formData.state} onChange={handleChange} placeholder="State" className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
                <input name="postalCode" value={formData.postalCode} onChange={handleChange} placeholder="Postal code" className="sm:col-span-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#9d245a]" />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[1.4rem] bg-[#9d245a] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#861d4c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FaSave />
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </form>

            {message && (
              <p className="mt-4 text-sm font-medium text-[#9d245a]">{message}</p>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
