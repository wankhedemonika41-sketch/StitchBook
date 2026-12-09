
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';

const API = 'http://localhost:5000/api';

const emptyForm = {
  name: '',
  phone: '',
  email: '',
  address: ''
};

function Customers() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const token = localStorage.getItem('stitchbookToken');

  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await axios.get(`${API}/customers`, config);
      const data = response.data;

      const list = Array.isArray(data)
        ? data
        : data.customers || data.data?.customers || [];

      setCustomers(list);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load customers.'
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = customers.filter(customer => {
    const query = search.toLowerCase().trim();

    return (
      customer.name?.toLowerCase().includes(query) ||
      customer.phone?.includes(query)
    );
  });

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const openEditModal = customer => {
    setEditingId(customer._id);

    setForm({
      name: customer.name || '',
      phone: customer.phone || '',
      email: customer.email || '',
      address: customer.address || ''
    });

    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
    setError('');
  };

  const handleChange = event => {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  };

  const handleSubmit = async event => {
    event.preventDefault();

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim()
      };

      if (editingId) {
        await axios.put(
          `${API}/customers/${editingId}`,
          payload,
          config
        );
      } else {
        await axios.post(
          `${API}/customers`,
          payload,
          config
        );
      }

      await fetchCustomers();
      closeModal();

      setSuccess(
        editingId
          ? 'Customer updated successfully.'
          : 'Customer added successfully.'
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to save customer details.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#292426] md:flex">

      {/* Reusable Sidebar */}
      <Sidebar role="owner" />

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-5 md:p-8 lg:p-10">

        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="text-[10px] font-bold tracking-[1.6px] text-[#A18B8B]">
              CUSTOMER RECORDS
            </p>

            <h1 className="mt-2 font-serif text-3xl font-semibold text-[#642D3A] md:text-4xl">
              Customers
            </h1>

            <p className="mt-2 text-sm text-[#887c7c]">
              Keep your customer details organized in one place.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="rounded-lg bg-[#642D3A] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#51232e]"
          >
            Add Customer
          </button>

        </header>

        {/* Messages */}
        {error && !showModal && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Customer List */}
        <section className="rounded-xl border border-[#eadfda] bg-[#fffdfb] p-5 md:p-7">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#642D3A]">
                Customer List
              </h2>

              <p className="mt-1 text-sm text-[#887c7c]">
                {customers.length} registered customers
              </p>
            </div>

            <div className="w-full sm:max-w-xs">
              <input
                type="text"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search by name or phone"
                className="w-full rounded-lg border border-[#e7dcd7] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#A66D78]"
              />
            </div>

          </div>

          {loading ? (

            <div className="py-12 text-center text-sm text-[#887c7c]">
              Loading customers...
            </div>

          ) : filteredCustomers.length === 0 ? (

            <div className="rounded-lg bg-[#F8F4EF] px-5 py-12 text-center">

              <h3 className="font-serif text-xl font-semibold text-[#642D3A]">
                {search ? 'No matching customers' : 'No customers added yet'}
              </h3>

              <p className="mt-2 text-sm text-[#887c7c]">
                {search
                  ? 'Try searching with another name or phone number.'
                  : 'Add your first customer to get started.'}
              </p>

              {!search && (
                <button
                  onClick={openAddModal}
                  className="mt-5 rounded-lg bg-[#642D3A] px-5 py-3 text-sm text-white transition hover:bg-[#51232e]"
                >
                  Add Customer
                </button>
              )}

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[650px] text-left">

                <thead>
                  <tr className="border-b border-[#eee5e1] text-[10px] font-bold uppercase tracking-wider text-[#A18B8B]">
                    <th className="px-3 py-4">Customer Name</th>
                    <th className="px-3 py-4">Phone Number</th>
                    <th className="px-3 py-4">Email</th>
                    <th className="px-3 py-4">Address</th>
                    <th className="px-3 py-4">Action</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredCustomers.map(customer => (

                    <tr
                      key={customer._id}
                      className="border-b border-[#f0e9e5] last:border-0 hover:bg-[#faf6f2]"
                    >

                      <td className="px-3 py-4 text-sm font-semibold text-[#642D3A]">
                        {customer.name}
                      </td>

                      <td className="px-3 py-4 text-sm text-[#51484a]">
                        {customer.phone}
                      </td>

                      <td className="px-3 py-4 text-sm text-[#51484a]">
                        {customer.email || '—'}
                      </td>

                      <td className="max-w-[200px] truncate px-3 py-4 text-sm text-[#51484a]">
                        {customer.address || '—'}
                      </td>

                      <td className="px-3 py-4">
                        <button
                          onClick={() => openEditModal(customer)}
                          className="rounded-md border border-[#eadfda] px-3 py-2 text-xs font-medium text-[#642D3A] transition hover:bg-[#f2e7e5]"
                        >
                          Edit
                        </button>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </main>

      {/* Add / Edit Modal */}
      {showModal && (

        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#292426]/50 p-4">

          <div className="my-auto w-full max-w-lg rounded-xl border border-[#eadfda] bg-[#fffdfb] p-6 shadow-xl md:p-8">

            <div className="mb-6 flex items-start justify-between gap-4">

              <div>
                <p className="text-[10px] font-bold tracking-[1.5px] text-[#A18B8B]">
                  CUSTOMER DETAILS
                </p>

                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#642D3A]">
                  {editingId ? 'Edit Customer' : 'Add Customer'}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg px-3 py-2 text-sm text-[#642D3A] hover:bg-[#f2e7e5]"
              >
                Close
              </button>

            </div>

            {error && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#66595b]">
                  Customer Name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter customer name"
                  required
                  minLength={2}
                  maxLength={50}
                  className="w-full rounded-lg border border-[#e7dcd7] bg-white px-4 py-3 text-sm outline-none focus:border-[#A66D78]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#66595b]">
                  Phone Number *
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  required
                  className="w-full rounded-lg border border-[#e7dcd7] bg-white px-4 py-3 text-sm outline-none focus:border-[#A66D78]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#66595b]">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  className="w-full rounded-lg border border-[#e7dcd7] bg-white px-4 py-3 text-sm outline-none focus:border-[#A66D78]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#66595b]">
                  Address
                </label>

                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter customer address"
                  rows={3}
                  className="w-full resize-none rounded-lg border border-[#e7dcd7] bg-white px-4 py-3 text-sm outline-none focus:border-[#A66D78]"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-[#eee5e1] pt-5">

                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-[#eadfda] px-5 py-3 text-sm text-[#642D3A] transition hover:bg-[#f8f0ee]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#642D3A] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#51232e] disabled:opacity-60"
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Customer'
                      : 'Save Customer'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Customers;
