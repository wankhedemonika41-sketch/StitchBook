
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';

const API = 'http://localhost:5000/api';

const measurementFields = {
  Blouse: [
    'bust', 'waist', 'shoulder', 'blouseLength', 'sleeveLength',
    'armhole', 'neckDepth', 'frontNeckWidth', 'backNeckDepth', 'underBust'
  ],
  Kurta: [
    'chest', 'waist', 'hip', 'shoulder', 'kurtaLength',
    'sleeveLength', 'armhole', 'neckDepth', 'neckWidth', 'wrist'
  ],
  Shirt: [
    'chest', 'waist', 'hip', 'shoulder', 'shirtLength',
    'sleeveLength', 'neck', 'sleeveOpening', 'cuff', 'armhole'
  ]
};

const formatLabel = field =>
  field.replace(/([A-Z])/g, ' $1')
    .replace(/^./, letter => letter.toUpperCase());

function Measurements() {
  const navigate = useNavigate();
  const token = localStorage.getItem('stitchbookToken');

  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [garmentType, setGarmentType] = useState('Blouse');
  const [values, setValues] = useState({});
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchCustomers = async () => {
      try {
        const response = await axios.get(`${API}/customers`, config);
        const data = response.data;
        const list = Array.isArray(data)
          ? data
          : data.customers || data.data?.customers || [];

        setCustomers(list);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load customers.');
      }
    };

    fetchCustomers();
  }, []);

  const fetchHistory = async () => {
    if (!customerId) {
      setHistory([]);
      setValues({});
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    setValues({});

    try {
      const response = await axios.get(
        `${API}/customers/${customerId}/measurements`,
        config
      );

      const data = response.data;
      const list = Array.isArray(data)
        ? data
        : data.measurements || data.measurementSets || data.data || [];

      const filtered = list
        .filter(item => item.garmentType === garmentType)
        .sort((a, b) => (b.version || 0) - (a.version || 0));

      setHistory(filtered);

      if (filtered.length > 0) {
        setValues({ ...filtered[0].measurements });
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load measurement history.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [customerId, garmentType]);

  const handleChange = event => {
    setValues({
      ...values,
      [event.target.name]: event.target.value
    });
  };

  const saveMeasurements = async event => {
    event.preventDefault();

    if (!customerId) {
      setError('Please select a customer.');
      return;
    }

    const measurements = {};

    for (const field of measurementFields[garmentType]) {
      const value = values[field];

      if (value === '' || value === undefined || value === null) {
        setError(`Please enter ${formatLabel(field)}.`);
        return;
      }

      if (!Number.isFinite(Number(value)) || Number(value) <= 0) {
        setError(`${formatLabel(field)} must be a valid positive number.`);
        return;
      }

      measurements[field] = Number(value);
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await axios.post(
        `${API}/customers/${customerId}/measurements`,
        { garmentType, measurements },
        config
      );

      setSuccess('New measurement set saved successfully.');
      await fetchHistory();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to save measurements.'
      );
    } finally {
      setSaving(false);
    }
  };

  const loadVersion = item => {
    setValues({ ...item.measurements });
    setSuccess(`Version ${item.version} loaded. Save to create a new version.`);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#292426] md:flex">

      {/* Reusable Sidebar */}
      <Sidebar role="owner" />

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-5 md:p-10">

        <header className="mb-8">
          <p className="text-[10px] font-bold tracking-[1.6px] text-[#A18B8B]">
            CUSTOMER RECORDS
          </p>

          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#642D3A] md:text-4xl">
            Measurements
          </h1>

          <p className="mt-2 text-sm text-[#887c7c]">
            Record and maintain garment measurements for every customer.
          </p>
        </header>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        <section className="mb-6 rounded-xl border border-[#eadfda] bg-[#fffdfb] p-5 md:p-7">
          <h2 className="mb-5 font-serif text-xl font-semibold text-[#642D3A]">
            Select Customer & Garment
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold text-[#66595b]">
                Select Customer *
              </label>

              <select
                value={customerId}
                onChange={event => setCustomerId(event.target.value)}
                className="w-full rounded-lg border border-[#e7dcd7] bg-white px-3 py-3 text-sm outline-none focus:border-[#A66D78]"
              >
                <option value="">Choose a customer</option>

                {customers.map(customer => (
                  <option key={customer._id} value={customer._id}>
                    {customer.name} — {customer.phone}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#66595b]">
                Garment Type *
              </label>

              <select
                value={garmentType}
                onChange={event => setGarmentType(event.target.value)}
                className="w-full rounded-lg border border-[#e7dcd7] bg-white px-3 py-3 text-sm outline-none focus:border-[#A66D78]"
              >
                <option value="Blouse">Blouse</option>
                <option value="Kurta">Kurta</option>
                <option value="Shirt">Shirt</option>
              </select>
            </div>
          </div>
        </section>

        <div className="grid items-start gap-6 xl:grid-cols-[1fr_300px]">

          {/* Measurement Form */}
          <section className="rounded-xl border border-[#eadfda] bg-[#fffdfb] p-5 md:p-7">

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold tracking-[1.5px] text-[#A18B8B]">
                  NEW MEASUREMENT SET
                </p>

                <h2 className="mt-1 font-serif text-xl font-semibold text-[#642D3A]">
                  {garmentType} Measurements
                </h2>
              </div>

              <span className="rounded-full bg-[#f2e7e5] px-3 py-1.5 text-xs text-[#642D3A]">
                All values in inches
              </span>
            </div>

            {!customerId ? (
              <p className="rounded-lg bg-[#F8F4EF] p-5 text-center text-sm text-[#887c7c]">
                Select a customer to enter measurements.
              </p>
            ) : (
              <form onSubmit={saveMeasurements}>

                <div className="grid gap-4 sm:grid-cols-2">
                  {measurementFields[garmentType].map(field => (
                    <div key={field}>
                      <label className="mb-2 block text-xs font-semibold text-[#66595b]">
                        {formatLabel(field)} *
                      </label>

                      <input
                        type="number"
                        name={field}
                        min="0.1"
                        step="0.1"
                        value={values[field] ?? ''}
                        onChange={handleChange}
                        placeholder={`Enter ${formatLabel(field).toLowerCase()}`}
                        required
                        className="w-full rounded-lg border border-[#e7dcd7] bg-white px-3 py-3 text-sm outline-none focus:border-[#A66D78]"
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-[#eee5e1] pt-5">

                  <button
                    type="button"
                    onClick={() => setValues({})}
                    className="rounded-lg border border-[#eadfda] px-5 py-3 text-sm text-[#642D3A] hover:bg-[#f8f0ee]"
                  >
                    Clear Form
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-[#642D3A] px-6 py-3 text-sm font-medium text-white hover:bg-[#51232e] disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : 'Save Measurements'}
                  </button>

                </div>
              </form>
            )}
          </section>

          {/* Measurement History */}
          <aside className="rounded-xl border border-[#eadfda] bg-[#fffdfb] p-5">

            <p className="text-[10px] font-bold tracking-[1.5px] text-[#A18B8B]">
              SAVED RECORDS
            </p>

            <h2 className="mb-5 mt-1 font-serif text-xl font-semibold text-[#642D3A]">
              Measurement History
            </h2>

            {!customerId ? (
              <p className="text-sm text-[#887c7c]">
                Select a customer to view saved records.
              </p>
            ) : loading ? (
              <p className="text-sm text-[#887c7c]">
                Loading history...
              </p>
            ) : history.length === 0 ? (
              <p className="rounded-lg bg-[#F8F4EF] p-4 text-sm text-[#887c7c]">
                No {garmentType} measurements saved yet.
              </p>
            ) : (
              <div className="space-y-3">
                {history.map(item => (
                  <div
                    key={item._id}
                    className="rounded-lg border border-[#eee5e1] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-sm text-[#642D3A]">
                        Version {item.version}
                      </strong>

                      <span className="text-[10px] text-[#98888a]">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString('en-IN')
                          : ''}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => loadVersion(item)}
                      className="mt-3 text-xs font-semibold text-[#8D5360] underline underline-offset-4"
                    >
                      Load this version
                    </button>
                  </div>
                ))}
              </div>
            )}

            <p className="mt-5 border-t border-[#eee5e1] pt-4 text-xs leading-5 text-[#98888a]">
              Saving measurements creates a new version. Previous records are
              preserved for future reference.
            </p>

          </aside>
        </div>
      </main>
    </div>
  );
}

export default Measurements;
