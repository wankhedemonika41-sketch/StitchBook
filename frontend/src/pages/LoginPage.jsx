
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API from '../config/api';

function LoginPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post(
        `${API}/auth/login`,
        formData
      );

      const { token, user } = response.data;

      if (!token || !user?.role) {
        throw new Error('Invalid login response from server.');
      }

      sessionStorage.setItem('stitchbookToken', token);
      sessionStorage.setItem('stitchbookUser', JSON.stringify(user));

      if (user.role === 'owner') {
        navigate('/owner/dashboard');
      } else if (user.role === 'staff') {
        navigate('/staff/dashboard');
      } else {
        setError('Your account role is not supported.');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Login failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8F4EF] text-[#292426]">

      {/* Left Image Panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#642D3A] p-12 text-[#F8F4EF] lg:flex xl:p-16">

        <Link to="/" className="relative z-10 flex items-center gap-3 text-2xl font-semibold tracking-tight">
          <span className="flex h-10 w-10 items-center justify-center bg-[#F8F4EF] font-serif text-xl text-[#642D3A]">
            S
          </span>

          <span>
            stitchbook<span className="text-[#D9B8B5]">.</span>
          </span>
        </Link>

        <div className="relative z-10 max-w-xl">
          <p className="mb-7 text-[11px] font-semibold tracking-[0.23em] text-[#E7C9C8]">
            A SPACE FOR YOUR CRAFT
          </p>

          <h1 className="font-serif text-5xl leading-tight xl:text-6xl">
            Your atelier,
            <br />
            <em className="font-normal text-[#E7C9C8]">
              beautifully organised.
            </em>
          </h1>

          <p className="mt-7 max-w-md text-sm leading-8 text-[#E8DADB]">
            Every customer, every measurement and every order
            — right where you need them.
          </p>
        </div>

        <span className="relative z-10 text-[10px] font-medium tracking-[0.2em] text-[#E7C9C8]">
          THE ART OF TAILORING, REIMAGINED
        </span>

        <div className="pointer-events-none absolute -bottom-20 -right-16 font-serif text-[350px] leading-none text-white/[0.035]">
          S
        </div>
      </div>

      {/* Right Login Panel */}
      <div className="relative flex min-h-screen w-full flex-col justify-between px-6 py-8 sm:px-12 lg:w-1/2 lg:px-16 xl:px-24">

        <Link
          to="/"
          className="self-start text-sm text-[#887B7B] transition hover:text-[#642D3A] lg:self-end"
        >
          ← Back to home
        </Link>

        <div className="mx-auto w-full max-w-md py-12">

          <p className="mb-4 text-[11px] font-semibold tracking-[0.22em] text-[#96646D]">
            WELCOME BACK
          </p>

          <h2 className="font-serif text-4xl leading-tight text-[#292426] sm:text-5xl">
            Sign in to
            <br />
            <em className="font-normal text-[#8E5965]">
              StitchBook.
            </em>
          </h2>

          <p className="mt-5 text-sm text-[#887B7B]">
            Enter your account details to continue.
          </p>

          <form onSubmit={handleSubmit} className="mt-10 space-y-6">

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-[#514749]"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
                autoComplete="username"
                className="w-full border border-[#E2D5D0] bg-white px-4 py-4 text-sm text-[#292426] outline-none transition placeholder:text-[#B2A5A2] focus:border-[#642D3A] focus:ring-2 focus:ring-[#642D3A]/10"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-[#514749]"
              >
                Password
              </label>

              <div className="flex border border-[#E2D5D0] bg-white transition focus-within:border-[#642D3A] focus-within:ring-2 focus-within:ring-[#642D3A]/10">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="current-password"
                  className="min-w-0 flex-1 bg-transparent px-4 py-4 text-sm text-[#292426] outline-none placeholder:text-[#B2A5A2]"
                />

                <button
                  type="button"
                  className="px-4 text-xs font-semibold text-[#642D3A] transition hover:text-[#A66B75]"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-3 bg-[#642D3A] px-6 py-4 text-sm font-medium text-white transition hover:bg-[#4E202D] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in to your account'}
              {!loading && <span>↗</span>}
            </button>
          </form>

          <p className="mt-8 border-t border-[#E7D3CE] pt-6 text-center text-xs leading-6 text-[#887B7B]">
            Need access? Please contact your shop owner.
          </p>
        </div>

        <p className="text-center text-[11px] text-[#A39693]">
          © 2026 StitchBook. Made for the art of tailoring.
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
