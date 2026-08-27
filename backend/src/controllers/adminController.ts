import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { Application } from '../models/Application';
import { User } from '../models/User';
import { Appointment } from '../models/Appointment';
import { License } from '../models/License';
import { AuditLog } from '../models/AuditLog';
import { generateDLCertificate } from '../services/pdfGenerator';
import { sendMailNotification, sendSMSNotification } from '../services/notificationService';
import { pushNotificationToUser } from '../server';
import { LicenseBlockchain } from '../utils/blockchain';
import { hashPassword } from '../utils/auth';
import path from 'path';
import fs from 'fs';

export const getPendingApplications = async (req: AuthRequest, res: Response) => {
  try {
    const { status, type, rtoOfficeId } = req.query;
    const query: any = {};

    if (status) query.status = status;
    if (type) query.type = type;
    if (rtoOfficeId) query.rtoOfficeId = rtoOfficeId;

    const apps = await Application.find(query)
      .populate('userId', 'name email phone dob photoUrl signatureUrl')
      .populate('rtoOfficeId')
      .sort({ createdAt: -1 });

    return res.status(200).json(apps);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const verifyDocument = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const { applicationId, docType, verified, remarks } = req.body;

    if (!applicationId || !docType || verified === undefined) {
      return res.status(400).json({ message: 'Application ID, Document Type, and Verified status are required' });
    }

    const app = await Application.findById(applicationId);
    if (!app) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const docIndex = app.documents.findIndex(d => d.type === docType);
    if (docIndex === -1) {
      return res.status(400).json({ message: `Document of type ${docType} not found in this application` });
    }

    // Update document verification
    app.documents[docIndex].verified = verified;
    app.documents[docIndex].remarks = remarks || '';

    // Check if we need to update application status
    // If a document was rejected, set application to submitted / rejected
    if (!verified) {
      app.status = 'submitted'; // Needs re-upload or modification
      app.statusHistory.push({
        status: 'submitted',
        remarks: `Document ${docType} rejected by officer. Remarks: ${remarks}`
      });
    } else {
      // Check if all documents are now verified
      const allVerified = app.documents.every(d => d.verified);
      if (allVerified) {
        // If Learner's License doc verification clears: ready for slot booking or mock test
        // Let's set status to approved or ready for booking
        if (app.type === 'LL') {
          app.status = 'approved'; // Approved for online mock test booking
          app.statusHistory.push({
            status: 'approved',
            remarks: 'All documents verified by RTO officer. Ready for online mock test slot booking.'
          });
        } else {
          app.status = 'approved'; // Approved for practical test booking
          app.statusHistory.push({
            status: 'approved',
            remarks: 'All documents verified. Application approved for practical driving test booking.'
          });
        }
      }
    }

    await app.save();

    // Log action
    await AuditLog.create({
      actorId: req.user.userId,
      action: 'VERIFY_DOCUMENT',
      targetId: app._id as any,
      targetType: 'Application',
      details: { docType, verified, remarks }
    });

    pushNotificationToUser(app.userId.toString(), {
      type: 'APPLICATION_STATUS',
      message: `Document ${docType} was ${verified ? 'Approved' : 'Rejected'} by officer. Status: ${app.status}`,
      payload: { applicationId: app._id, status: app.status }
    });

    return res.status(200).json({
      message: 'Document verification updated successfully',
      application: app
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const recordTestResult = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const { appointmentId, applicationId, result, remarks } = req.body;

    if ((!appointmentId && !applicationId) || !result) {
      return res.status(400).json({ message: 'Appointment ID or Application ID and test result are required' });
    }

    let appointment;
    if (appointmentId) {
      appointment = await Appointment.findById(appointmentId);
    } else {
      appointment = await Appointment.findOne({ applicationId, status: 'booked' });
    }

    if (!appointment) {
      return res.status(404).json({ message: 'No active booked appointment found' });
    }

    appointment.status = 'completed';
    appointment.result = result;
    await appointment.save();

    const app = await Application.findById(appointment.applicationId);
    if (!app) {
      return res.status(404).json({ message: 'Associated application not found' });
    }

    const user = await User.findById(app.userId);
    const phone = user?.phone || '';
    const email = user?.email || '';
    const name = user ? user.name : 'Citizen';
    const dob = user?.dob ? user.dob.toISOString().split('T')[0] : '1998-05-15';

    if (result === 'pass') {
      app.status = 'approved';
      app.statusHistory.push({
        status: 'approved',
        remarks: `Practical test passed. Approved by officer. Remarks: ${remarks || 'None'}`
      });

      // Generate Driving License
      const licenseNumber = `KA-01/DL/2026/${Math.floor(1000000 + Math.random() * 9000000)}`;
      const issueDate = new Date();
      const expiryDate = new Date();
      expiryDate.setFullYear(expiryDate.getFullYear() + 20); // DL valid for 20 years

      // Fetch active LL references if any
      const activeLL = await License.findOne({ userId: app.userId, type: 'LL', status: 'active' });
      const linkedLLId = activeLL ? activeLL._id as any : undefined;

      // Add to Cryptographic Blockchain Ledger
      const blockHash = LicenseBlockchain.addLicenseBlock({
        licenseNumber,
        userId: app.userId.toString(),
        type: 'DL',
        name,
        vehicleClasses: app.vehicleClasses,
        issueDate: issueDate.toISOString().split('T')[0],
        expiryDate: expiryDate.toISOString().split('T')[0]
      });

      // Generate DL certificate PDF
      // Try to find photo and signature urls from user upload files
      const userPhotoRelative = user?.photoUrl ? user.photoUrl.split('http://localhost:5000/')[1] : undefined;
      const userSigRelative = user?.signatureUrl ? user.signatureUrl.split('http://localhost:5000/')[1] : undefined;
      
      const photoSystemPath = userPhotoRelative ? path.join(__dirname, '../../', userPhotoRelative) : undefined;
      const signatureSystemPath = userSigRelative ? path.join(__dirname, '../../', userSigRelative) : undefined;

      const pdfUrl = await generateDLCertificate(
        licenseNumber,
        name,
        dob,
        issueDate.toISOString().split('T')[0],
        expiryDate.toISOString().split('T')[0],
        app.vehicleClasses,
        photoSystemPath,
        signatureSystemPath,
        blockHash
      );

      const newLicense = new License({
        userId: app.userId,
        type: 'DL',
        licenseNumber,
        vehicleClasses: app.vehicleClasses,
        issueDate,
        expiryDate,
        status: 'active',
        qrCodeUrl: licenseNumber,
        pdfUrl,
        linkedLLId,
        blockHash
      });

      await newLicense.save();

      // De-activate LL since DL has been issued
      if (activeLL) {
        activeLL.status = 'expired';
        await activeLL.save();
      }

      app.status = 'license_issued';
      app.statusHistory.push({
        status: 'license_issued',
        remarks: `Driving License ${licenseNumber} issued successfully.`
      });
      await app.save();

      // Send notifications
      if (email) {
        sendMailNotification(
          email,
          'Driving License Issued - e-Seva Parivahan',
          `Congratulations! You have passed your practical driving test. Your Driving License has been generated. License Number: ${licenseNumber}. Download PDF: ${pdfUrl}`
        );
      }
      sendSMSNotification(phone, `Congratulations! You passed your driving test. Driving License ${licenseNumber} is generated. - e-Seva Parivahan`);

      pushNotificationToUser(app.userId.toString(), {
        type: 'LICENSE_ISSUED',
        message: `Congratulations! Your official Driving License ${licenseNumber} has been issued.`,
        payload: { licenseNumber, pdfUrl }
      });
    } else {
      app.status = 'test_completed'; // failed, can book another slot later
      app.statusHistory.push({
        status: 'test_completed',
        remarks: `Practical driving test failed. Remarks: ${remarks || 'None'}`
      });
      await app.save();

      if (email) {
        sendMailNotification(
          email,
          'Driving Test Result - e-Seva Parivahan',
          `We regret to inform you that you did not clear the practical driving test. Remarks: ${remarks || 'No remarks'}. Please schedule another slot to re-take the test.`
        );
      }
      sendSMSNotification(phone, `Driving test failed. Please reschedule your appointment slot. - e-Seva Parivahan`);

      pushNotificationToUser(app.userId.toString(), {
        type: 'APPLICATION_STATUS',
        message: `Test result recorded: FAIL. Remarks: ${remarks || 'None'}`,
        payload: { applicationId: app._id, status: app.status }
      });
    }

    // Log admin action
    await AuditLog.create({
      actorId: req.user.userId,
      action: 'RECORD_TEST_RESULT',
      targetId: appointment._id as any,
      targetType: 'Appointment',
      details: { result, remarks }
    });

    return res.status(200).json({
      message: 'Test result recorded successfully',
      appointment,
      status: app.status
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getSystemStats = async (req: AuthRequest, res: Response) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'citizen' });
    const totalOfficers = await User.countDocuments({ role: 'officer' });
    
    // Count applications by type
    const apps = await Application.find();
    const totalApps = apps.length;
    const llCount = apps.filter(a => a.type === 'LL').length;
    const dlCount = apps.filter(a => a.type === 'DL').length;
    const otherCount = totalApps - llCount - dlCount;

    // Count applications by status
    const submitted = apps.filter(a => a.status === 'submitted').length;
    const docVerif = apps.filter(a => a.status === 'doc_verification').length;
    const testSched = apps.filter(a => a.status === 'test_scheduled').length;
    const approved = apps.filter(a => a.status === 'approved').length;
    const licenseIssued = apps.filter(a => a.status === 'license_issued').length;
    const rejected = apps.filter(a => a.status === 'rejected').length;

    // Daily applications dataset for charts
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      return d;
    }).reverse();

    const dailyApplications = await Promise.all(last7Days.map(async (day) => {
      const nextDay = new Date(day.getTime() + 24 * 60 * 60 * 1000);
      const count = await Application.countDocuments({
        createdAt: { $gte: day, $lt: nextDay }
      });
      return {
        date: day.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        count
      };
    }));

    // Average processing time (from submission to issue)
    const completedApps = apps.filter(a => a.status === 'license_issued');
    let totalProcessingTimeMs = 0;
    completedApps.forEach(a => {
      totalProcessingTimeMs += (new Date(a.updatedAt).getTime() - new Date(a.createdAt).getTime());
    });
    const avgProcessingDays = completedApps.length > 0
      ? Math.round(totalProcessingTimeMs / (completedApps.length * 1000 * 60 * 60 * 24))
      : 0;

    return res.status(200).json({
      totalUsers,
      totalOfficers,
      totalApps,
      avgProcessingDays: avgProcessingDays || 3, // fallback 3 days
      typeBreakdown: {
        LL: llCount,
        DL: dlCount,
        Others: otherCount
      },
      statusBreakdown: {
        submitted,
        doc_verification: docVerif,
        test_scheduled: testSched,
        approved,
        license_issued: licenseIssued,
        rejected
      },
      dailyApplications
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAuditLogs = async (req: AuthRequest, res: Response) => {
  try {
    const logs = await AuditLog.find()
      .populate('actorId', 'name email role')
      .sort({ timestamp: -1 })
      .limit(100);

    return res.status(200).json(logs);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

// Create officer account (Super Admin only)
export const createOfficer = async (req: AuthRequest, res: Response) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'All officer fields are required' });
    }

    const dupEmail = await User.findOne({ email });
    if (dupEmail) return res.status(400).json({ message: 'Email already exists' });

    const dupPhone = await User.findOne({ phone });
    if (dupPhone) return res.status(400).json({ message: 'Phone already exists' });

    const passwordHash = await hashPassword(password);
    const officer = new User({
      name,
      email,
      phone,
      passwordHash,
      role: 'officer',
      isPhoneVerified: true // Pre-verify officer accounts
    });

    await officer.save();

    // Log superadmin action
    await AuditLog.create({
      actorId: req.user!.userId,
      action: 'CREATE_OFFICER',
      targetId: officer._id as any,
      targetType: 'User',
      details: { officerName: name, email }
    });

    return res.status(201).json({
      message: 'Officer account created successfully',
      officer
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAllOfficers = async (req: AuthRequest, res: Response) => {
  try {
    const officers = await User.find({ role: 'officer' }).select('-passwordHash');
    return res.status(200).json(officers);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
