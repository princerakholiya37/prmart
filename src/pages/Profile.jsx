import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: "", mobile: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const syncSession = (user) => {
    const stored = sessionStorage.getItem("prideUser");
    if (!stored) return;
    try {
      const current = JSON.parse(stored);
      sessionStorage.setItem("prideUser", JSON.stringify({ ...current, ...user }));
    } catch (err) {
      console.error("Could not sync session profile", err);
    }
  };

  useEffect(() => {
    const stored = sessionStorage.getItem("prideUser");
    if (!stored) {
      navigate("/");
      return;
    }

    const currentUser = JSON.parse(stored);
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.REACT_APP_API_URL}/api/auth/profile?email=${encodeURIComponent(currentUser.email)}`,
        );
        const data = await res.json();
        if (data.success && data.user) {
          setProfile(data.user);
          setForm({ name: data.user.name || "", mobile: data.user.mobile || "" });
        } else {
          setProfile(null);
        }
      } catch (err) {
        console.error("Profile load failed", err);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [navigate]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!profile) return;

    const name = form.name.trim();
    const mobile = form.mobile.trim();
    if (!name || !mobile) {
      setMessage("Name and mobile are required.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/auth/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: profile.email, name, mobile }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        setProfile(data.user);
        setForm({ name: data.user.name || "", mobile: data.user.mobile || "" });
        syncSession(data.user);
        setMessage("Profile updated successfully.");
      } else {
        setMessage(data.message || "Unable to update profile.");
      }
    } catch (err) {
      console.error(err);
      setMessage("Update failed. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
        <div className="rounded-3xl bg-white p-8 shadow-xl text-center">
          <p className="text-sm font-medium text-slate-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 pb-24">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-wider text-indigo-600 font-semibold">Your profile</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Edit account details</h1>
            <p className="mt-2 text-sm text-slate-600">Update your name and mobile number here. Email is read-only.</p>
          </div>
          <button
            onClick={() => navigate("/user")}
            className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow transition hover:bg-slate-100"
          >
            Back to home
          </button>
        </div>

        <div className="mt-8 rounded-[2rem] bg-white p-6 shadow-2xl border border-slate-200">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-indigo-50 p-5">
              <p className="text-xs uppercase tracking-wide text-indigo-500 font-semibold">Name</p>
              <p className="mt-3 text-lg font-semibold text-slate-900">{profile?.name || "-"}</p>
            </div>
            <div className="rounded-3xl bg-indigo-50 p-5">
              <p className="text-xs uppercase tracking-wide text-indigo-500 font-semibold">Email</p>
              <p className="mt-3 text-lg font-semibold text-slate-900">{profile?.email || "-"}</p>
            </div>
            <div className="rounded-3xl bg-indigo-50 p-5">
              <p className="text-xs uppercase tracking-wide text-indigo-500 font-semibold">Mobile</p>
              <p className="mt-3 text-lg font-semibold text-slate-900">{profile?.mobile || "-"}</p>
            </div>
            <div className="rounded-3xl bg-indigo-50 p-5">
              <p className="text-xs uppercase tracking-wide text-indigo-500 font-semibold">Role</p>
              <p className="mt-3 text-lg font-semibold text-slate-900">{profile?.role || "user"}</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="mt-8 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Name</span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Mobile</span>
                <input
                  type="text"
                  value={form.mobile}
                  onChange={(e) => handleChange("mobile", e.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </label>
            </div>

            <div className="space-y-3">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Email (read-only)</span>
                <input
                  type="email"
                  value={profile?.email || ""}
                  readOnly
                  className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500 outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={saving}
                className={`w-full rounded-3xl px-4 py-3 text-sm font-semibold text-white transition ${saving ? "bg-slate-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700"}`}
              >
                {saving ? "Saving changes..." : "Save changes"}
              </button>
              {message && <p className="text-sm text-emerald-600">{message}</p>}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
