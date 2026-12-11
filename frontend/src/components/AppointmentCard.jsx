const AppointmentCard = ({ appointment, onCancel, cancellingId }) => {
  const doctor = appointment.doctorId;
  const isCancellable = !['Cancelled', 'Completed', 'Rejected'].includes(appointment.status);

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            {doctor ? doctor.name : 'Doctor Unavailable'}
          </h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--teal-dark)', fontWeight: 600 }}>
            {doctor ? doctor.specialization : ''}
          </p>
        </div>
        <span className={`status-badge status-${appointment.status}`}>{appointment.status}</span>
      </div>

      <div className="doctor-meta">
        <span>
          <strong>Date:</strong> {appointment.appointmentDate}
        </span>
        <span>
          <strong>Time Slot:</strong> {appointment.appointmentTime}
        </span>
        <span>
          <strong>Reason:</strong> {appointment.reason}
        </span>
        {doctor?.consultationFee !== undefined && (
          <span>
            <strong>Fee:</strong> ₹{doctor.consultationFee}
          </span>
        )}
      </div>

      {isCancellable && (
        <div>
          <button
            onClick={() => onCancel(appointment._id)}
            disabled={cancellingId === appointment._id}
            className="btn btn-danger btn-sm"
          >
            {cancellingId === appointment._id ? 'Cancelling...' : 'Cancel Appointment'}
          </button>
        </div>
      )}
    </div>
  );
};

export default AppointmentCard;
