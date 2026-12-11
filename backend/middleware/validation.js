const mongoose = require('mongoose');

const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(email);

const isPastDateTime = (dateStr, timeStr) => {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return true;

  // Parse time like "09:00 AM" or "02:30 PM" or "14:00"
  let hours = 0;
  let minutes = 0;
  if (timeStr) {
    const match12 = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    const match24 = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (match12) {
      hours = parseInt(match12[1], 10);
      minutes = parseInt(match12[2], 10);
      const period = match12[3].toUpperCase();
      if (period === 'PM' && hours !== 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;
    } else if (match24) {
      hours = parseInt(match24[1], 10);
      minutes = parseInt(match24[2], 10);
    }
  }

  const appointmentDateTime = new Date(year, month - 1, day, hours, minutes, 0, 0);
  const now = new Date();
  return appointmentDateTime < now;
};

const validateRegister = (req, res, next) => {
  const { name, email, password, confirmPassword } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Name is required and must be at least 2 characters.');
  }

  if (!email || typeof email !== 'string' || !isValidEmail(email.trim())) {
    errors.push('A valid email address is required.');
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push('Password is required and must be at least 6 characters.');
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    errors.push('Passwords do not match.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || typeof email !== 'string' || !isValidEmail(email.trim())) {
    errors.push('A valid email address is required.');
  }

  if (!password || typeof password !== 'string') {
    errors.push('Password is required.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  next();
};

const validateDoctor = (req, res, next) => {
  const { name, specialization, experience, qualification, consultationFee, availability, description } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Doctor name is required.');
  }

  if (!specialization || typeof specialization !== 'string' || specialization.trim().length < 2) {
    errors.push('Specialization is required.');
  }

  if (experience === undefined || experience === null || isNaN(Number(experience)) || Number(experience) < 0) {
    errors.push('Experience must be a non-negative number.');
  }

  if (!qualification || typeof qualification !== 'string' || qualification.trim().length < 2) {
    errors.push('Qualification is required.');
  }

  if (consultationFee === undefined || consultationFee === null || isNaN(Number(consultationFee)) || Number(consultationFee) < 0) {
    errors.push('Consultation fee must be a non-negative number.');
  }

  if (!availability || typeof availability !== 'string' || availability.trim().length < 2) {
    errors.push('Availability information is required.');
  }

  if (!description || typeof description !== 'string' || description.trim().length < 5) {
    errors.push('Doctor description is required (at least 5 characters).');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  next();
};

const validateAppointment = (req, res, next) => {
  const { doctorId, appointmentDate, appointmentTime, reason } = req.body;
  const errors = [];

  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
    errors.push('A valid doctor ID is required.');
  }

  if (!appointmentDate || !/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate)) {
    errors.push('Appointment date is required in YYYY-MM-DD format.');
  }

  if (!appointmentTime || typeof appointmentTime !== 'string' || !appointmentTime.trim()) {
    errors.push('Appointment time slot is required.');
  }

  if (!reason || typeof reason !== 'string' || reason.trim().length < 3) {
    errors.push('Reason for visit is required (at least 3 characters).');
  }

  if (
    appointmentDate &&
    /^\d{4}-\d{2}-\d{2}$/.test(appointmentDate) &&
    appointmentTime &&
    isPastDateTime(appointmentDate, appointmentTime)
  ) {
    errors.push('Cannot book an appointment in the past.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  next();
};

const validateAppointmentUpdate = (req, res, next) => {
  const { appointmentDate, appointmentTime } = req.body;
  const errors = [];

  if (!appointmentDate && !appointmentTime) {
    errors.push('Please provide appointmentDate or appointmentTime to update.');
  }

  if (appointmentDate && !/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate)) {
    errors.push('Appointment date must be in YYYY-MM-DD format.');
  }

  if (appointmentDate && /^\d{4}-\d{2}-\d{2}$/.test(appointmentDate) && isPastDateTime(appointmentDate, appointmentTime || '23:59')) {
    errors.push('Appointment date and time cannot be in the past.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  next();
};

const validateStatusUpdate = (req, res, next) => {
  const { status } = req.body;
  const allowedStatuses = ['Pending', 'Approved', 'Rejected', 'Completed', 'Cancelled'];

  if (!status || !allowedStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Invalid status. Must be one of: ${allowedStatuses.join(', ')}.`,
    });
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateDoctor,
  validateAppointment,
  validateAppointmentUpdate,
  validateStatusUpdate,
  isPastDateTime,
};
