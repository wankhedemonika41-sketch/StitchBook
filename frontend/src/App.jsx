
import './App.css';

function App() {
  const features = [
    {
      number: '01',
      title: 'Customer Records',
      description: 'Keep customer details and contact information organized in one place.',
    },
    {
      number: '02',
      title: 'Measurement History',
      description: 'Save garment-wise measurements and access previous versions anytime.',
    },
    {
      number: '03',
      title: 'Order Management',
      description: 'Create orders, assign staff and keep delivery dates under control.',
    },
    {
      number: '04',
      title: 'Order Tracking',
      description: 'Let customers check their order progress through a simple QR code.',
    },
  ];

  return (
    <div className="app">
      <header className="navbar">
        <a href="/" className="brand">
          <span className="brand-mark">S</span>
          StitchBook
        </a>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
        </nav>

        <a href="/login" className="nav-login">Login</a>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">SMART TAILORING WORKSPACE</span>

            <h1>
              Every Stitch.
              <br />
              Every Order.
              <br />
              <span>Organized.</span>
            </h1>

            <p>
              Manage customers, save measurements, organize orders
              and keep your tailoring business running smoothly.
            </p>

            <div className="hero-actions">
              <a href="/login" className="primary-button">
                Get Started <span>→</span>
              </a>
              <a href="#features" className="secondary-button">
                Explore Features
              </a>
            </div>

            <div className="hero-note">
              <span className="note-dot"></span>
              A simpler way to manage your tailoring shop
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-card">
              <div className="visual-top">
                <span>STITCHBOOK</span>
                <span className="visual-status">WORKSPACE</span>
              </div>

              <div className="visual-illustration">
                <div className="thread-circle">
                  <div className="thread-inner">S</div>
                </div>
                <div className="needle"></div>
                <div className="stitch-line"></div>
              </div>

              <div className="visual-bottom">
                <div>
                  <strong>Made with care.</strong>
                  <span>Managed with StitchBook.</span>
                </div>
                <span className="visual-arrow">↗</span>
              </div>
            </div>

            <div className="floating-label label-one">
              <span>✓</span> Organized Orders
            </div>
            <div className="floating-label label-two">
              <span>✓</span> Easy Tracking
            </div>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <span className="eyebrow">WHAT YOU CAN DO</span>
            <h2>Everything your shop needs.</h2>
            <p>Simple tools to keep every customer, measurement and order organized.</p>
          </div>

          <div className="features-grid">
            {features.map((feature) => (
              <article className="feature-card" key={feature.number}>
                <span className="feature-number">{feature.number}</span>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="workflow-section" id="how-it-works">
          <span className="eyebrow">A SIMPLE WORKFLOW</span>
          <h2>From measurement to delivery.</h2>

          <div className="workflow-steps">
            {['Add Customer', 'Save Measurements', 'Create Order', 'Track Progress'].map(
              (step, index) => (
                <div className="workflow-step" key={step}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <strong>{step}</strong>
                </div>
              )
            )}
          </div>
        </section>
      </main>

      <footer className="footer">
        <a href="/" className="brand">
          <span className="brand-mark">S</span>
          StitchBook
        </a>
        <p>Organizing every stitch, one order at a time.</p>
        <span>© 2026 StitchBook</span>
      </footer>
    </div>
  );
}

export default App;
