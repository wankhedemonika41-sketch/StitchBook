import { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';

import API from '../../config/api';

const BACKEND_URL = API.replace(/\/api\/?$/, '');

const stages = [
  'Received',
  'Cutting',
  'Stitching',
  'Ready',
  'Delivered',
];

const nextStage = {
  Received: 'Cutting',
  Cutting: 'Stitching',
  Stitching: 'Ready',
  Ready: 'Delivered',
};

function StaffOrders() {
  const token = sessionStorage.getItem('stitchbookToken');

  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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

      const data =
        response.data.orders ||
        response.data.data?.orders ||
        response.data.data ||
        [];

      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load assigned orders.'
      );
    } finally {
      setLoading(false);
    }
  };

  const updateStage = async (order) => {
    const newStage = nextStage[order.status];

    if (!newStage) return;

    try {
      setUpdatingId(order._id);
      setError('');
      setSuccess('');

      await axios.patch(
        `${API}/orders/${order._id}/stage`,
        { stage: newStage },
        config
      );

      setOrders((previousOrders) =>
        previousOrders.map((item) =>
          item._id === order._id
            ? { ...item, status: newStage }
            : item
        )
      );

      setSuccess(`Order ${order.orderCode} moved to ${newStage}.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update the order stage.'
      );
    } finally {
      setUpdatingId(null);
    }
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

  // Get the correct image URL for local or Cloudinary images
  const getFabricImageUrl = (imageUrl) => {
    if (!imageUrl) return '';

    if (
      imageUrl.startsWith('http://') ||
      imageUrl.startsWith('https://')
    ) {
      return imageUrl;
    }

    return `${BACKEND_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  };

  const filteredOrders = orders.filter((order) => {
    const customerName = order.customer?.name || '';
    const orderCode = order.orderCode || '';

    const matchesSearch =
      customerName.toLowerCase().includes(search.toLowerCase()) ||
      orderCode.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'All' || order.status === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#292426] md:flex">
      <Sidebar role="staff" />

      <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-10">

        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-[#96646D]">
            STAFF WORKSPACE
          </p>

          <h1 className="font-serif text-3xl text-[#642D3A] sm:text-4xl">
            My Orders
          </h1>

          <p className="mt-2 text-sm text-[#887B7B]">
            View your assigned orders, fabric details and update their progress.
          </p>
        </div>

        {/* Notifications */}
        {error && (
          <div className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Summary */}
        <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {stages.map((stage) => (
            <div
              key={stage}
              className="border border-[#E7D3CE] bg-white p-5"
            >
              <p className="text-sm text-[#887B7B]">{stage}</p>

              <h2 className="mt-3 font-serif text-3xl text-[#642D3A]">
                {loading
                  ? '—'
                  : orders.filter((order) => order.status === stage).length}
              </h2>
            </div>
          ))}
        </div>

        {/* Search and Filter */}
        <section className="mb-6 border border-[#E7D3CE] bg-white p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold text-[#75696A]">
                SEARCH ORDERS
              </label>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer or order code..."
                className="w-full border border-[#E7D3CE] bg-[#FBF9F6] px-4 py-3 text-sm outline-none focus:border-[#96646D]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#75696A]">
                FILTER BY STAGE
              </label>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full border border-[#E7D3CE] bg-[#FBF9F6] px-4 py-3 text-sm outline-none focus:border-[#96646D]"
              >
                <option value="All">All Orders</option>

                {stages.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Orders Table */}
        <section className="border border-[#E7D3CE] bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-[#E7D3CE] px-5 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-xl text-[#642D3A]">
                Assigned Orders
              </h2>

              <p className="mt-1 text-xs text-[#98888A]">
                {filteredOrders.length} orders found
              </p>
            </div>

            <button
              onClick={fetchOrders}
              disabled={loading}
              className="border border-[#E7D3CE] px-5 py-2.5 text-sm text-[#642D3A] transition hover:bg-[#F8F4EF] disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>

          {loading ? (
            <div className="py-14 text-center text-sm text-[#887B7B]">
              Loading assigned orders...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <h3 className="font-serif text-xl text-[#642D3A]">
                No orders found
              </h3>

              <p className="mt-2 text-sm text-[#887B7B]">
                Try changing your search or filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1150px] text-left">
                <thead className="bg-[#F8F4EF]">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-[#887B7B]">
                    <th className="px-5 py-4">Order Code</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Garment</th>
                    <th className="px-5 py-4">Fabric Details</th>
                    <th className="px-5 py-4">Delivery Date</th>
                    <th className="px-5 py-4">Current Stage</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0E6E1]">
                  {filteredOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="transition hover:bg-[#FCF9F6]"
                    >
                      <td className="px-5 py-5 text-sm font-medium text-[#642D3A]">
                        {order.orderCode}
                      </td>

                      <td className="px-5 py-5 text-sm text-[#75696A]">
                        {order.customer?.name || 'Customer'}
                      </td>

                      <td className="px-5 py-5 text-sm text-[#75696A]">
                        {order.garmentType}
                      </td>

                      {/* Fabric Name and Photo */}
                      <td className="px-5 py-5">
                        <div className="flex min-w-[180px] flex-col gap-2">
                          <p className="text-sm font-medium text-[#642D3A]">
                            {order.fabricName?.trim() || 'Not added yet'}
                          </p>

                          {order.fabricImageUrl ? (
                            <a
                              href={getFabricImageUrl(order.fabricImageUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block"
                            >
                              <img
                                src={getFabricImageUrl(order.fabricImageUrl)}
                                alt={order.fabricName || 'Fabric'}
                                className="h-24 w-28 border border-[#E7D3CE] object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />

                              <span className="mt-1 block text-xs text-[#96646D]">
                                View fabric photo
                              </span>
                            </a>
                          ) : (
                            <span className="text-xs text-[#98888A]">
                              No fabric photo uploaded
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-5 text-sm text-[#75696A]">
                        {formatDate(order.deliveryDate)}
                      </td>

                      <td className="px-5 py-5">
                        <span
                          className={`inline-flex px-3 py-1 text-xs font-medium ${getStatusStyle(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        {order.status === 'Delivered' ? (
                          <span className="text-xs font-medium text-green-700">
                            Completed
                          </span>
                        ) : (
                          <button
                            onClick={() => updateStage(order)}
                            disabled={updatingId === order._id}
                            className="whitespace-nowrap bg-[#642D3A] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#4E202D] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {updatingId === order._id
                              ? 'Updating...'
                              : `Move to ${nextStage[order.status]}`}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </main>
    </div>
  );
}

export default StaffOrders;
