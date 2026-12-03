import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import "./Dashboard.css";

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const shopName = localStorage.getItem("shopName") || "My Shop";

  const handleLogout = () => {
    localStorage.removeItem("shopName");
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
          <p>Inventory System</p>
        </div>
        <nav className="sidebar-nav">
          <Link to="/dashboard" className={getNavClass("/dashboard")}>
            📊 Dashboard
          </Link>
          <Link to="/pos" className={getNavClass("/pos")}>
            🛒 Point of Sale
          </Link>
          <Link to="/inventory" className={getNavClass("/inventory")}>
            📦 Inventory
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