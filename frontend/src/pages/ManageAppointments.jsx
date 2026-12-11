import { useEffect, useState } from 'react';
import { appointmentAPI } from '../services/api';

const ManageAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await appointmentAPI.getAll();
      setAppointments(res.data.appointments || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleStatusChange = async (id, status) => {
    setError('');
    setSuccess('');
    setUpdatingId(id);
    try {
      const res = await appointmentAPI.updateStatus(id, status);
      setAppointments((prev) =>
        prev.map((item) => (item._id === id ? res.data.appointment : item))
      );
      setSuccess(res.data.message || `Status updated to ${status}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdatingId('');
    }
  };

  const handleCancel = async (id) => {
    setError('');
    setSuccess('');
    setUpdatingId(id);
    try {
      const res = await appointmentAPI.cancel(id);
      setAppointments((prev) =>
        prev.map((item) => (item._id === id ? res.data.appointment : item))
      );
      setSuccess(res.data.message || 'Appointment cancelled.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel appointment.');
    } finally {
      setUpdatingId('');
    }
  };

  const filteredAppointments =
    statusFilter === 'All'
      ? appointments
      : appointments.filter((a) => a.status === statusFilter);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Appointments</h1>
          <p className="page-subtitle">
            Review patient bookings, approve or reject requests, and update statuses.
          </p>
        </div>
        <select
          className="form-control"
          style={{ maxWidth: '220px' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <p>Loading appointments...</p>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
          No appointments found for the selected filter.
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date & Time</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.map((appt) => (
                <tr key={appt._id}>
                  <td>
                    <strong>{appt.patientId?.name || 'N/A'}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {appt.patientId?.email}
                    </div>
                  </td>
                  <td>
                    <strong>{appt.doctorId?.name || 'N/A'}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {appt.doctorId?.specialization}
                    </div>
                  </td>
                  <td>
                    {appt.appointmentDate}
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {appt.appointmentTime}
                    </div>
                  </td>
                  <td style={{ maxWidth: '220px' }}>{appt.reason}</td>
                  <td>
                    <span className={`status-badge status-${appt.status}`}>{appt.status}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      {appt.status !== 'Approved' && appt.status !== 'Completed' && (
                        <button
                          onClick={() => handleStatusChange(appt._id, 'Approved')}
                          disabled={updatingId === appt._id}
                          className="btn btn-success btn-sm"
                        >
                          Approve
                        </button>
                      )}
                      {appt.status !== 'Rejected' && appt.status !== 'Completed' && (
                        <button
                          onClick={() => handleStatusChange(appt._id, 'Rejected')}
                          disabled={updatingId === appt._id}
                          className="btn btn-danger btn-sm"
                        >
                          Reject
                        </button>
                      )}
                      {appt.status === 'Approved' && (
                        <button
                          onClick={() => handleStatusChange(appt._id, 'Completed')}
                          disabled={updatingId === appt._id}
                          className="btn btn-secondary btn-sm"
                        >
                          Complete
                        </button>
                      )}
                      {appt.status !== 'Cancelled' && appt.status !== 'Completed' && (
                        <button
                          onClick={() => handleCancel(appt._id)}
                          disabled={updatingId === appt._id}
                          className="btn btn-outline btn-sm"
                        >
                          Cancel
                        </button>
                      )}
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

export default ManageAppointments;
