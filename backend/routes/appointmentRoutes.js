const express = require('express');
const router = express.Router();
const {
  createAppointment,
  getAppointments,
  getAppointmentStats,
  getAppointmentById,
  updateAppointment,
  updateAppointmentStatus,
  deleteAppointment,
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  validateAppointment,
  validateAppointmentUpdate,
  validateStatusUpdate,
} = require('../middleware/validation');

router.post('/', protect, authorize('patient', 'admin'), validateAppointment, createAppointment);
router.get('/', protect, authorize('patient', 'admin'), getAppointments);
router.get('/stats', protect, authorize('admin'), getAppointmentStats);
router.get('/:id', protect, authorize('patient', 'admin'), getAppointmentById);
router.put('/:id', protect, authorize('patient', 'admin'), validateAppointmentUpdate, updateAppointment);
router.patch('/:id/status', protect, authorize('admin'), validateStatusUpdate, updateAppointmentStatus);
router.delete('/:id', protect, authorize('patient', 'admin'), deleteAppointment);

module.exports = router;
