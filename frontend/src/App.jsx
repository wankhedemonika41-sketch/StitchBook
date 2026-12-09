
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import Customers from './pages/owner/Customers';
import Measurements from './pages/owner/Measurements';
import Orders from './pages/owner/Orders';
import Staff from './pages/owner/Staff';
import StaffDashboard from './pages/staff/StaffDashboard';
import StaffOrders from './pages/staff/StaffOrders';
import PublicTracking from './pages/tracking/PublicTracking';

const features = [
  {
    number: '01',
    title: 'Customer profiles',
    description:
      'Keep customer details and contact information organised in one place.',
    symbol: '♧',
  },
  {
    number: '02',
    title: 'Measurement history',
    description:
      'Save measurements garment by garment and preserve every previous version.',
    symbol: '⌁',
  },
  {
    number: '03',
    title: 'Order tracking',
    description:
      'Follow every order from the first fitting to the final delivery.',
    symbol: '✳',
  },
];

const steps = [
  ['01', 'Add a customer', 'Create a customer profile in a few simple steps.'],
  ['02', 'Save measurements', 'Record garment measurements and keep their history.'],
  ['03', 'Create an order', 'Choose the garment, delivery date and assigned staff.'],
  ['04', 'Deliver with ease', 'Track progress and share updates through a QR code.'],
];

