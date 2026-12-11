import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { appointmentAPI, doctorAPI } from '../services/api';

const DEFAULT_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
];

const getTodayDateString = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const BookAppointment = () => {
  const { doctorId } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [appointmentDate, setAppointmentDate] = useState(getTodayDateString());
  const [appointmentTime, setAppointmentTime] = useState('');
  const [reason, setReason] = useState('');
  const [loadingDoctor, setLoadingDoctor] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedAppointment, setBookedAppointment] = useState(null);

  useEffect(() => {
    const fetchDoctor = async () => {
      setLoadingDoctor(true);
      setError('');
      try {
        const res = await doctorAPI.getById(doctorId);
        const doc = res.data.doctor;
        setDoctor(doc);
        const slots = doc.availableSlots?.length ? doc.availableSlots : DEFAULT_SLOTS;
        setAppointmentTime(slots[0]);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load doctor information.');
      } finally {
        setLoadingDoctor(false);
      }
    };
    fetchDoctor();
  }, [doctorId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedAppointment(null);

    if (!appointmentTime) {
      setError('Please select a time slot.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await appointmentAPI.create({
        doctorId,
        appointmentDate,
        appointmentTime,
        reason,
      });
      setBookedAppointment(res.data.appointment);
      setReason('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDoctor) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        <p>Loading doctor schedule...</p>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
        <div className="alert alert-error">{error || 'Doctor not found.'}</div>
        <Link to="/doctors" className="btn btn-secondary">
          Browse Doctors
        </Link>
      </div>
    );
  }

  const slots = doctor.availableSlots?.length ? doctor.availableSlots : DEFAULT_SLOTS;

  return (
    <div className="card form-card" style={{ maxWidth: '640px' }}>
      <span className="doctor-spec">{doctor.specialization}</span>
      <h1 className="page-title" style={{ marginBottom: '0.25rem' }}>
        Book Appointment
      </h1>
      <p className="page-subtitle" style={{ marginBottom: '1.5rem' }}>
        Scheduling with <strong>{doctor.name}</strong> ({doctor.qualification}) &middot; Fee: ₹
        {doctor.consultationFee}
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      {bookedAppointment && (
        <div className="alert alert-success">
          <strong>Booking Confirmed!</strong> Your appointment with{' '}
          {bookedAppointment.doctorId?.name || doctor.name} on{' '}
          <strong>{bookedAppointment.appointmentDate}</strong> at{' '}
          <strong>{bookedAppointment.appointmentTime}</strong> is currently{' '}
          <strong>{bookedAppointment.status}</strong>.{' '}
          <Link to="/my-appointments" style={{ textDecoration: 'underline', fontWeight: 700 }}>
            View My Appointments
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="appointmentDate">
            Appointment Date
          </label>
          <input
            id="appointmentDate"
            type="date"
            className="form-control"
            min={getTodayDateString()}
            value={appointmentDate}
            onChange={(e) => setAppointmentDate(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Select Available Time Slot</label>
          <div className="slot-grid">
            {slots.map((slot) => (
              <button
                key={slot}
                type="button"
                className={`slot-btn ${appointmentTime === slot ? 'selected' : ''}`}
                onClick={() => setAppointmentTime(slot)}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reason">
            Reason for Visit
          </label>
          <textarea
            id="reason"
            className="form-control"
            placeholder="Briefly describe your symptoms or consultation purpose..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            minLength={3}
            required
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Confirming...' : 'Confirm Appointment'}
          </button>
          <Link to={`/doctors/${doctor._id}`} className="btn btn-outline">
            Back to Doctor
          </Link>
        </div>
      </form>
    </div>
  );
};

export default BookAppointment;
