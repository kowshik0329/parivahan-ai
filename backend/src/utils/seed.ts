import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from '../models/User';
import { RtoOffice } from '../models/RtoOffice';
import { Application } from '../models/Application';
import { License } from '../models/License';
import { Appointment } from '../models/Appointment';
import { Payment } from '../models/Payment';
import { hashPassword } from './auth';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/eseva_parivahan';

const seededRtos = [
  { name: 'Delhi Central RTO (WZ-01)', state: 'Delhi', district: 'Central Delhi', address: 'Pusa Road, Karol Bagh, New Delhi', lat: 28.6442, lng: 77.1884, contact: '011-28751234', dailySlotCapacity: 25 },
  { name: 'Delhi South RTO (DL-03)', state: 'Delhi', district: 'South Delhi', address: 'Sector-10, Dwarka, New Delhi', lat: 28.5789, lng: 77.0872, contact: '011-28031204', dailySlotCapacity: 30 },
  { name: 'Mumbai West RTO (MH-02)', state: 'Maharashtra', district: 'Mumbai Suburban', address: 'D.N. Nagar, Andheri West, Mumbai', lat: 19.1197, lng: 72.8273, contact: '022-26366983', dailySlotCapacity: 40 },
  { name: 'Mumbai South RTO (MH-01)', state: 'Maharashtra', district: 'Mumbai South', address: 'Old Bodyguard Lane, Tardeo, Mumbai', lat: 18.9696, lng: 72.8193, contact: '022-23534603', dailySlotCapacity: 35 },
  { name: 'Pune RTO (MH-12)', state: 'Maharashtra', district: 'Pune', address: 'Near Sangam Bridge, Pune', lat: 18.5308, lng: 73.8647, contact: '020-26058090', dailySlotCapacity: 30 },
  { name: 'Bengaluru Central RTO (KA-01)', state: 'Karnataka', district: 'Bengaluru Urban', address: 'Koramangala, Bengaluru', lat: 12.9345, lng: 77.6269, contact: '080-25533525', dailySlotCapacity: 50 },
  { name: 'Bengaluru North RTO (KA-04)', state: 'Karnataka', district: 'Bengaluru Urban', address: 'Yeshwanthpur, Bengaluru', lat: 13.0285, lng: 77.5401, contact: '080-23376030', dailySlotCapacity: 45 },
  { name: 'Hyderabad Central RTO (TS-09)', state: 'Telangana', district: 'Hyderabad', address: 'Khairatabad, Hyderabad', lat: 17.4139, lng: 78.4611, contact: '040-23311269', dailySlotCapacity: 40 },
  { name: 'Secunderabad RTO (TS-10)', state: 'Telangana', district: 'Hyderabad', address: 'Tirumalagiri, Secunderabad', lat: 17.4589, lng: 78.5003, contact: '040-27851255', dailySlotCapacity: 30 },
  { name: 'Chennai Central RTO (TN-01)', state: 'Tamil Nadu', district: 'Chennai', address: 'Ayanavaram, Chennai', lat: 13.0962, lng: 80.2337, contact: '044-26742055', dailySlotCapacity: 35 },
  { name: 'Chennai South RTO (TN-07)', state: 'Tamil Nadu', district: 'Chennai', address: 'Adyar, Chennai', lat: 12.9972, lng: 80.2514, contact: '044-24911422', dailySlotCapacity: 30 },
  { name: 'Kolkata Public RTO (WB-02)', state: 'West Bengal', district: 'Kolkata', address: 'Beltala Road, Bhawanipur, Kolkata', lat: 22.5312, lng: 88.3499, contact: '033-24751622', dailySlotCapacity: 30 },
  { name: 'Ahmedabad RTO (GJ-01)', state: 'Gujarat', district: 'Ahmedabad', address: 'Subhash Bridge, Sabarmati, Ahmedabad', lat: 23.0619, lng: 72.5858, contact: '079-27559600', dailySlotCapacity: 35 },
  { name: 'Jaipur RTO (RJ-14)', state: 'Rajasthan', district: 'Jaipur', address: 'Jhalana Doongri, Jaipur', lat: 26.8920, lng: 75.8239, contact: '0141-2706354', dailySlotCapacity: 30 },
  { name: 'Lucknow RTO (UP-32)', state: 'Uttar Pradesh', district: 'Lucknow', address: 'Transport Nagar, Lucknow', lat: 26.7865, lng: 80.8972, contact: '0522-2436445', dailySlotCapacity: 25 },
  { name: 'Patna RTO (BR-01)', state: 'Bihar', district: 'Patna', address: 'Gandhi Maidan, Patna', lat: 25.6174, lng: 85.1432, contact: '0612-2233454', dailySlotCapacity: 20 },
  { name: 'Bhopal RTO (MP-04)', state: 'Madhya Pradesh', district: 'Bhopal', address: 'Arera Hills, Bhopal', lat: 23.2394, lng: 77.4326, contact: '0755-2575454', dailySlotCapacity: 25 },
  { name: 'Chandigarh RTO (CH-01)', state: 'Punjab', district: 'Chandigarh', address: 'Sector 17, Chandigarh', lat: 30.7410, lng: 76.7824, contact: '0172-2700341', dailySlotCapacity: 20 },
  { name: 'Kochi RTO (KL-07)', state: 'Kerala', district: 'Ernakulam', address: 'Civil Station, Kakkanad, Kochi', lat: 9.9816, lng: 76.3276, contact: '0484-2422245', dailySlotCapacity: 30 },
  { name: 'Bhubaneswar RTO (OD-02)', state: 'Odisha', district: 'Khurda', address: 'Acharya Vihar, Bhubaneswar', lat: 20.2922, lng: 85.8437, contact: '0674-2545567', dailySlotCapacity: 25 }
];