// Landing Page
function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#292426]">
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-[#E7D3CE] bg-[#F8F4EF]/95 px-6 py-5 backdrop-blur-md md:px-12 lg:px-20">
        <a href="/" className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-[#642D3A]">
          <span className="flex h-9 w-9 items-center justify-center bg-[#642D3A] text-lg text-white">
            S
          </span>
          <span>
            stitchbook<span className="text-[#A66B75]">.</span>
          </span>
        </a>

        <nav className="hidden items-center gap-9 text-sm text-[#6D6263] md:flex">
          <a href="#story" className="transition hover:text-[#642D3A]">Our story</a>
          <a href="#features" className="transition hover:text-[#642D3A]">Features</a>
          <a href="#process" className="transition hover:text-[#642D3A]">How it works</a>
        </nav>

        <div className="flex items-center gap-5">
          <a href="/login" className="text-sm font-medium text-[#642D3A] hover:text-[#A66B75]">
            Login
          </a>

          <a href="#features" className="hidden bg-[#642D3A] px-5 py-3 text-sm text-white transition hover:bg-[#4E202D] sm:inline-flex">
            Explore StitchBook <span className="ml-2">↗</span>
          </a>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section id="story" className="mx-auto grid max-w-[1440px] items-center gap-12 px-6 py-16 md:px-12 md:py-24 lg:grid-cols-2 lg:gap-20 lg:px-20">
          <div>
            <p className="mb-7 flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-[#96646D]">
              <span className="h-px w-9 bg-[#96646D]" />
              THE ART OF TAILORING, REIMAGINED
            </p>

            <h1 className="font-serif text-5xl leading-[1.12] tracking-tight text-[#292426] sm:text-6xl lg:text-7xl">
              Every stitch
              <br />
              tells a <em className="font-normal text-[#8E5965]">story.</em>
            </h1>

            <p className="mt-8 max-w-lg text-base leading-8 text-[#75696A]">
              A thoughtful workspace for modern tailoring studios.
              Keep customers, measurements and orders beautifully
              organised — all in one place.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <a href="#features" className="bg-[#642D3A] px-7 py-4 text-sm font-medium text-white transition hover:bg-[#4E202D]">
                Discover StitchBook <span className="ml-2">↗</span>
              </a>

              <a href="#process" className="text-sm font-medium text-[#642D3A] transition hover:text-[#A66B75]">
                See how it works <span className="ml-2">→</span>
              </a>
            </div>

            <div className="mt-16 flex items-center gap-3 text-[10px] font-semibold tracking-[0.18em] text-[#927D7E]">
              <span className="text-lg text-[#A66B75]">✳</span>
              MADE FOR THE PEOPLE BEHIND EVERY BEAUTIFUL FIT
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[600px]">
            <div className="h-[440px] overflow-hidden sm:h-[560px]">
              <img
                src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1100&q=85"
                alt="Fashion editorial portrait"
                className="h-full w-full object-cover object-center"
              />
            </div>

            <div className="flex justify-between py-4 text-[10px] font-medium tracking-[0.16em] text-[#927D7E]">
              <span>THE ATELIER EDIT</span>
              <span>NO. 001 — STITCHBOOK</span>
            </div>

            <div className="absolute -bottom-5 left-4 flex items-center gap-4 bg-white p-5 shadow-lg sm:-left-10 sm:p-6">
              <span className="flex h-11 w-11 items-center justify-center bg-[#F1E5E1] text-xl text-[#642D3A]">
                ✳
              </span>

              <div>
                <strong className="font-serif text-lg text-[#642D3A]">Made to fit.</strong>
                <p className="mt-1 text-xs text-[#887B7B]">
                  Designed to keep things in order.
                </p>
              </div>
            </div>

            <span className="absolute right-0 top-4 bg-[#F8F4EF] px-4 py-2 text-xs tracking-widest text-[#642D3A]">
              01 / 04
            </span>
          </div>
        </section>

        {/* Intro Strip */}
        <section className="flex flex-col items-center justify-between gap-3 border-y border-[#E7D3CE] bg-[#F2EAE4] px-6 py-7 text-center sm:flex-row sm:px-12 lg:px-20">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#642D3A]">
            LESS PAPERWORK. MORE CRAFT.
          </p>
          <span className="text-sm text-[#887B7B]">
            Thoughtfully designed for everyday tailoring.
          </span>
          <span className="hidden text-xl text-[#A66B75] sm:block">✳</span>
        </section>

        {/* Features Section */}
        <section id="features" className="mx-auto max-w-[1440px] px-6 py-20 md:px-12 md:py-28 lg:px-20">
          <div className="mb-14 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <p className="mb-5 text-[11px] font-semibold tracking-[0.22em] text-[#96646D]">
                A BETTER WAY TO WORK
              </p>

              <h2 className="font-serif text-4xl leading-tight text-[#292426] sm:text-5xl">
                Your craft deserves
                <br />
                <em className="font-normal text-[#8E5965]">a little more order.</em>
              </h2>
            </div>

            <p className="max-w-md text-sm leading-7 text-[#75696A]">
              From the first customer visit to the final delivery,
              StitchBook brings the important details together
              without getting in the way of your craft.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <article
                className="group border border-[#E7D3CE] bg-[#FBF9F6] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#B98C91] hover:shadow-lg sm:p-9"
                key={feature.number}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs tracking-widest text-[#A58E8D]">
                    {feature.number}
                  </span>
                  <span className="text-2xl text-[#96646D]">
                    {feature.symbol}
                  </span>
                </div>

                <h3 className="mt-12 font-serif text-2xl text-[#642D3A]">
                  {feature.title}
                </h3>

                <p className="mt-4 min-h-[72px] text-sm leading-7 text-[#887B7B]">
                  {feature.description}
                </p>

                <a href="#process" className="mt-8 inline-flex items-center text-xs font-semibold text-[#642D3A] transition group-hover:text-[#A66B75]">
                  Discover more <span className="ml-2">↗</span>
                </a>
              </article>
            ))}
          </div>
        </section>

        {/* Philosophy Section */}
        <section className="grid bg-[#F0E6E1] lg:grid-cols-2">
          <div className="h-[350px] overflow-hidden sm:h-[480px] lg:h-[620px]">
            <img
              src="https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=1000&q=85"
              alt="Fashion atelier and tailoring details"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-center px-8 py-16 sm:px-16 lg:px-20">
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#96646D]">
              THE STITCHBOOK PHILOSOPHY
            </p>

            <span className="mt-8 font-serif text-7xl leading-none text-[#A66B75]">“</span>

            <h2 className="font-serif text-4xl leading-tight text-[#292426] sm:text-5xl">
              Good work deserves
              <em className="font-normal text-[#8E5965]"> good organisation.</em>
            </h2>

            <p className="mt-7 max-w-md text-sm leading-8 text-[#75696A]">
              Spend less time searching through notebooks and
              more time doing what you do best — creating
              garments that feel personal.
            </p>

            <span className="mt-9 font-serif text-lg italic text-[#642D3A]">
              The StitchBook team
            </span>
          </div>
        </section>

        {/* Workflow Section */}
        <section id="process" className="mx-auto grid max-w-[1440px] gap-14 px-6 py-20 md:px-12 md:py-28 lg:grid-cols-2 lg:px-20">
          <div>
            <p className="mb-5 text-[11px] font-semibold tracking-[0.22em] text-[#96646D]">
              SIMPLE BY DESIGN
            </p>

            <h2 className="font-serif text-4xl leading-tight text-[#292426] sm:text-5xl">
              From first visit
              <br />
              to <em className="font-normal text-[#8E5965]">final fitting.</em>
            </h2>

            <p className="mt-7 max-w-sm text-sm leading-8 text-[#75696A]">
              A clear process that keeps your entire tailoring
              workflow moving.
            </p>
          </div>

          <div>
            {steps.map(([number, title, description]) => (
              <div
                className="flex items-center gap-5 border-b border-[#E7D3CE] py-7 sm:gap-8"
                key={number}
              >
                <span className="font-serif text-xl text-[#A66B75]">
                  {number}
                </span>

                <div className="flex-1">
                  <h3 className="font-serif text-xl text-[#642D3A]">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#887B7B]">
                    {description}
                  </p>
                </div>

                <span className="text-lg text-[#96646D]">↗</span>
              </div>
            ))}
          </div>
        </section>

        {/* Closing Section */}
        <section className="relative overflow-hidden bg-[#642D3A] px-6 py-24 text-center text-[#F8F4EF] sm:py-32">
          <p className="text-[10px] font-semibold tracking-[0.24em] text-[#E7C9C8]">
            A NEW CHAPTER FOR YOUR ATELIER
          </p>

          <h2 className="mt-8 font-serif text-4xl leading-tight sm:text-6xl">
            Make room for
            <br />
            <em className="font-normal text-[#E7C9C8]">what you create.</em>
          </h2>

          <a href="#story" className="mt-10 inline-flex border border-[#E7C9C8]/60 px-7 py-4 text-sm transition hover:bg-[#F8F4EF] hover:text-[#642D3A]">
            Back to the beginning <span className="ml-3">↑</span>
          </a>

          <span className="pointer-events-none absolute -bottom-20 right-8 font-serif text-[230px] text-white/[0.04]">
            S.
          </span>
        </section>
      </main>

      {/* Footer */}
      <footer className="flex flex-col items-center justify-between gap-5 bg-[#F8F4EF] px-6 py-8 text-center sm:flex-row sm:px-12 lg:px-20">
        <a href="/" className="flex items-center gap-2 text-xl font-semibold text-[#642D3A]">
          <span className="flex h-8 w-8 items-center justify-center bg-[#642D3A] text-sm text-white">
            S
          </span>
          <span>
            stitchbook<span className="text-[#A66B75]">.</span>
          </span>
        </a>

        <p className="text-xs text-[#887B7B]">
          Thoughtfully made for the art of tailoring.
        </p>

        <span className="text-xs text-[#887B7B]">
          © 2026 StitchBook
        </span>
      </footer>
    </div>
  );
}

// Temporary Dashboard Pages
function DashboardPlaceholder({ role }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F4EF] px-6 text-center text-[#292426]">
      <h1 className="font-serif text-4xl text-[#642D3A]">
        {role} Dashboard
      </h1>

      <p className="mt-4 text-sm text-[#887B7B]">
        Your dashboard will be built in the next module.
      </p>

      <a href="/login" className="mt-7 bg-[#642D3A] px-6 py-3 text-sm text-white transition hover:bg-[#4E202D]">
        Back to login
      </a>
    </div>
  );
}

// Main Application Routes
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route path="/login" element={<LoginPage />} />

        <Route path="/owner/dashboard" element={<OwnerDashboard />} />
        <Route path="/owner/customers" element={<Customers />} />
        <Route path="/owner/measurements" element={<Measurements />} />
        <Route path="/owner/orders" element={<Orders />} />
        <Route path="/owner/staff" element={<Staff />} />

        <Route
              path="/staff/dashboard"
            element={<StaffDashboard />}
        />
        <Route
        path="/staff/orders"
        element={<StaffOrders />}
        />
        

        <Route path="/track/:token" element={<PublicTracking />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
