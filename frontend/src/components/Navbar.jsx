import { Link, NavLink, useNavigate } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-badge">+</span>
          <span>CarePulse Hospital</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" className="nav-link" end>
            Home
          </NavLink>
          <NavLink to="/doctors" className="nav-link">
            Doctors
          </NavLink>

          {user && user.role === 'patient' && (
            <>
              <NavLink to="/my-appointments" className="nav-link">
                My Appointments
              </NavLink>
            </>
          )}

          {user && user.role === 'admin' && (
            <>
              <NavLink to="/admin/dashboard" className="nav-link">
                Dashboard
              </NavLink>
              <NavLink to="/admin/doctors" className="nav-link">
                Manage Doctors
              </NavLink>
              <NavLink to="/admin/appointments" className="nav-link">
                Manage Appointments
              </NavLink>
            </>
          )}
        </nav>

        <div className="nav-user">
          {user ? (
            <>
              <span className="role-pill">{user.role}</span>
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user.name}</span>
              <button onClick={handleLogout} className="btn btn-outline btn-sm">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
