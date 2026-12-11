import { useEffect, useState } from 'react';
import { doctorAPI } from '../services/api';

const emptyDoctor = {
  name: '',
  specialization: '',
  experience: '',
  qualification: '',
  consultationFee: '',
  availability: 'Mon - Fri, 09:00 AM - 05:00 PM',
  description: '',
};

const ManageDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [formData, setFormData] = useState(emptyDoctor);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchDoctors = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await doctorAPI.getAll();
      setDoctors(res.data.doctors || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    const payload = {
      ...formData,
      experience: Number(formData.experience),
      consultationFee: Number(formData.consultationFee),
    };

    try {
      if (editingId) {
        const res = await doctorAPI.update(editingId, payload);
        setDoctors((prev) => prev.map((d) => (d._id === editingId ? res.data.doctor : d)));
        setSuccess('Doctor updated successfully.');
      } else {
        const res = await doctorAPI.create(payload);
        setDoctors((prev) => [res.data.doctor, ...prev]);
        setSuccess('Doctor added successfully.');
      }
      setFormData(emptyDoctor);
      setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save doctor.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (doctor) => {
    setError('');
    setSuccess('');
    setEditingId(doctor._id);
    setFormData({
      name: doctor.name,
      specialization: doctor.specialization,
      experience: String(doctor.experience),
      qualification: doctor.qualification,
      consultationFee: String(doctor.consultationFee),
      availability: doctor.availability,
      description: doctor.description,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    setError('');
    setSuccess('');
    try {
      await doctorAPI.remove(id);
      setDoctors((prev) => prev.filter((d) => d._id !== id));
      if (editingId === id) {
        setEditingId(null);
        setFormData(emptyDoctor);
      }
      setSuccess('Doctor deleted successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete doctor.');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(emptyDoctor);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Doctors</h1>
          <p className="page-subtitle">Add new specialists, update profiles, or remove doctors.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
          {editingId ? 'Edit Doctor Details' : 'Add New Doctor'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Doctor Name</label>
              <input
                name="name"
                type="text"
                className="form-control"
                placeholder="Dr. Meera Iyer"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Specialization</label>
              <input
                name="specialization"
                type="text"
                className="form-control"
                placeholder="Cardiology"
                value={formData.specialization}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Experience (Years)</label>
              <input
                name="experience"
                type="number"
                min="0"
                className="form-control"
                placeholder="10"
                value={formData.experience}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Qualification</label>
              <input
                name="qualification"
                type="text"
                className="form-control"
                placeholder="MBBS, MD"
                value={formData.qualification}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Consultation Fee (₹)</label>
              <input
                name="consultationFee"
                type="number"
                min="0"
                className="form-control"
                placeholder="600"
                value={formData.consultationFee}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Availability</label>
              <input
                name="availability"
                type="text"
                className="form-control"
                placeholder="Mon - Fri, 09:00 AM - 05:00 PM"
                value={formData.availability}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-control"
              placeholder="Brief professional summary..."
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Doctor' : 'Add Doctor'}
            </button>
            {editingId && (
              <button type="button" onClick={handleCancelEdit} className="btn btn-outline">
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
        Registered Doctors ({doctors.length})
      </h2>

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <p>Loading doctors...</p>
        </div>
      ) : doctors.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
          No doctors in the system.
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Specialization</th>
                <th>Experience</th>
                <th>Fee</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((doc) => (
                <tr key={doc._id}>
                  <td>
                    <strong>{doc.name}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {doc.qualification}
                    </div>
                  </td>
                  <td>{doc.specialization}</td>
                  <td>{doc.experience} yrs</td>
                  <td>₹{doc.consultationFee}</td>
                  <td>{doc.availability}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                      <button onClick={() => handleEdit(doc)} className="btn btn-secondary btn-sm">
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(doc._id)}
                        className="btn btn-danger btn-sm"
                      >
                        Delete
                      </button>
                    </div>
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

export default ManageDoctors;
