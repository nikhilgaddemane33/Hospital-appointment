import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { doctorAPI } from '../services/api';

const DoctorDetails = () => {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDoctor = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await doctorAPI.getById(id);
        setDoctor(res.data.doctor);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load doctor details.');
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();
  }, [id]);

  if (loading) {
    return (
      <div className="loading-box">
        <div className="spinner" />
        <p>Loading doctor profile...</p>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
        <div className="alert alert-error">{error || 'Doctor not found.'}</div>
        <Link to="/doctors" className="btn btn-secondary">
          Back to Doctors
        </Link>
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: '780px', margin: '0 auto' }}>
      <span className="doctor-spec">{doctor.specialization}</span>
      <h1 className="page-title" style={{ marginBottom: '0.25rem' }}>
        {doctor.name}
      </h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{doctor.qualification}</p>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card" style={{ background: 'var(--bg)' }}>
          <p className="stat-label">Experience</p>
          <p style={{ fontSize: '1.2rem', fontWeight: 700 }}>{doctor.experience} Years</p>
        </div>
        <div className="card" style={{ background: 'var(--bg)' }}>
          <p className="stat-label">Consultation Fee</p>
          <p style={{ fontSize: '1.2rem', fontWeight: 700 }}>₹{doctor.consultationFee}</p>
        </div>
      </div>

      <div style={{ marginBottom: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '0.4rem' }}>Availability Schedule</h3>
        <p style={{ color: 'var(--text-muted)' }}>{doctor.availability}</p>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '0.4rem' }}>About Doctor</h3>
        <p style={{ color: 'var(--text-muted)' }}>{doctor.description}</p>
      </div>

      <div style={{ marginBottom: '1.75rem' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '0.6rem' }}>Available Time Slots</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {(doctor.availableSlots || []).map((slot) => (
            <span key={slot} className="role-pill">
              {slot}
            </span>
          ))}
        </div>
      </div>

      <div className="doctor-actions">
        <Link to={`/book-appointment/${doctor._id}`} className="btn btn-primary">
          Book Appointment
        </Link>
        <Link to="/doctors" className="btn btn-outline">
          Back to All Doctors
        </Link>
      </div>
    </div>
  );
};

export default DoctorDetails;
