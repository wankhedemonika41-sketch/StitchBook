
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';

const API = 'http://localhost:5000/api';

function StaffDashboard() {
  const token = localStorage.getItem('stitchbookToken');

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  useEffect(() => {
    if (!token) {
      window.location.href = '/login';
      return;
    }

    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await axios.get(`${API}/orders`, config);

      const orderData =
        response.data.orders ||
        response.data.data?.orders ||
        response.data.data ||
        [];

      setOrders(Array.isArray(orderData) ? orderData : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load your assigned orders.'
      );
    } finally {
      setLoading(false);
    }
  };

  const getCount = (status) => {
    return orders.filter((order) => order.status === status).length;
  };

  const formatDate = (date) => {
    if (!date) return 'Not specified';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusStyle = (status) => {
    const styles = {
      Received: 'bg-blue-50 text-blue-700',
      Cutting: 'bg-amber-50 text-amber-700',
      Stitching: 'bg-purple-50 text-purple-700',
      Ready: 'bg-green-50 text-green-700',
      Delivered: 'bg-gray-100 text-gray-700',
    };

    return styles[status] || 'bg-gray-100 text-gray-700';
  };

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#292426] md:flex">
      <Sidebar role="staff" />

      <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-10">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-[#96646D]">
              STAFF WORKSPACE
            </p>

            <h1 className="font-serif text-3xl text-[#642D3A] sm:text-4xl">
              My Dashboard
            </h1>

            <p className="mt-2 text-sm text-[#887B7B]">
              View your assigned orders and track your daily work.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="border border-[#E7D3CE] bg-white px-5 py-3 text-sm font-medium text-[#642D3A] transition hover:bg-[#F2E7E5] disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="border border-[#E7D3CE] bg-white p-5">
            <p className="text-sm text-[#887B7B]">
              Total Assigned Orders
            </p>

            <h2 className="mt-3 font-serif text-3xl text-[#642D3A]">
              {loading ? '—' : orders.length}
            </h2>

            <p className="mt-2 text-xs text-[#98888A]">
              Orders assigned to you
            </p>
          </div>

          <div className="border border-[#E7D3CE] bg-white p-5">
            <p className="text-sm text-[#887B7B]">
              In Progress
            </p>

            <h2 className="mt-3 font-serif text-3xl text-amber-700">
              {loading
                ? '—'
                : getCount('Received') +
                  getCount('Cutting') +
                  getCount('Stitching')}
            </h2>

            <p className="mt-2 text-xs text-[#98888A]">
              Orders currently being worked on
            </p>
          </div>

          <div className="border border-[#E7D3CE] bg-white p-5">
            <p className="text-sm text-[#887B7B]">
              Ready for Delivery
            </p>

            <h2 className="mt-3 font-serif text-3xl text-green-700">
              {loading ? '—' : getCount('Ready')}
            </h2>

            <p className="mt-2 text-xs text-[#98888A]">
              Completed stitching
            </p>
          </div>

          <div className="border border-[#E7D3CE] bg-white p-5">
            <p className="text-sm text-[#887B7B]">
              Delivered Orders
            </p>

            <h2 className="mt-3 font-serif text-3xl text-[#642D3A]">
              {loading ? '—' : getCount('Delivered')}
            </h2>

            <p className="mt-2 text-xs text-[#98888A]">
              Orders completed
            </p>
          </div>
        </div>

        {/* Order Progress */}
        <section className="mb-8 border border-[#E7D3CE] bg-white p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="font-serif text-xl text-[#642D3A]">
              Order Progress
            </h2>

            <p className="mt-1 text-xs text-[#98888A]">
              Your assigned orders at each stage
            </p>
          </div>

          <div className="space-y-5">
            {[
              { label: 'Received', color: 'bg-blue-600' },
              { label: 'Cutting', color: 'bg-amber-500' },
              { label: 'Stitching', color: 'bg-purple-600' },
              { label: 'Ready', color: 'bg-green-600' },
              { label: 'Delivered', color: 'bg-gray-500' },
            ].map((stage) => {
              const count = getCount(stage.label);
              const percentage =
                orders.length > 0
                  ? (count / orders.length) * 100
                  : 0;

              return (
                <div key={stage.label}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-medium text-[#51484A]">
                      {stage.label}
                    </span>

                    <span className="text-[#887B7B]">
                      {loading ? '—' : count}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-[#F0E6E1]">
                    <div
                      className={`h-full rounded-full transition-all ${stage.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Orders */}
        <section className="border border-[#E7D3CE] bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-[#E7D3CE] px-5 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-xl text-[#642D3A]">
                Recent Assigned Orders
              </h2>

              <p className="mt-1 text-xs text-[#98888A]">
                Your latest assigned work
              </p>
            </div>

            <Link
              to="/staff/orders"
              className="text-sm font-semibold text-[#642D3A] transition hover:underline"
            >
              View All Orders
            </Link>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-[#887B7B]">
              Loading your orders...
            </div>
          ) : error ? (
            <div className="py-12 text-center text-sm text-[#887B7B]">
              Unable to display orders.
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <h3 className="font-serif text-xl text-[#642D3A]">
                No orders assigned yet
              </h3>

              <p className="mt-2 text-sm text-[#887B7B]">
                Your assigned orders will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead className="bg-[#F8F4EF]">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-[#887B7B]">
                    <th className="px-5 py-4">Order Code</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Garment</th>
                    <th className="px-5 py-4">Delivery Date</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0E6E1]">
                  {recentOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="transition hover:bg-[#FCF9F6]"
                    >
                      <td className="px-5 py-4 text-sm font-medium text-[#642D3A]">
                        {order.orderCode}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#75696A]">
                        {order.customer?.name || 'Customer'}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#75696A]">
                        {order.garmentType}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#75696A]">
                        {formatDate(order.deliveryDate)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex px-3 py-1 text-xs font-medium ${getStatusStyle(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Quick Action */}
        <div className="mt-6 flex flex-col justify-between gap-4 border border-[#E7D3CE] bg-[#F2E7E5] p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-serif text-lg text-[#642D3A]">
              Manage Your Orders
            </h3>

            <p className="mt-1 text-sm text-[#75696A]">
              Open your assigned orders and update their progress.
            </p>
          </div>

          <Link
            to="/staff/orders"
            className="inline-flex justify-center bg-[#642D3A] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#4E202D]"
          >
            Go to My Orders
          </Link>
        </div>

      </main>
    </div>
  );
}

export default StaffDashboard;
