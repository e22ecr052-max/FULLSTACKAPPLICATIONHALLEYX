import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Package, 
  Users, 
  ShoppingBag, 
  DollarSign,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';

interface DashboardStats {
  totalProducts: number;
  totalCustomers: number;
  totalOrders: number;
  totalRevenue: number;
  ordersByStatus: Record<string, number>;
  recentOrders: Array<{
    id: number;
    order_number: string;
    status: string;
    total_amount: number;
    created_at: string;
    first_name: string;
    last_name: string;
  }>;
  lowStockProducts: Array<{
    id: number;
    name: string;
    stock_quantity: number;
    price: number;
  }>;
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = React.useState<DashboardStats | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch('/api/admin/dashboard', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('auth-storage') ? JSON.parse(localStorage.getItem('auth-storage')!).state.token : ''}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-10 text-gray-500">
        Loading or no data available.
      </div>
    );
  }

  const statCards = [
    {
      name: 'Total Products',
      value: stats.totalProducts,
      icon: Package,
      color: 'bg-blue-500',
      href: '/admin/products'
    },
    {
      name: 'Total Customers',
      value: stats.totalCustomers,
      icon: Users,
      color: 'bg-green-500',
      href: '/admin/customers'
    },
    {
      name: 'Total Orders',
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: 'bg-purple-500',
      href: '/admin/orders'
    },
    {
      name: 'Total Revenue',
      value: `$${typeof stats.totalRevenue === 'number' ? stats.totalRevenue.toFixed(2) : '0.00'}`,
      icon: DollarSign,
      color: 'bg-yellow-500',
      href: '/admin/orders'
    }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="bg-white rounded-lg shadow p-6 mb-6 flex flex-col items-center">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of your ecommerce platform</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card) => (
          <div key={card.name} className="bg-white rounded-lg shadow flex flex-col items-center justify-center py-8">
            <div className={`p-3 rounded-full ${card.color} mb-3`}>
              <card.icon className="h-7 w-7 text-white" />
            </div>
            <div className="text-xl font-bold">{card.value}</div>
            <div className="text-base text-gray-500 mt-1">{card.name}</div>
          </div>
        ))}
      </div>

      {/* Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="bg-white rounded-lg shadow p-6 flex flex-col h-full">
          <h2 className="text-lg font-bold mb-4 text-center">Recent Orders</h2>
          <div className="flex-grow">
            {stats.recentOrders.length > 0 ? (
              <div className="space-y-4">
                {stats.recentOrders.slice(0, 5).map((order) => (
                  <div key={order.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {order.order_number}
                      </p>
                      <p className="text-sm text-gray-500">
                        {order.first_name} {order.last_name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        ${typeof order.total_amount === 'number' ? order.total_amount.toFixed(2) : '0.00'}
                      </p>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                        order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No recent orders</p>
            )}
          </div>
          <div className="mt-4 text-center">
            <Link
              to="/admin/orders"
              className="text-sm text-primary-600 hover:text-primary-500"
            >
              View all orders →
            </Link>
          </div>
        </div>
        {/* Low Stock Products */}
        <div className="bg-white rounded-lg shadow p-6 flex flex-col h-full">
          <h2 className="text-lg font-bold mb-4 text-center">Low Stock Products</h2>
          <div className="flex-grow">
            {stats.lowStockProducts.length > 0 ? (
              <div className="space-y-4">
                {stats.lowStockProducts.slice(0, 5).map((product) => (
                  <div key={product.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{product.name}</p>
                      <p className="text-sm text-gray-500">
                        ${typeof product.price === 'number' ? product.price.toFixed(2) : '0.00'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-medium ${
                        product.stock_quantity === 0 ? 'text-red-600' : 'text-yellow-600'
                      }`}>
                        {product.stock_quantity} in stock
                      </p>
                      {product.stock_quantity === 0 && (
                        <AlertTriangle className="h-4 w-4 text-red-500 mt-1" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">All products have sufficient stock</p>
            )}
          </div>
          <div className="mt-4 text-center">
            <Link
              to="/admin/products"
              className="text-sm text-primary-600 hover:text-primary-500"
            >
              Manage products →
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6 mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-6 text-center">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/admin/products/new"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
          >
            <Package className="h-5 w-5 text-primary-600 mr-3" />
            <span className="text-sm font-medium text-gray-900">Add New Product</span>
          </Link>
          <Link
            to="/admin/customers"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
          >
            <Users className="h-5 w-5 text-primary-600 mr-3" />
            <span className="text-sm font-medium text-gray-900">Manage Customers</span>
          </Link>
          <Link
            to="/admin/settings"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
          >
            <TrendingUp className="h-5 w-5 text-primary-600 mr-3" />
            <span className="text-sm font-medium text-gray-900">Portal Settings</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;