import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { appointmentAPI } from '../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalAppointments: 0,
    pendingAppointments: 0,
    approvedAppointments: 0,
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const [statsRes, appointmentsRes] = await Promise.all([
          appointmentAPI.getStats(),
          appointmentAPI.getAll(),
        ]);
        setStats(statsRes.data.stats);
        setRecentAppointments((appointmentsRes.data.appointments || []).slice(0, 6));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">
            Real-time overview of patients, doctors, and hospital appointments.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link to="/admin/doctors" className="btn btn-secondary">
            Manage Doctors
          </Link>
          <Link to="/admin/appointments" className="btn btn-primary">
            Manage Appointments
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <p className="stat-label">Total Patients</p>
          <p className="stat-value">{stats.totalPatients}</p>
        </div>
        <div className="stat-card teal">
          <p className="stat-label">Total Doctors</p>
          <p className="stat-value">{stats.totalDoctors}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Total Appointments</p>
          <p className="stat-value">{stats.totalAppointments}</p>
        </div>
        <div className="stat-card warning">
          <p className="stat-label">Pending Appointments</p>
          <p className="stat-value">{stats.pendingAppointments}</p>
        </div>
        <div className="stat-card success">
          <p className="stat-label">Approved Appointments</p>
          <p className="stat-value">{stats.approvedAppointments}</p>
        </div>
      </div>

      <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Recent Appointments</h2>
      {recentAppointments.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
          No appointments recorded yet.
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentAppointments.map((appt) => (
                <tr key={appt._id}>
                  <td>{appt.patientId?.name || 'N/A'}</td>
                  <td>
                    {appt.doctorId?.name || 'N/A'}
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {appt.doctorId?.specialization}
                    </div>
                  </td>
                  <td>{appt.appointmentDate}</td>
                  <td>{appt.appointmentTime}</td>
                  <td>
                    <span className={`status-badge status-${appt.status}`}>{appt.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
