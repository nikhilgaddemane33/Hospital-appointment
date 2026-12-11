import { Link } from 'react-router-dom';

const services = [
  {
    title: 'Cardiology & Heart Care',
    desc: 'Comprehensive cardiac diagnostics, preventive checkups, and specialist consultations.',
  },
  {
    title: 'Orthopedics & Joint Care',
    desc: 'Expert treatment for fractures, sports injuries, arthritis, and joint rehabilitation.',
  },
  {
    title: 'Pediatrics & Child Health',
    desc: 'Dedicated care for infants, children, and adolescents with immunization support.',
  },
  {
    title: 'Dermatology & Skin Clinic',
    desc: 'Evidence-based dermatological care for allergies, infections, and chronic skin conditions.',
  },
  {
    title: 'Neurology & Brain Health',
    desc: 'Specialized evaluation and management for migraines, epilepsy, and nerve disorders.',
  },
  {
    title: 'General & Internal Medicine',
    desc: 'Primary healthcare, chronic disease management, and routine preventive screenings.',
  },
];

const Home = ({ user }) => {
  return (
    <div>
      <section className="hero">
        <span className="hero-tag">24/7 Digital Appointment Scheduling</span>
        <h1>Trusted Medical Care, Booked in Seconds</h1>
        <p>
          Welcome to CarePulse Hospital. Browse experienced specialists, check real-time
          availability, and book your consultation online without waiting in queues.
        </p>
        <div className="hero-actions">
          <Link to="/doctors" className="btn btn-white">
            Find a Doctor
          </Link>
          <Link
            to={user ? '/doctors' : '/login'}
            className="btn btn-ghost-white"
          >
            Book Appointment
          </Link>
        </div>
      </section>

      <div className="page-header">
        <div>
          <h2 className="page-title">Our Medical Services</h2>
          <p className="page-subtitle">
            Specialized departments staffed by board-certified doctors and modern diagnostics.
          </p>
        </div>
        <Link to="/doctors" className="btn btn-secondary">
          Explore All Doctors
        </Link>
      </div>

      <div className="grid-3">
        {services.map((service) => (
          <div key={service.title} className="card">
            <span className="doctor-spec">Department</span>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.45rem' }}>{service.title}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{service.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
