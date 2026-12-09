
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';

const API = 'http://localhost:5000/api';

function OwnerDashboard() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const user = JSON.parse(localStorage.getItem('stitchbookUser') || '{}');

  useEffect(() => {
    const fetchDashboard = async () => {
      const token = localStorage.getItem('stitchbookToken');

      if (!token) {
        navigate('/login');
        return;
      }

      try {
        const config = {
          headers: { Authorization: `Bearer ${token}` }
        };

        const [customerResponse, orderResponse] = await Promise.all([
          axios.get(`${API}/customers`, config),
          axios.get(`${API}/orders`, config)
        ]);

        const customerData = customerResponse.data;
        const orderData = orderResponse.data;

        setCustomers(
          Array.isArray(customerData)
            ? customerData
            : customerData.customers || customerData.data?.customers || []
        );

        setOrders(
          Array.isArray(orderData)
            ? orderData
            : orderData.orders || orderData.data?.orders || []
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load dashboard data. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  const activeOrders = orders.filter(
    order => order.status !== 'Delivered'
  );

  const deliveredOrders = orders.length - activeOrders.length;

  const formatDate = date => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const stats = [
    {
      title: 'Total Customers',
      value: customers.length,
      description: 'Registered customers'
    },
    {
      title: 'Total Orders',
      value: orders.length,
      description: 'All recorded orders'
    },
    {
      title: 'Active Orders',
      value: activeOrders.length,
      description: 'Orders in progress'
    },
    {
      title: 'Delivered Orders',
      value: deliveredOrders,
      description: 'Successfully delivered'
    }
  ];

  const quickActions = [
    {
      number: '01',
      title: 'Add a customer',
      description: 'Register a new customer profile',
      path: '/owner/customers'
    },
    {
      number: '02',
      title: 'Record measurements',
      description: "Save a customer's measurements",
      path: '/owner/measurements'
    },
    {
      number: '03',
      title: 'Create an order',
      description: 'Start a new tailoring order',
      path: '/owner/orders'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#292426] md:flex">

      <Sidebar role="owner" />

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-5 md:p-8 lg:p-10">

        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="text-[10px] font-bold tracking-[1.6px] text-[#A18B8B]">
              YOUR WORKSPACE
            </p>

            <h1 className="mt-2 font-serif text-3xl font-semibold text-[#642D3A] md:text-4xl">
              Dashboard
            </h1>

            <p className="mt-2 text-sm text-[#887c7c]">
              Here's what's happening in your tailoring business.
            </p>
          </div>

          <span className="rounded-lg border border-[#eadfda] bg-[#fffdfb] px-4 py-3 text-xs text-[#6e6263]">
            {new Date().toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            })}
          </span>

        </header>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (

          <div className="rounded-xl border border-[#eadfda] bg-[#fffdfb] p-10 text-center text-sm text-[#887c7c]">
            Loading your dashboard...
          </div>

        ) : (

          <>

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              {stats.map(stat => (
                <div
                  key={stat.title}
                  className="rounded-xl border border-[#eadfda] bg-[#fffdfb] p-5 transition hover:border-[#d9b8b5]"
                >
                  <p className="text-sm text-[#887c7c]">
                    {stat.title}
                  </p>

                  <h2 className="mt-3 font-serif text-3xl font-semibold text-[#642D3A]">
                    {stat.value}
                  </h2>

                  <p className="mt-2 text-xs text-[#A18B8B]">
                    {stat.description}
                  </p>
                </div>
              ))}

            </section>

            {/* Dashboard Content */}
            <section className="mt-7 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">

              {/* Recent Orders */}
              <div className="min-w-0 rounded-xl border border-[#eadfda] bg-[#fffdfb] p-5 md:p-7">

                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

                  <div>
                    <p className="text-[10px] font-bold tracking-[1.5px] text-[#A18B8B]">
                      LATEST ACTIVITY
                    </p>

                    <h2 className="mt-1 font-serif text-2xl font-semibold text-[#642D3A]">
                      Recent Orders
                    </h2>
                  </div>

                  <span className="rounded-full bg-[#f2e7e5] px-3 py-2 text-xs font-medium text-[#642D3A]">
                    {orders.length} orders
                  </span>

                </div>

                {orders.length === 0 ? (

                  <div className="rounded-lg bg-[#F8F4EF] px-5 py-12 text-center">

                    <h3 className="font-serif text-xl font-semibold text-[#642D3A]">
                      No orders yet
                    </h3>

                    <p className="mt-2 text-sm text-[#887c7c]">
                      Your orders will appear here once created.
                    </p>

                    <Link
                      to="/owner/orders"
                      className="mt-5 inline-block rounded-lg bg-[#642D3A] px-5 py-3 text-sm text-white transition hover:bg-[#51232e]"
                    >
                      Create an order
                    </Link>

                  </div>

                ) : (

                  <div className="overflow-x-auto">

                    <table className="w-full min-w-[650px] text-left">

                      <thead>
                        <tr className="border-b border-[#eee5e1] text-[10px] font-bold uppercase tracking-wider text-[#A18B8B]">
                          <th className="px-3 py-4">Order</th>
                          <th className="px-3 py-4">Customer</th>
                          <th className="px-3 py-4">Garment</th>
                          <th className="px-3 py-4">Delivery</th>
                          <th className="px-3 py-4">Stage</th>
                        </tr>
                      </thead>

                      <tbody>

                        {[...orders].slice(0, 6).map(order => (

                          <tr
                            key={order._id}
                            className="border-b border-[#f0e9e5] last:border-0 hover:bg-[#faf6f2]"
                          >
                            <td className="px-3 py-4 text-sm font-semibold text-[#642D3A]">
                              {order.orderCode || '—'}
                            </td>

                            <td className="px-3 py-4 text-sm text-[#51484a]">
                              {order.customer?.name || '—'}
                            </td>

                            <td className="px-3 py-4 text-sm text-[#51484a]">
                              {order.garmentType || '—'}
                            </td>

                            <td className="px-3 py-4 text-sm text-[#51484a]">
                              {formatDate(order.deliveryDate)}
                            </td>

                            <td className="px-3 py-4">
                              <span className="inline-block rounded-full bg-[#f2e7e5] px-3 py-1.5 text-xs font-medium text-[#642D3A]">
                                {order.status || 'Received'}
                              </span>
                            </td>

                          </tr>

                        ))}

                      </tbody>

                    </table>

                  </div>

                )}

              </div>

              {/* Quick Actions */}
              <aside className="rounded-xl border border-[#eadfda] bg-[#fffdfb] p-5 md:p-6">

                <p className="text-[10px] font-bold tracking-[1.5px] text-[#A18B8B]">
                  GET STARTED
                </p>

                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#642D3A]">
                  Quick Actions
                </h2>

                <p className="mt-2 text-sm leading-6 text-[#887c7c]">
                  Keep your tailoring workflow moving.
                </p>

                <div className="mt-6 space-y-2">

                  {quickActions.map(action => (

                    <Link
                      key={action.number}
                      to={action.path}
                      className="flex gap-4 rounded-lg border border-transparent p-3 transition hover:border-[#eadfda] hover:bg-[#F8F4EF]"
                    >

                      <span className="pt-1 text-xs font-semibold text-[#B58A8B]">
                        {action.number}
                      </span>

                      <div>
                        <p className="text-sm font-semibold text-[#642D3A]">
                          {action.title}
                        </p>

                        <p className="mt-1 text-xs leading-5 text-[#98888a]">
                          {action.description}
                        </p>
                      </div>

                    </Link>

                  ))}

                </div>

              </aside>

            </section>

          </>

        )}

      </main>
    </div>
  );
}

export default OwnerDashboard;
