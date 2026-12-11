const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { isPastDateTime } = require('../middleware/validation');

// @desc    Book a new appointment
// @route   POST /api/appointments
// @access  Private (Patient/Admin)
const createAppointment = async (req, res, next) => {
  try {
    const { doctorId, appointmentDate, appointmentTime, reason } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Selected doctor not found.',
      });
    }

    // Prevent double booking the same doctor at the same date and time
    const existingAppointment = await Appointment.findOne({
      doctorId,
      appointmentDate,
      appointmentTime: appointmentTime.trim(),
      status: { $nin: ['Cancelled', 'Rejected'] },
    });

    if (existingAppointment) {
      return res.status(400).json({
        success: false,
        message: 'This time slot is already booked for the selected doctor. Please choose another slot.',
      });
    }

    const appointment = await Appointment.create({
      patientId: req.user._id,
      doctorId,
      appointmentDate,
      appointmentTime: appointmentTime.trim(),
      reason: reason.trim(),
      status: 'Pending',
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email')
      .populate('doctorId', 'name specialization qualification consultationFee availability');

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      appointment: populatedAppointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get appointments (patient sees own, admin sees all)
// @route   GET /api/appointments
// @access  Private
const getAppointments = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { patientId: req.user._id };

    const appointments = await Appointment.find(filter)
      .populate('patientId', 'name email')
      .populate('doctorId', 'name specialization qualification consultationFee availability')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get admin dashboard statistics
// @route   GET /api/appointments/stats
// @access  Private/Admin
const getAppointmentStats = async (req, res, next) => {
  try {
    const [
      totalPatients,
      totalDoctors,
      totalAppointments,
      pendingAppointments,
      approvedAppointments,
    ] = await Promise.all([
      User.countDocuments({ role: 'patient' }),
      Doctor.countDocuments(),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'Pending' }),
      Appointment.countDocuments({ status: 'Approved' }),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        pendingAppointments,
        approvedAppointments,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single appointment by ID
// @route   GET /api/appointments/:id
// @access  Private (Owner or Admin)
const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'name email')
      .populate('doctorId', 'name specialization qualification consultationFee availability');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const isOwner = appointment.patientId._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden. You can only view your own appointments.',
      });
    }

    res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment date or time
// @route   PUT /api/appointments/:id
// @access  Private (Owner or Admin)
const updateAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const isOwner = appointment.patientId.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden. You can only update your own appointments.',
      });
    }

    if (['Cancelled', 'Completed'].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot reschedule an appointment that is already ${appointment.status}.`,
      });
    }

    const newDate = req.body.appointmentDate || appointment.appointmentDate;
    const newTime = (req.body.appointmentTime || appointment.appointmentTime).trim();

    if (isPastDateTime(newDate, newTime)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot reschedule an appointment to a past date or time.',
      });
    }

    const conflicting = await Appointment.findOne({
      _id: { $ne: appointment._id },
      doctorId: appointment.doctorId,
      appointmentDate: newDate,
      appointmentTime: newTime,
      status: { $nin: ['Cancelled', 'Rejected'] },
    });

    if (conflicting) {
      return res.status(400).json({
        success: false,
        message: 'This time slot is already booked for the selected doctor.',
      });
    }

    appointment.appointmentDate = newDate;
    appointment.appointmentTime = newTime;
    if (req.body.reason && req.body.reason.trim().length >= 3) {
      appointment.reason = req.body.reason.trim();
    }

    await appointment.save();

    const updated = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email')
      .populate('doctorId', 'name specialization qualification consultationFee availability');

    res.status(200).json({
      success: true,
      message: 'Appointment updated successfully.',
      appointment: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment status (Admin only)
// @route   PATCH /api/appointments/:id/status
// @access  Private/Admin
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    appointment.status = req.body.status;
    await appointment.save();

    const updated = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email')
      .populate('doctorId', 'name specialization qualification consultationFee availability');

    res.status(200).json({
      success: true,
      message: `Appointment status updated to ${updated.status}.`,
      appointment: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel an appointment
// @route   DELETE /api/appointments/:id
// @access  Private (Owner or Admin)
const deleteAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const isOwner = appointment.patientId.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden. You can only cancel your own appointments.',
      });
    }

    if (appointment.status === 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a completed appointment.',
      });
    }

    appointment.status = 'Cancelled';
    await appointment.save();

    const updated = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email')
      .populate('doctorId', 'name specialization qualification consultationFee availability');

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      appointment: updated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAppointment,
  getAppointments,
  getAppointmentStats,
  getAppointmentById,
  updateAppointment,
  updateAppointmentStatus,
  deleteAppointment,
};
