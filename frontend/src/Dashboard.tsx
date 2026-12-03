import { useState, useEffect } from 'react';
import './Dashboard.css';

interface DashboardStats {
  todaysSales: number;
  totalProducts: number;
  lowStockCount: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch('http://localhost:5142/api/dashboard/stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Failed to fetch stats", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <div style={{ padding: '2rem' }}>Loading analytics...</div>;
  if (!stats) return <div style={{ padding: '2rem' }}>Failed to load data.</div>;

  return (
    <>
      <header className="topbar">
        <h1>Dashboard Overview</h1>
        <div className="user-profile">👤 Owner</div>
      </header>

      <div className="dashboard-widgets">
        {/* Widget 1: Sales */}
        <div className="widget-card">
          <h3>Today's Sales</h3>
          <p className="widget-value">R {stats.todaysSales.toFixed(2)}</p>
          <span className={`widget-trend ${stats.todaysSales > 0 ? 'positive' : ''}`}>
            {stats.todaysSales > 0 ? 'Sales are coming in!' : 'No sales yet today'}
          </span>
        </div>

        {/* Widget 2: Products */}
        <div className="widget-card">
          <h3>Total Products</h3>
          <p className="widget-value">{stats.totalProducts}</p>
          <span className="widget-trend">
            {stats.totalProducts > 0 ? 'Items in your catalog' : 'Add your first product'}
          </span>
        </div>

        {/* Widget 3: Low Stock */}
        <div className="widget-card alert-card">
          <h3>Low Stock Alerts</h3>
          <p className="widget-value" style={{ color: stats.lowStockCount > 0 ? '#ef4444' : '#10b981' }}>
            {stats.lowStockCount}
          </p>
          <span className={`widget-trend ${stats.lowStockCount > 0 ? 'negative' : 'positive'}`}>
            {stats.lowStockCount > 0 
              ? 'Items need restocking immediately' 
              : 'All items are well stocked'}
          </span>
        </div>
      </div>

      <div className="recent-activity">
        <h2>Recent Activity</h2>
        <div className="empty-state">
          <p>Analytics are live. Check the Inventory or POS tabs to make changes.</p>
          <button className="primary-btn" onClick={() => window.location.href = '/pos'}>
            Go to Point of Sale
          </button>
        </div>
      </div>
    </>
  );
}