import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { appointmentAPI } from '../services/api';
import AppointmentCard from '../components/AppointmentCard';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await appointmentAPI.getAll();
      setAppointments(res.data.appointments || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancel = async (id) => {
    setError('');
    setSuccess('');
    setCancellingId(id);
    try {
      const res = await appointmentAPI.cancel(id);
      setAppointments((prev) =>
        prev.map((item) => (item._id === id ? res.data.appointment : item))
      );
      setSuccess(res.data.message || 'Appointment cancelled successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel appointment.');
    } finally {
      setCancellingId('');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">
            Track your scheduled consultations and manage upcoming visits.
          </p>
        </div>
        <Link to="/doctors" className="btn btn-primary">
          Book New Appointment
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <p>Loading appointments...</p>
        </div>
      ) : appointments.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
            You have not booked any appointments yet.
          </p>
          <Link to="/doctors" className="btn btn-primary">
            Find a Doctor
          </Link>
        </div>
      ) : (
        <div className="grid-3">
          {appointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointment={appointment}
              onCancel={handleCancel}
              cancellingId={cancellingId}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
