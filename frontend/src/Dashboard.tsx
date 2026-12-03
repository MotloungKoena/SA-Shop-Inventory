import "./Dashboard.css";

export default function Dashboard() {
  return (
    <>
      <header className="topbar">
        <h1>Dashboard Overview</h1>
        <div className="user-profile">👤 Owner</div>
      </header>

      <div className="dashboard-widgets">
        <div className="widget-card">
          <h3>Today's Sales</h3>
          <p className="widget-value">R 0.00</p>
          <span className="widget-trend positive">No sales yet today</span>
        </div>

        <div className="widget-card">
          <h3>Total Products</h3>
          <p className="widget-value">0</p>
          <span className="widget-trend">Add your first product</span>
        </div>

        <div className="widget-card alert-card">
          <h3>Low Stock Alerts</h3>
          <p className="widget-value">0</p>
          <span className="widget-trend negative">All items are well stocked</span>
        </div>
      </div>

      <div className="recent-activity">
        <h2>Recent Activity</h2>
        <div className="empty-state">
          <p>No recent activity to show.</p>
          <button className="primary-btn">Go to Point of Sale</button>
        </div>
      </div>
    </>
  );
}