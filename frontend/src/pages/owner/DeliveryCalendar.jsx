import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';

import API from '../../config/api';

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getOrderDateKey(dateValue) {
  if (!dateValue) return '';

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return '';

  return getDateKey(date);
}

function DeliveryCalendar() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const today = new Date();

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const [selectedDate, setSelectedDate] = useState(getDateKey(today));

  useEffect(() => {
    const fetchOrders = async () => {
      const token = sessionStorage.getItem('stitchbookToken');

      if (!token) {
        navigate('/login');
        return;
      }

      try {
        const response = await axios.get(`${API}/orders`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = response.data;

        setOrders(
          Array.isArray(data)
            ? data
            : data.orders || data.data?.orders || []
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load delivery calendar. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  const todayKey = getDateKey(today);

  const monthName = currentMonth.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric'
  });

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];

    for (let i = 0; i < firstDay; i++) {
      cells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(year, month, day));
    }

    return cells;
  }, [currentMonth]);

  const ordersByDate = useMemo(() => {
    const grouped = {};

    orders.forEach(order => {
      const dateKey = getOrderDateKey(order.deliveryDate);

      if (!dateKey) return;

      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }

      grouped[dateKey].push(order);
    });

    return grouped;
  }, [orders]);

  const selectedOrders = ordersByDate[selectedDate] || [];

  const getOrderType = order => {
    if (order.status === 'Delivered') {
      return 'delivered';
    }

    const deliveryKey = getOrderDateKey(order.deliveryDate);

    if (deliveryKey && deliveryKey < todayKey) {
      return 'overdue';
    }

    return 'upcoming';
  };

  const changeMonth = direction => {
    const nextMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + direction,
      1
    );

    setCurrentMonth(nextMonth);
    setSelectedDate(getDateKey(nextMonth));
  };

  const formatSelectedDate = dateKey => {
    if (!dateKey) return '';

    const [year, month, day] = dateKey.split('-').map(Number);

    return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatDate = dateValue => {
    if (!dateValue) return '—';

    return new Date(dateValue).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const stats = {
    overdue: orders.filter(order => getOrderType(order) === 'overdue').length,
    upcoming: orders.filter(order => getOrderType(order) === 'upcoming').length,
    delivered: orders.filter(order => order.status === 'Delivered').length
  };

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#292426] md:flex">
      <Sidebar role="owner" />

      <main className="min-w-0 flex-1 p-5 md:p-8 lg:p-10">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold tracking-[1.6px] text-[#A18B8B]">
              ORDER SCHEDULING
            </p>

            <h1 className="mt-2 font-serif text-3xl font-semibold text-[#642D3A] md:text-4xl">
              Delivery Calendar
            </h1>

            <p className="mt-2 text-sm text-[#887c7c]">
              Keep track of upcoming deliveries and delayed orders.
            </p>
          </div>

          <Link
            to="/owner/orders"
            className="rounded-lg bg-[#642D3A] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#51232e]"
          >
            View all orders
          </Link>
        </header>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-[#eadfda] bg-[#fffdfb] p-10 text-center text-sm text-[#887c7c]">
            Loading delivery calendar...
          </div>
        ) : (
          <>
            <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-red-200 bg-[#fffdfb] p-5">
                <p className="text-sm text-[#887c7c]">Overdue orders</p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-red-700">
                  {stats.overdue}
                </h2>
                <p className="mt-1 text-xs text-[#A18B8B]">
                  Past delivery date and not delivered
                </p>
              </div>

              <div className="rounded-xl border border-[#eadfda] bg-[#fffdfb] p-5">
                <p className="text-sm text-[#887c7c]">Upcoming orders</p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-[#642D3A]">
                  {stats.upcoming}
                </h2>
                <p className="mt-1 text-xs text-[#A18B8B]">
                  Today and future deliveries
                </p>
              </div>

              <div className="rounded-xl border border-[#eadfda] bg-[#fffdfb] p-5">
                <p className="text-sm text-[#887c7c]">Delivered orders</p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-[#668B70]">
                  {stats.delivered}
                </h2>
                <p className="mt-1 text-xs text-[#A18B8B]">
                  Successfully completed
                </p>
              </div>
            </section>

            <section className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
              <div className="min-w-0 rounded-xl border border-[#eadfda] bg-[#fffdfb] p-4 md:p-6">
                <div className="mb-6 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => changeMonth(-1)}
                    className="rounded-lg border border-[#eadfda] px-3 py-2 text-sm text-[#642D3A] transition hover:bg-[#f8f0ee]"
                    aria-label="Previous month"
                  >
                    Previous
                  </button>

                  <h2 className="font-serif text-xl font-semibold text-[#642D3A] md:text-2xl">
                    {monthName}
                  </h2>

                  <button
                    type="button"
                    onClick={() => changeMonth(1)}
                    className="rounded-lg border border-[#eadfda] px-3 py-2 text-sm text-[#642D3A] transition hover:bg-[#f8f0ee]"
                    aria-label="Next month"
                  >
                    Next
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div
                      key={day}
                      className="py-3 text-center text-[10px] font-bold uppercase tracking-wide text-[#A18B8B] sm:text-xs"
                    >
                      {day}
                    </div>
                  ))}

                  {calendarDays.map((date, index) => {
                    if (!date) {
                      return <div key={`empty-${index}`} className="min-h-[76px] sm:min-h-[100px]" />;
                    }

                    const dateKey = getDateKey(date);
                    const dayOrders = ordersByDate[dateKey] || [];
                    const isSelected = selectedDate === dateKey;
                    const isToday = todayKey === dateKey;

                    const hasOverdue = dayOrders.some(
                      order => getOrderType(order) === 'overdue'
                    );

                    const hasUpcoming = dayOrders.some(
                      order => getOrderType(order) === 'upcoming'
                    );

                    const hasDelivered = dayOrders.some(
                      order => getOrderType(order) === 'delivered'
                    );

                    return (
                      <button
                        type="button"
                        key={dateKey}
                        onClick={() => setSelectedDate(dateKey)}
                        className={`min-h-[76px] rounded-lg border p-1.5 text-left transition sm:min-h-[100px] sm:p-2 ${
                          isSelected
                            ? 'border-[#642D3A] bg-[#f2e7e5]'
                            : 'border-[#f0e9e5] hover:border-[#d9b8b5] hover:bg-[#faf6f2]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                              isToday
                                ? 'bg-[#642D3A] font-semibold text-white'
                                : 'text-[#51484a]'
                            }`}
                          >
                            {date.getDate()}
                          </span>

                          {dayOrders.length > 0 && (
                            <span className="text-[10px] text-[#887c7c]">
                              {dayOrders.length}
                            </span>
                          )}
                        </div>

                        <div className="mt-2 flex flex-wrap gap-1">
                          {hasOverdue && (
                            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
                          )}
                          {hasUpcoming && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#642D3A]" />
                          )}
                          {hasDelivered && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#668B70]" />
                          )}
                        </div>

                        {dayOrders.length > 0 && (
                          <p className="mt-1 hidden truncate text-[10px] text-[#887c7c] sm:block">
                            {dayOrders.length} {dayOrders.length === 1 ? 'order' : 'orders'}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 flex flex-wrap gap-4 border-t border-[#eee5e1] pt-4">
                  <span className="flex items-center gap-2 text-xs text-[#887c7c]">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
                    Overdue
                  </span>

                  <span className="flex items-center gap-2 text-xs text-[#887c7c]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#642D3A]" />
                    Upcoming
                  </span>

                  <span className="flex items-center gap-2 text-xs text-[#887c7c]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#668B70]" />
                    Delivered
                  </span>
                </div>
              </div>

              <aside className="rounded-xl border border-[#eadfda] bg-[#fffdfb] p-5">
                <p className="text-[10px] font-bold tracking-[1.5px] text-[#A18B8B]">
                  SELECTED DATE
                </p>

                <h2 className="mt-2 font-serif text-xl font-semibold text-[#642D3A]">
                  {formatSelectedDate(selectedDate)}
                </h2>

                <p className="mt-2 text-xs text-[#887c7c]">
                  {selectedOrders.length} {selectedOrders.length === 1 ? 'delivery' : 'deliveries'} scheduled
                </p>

                <div className="mt-5 space-y-3">
                  {selectedOrders.length === 0 ? (
                    <div className="rounded-lg bg-[#F8F4EF] px-4 py-8 text-center">
                      <p className="text-sm font-medium text-[#642D3A]">
                        No deliveries
                      </p>
                      <p className="mt-1 text-xs text-[#887c7c]">
                        No orders are scheduled for this date.
                      </p>
                    </div>
                  ) : (
                    selectedOrders.map(order => {
                      const type = getOrderType(order);

                      const statusClasses = {
                        overdue: 'bg-red-50 text-red-700 border-red-200',
                        upcoming: 'bg-[#f2e7e5] text-[#642D3A] border-[#eadfda]',
                        delivered: 'bg-green-50 text-green-700 border-green-200'
                      };

                      return (
                        <div
                          key={order._id}
                          className="rounded-lg border border-[#eee5e1] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-[#642D3A]">
                              {order.orderCode || 'Order'}
                            </p>

                            <span className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${statusClasses[type]}`}>
                              {type === 'overdue'
                                ? 'Overdue'
                                : type === 'delivered'
                                  ? 'Delivered'
                                  : 'Upcoming'}
                            </span>
                          </div>

                          <p className="mt-2 text-sm text-[#51484a]">
                            {order.customer?.name || 'Customer'}
                          </p>

                          <p className="mt-1 text-xs text-[#887c7c]">
                            {order.garmentType || '—'} · {order.status || 'Received'}
                          </p>

                          <p className="mt-2 text-xs text-[#A18B8B]">
                            Delivery: {formatDate(order.deliveryDate)}
                          </p>

                          <Link
                            to="/owner/orders"
                            className="mt-3 inline-block text-xs font-semibold text-[#642D3A] hover:underline"
                          >
                            View orders
                          </Link>
                        </div>
                      );
                    })
                  )}
                </div>
              </aside>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default DeliveryCalendar;
