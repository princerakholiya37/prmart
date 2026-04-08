import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import AdminLayout from "./AdminLayout";

export default function AdminShell() {
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = sessionStorage.getItem("prideUser");

    if (!storedUser) {
      navigate("/", { replace: true });
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);

      if (parsedUser?.role !== "admin") {
        navigate("/", { replace: true });
        return;
      }

      setAdminUser(parsedUser);
    } catch (error) {
      console.error("Failed to restore admin session", error);
      sessionStorage.removeItem("prideUser");
      navigate("/", { replace: true });
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem("prideUser");
    navigate("/", { replace: true });
  };

  if (!adminUser || loading) {
    return null;
  }

  return (
    <AdminLayout
      adminName={adminUser.name || "Admin"}
      adminEmail={adminUser.email || "admin@gmail.com"}
      onLogout={handleLogout}
    >
      <Outlet context={{ adminUser, onLogout: handleLogout }} />
    </AdminLayout>
  );
}
