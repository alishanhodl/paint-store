import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import { DashboardSummary } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Package,
  Paintbrush,
  ShoppingCart,
  Receipt,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const Dashboard = () => {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await dashboardAPI.getSummary();
      setData(response.data);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-error">
        <AlertTriangle size={48} />
        <p>{error}</p>
        <button onClick={fetchDashboardData}>Retry</button>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Brands',
      value: data?.total_brands || 0,
      icon: Paintbrush,
      color: '#3b82f6',
    },
    {
      title: 'Paint Items',
      value: data?.total_paint_items || 0,
      icon: Package,
      color: '#10b981',
    },
    {
      title: 'Accessories',
      value: data?.total_accessories || 0,
      icon: ShoppingCart,
      color: '#f59e0b',
    },
    {
      title: 'Total Bills',
      value: data?.total_bills || 0,
      icon: Receipt,
      color: '#8b5cf6',
    },
    {
      title: 'Total Revenue',
      value: `₹${parseFloat(data?.total_revenue || '0').toLocaleString()}`,
      icon: TrendingUp,
      color: '#10b981',
    },
  ];

  const lowStockItems = [...(data?.low_stock_paints || []), ...(data?.low_stock_accessories || [])];

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of your paint store</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        {statCards.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: `${stat.color}20` }}>
              <stat.icon size={24} style={{ color: stat.color }} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{stat.value}</span>
              <span className="stat-title">{stat.title}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        {/* Stock by Brand Chart */}
        <div className="chart-card">
          <h3>Stock by Brand</h3>
          {data?.stock_by_brand && data.stock_by_brand.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.stock_by_brand}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="brand_name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total_buckets" fill="#3b82f6" name="Total Buckets" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">No brand data available</div>
          )}
        </div>

        {/* Stock by Bucket Size Chart */}
        <div className="chart-card">
          <h3>Stock by Bucket Size</h3>
          {data?.stock_by_bucket_size && data.stock_by_bucket_size.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data.stock_by_bucket_size}
                  dataKey="total_quantity"
                  nameKey="size_label"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {data.stock_by_bucket_size.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">No bucket size data available</div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="bottom-row">
        {/* Low Stock Alerts */}
        <div className="alert-card">
          <h3>
            <AlertTriangle size={20} />
            Low Stock Alerts
          </h3>
          {lowStockItems.length > 0 ? (
            <div className="alert-list">
              {lowStockItems.map((item, index) => (
                <div key={index} className="alert-item">
                  <span className="alert-name">{item.name}</span>
                  <span className="alert-type">{item.item_type}</span>
                  <span className="alert-qty">
                    {item.current_quantity} / {item.threshold}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-alerts">No low stock items</div>
          )}
        </div>

        {/* Recent Bills */}
        <div className="recent-card">
          <h3>
            <Receipt size={20} />
            Recent Bills
          </h3>
          {data?.recent_bills && data.recent_bills.length > 0 ? (
            <div className="recent-list">
              {data.recent_bills.map((bill, index) => (
                <div key={index} className="recent-item">
                  <div className="recent-info">
                    <span className="recent-number">{bill.bill_number}</span>
                    <span className="recent-customer">{bill.customer_name || 'Walk-in Customer'}</span>
                  </div>
                  <span className="recent-amount">₹{parseFloat(bill.final_amount).toLocaleString()}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-bills">No recent bills</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
