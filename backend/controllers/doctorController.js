const Doctor = require('../models/Doctor');

// @desc    Get all doctors (with optional search & specialization filter)
// @route   GET /api/doctors
// @access  Public
const getDoctors = async (req, res, next) => {
  try {
    const { search, specialization } = req.query;
    const query = {};

    if (specialization && specialization !== 'All') {
      query.specialization = { $regex: specialization, $options: 'i' };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } },
        { qualification: { $regex: search, $options: 'i' } },
      ];
    }

    const doctors = await Doctor.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single doctor by ID
// @route   GET /api/doctors/:id
// @access  Public
const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a new doctor
// @route   POST /api/doctors
// @access  Private/Admin
const createDoctor = async (req, res, next) => {
  try {
    const {
      name,
      specialization,
      experience,
      qualification,
      consultationFee,
      availability,
      availableSlots,
      description,
    } = req.body;

    const doctorData = {
      name: name.trim(),
      specialization: specialization.trim(),
      experience: Number(experience),
      qualification: qualification.trim(),
      consultationFee: Number(consultationFee),
      availability: availability.trim(),
      description: description.trim(),
    };

    if (Array.isArray(availableSlots) && availableSlots.length > 0) {
      doctorData.availableSlots = availableSlots;
    }

    const doctor = await Doctor.create(doctorData);

    res.status(201).json({
      success: true,
      message: 'Doctor added successfully.',
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update doctor details
// @route   PUT /api/doctors/:id
// @access  Private/Admin
const updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    const {
      name,
      specialization,
      experience,
      qualification,
      consultationFee,
      availability,
      availableSlots,
      description,
    } = req.body;

    doctor.name = name.trim();
    doctor.specialization = specialization.trim();
    doctor.experience = Number(experience);
    doctor.qualification = qualification.trim();
    doctor.consultationFee = Number(consultationFee);
    doctor.availability = availability.trim();
    doctor.description = description.trim();

    if (Array.isArray(availableSlots) && availableSlots.length > 0) {
      doctor.availableSlots = availableSlots;
    }

    const updatedDoctor = await doctor.save();

    res.status(200).json({
      success: true,
      message: 'Doctor updated successfully.',
      doctor: updatedDoctor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a doctor
// @route   DELETE /api/doctors/:id
// @access  Private/Admin
const deleteDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    await doctor.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Doctor deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
};