const seedDB = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(MONGO_URI);
    console.log('Database connected.');

    // Clear existing data
    console.log('Clearing existing collections...');
    await User.deleteMany({});
    await RtoOffice.deleteMany({});
    await Application.deleteMany({});
    await License.deleteMany({});
    await Appointment.deleteMany({});
    await Payment.deleteMany({});

    console.log('Seeding RTO Offices...');
    const dbRtos = await RtoOffice.insertMany(seededRtos);
    console.log(`Seeded ${dbRtos.length} RTO Offices.`);

    console.log('Creating Admin & Officers & Citizens...');
    const hashedPW = await hashPassword('password123');

    // 1. Super Admin
    const superAdmin = new User({
      name: 'Rajesh Kumar (Super Admin)',
      email: 'admin@esevaparivahan.org',
      phone: '9999999999',
      passwordHash: hashedPW,
      role: 'superadmin',
      isPhoneVerified: true
    });
    await superAdmin.save();

    // 2. Delhi Central RTO Officer
    const officerDelhi = new User({
      name: 'Inspector Vijay Sharma',
      email: 'officer.delhi@esevaparivahan.org',
      phone: '9888888888',
      passwordHash: hashedPW,
      role: 'officer',
      isPhoneVerified: true,
      address: {
        permanent: { street: 'RTO Staff Colony', city: 'New Delhi', state: 'Delhi', zip: '110001' },
        current: { street: 'RTO Staff Colony', city: 'New Delhi', state: 'Delhi', zip: '110001' }
      }
    });
    await officerDelhi.save();

    // 3. Mumbai Suburban RTO Officer
    const officerMumbai = new User({
      name: 'Inspector Sunil Sawant',
      email: 'officer.mumbai@esevaparivahan.org',
      phone: '9777777777',
      passwordHash: hashedPW,
      role: 'officer',
      isPhoneVerified: true
    });
    await officerMumbai.save();

    // 4. Sample Citizen
    const citizen = new User({
      name: 'Karthik Sharma',
      email: 'citizen@esevaparivahan.org',
      phone: '9876543210',
      passwordHash: hashedPW,
      role: 'citizen',
      isPhoneVerified: true,
      dob: new Date('1998-05-15'),
      aadhaarMock: '123456789012',
      address: {
        permanent: { street: '123, Green Glen Layout, Bellandur', city: 'Bengaluru Urban', state: 'Karnataka', zip: '560103' },
        current: { street: '123, Green Glen Layout, Bellandur', city: 'Bengaluru Urban', state: 'Karnataka', zip: '560103' }
      },
      photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
      signatureUrl: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&q=80&w=200'
    });
    await citizen.save();

    console.log('Seeding Sample Applications...');
    
    // Seed an LL application for Citizen
    const applicationNo = 'LL-2026-' + Math.floor(100000 + Math.random() * 900000);
    const llApp = new Application({
      userId: citizen._id,
      type: 'LL',
      applicationNumber: applicationNo,
      personalDetails: {
        name: citizen.name,
        dob: citizen.dob,
        phone: citizen.phone,
        email: citizen.email,
        bloodGroup: 'O+'
      },
      addressDetails: citizen.address,
      vehicleClasses: ['LMV', 'MCWG'],
      documents: [
        { type: 'photo', url: citizen.photoUrl || '', verified: true },
        { type: 'signature', url: citizen.signatureUrl || '', verified: true },
        {
          type: 'age_proof',
          url: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80&w=600',
          verified: true,
          ocrExtracted: {
            success: true,
            extractedDob: '1998-05-15',
            extractedName: 'Karthik Sharma',
            textConfidence: 94,
            warnings: []
          }
        }
      ],
      status: 'approved',
      rtoOfficeId: dbRtos.find(r => r.name.includes('Bengaluru Central'))?._id || dbRtos[0]._id,
      statusHistory: [
        { status: 'submitted', remarks: 'Application submitted online.' },
        { status: 'doc_verification', remarks: 'Documents uploaded successfully.' },
        { status: 'approved', remarks: 'Test cleared & Approved.' }
      ]
    });
    await llApp.save();

    // Create active LL license for Citizen
    const llLicense = new License({
      userId: citizen._id,
      type: 'LL',
      licenseNumber: 'KA-01/LL/2026/0009483',
      vehicleClasses: ['LMV', 'MCWG'],
      issueDate: new Date('2026-06-01'),
      expiryDate: new Date('2026-12-01'),
      status: 'active',
      qrCodeUrl: 'KA01LL20260009483',
      blockHash: '0000abcd1234efgh5678ijkl9012mnop3456qrst7890uvwx1234yz'
    });
    await llLicense.save();

    // Seed DL application currently in doc verification
    const dlAppNo = 'DL-2026-' + Math.floor(100000 + Math.random() * 900000);
    const dlApp = new Application({
      userId: citizen._id,
      type: 'DL',
      applicationNumber: dlAppNo,
      personalDetails: {
        name: citizen.name,
        dob: citizen.dob,
        phone: citizen.phone,
        email: citizen.email,
        bloodGroup: 'O+',
        linkedLLNumber: llLicense.licenseNumber
      },
      addressDetails: citizen.address,
      vehicleClasses: ['LMV', 'MCWG'],
      documents: [
        { type: 'photo', url: citizen.photoUrl || '', verified: false },
        { type: 'signature', url: citizen.signatureUrl || '', verified: false }
      ],
      status: 'doc_verification',
      rtoOfficeId: dbRtos.find(r => r.name.includes('Bengaluru Central'))?._id || dbRtos[0]._id,
      statusHistory: [
        { status: 'submitted', remarks: 'DL Application submitted online. Referencing LL ' + llLicense.licenseNumber }
      ]
    });
    await dlApp.save();

    console.log('Seed completed successfully!');
    mongoose.connection.close();
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
