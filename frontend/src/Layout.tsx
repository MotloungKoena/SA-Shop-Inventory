import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import "./Dashboard.css";
import { useEffect } from "react";

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const shopName = localStorage.getItem("shopName") || "My Shop";
  const role = localStorage.getItem("role") || "Owner";

  useEffect(() => {
    // If a cashier tries to go to dashboard or inventory, kick them to POS
    if (role === "Cashier" && (location.pathname === "/dashboard" || location.pathname === "/inventory")) {
      navigate("/pos");
    }
  }, [role, location.pathname, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("shopName");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    navigate("/login");
  };

  const getNavClass = (path: string) => {
    return location.pathname === path ? "nav-item active" : "nav-item";
  };

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>{shopName}</h2>
          <p>{role} Account</p>
        </div>
        <nav className="sidebar-nav">
          
          {/* ONLY SHOW THESE IF OWNER */}
          {role === "Owner" && (
            <>
              <Link to="/dashboard" className={getNavClass("/dashboard")}>
                📊 Dashboard
              </Link>
              <Link to="/inventory" className={getNavClass("/inventory")}>
                📦 Inventory
              </Link>
            </>
          )}

          {/* BOTH OWNER AND CASHIER CAN SEE THIS */}
          <Link to="/pos" className={getNavClass("/pos")}>
            🛒 Point of Sale
          </Link>

          <a href="#" className="nav-item">👥 Customers</a>
          <a href="#" className="nav-item">⚙️ Settings</a>
        </nav>
        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}