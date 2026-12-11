import { Link } from 'react-router-dom';

const DoctorCard = ({ doctor }) => {
  return (
    <div className="card doctor-card">
      <div>
        <span className="doctor-spec">{doctor.specialization}</span>
        <h3 className="doctor-name">{doctor.name}</h3>
        <p className="doctor-qual">{doctor.qualification}</p>
      </div>

      <div className="doctor-meta">
        <span>
          <strong>Experience:</strong> {doctor.experience} years
        </span>
        <span>
          <strong>Consultation Fee:</strong> ₹{doctor.consultationFee}
        </span>
        <span>
          <strong>Availability:</strong> {doctor.availability}
        </span>
      </div>

      <div className="doctor-actions">
        <Link to={`/doctors/${doctor._id}`} className="btn btn-outline btn-sm">
          View Details
        </Link>
        <Link to={`/book-appointment/${doctor._id}`} className="btn btn-primary btn-sm">
          Book Appointment
        </Link>
      </div>
    </div>
  );
};

export default DoctorCard;
