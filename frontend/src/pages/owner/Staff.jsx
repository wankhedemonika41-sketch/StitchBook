
import { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';

const API = 'http://localhost:5000/api';

function Staff() {
  const token = localStorage.getItem('stitchbookToken');

  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const [selectedStaff, setSelectedStaff] = useState(null);

  const [showAddPassword, setShowAddPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [newPassword, setNewPassword] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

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

    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await axios.get(`${API}/staff`, config);

      const staffData =
        response.data.staff ||
        response.data.data?.staff ||
        response.data.data ||
        [];

      setStaff(Array.isArray(staffData) ? staffData : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load staff members.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
    });
    setShowAddPassword(false);
    setError('');
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.password
    ) {
      setError('Please fill in all required fields.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    try {
      setSaving(true);

      await axios.post(
        `${API}/staff`,
        {
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
        },
        config
      );

      closeModal();
      await fetchStaff();
      setSuccess('Staff member created successfully.');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to create staff member.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Open change password modal
  const handleOpenPassword = (member) => {
    setSelectedStaff(member);
    setNewPassword('');
    setShowNewPassword(false);
    setError('');
    setShowPasswordModal(true);
  };

  // Change staff password
  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (!newPassword || newPassword.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      await axios.patch(
        `${API}/staff/${selectedStaff._id}/password`,
        { newPassword },
        config
      );

      setShowPasswordModal(false);
      setNewPassword('');
      setShowNewPassword(false);
      setSelectedStaff(null);
      setSuccess('Staff password changed successfully.');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to change staff password.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Activate or deactivate staff
  const handleToggleStatus = async (member) => {
    const nextStatus = member.isActive === false;

    const confirmation = window.confirm(
      nextStatus
        ? `Activate ${member.name}'s account?`
        : `Deactivate ${member.name}'s account?`
    );

    if (!confirmation) return;

    try {
      setError('');
      setSuccess('');

      await axios.patch(
        `${API}/staff/${member._id}/status`,
        { isActive: nextStatus },
        config
      );

      await fetchStaff();

      setSuccess(
        nextStatus
          ? 'Staff account activated successfully.'
          : 'Staff account deactivated successfully.'
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update staff account status.'
      );
    }
  };

  const activeCount = staff.filter(
    (member) => member.isActive !== false
  ).length;

  const inactiveCount = staff.length - activeCount;

  const formatDate = (date) => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#292426] md:flex">
      <Sidebar role="owner" />

      <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-10">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-[#96646D]">
              TEAM AND ACCESS
            </p>

            <h1 className="font-serif text-3xl text-[#642D3A] sm:text-4xl">
              Staff Members
            </h1>

            <p className="mt-2 text-sm text-[#887B7B]">
              Create and manage staff accounts for your tailoring team.
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="bg-[#642D3A] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#4E202D]"
          >
            Add Staff Member
          </button>
        </div>

        {/* Alerts */}
        {error && !showModal && !showPasswordModal && (
          <div className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="border border-[#E7D3CE] bg-white p-5">
            <p className="text-sm text-[#887B7B]">Total Staff</p>
            <h2 className="mt-3 font-serif text-3xl text-[#642D3A]">
              {staff.length}
            </h2>
          </div>

          <div className="border border-[#E7D3CE] bg-white p-5">
            <p className="text-sm text-[#887B7B]">Active Staff</p>
            <h2 className="mt-3 font-serif text-3xl text-green-700">
              {activeCount}
            </h2>
          </div>

          <div className="border border-[#E7D3CE] bg-white p-5">
            <p className="text-sm text-[#887B7B]">Inactive Staff</p>
            <h2 className="mt-3 font-serif text-3xl text-[#A66B75]">
              {inactiveCount}
            </h2>
          </div>
        </div>

        {/* Staff Table */}
        <section className="border border-[#E7D3CE] bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-[#E7D3CE] px-5 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-xl text-[#642D3A]">
                Team Directory
              </h2>
              <p className="mt-1 text-xs text-[#98888A]">
                All registered staff accounts
              </p>
            </div>

            <button
              onClick={fetchStaff}
              disabled={loading}
              className="border border-[#E7D3CE] px-4 py-2 text-xs font-medium text-[#642D3A] transition hover:bg-[#F8F4EF] disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>

          {loading ? (
            <div className="py-16 text-center text-sm text-[#887B7B]">
              Loading staff members...
            </div>
          ) : staff.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <h3 className="font-serif text-xl text-[#642D3A]">
                No staff members yet
              </h3>

              <p className="mt-2 text-sm text-[#887B7B]">
                Add your first staff member to start assigning orders.
              </p>

              <button
                onClick={() => setShowModal(true)}
                className="mt-5 bg-[#642D3A] px-5 py-3 text-sm text-white hover:bg-[#4E202D]"
              >
                Add Staff Member
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-[#F8F4EF]">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-[#887B7B]">
                    <th className="px-5 py-4">Staff Member</th>
                    <th className="px-5 py-4">Email Address</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Joined</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0E6E1]">
                  {staff.map((member) => (
                    <tr
                      key={member._id}
                      className="transition hover:bg-[#FCF9F6]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F2E7E5] font-semibold text-[#642D3A]">
                            {(member.name || 'S')
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <span className="text-sm font-medium text-[#292426]">
                            {member.name || 'Staff Member'}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-[#75696A]">
                        {member.email}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#75696A]">
                        Staff
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex px-3 py-1 text-xs font-medium ${
                            member.isActive === false
                              ? 'bg-red-50 text-red-700'
                              : 'bg-green-50 text-green-700'
                          }`}
                        >
                          {member.isActive === false ? 'Inactive' : 'Active'}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-[#75696A]">
                        {formatDate(member.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleOpenPassword(member)}
                            className="border border-[#E7D3CE] px-3 py-2 text-xs font-medium text-[#642D3A] transition hover:bg-[#F2E7E5]"
                          >
                            Password
                          </button>

                          <button
                            onClick={() => handleToggleStatus(member)}
                            className={`px-3 py-2 text-xs font-medium transition ${
                              member.isActive === false
                                ? 'bg-green-50 text-green-700 hover:bg-green-100'
                                : 'bg-red-50 text-red-700 hover:bg-red-100'
                            }`}
                          >
                            {member.isActive === false
                              ? 'Activate'
                              : 'Deactivate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Add Staff Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#292426]/50 px-4 py-8">
            <div className="w-full max-w-lg bg-[#FBF9F6] shadow-xl">
              <div className="flex items-center justify-between border-b border-[#E7D3CE] px-6 py-5">
                <div>
                  <h2 className="font-serif text-2xl text-[#642D3A]">
                    Add Staff Member
                  </h2>
                  <p className="mt-1 text-xs text-[#887B7B]">
                    Create a login account for your staff.
                  </p>
                </div>

                <button
                  onClick={closeModal}
                  className="px-2 text-2xl text-[#887B7B] hover:text-[#642D3A]"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 p-6">
                {error && (
                  <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#642D3A]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter staff name"
                    required
                    className="w-full border border-[#E7D3CE] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#96646D]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#642D3A]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="staff@example.com"
                    required
                    className="w-full border border-[#E7D3CE] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#96646D]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#642D3A]">
                    Password
                  </label>

                  <div className="relative">
                    <input
                      type={showAddPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Minimum 8 characters"
                      minLength={8}
                      required
                      className="w-full border border-[#E7D3CE] bg-white px-4 py-3 pr-20 text-sm outline-none transition focus:border-[#96646D]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowAddPassword(!showAddPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#642D3A] hover:underline"
                    >
                      {showAddPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-[#E7D3CE] pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    className="border border-[#E7D3CE] px-5 py-3 text-sm text-[#642D3A] transition hover:bg-[#F2E7E5]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="bg-[#642D3A] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#4E202D] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? 'Creating...' : 'Create Staff Account'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Change Password Modal */}
        {showPasswordModal && selectedStaff && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#292426]/50 px-4 py-8">
            <div className="w-full max-w-md bg-[#FBF9F6] shadow-xl">
              <div className="flex items-center justify-between border-b border-[#E7D3CE] px-6 py-5">
                <div>
                  <h2 className="font-serif text-2xl text-[#642D3A]">
                    Change Password
                  </h2>
                  <p className="mt-1 text-xs text-[#887B7B]">
                    Set a new password for {selectedStaff.name}.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setShowPasswordModal(false);
                    setNewPassword('');
                    setShowNewPassword(false);
                    setError('');
                  }}
                  className="px-2 text-2xl text-[#887B7B] hover:text-[#642D3A]"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-5 p-6">
                {error && (
                  <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#642D3A]">
                    New Password
                  </label>

                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      minLength={8}
                      required
                      className="w-full border border-[#E7D3CE] bg-white px-4 py-3 pr-20 text-sm outline-none transition focus:border-[#96646D]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#642D3A] hover:underline"
                    >
                      {showNewPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>

                  <p className="mt-2 text-xs text-[#98888A]">
                    Password must contain at least 8 characters.
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-[#E7D3CE] pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setShowPasswordModal(false);
                      setNewPassword('');
                      setShowNewPassword(false);
                      setError('');
                    }}
                    className="border border-[#E7D3CE] px-5 py-3 text-sm text-[#642D3A] hover:bg-[#F2E7E5]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="bg-[#642D3A] px-6 py-3 text-sm font-medium text-white hover:bg-[#4E202D] disabled:opacity-60"
                  >
                    {saving ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default Staff;
