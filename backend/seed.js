const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

dotenv.config();

const sampleDoctors = [
  {
    name: 'Dr. Aarav Sharma',
    specialization: 'Cardiology',
    experience: 14,
    qualification: 'MD, DM (Cardiology)',
    consultationFee: 800,
    availability: 'Mon - Fri, 09:00 AM - 05:00 PM',
    availableSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'],
    description:
      'Senior Interventional Cardiologist specializing in preventive cardiology, heart failure management, and echocardiography.',
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    experience: 9,
    qualification: 'MBBS, MD (Dermatology)',
    consultationFee: 600,
    availability: 'Mon - Sat, 10:00 AM - 04:00 PM',
    availableSlots: ['10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:00 PM'],
    description:
      'Consultant Dermatologist experienced in clinical dermatology, allergy testing, and evidence-based skin care treatments.',
  },
  {
    name: 'Dr. Vikram Mehta',
    specialization: 'Orthopedics',
    experience: 16,
    qualification: 'MS (Orthopedics), Fellowship in Joint Replacement',
    consultationFee: 750,
    availability: 'Tue - Sat, 09:00 AM - 05:00 PM',
    availableSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '03:00 PM', '04:00 PM', '05:00 PM'],
    description:
      'Orthopedic surgeon focusing on sports injuries, arthroscopy, fracture care, and joint preservation.',
  },
  {
    name: 'Dr. Ananya Verma',
    specialization: 'Pediatrics',
    experience: 11,
    qualification: 'MBBS, MD (Pediatrics)',
    consultationFee: 550,
    availability: 'Mon - Sat, 09:00 AM - 03:00 PM',
    availableSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM'],
    description:
      'Dedicated pediatrician providing newborn care, childhood immunizations, nutrition counseling, and adolescent health.',
  },
  {
    name: 'Dr. Rohan Kulkarni',
    specialization: 'Neurology',
    experience: 12,
    qualification: 'MD, DM (Neurology)',
    consultationFee: 900,
    availability: 'Mon - Fri, 10:00 AM - 05:00 PM',
    availableSlots: ['10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'],
    description:
      'Neurologist treating migraine, epilepsy, stroke recovery, and neuromuscular disorders with patient-centered care.',
  },
  {
    name: 'Dr. Sneha Kapoor',
    specialization: 'General Medicine',
    experience: 8,
    qualification: 'MBBS, MD (Internal Medicine)',
    consultationFee: 500,
    availability: 'Mon - Sat, 09:00 AM - 05:00 PM',
    availableSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:00 PM', '04:00 PM'],
    description:
      'Internal medicine specialist managing diabetes, hypertension, thyroid disorders, and comprehensive preventive health checkups.',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    // Create default admin account if it doesn't exist
    const adminEmail = 'admin@hospital.com';
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('Admin@123', 10);
      await User.create({
        name: 'Hospital Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
      });
      console.log('Default admin account created: admin@hospital.com / Admin@123');
    } else {
      console.log('Default admin account already exists.');
    }

    // Create a sample patient account for quick testing if it doesn't exist
    const patientEmail = 'patient@hospital.com';
    const existingPatient = await User.findOne({ email: patientEmail });

    if (!existingPatient) {
      const hashedPassword = await bcrypt.hash('Patient@123', 10);
      await User.create({
        name: 'Rahul Deshmukh',
        email: patientEmail,
        password: hashedPassword,
        role: 'patient',
      });
      console.log('Sample patient account created: patient@hospital.com / Patient@123');
    } else {
      console.log('Sample patient account already exists.');
    }

    // Seed sample doctors if none exist
    const doctorCount = await Doctor.countDocuments();
    if (doctorCount === 0) {
      await Doctor.insertMany(sampleDoctors);
      console.log(`${sampleDoctors.length} sample doctors seeded successfully.`);
    } else {
      console.log(`Database already has ${doctorCount} doctors. Skipping doctor seed.`);
    }

    console.log('Database seeding completed.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDatabase();
