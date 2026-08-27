import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { Application } from '../models/Application';
import { User } from '../models/User';
import { License } from '../models/License';
import { Appointment } from '../models/Appointment';
import { performOCR } from '../services/ocrService';
import { generateLLCertificate, generateDLCertificate } from '../services/pdfGenerator';
import { sendMailNotification, sendSMSNotification } from '../services/notificationService';
import { pushNotificationToUser } from '../server';
import { LicenseBlockchain } from '../utils/blockchain';
import path from 'path';
import fs from 'fs';

// Helper to generate unique application numbers
const generateAppNumber = (type: string): string => {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${type}-2026-${rand}`;
};

export const createApplication = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const { type, vehicleClasses, rtoOfficeId, personalDetails, addressDetails } = req.body;

    if (!type || !vehicleClasses || !rtoOfficeId || !personalDetails || !addressDetails) {
      return res.status(400).json({ message: 'Required application fields missing' });
    }

    // Eligibility validation for DL
    if (type === 'DL') {
      const linkedLLNumber = personalDetails.linkedLLNumber;
      if (!linkedLLNumber) {
        return res.status(400).json({ message: 'A valid Learner License (LL) number is required to apply for DL' });
      }

      // Check if user has an active LL
      const activeLL = await License.findOne({
        userId: req.user.userId,
        type: 'LL',
        licenseNumber: linkedLLNumber,
        status: 'active'
      });

      if (!activeLL) {
        return res.status(400).json({ message: 'No active Learner License found matching this number for your account' });
      }

      // Hackathon check: must hold LL for at least X days. Let's simulate checking if the issueDate is in the past.
      const minDays = 30; // standard rule is 30 days
      const daysDiff = (Date.now() - new Date(activeLL.issueDate).getTime()) / (1000 * 60 * 60 * 24);
      if (daysDiff < minDays) {
        // Return warning/error but let them bypass for hackathon demo with a status message
        console.log(`[DL ELIGIBILITY CHECK] User holds LL for ${Math.round(daysDiff)} days (under ${minDays} days threshold). Warning issued.`);
      }
    }

    const applicationNumber = generateAppNumber(type);

    const newApp = new Application({
      userId: req.user.userId,
      type,
      applicationNumber,
      personalDetails,
      addressDetails,
      vehicleClasses,
      rtoOfficeId,
      status: 'submitted',
      documents: [],
      statusHistory: [{ status: 'submitted', remarks: 'Application submitted successfully. Awaiting document uploads.' }]
    });

    await newApp.save();

    // Push socket update
    pushNotificationToUser(req.user.userId, {
      type: 'APPLICATION_STATUS',
      message: `Your ${type} application ${applicationNumber} has been created. Please upload documents.`,
      payload: { applicationId: newApp._id, status: newApp.status }
    });

    return res.status(201).json({
      message: 'Application created successfully',
      application: newApp
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getMyApplications = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const apps = await Application.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    return res.status(200).json(apps);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getApplicationById = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const app = await Application.findById(req.params.id).populate('rtoOfficeId');
    if (!app) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Role verification: citizen can only fetch their own
    if (req.user.role === 'citizen' && app.userId.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    return res.status(200).json(app);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const uploadApplicationDocument = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const { docType } = req.body;
    if (!docType || !req.file) {
      return res.status(400).json({ message: 'Document type and file are required' });
    }

    const app = await Application.findById(req.params.id);
    if (!app) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check ownership
    if (app.userId.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    const relativePath = path.relative(path.join(__dirname, '../../'), req.file.path).replace(/\\/g, '/');
    const docUrl = `http://localhost:${process.env.PORT || 5000}/${relativePath}`;

    // Perform OCR verification on Age and Address Proofs
    let ocrExtracted = undefined;
    if (docType === 'age_proof' || docType === 'address_proof') {
      console.log(`[APPLICATION UPLOAD] Running OCR scan on uploaded ${docType}...`);
      const ocrResult = await performOCR(req.file.path);
      
      // Auto-validate mismatch flags for officer reviews
      const warnings: string[] = [];
      const user = await User.findById(req.user.userId);
      
      if (user && ocrResult.success) {
        if (ocrResult.extractedDob && user.dob) {
          const userDobStr = user.dob.toISOString().split('T')[0];
          if (ocrResult.extractedDob !== userDobStr) {
            warnings.push(`DOB mismatch alert! OCR scanned: ${ocrResult.extractedDob}, Form claimed: ${userDobStr}`);
          }
        }
        if (ocrResult.extractedName && user.name) {
          // Check if name has a high mismatch
          const cleanOcrName = ocrResult.extractedName.toLowerCase().replace(/\s+/g, '');
          const cleanFormName = user.name.toLowerCase().replace(/\s+/g, '');
          if (!cleanOcrName.includes(cleanFormName) && !cleanFormName.includes(cleanOcrName)) {
            warnings.push(`Name mismatch alert! OCR scanned: ${ocrResult.extractedName}, Form claimed: ${user.name}`);
          }
        }
      }

      ocrExtracted = {
        success: ocrResult.success,
        extractedDob: ocrResult.extractedDob,
        extractedName: ocrResult.extractedName,
        textConfidence: ocrResult.textConfidence,
        rawText: ocrResult.rawText,
        warnings: [...ocrResult.warnings, ...warnings]
      };

      console.log(`[APPLICATION UPLOAD] OCR completed. Warnings:`, warnings);
    }

    // Update or insert document reference
    const docIndex = app.documents.findIndex(d => d.type === docType);
    const docData = {
      type: docType,
      url: docUrl,
      verified: false,
      ocrExtracted
    };

    if (docIndex > -1) {
      app.documents[docIndex] = docData;
    } else {
      app.documents.push(docData);
    }

    // Auto-advance application status from 'submitted' to 'doc_verification' once essential files are uploaded
    // Let's assume photo, signature, age_proof, and address_proof are required
    const docTypesUploaded = app.documents.map(d => d.type);
    const requiredDocs = ['photo', 'signature', 'age_proof', 'address_proof'];
    const hasAllDocs = requiredDocs.every(d => docTypesUploaded.includes(d));

    if (app.status === 'submitted' && hasAllDocs) {
      app.status = 'doc_verification';
      app.statusHistory.push({
        status: 'doc_verification',
        remarks: 'All required documents uploaded. Verification pending by RTO officer.'
      });
    }

    await app.save();

    pushNotificationToUser(req.user.userId, {
      type: 'APPLICATION_STATUS',
      message: `Document ${docType} uploaded successfully.`,
      payload: { applicationId: app._id, status: app.status }
    });

    return res.status(200).json({
      message: 'Document uploaded successfully',
      documents: app.documents,
      status: app.status
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const submitMockTest = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const { answers } = req.body; // Array of selected options e.g. [0, 1, 3...]
    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ message: 'Invalid test answers submitted' });
    }

    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ message: 'Application not found' });
    if (app.userId.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    if (app.type !== 'LL' || app.status !== 'test_scheduled') {
      return res.status(400).json({ message: 'Application is not eligible for mock test evaluation' });
    }

    // Simple MCQ Mock test grading: 10 fixed questions. Let's mock a pass/fail.
    // Let's count correct answers. If answers length is >= 10, check score.
    // For demo purposes, let's say they pass if they get at least 6 answers correct.
    // We will simulate grading
    let correctCount = 0;
    const mockCorrectAnswers = [0, 2, 1, 1, 0, 3, 2, 0, 1, 2]; // seeded mock correct indices

    answers.forEach((ans, idx) => {
      if (ans === mockCorrectAnswers[idx]) {
        correctCount++;
      }
    });

    const scorePercent = (correctCount / 10) * 100;
    const passed = scorePercent >= 60; // 60% pass mark

    // Find linked appointment and mark completed
    const appointment = await Appointment.findOne({
      applicationId: app._id,
      status: 'booked'
    });

    if (appointment) {
      appointment.status = 'completed';
      appointment.result = passed ? 'pass' : 'fail';
      await appointment.save();
    }

    if (passed) {
      app.status = 'approved';
      app.statusHistory.push({
        status: 'approved',
        remarks: `Cleared online mock test with score: ${scorePercent}%. Application approved.`
      });

      // Generate Learner's License
      const licenseNumber = `KA-01/LL/2026/${Math.floor(1000000 + Math.random() * 9000000)}`;
      const issueDate = new Date();
      const expiryDate = new Date();
      expiryDate.setMonth(expiryDate.getMonth() + 6); // 6 months validity

      const user = await User.findById(req.user.userId);
      const name = user ? user.name : 'Citizen';
      const dob = user?.dob ? user.dob.toISOString().split('T')[0] : '1998-05-15';

      // Generate Tamper-proof block hash
      const blockHash = LicenseBlockchain.addLicenseBlock({
        licenseNumber,
        userId: req.user.userId,
        type: 'LL',
        name,
        vehicleClasses: app.vehicleClasses,
        issueDate: issueDate.toISOString().split('T')[0],
        expiryDate: expiryDate.toISOString().split('T')[0]
      });

      const pdfUrl = await generateLLCertificate(
        licenseNumber,
        name,
        dob,
        issueDate.toISOString().split('T')[0],
        expiryDate.toISOString().split('T')[0],
        app.vehicleClasses
      );

      const newLicense = new License({
        userId: req.user.userId,
        type: 'LL',
        licenseNumber,
        vehicleClasses: app.vehicleClasses,
        issueDate,
        expiryDate,
        status: 'active',
        qrCodeUrl: licenseNumber, // Verifiable token is the license number
        pdfUrl,
        blockHash
      });

      await newLicense.save();

      // Send Email Notification
      if (user?.email) {
        sendMailNotification(
          user.email,
          'Learner License Issued - e-Seva Parivahan',
          `Congratulations! You have passed the Mock Test with score ${scorePercent}%. Your Learner's License has been issued. License Number: ${licenseNumber}. Download PDF: ${pdfUrl}`
        );
      }
      sendSMSNotification(user?.phone || '', `Congratulations! You passed the mock test (${scorePercent}%). Learner License ${licenseNumber} issued. - e-Seva Parivahan`);

      app.status = 'license_issued';
      app.statusHistory.push({
        status: 'license_issued',
        remarks: `License ${licenseNumber} has been generated and issued to applicant.`
      });
      await app.save();

      pushNotificationToUser(req.user.userId, {
        type: 'LICENSE_ISSUED',
        message: `Congratulations! Your Learner's License ${licenseNumber} has been issued.`,
        payload: { licenseNumber, pdfUrl }
      });

      return res.status(200).json({
        success: true,
        score: scorePercent,
        passed: true,
        message: 'Congratulations! You passed the LL mock test. Your Learner License has been issued.',
        licenseNumber,
        pdfUrl
      });
    } else {
      app.status = 'test_completed'; // completed but failed, will need scheduling re-test
      app.statusHistory.push({
        status: 'test_completed',
        remarks: `Appeared for mock test and failed. Score: ${scorePercent}%.`
      });
      await app.save();

      pushNotificationToUser(req.user.userId, {
        type: 'APPLICATION_STATUS',
        message: `You scored ${scorePercent}% on the mock test. You did not meet the 60% passing mark. Please try again.`,
        payload: { applicationId: app._id, status: app.status }
      });

      return res.status(200).json({
        success: false,
        score: scorePercent,
        passed: false,
        message: `You scored ${scorePercent}%. You need at least 60% to pass. Please schedule another slot to re-take the test.`
      });
    }
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
