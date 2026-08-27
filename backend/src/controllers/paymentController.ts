import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { Payment } from '../models/Payment';
import { Application } from '../models/Application';
import { User } from '../models/User';
import { generatePaymentReceipt } from '../services/pdfGenerator';
import { sendMailNotification } from '../services/notificationService';
import { pushNotificationToUser } from '../server';

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const { applicationId, amount, purpose } = req.body;

    if (!applicationId || !amount || !purpose) {
      return res.status(400).json({ message: 'Application ID, Amount, and Purpose are required' });
    }

    const app = await Application.findById(applicationId);
    if (!app) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const gatewayTxnId = 'order_mock_' + Math.floor(100000 + Math.random() * 900000);

    const payment = new Payment({
      userId: req.user.userId,
      applicationId,
      amount,
      purpose,
      gatewayTxnId,
      status: 'pending'
    });

    await payment.save();

    return res.status(201).json({
      message: 'Mock payment order generated',
      payment
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const verifyPayment = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const { paymentId, simulateStatus } = req.body; // simulateStatus: 'success' | 'failed'

    if (!paymentId) {
      return res.status(400).json({ message: 'Payment ID is required' });
    }

    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({ message: 'Payment record not found' });
    }

    // Set to success or failed based on test mode simulation input (default success)
    const transactionStatus = simulateStatus === 'failed' ? 'failed' : 'success';
    payment.status = transactionStatus;

    if (transactionStatus === 'success') {
      const finalTxnId = 'txn_mock_' + Math.floor(1000000 + Math.random() * 9000000);
      payment.gatewayTxnId = finalTxnId;

      const user = await User.findById(req.user.userId);
      const citizenName = user ? user.name : 'Applicant';
      const formattedDate = new Date().toLocaleDateString('en-IN');

      // Generate Receipt PDF
      const receiptUrl = await generatePaymentReceipt(
        finalTxnId,
        payment.amount,
        payment.purpose,
        citizenName,
        formattedDate
      );
      payment.receiptUrl = receiptUrl;

      // Send email notification with receipt link
      if (user?.email) {
        sendMailNotification(
          user.email,
          'Payment Receipt - e-Seva Parivahan',
          `Your payment of INR ${payment.amount}.00 for ${payment.purpose} was successful.\nTransaction ID: ${finalTxnId}\nDownload Receipt: ${receiptUrl}`
        );
      }

      // Update application fee payment history status if required (e.g. check if application was pending payment)
      const app = await Application.findById(payment.applicationId);
      if (app) {
        app.statusHistory.push({
          status: app.status,
          remarks: `Fee of INR ${payment.amount}.00 paid successfully. Receipt generated.`
        });
        await app.save();
      }

      await payment.save();

      pushNotificationToUser(req.user.userId, {
        type: 'APPLICATION_STATUS',
        message: `Payment of INR ${payment.amount}.00 was successful.`,
        payload: { paymentId: payment._id, status: 'success', receiptUrl }
      });

      return res.status(200).json({
        message: 'Payment verified successfully (Mock mode)',
        payment
      });
    } else {
      await payment.save();
      return res.status(200).json({
        message: 'Payment simulation indicated failure',
        payment
      });
    }
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getPaymentHistory = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const payments = await Payment.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    return res.status(200).json(payments);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
