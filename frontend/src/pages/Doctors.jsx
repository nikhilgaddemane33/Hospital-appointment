import { useEffect, useState } from 'react';
import { doctorAPI } from '../services/api';
import DoctorCard from '../components/DoctorCard';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDoctors = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await doctorAPI.getAll({
        search: search.trim() || undefined,
        specialization: specialization !== 'All' ? specialization : undefined,
      });
      setDoctors(res.data.doctors || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [specialization]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDoctors();
  };

  const specializations = [
    'All',
    'Cardiology',
    'Dermatology',
    'Orthopedics',
    'Pediatrics',
    'Neurology',
    'General Medicine',
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Our Specialists</h1>
          <p className="page-subtitle">
            Choose from our experienced doctors and book your appointment online.
          </p>
        </div>
      </div>

      <form onSubmit={handleSearchSubmit} className="filter-bar">
        <input
          type="text"
          className="form-control"
          placeholder="Search by name, specialty..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-control"
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
        >
          {specializations.map((spec) => (
            <option key={spec} value={spec}>
              {spec === 'All' ? 'All Specializations' : spec}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn-secondary">
          Search
        </button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <p>Loading doctors...</p>
        </div>
      ) : doctors.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>No doctors found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid-3">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor._id} doctor={doctor} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Doctors;
