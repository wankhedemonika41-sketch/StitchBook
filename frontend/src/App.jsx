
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
import DeliveryCalendar from './pages/owner/DeliveryCalendar';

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

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-[#E7D3CE] bg-[#F8F4EF]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a href="/" className="font-serif text-2xl font-semibold text-[#642D3A]">
            stitchbook<span className="text-[#A66B75]">.</span>
          </a>

          <nav className="hidden items-center gap-8 text-sm text-[#75696A] md:flex">
            <a href="#features" className="hover:text-[#642D3A]">Features</a>
            <a href="#process" className="hover:text-[#642D3A]">How it works</a>
            <a href="#about" className="hover:text-[#642D3A]">About</a>
          </nav>

          <a
            href="/login"
            className="bg-[#642D3A] px-6 py-3 text-sm text-white transition hover:bg-[#4E202D]"
          >
            Login <span className="ml-2">↗</span>
          </a>
        </div>
      </header>

      <main>

        {/* Hero */}
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:py-28 lg:grid-cols-2">
          <div>
            <p className="mb-6 text-xs font-semibold tracking-[0.2em] text-[#96646D]">
              A MODERN SPACE FOR TAILORING
            </p>

            <h1 className="font-serif text-5xl leading-tight sm:text-6xl lg:text-7xl">
              Every stitch,
              <br />
              a <em className="font-normal text-[#8E5965]">story.</em>
            </h1>

            <p className="mt-7 max-w-md text-base leading-8 text-[#75696A]">
              Bring your tailoring studio together.
              Organise customers, preserve measurements
              and manage every order in one thoughtful workspace.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <a
                href="/login"
                className="bg-[#642D3A] px-7 py-4 text-sm text-white transition hover:bg-[#4E202D]"
              >
                Get started <span className="ml-2">↗</span>
              </a>

              <a
                href="#features"
                className="text-sm font-medium text-[#642D3A] hover:text-[#A66B75]"
              >
                Explore features →
              </a>
            </div>

            <p className="mt-14 text-[10px] tracking-[0.18em] text-[#927D7E]">
              MADE FOR THE ART OF PERSONAL TAILORING
            </p>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1100&q=85"
              alt="Fashion editorial"
              className="h-[420px] w-full object-cover sm:h-[540px]"
            />

            <div className="absolute bottom-5 left-5 bg-[#F8F4EF] px-6 py-5 sm:bottom-8 sm:left-[-24px]">
              <p className="font-serif text-xl text-[#642D3A]">
                Made to fit.
              </p>
              <p className="mt-1 text-xs text-[#887B7B]">
                Designed around your craft.
              </p>
            </div>
          </div>
        </section>

        {/* Intro */}
        <section className="border-y border-[#E7D3CE] bg-[#F2EAE4] px-6 py-7">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
            <p className="text-xs font-semibold tracking-[0.15em] text-[#642D3A]">
              LESS PAPERWORK. MORE CRAFT.
            </p>
            <p className="text-sm text-[#887B7B]">
              Everything your tailoring studio needs, in one place.
            </p>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-7xl px-6 py-24">
          <div className="mb-12">
            <p className="mb-4 text-xs font-semibold tracking-[0.2em] text-[#96646D]">
              WHAT WE OFFER
            </p>

            <h2 className="font-serif text-4xl sm:text-5xl">
              Everything in its <em className="font-normal text-[#8E5965]">place.</em>
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-7 text-[#75696A]">
              A simpler way to handle the everyday details
              behind every beautifully crafted garment.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.number}
                className="border border-[#E7D3CE] bg-[#FBF9F6] p-8 transition hover:border-[#B98C91]"
              >
                <p className="text-xs tracking-widest text-[#A58E8D]">
                  {feature.number}
                </p>

                <h3 className="mt-10 font-serif text-2xl text-[#642D3A]">
                  {feature.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-[#887B7B]">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* About */}
        <section id="about" className="bg-[#F0E6E1] px-6 py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">

            <div className="flex min-h-[350px] flex-col justify-center border border-[#D9B8B5] bg-[#F8F4EF] p-10 sm:min-h-[440px] sm:p-14">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#96646D]">
                THE STITCHBOOK PROMISE
              </p>

              <h3 className="mt-8 font-serif text-4xl leading-tight text-[#642D3A] sm:text-5xl">
                Every detail,
                <br />
                <em className="font-normal text-[#8E5965]">
                  in its place.
                </em>
              </h3>

              <div className="mt-8 h-px w-16 bg-[#B98C91]" />

              <p className="mt-6 max-w-sm text-sm leading-8 text-[#75696A]">
                From the first measurement to the final stitch,
                keep your work organised and give every creation
                the attention it deserves.
              </p>

              <p className="mt-10 text-[10px] font-semibold tracking-[0.2em] text-[#A58E8D]">
                MADE FOR TAILORS. BUILT FOR EVERY DETAIL.
              </p>
            </div>

            <div className="md:px-8">
              <p className="mb-5 text-xs font-semibold tracking-[0.2em] text-[#96646D]">
                OUR PHILOSOPHY
              </p>

              <h2 className="font-serif text-4xl leading-tight sm:text-5xl">
                Your craft deserves
                <em className="font-normal text-[#8E5965]"> better organisation.</em>
              </h2>

              <p className="mt-7 text-sm leading-8 text-[#75696A]">
                From customer details and measurements to order
                progress and delivery, StitchBook keeps your
                tailoring workflow clear and organised.
              </p>

              <a
                href="/login"
                className="mt-8 inline-block border-b border-[#642D3A] pb-2 text-sm font-medium text-[#642D3A]"
              >
                Explore your workspace →
              </a>
            </div>
          </div>
        </section>

        {/* Process */}
        <section id="process" className="mx-auto max-w-7xl px-6 py-24">
          <div className="mb-12">
            <p className="mb-4 text-xs font-semibold tracking-[0.2em] text-[#96646D]">
              HOW IT WORKS
            </p>

            <h2 className="font-serif text-4xl sm:text-5xl">
              Simple from start to <em className="font-normal text-[#8E5965]">finish.</em>
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([number, title, description]) => (
              <div key={number} className="border-t border-[#D9B8B5] pt-6">
                <p className="text-sm text-[#A66B75]">{number}</p>

                <h3 className="mt-6 font-serif text-xl text-[#642D3A]">
                  {title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#887B7B]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Closing */}
        <section className="bg-[#642D3A] px-6 py-20 text-center text-[#F8F4EF] sm:py-28">
          <p className="text-xs tracking-[0.2em] text-[#E7C9C8]">
            STITCHBOOK
          </p>

          <h2 className="mx-auto mt-7 max-w-2xl font-serif text-4xl leading-tight sm:text-6xl">
            Make more time for
            <em className="font-normal text-[#E7C9C8]"> your craft.</em>
          </h2>

          <a
            href="/login"
            className="mt-9 inline-block border border-[#E7C9C8] px-7 py-4 text-sm transition hover:bg-[#F8F4EF] hover:text-[#642D3A]"
          >
            Enter StitchBook →
          </a>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-[#E7D3CE] bg-[#F8F4EF] px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <a href="/" className="font-serif text-xl font-semibold text-[#642D3A]">
            stitchbook.
          </a>

          <p className="text-xs text-[#887B7B]">
            Thoughtfully made for the art of tailoring.
          </p>

          <p className="text-xs text-[#887B7B]">
            © 2026 StitchBook
          </p>
        </div>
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

        <Route
          path="/owner/calendar"
          element={<DeliveryCalendar />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
