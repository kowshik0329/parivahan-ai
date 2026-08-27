import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { Grievance } from '../models/Grievance';
import { AuditLog } from '../models/AuditLog';
import { pushNotificationToUser } from '../server';

export const createGrievance = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const { category, description, attachmentUrl } = req.body;

    if (!category || !description) {
      return res.status(400).json({ message: 'Category and description are required' });
    }

    const ticketNumber = 'TKT-2026-' + Math.floor(100000 + Math.random() * 900000);

    const grievance = new Grievance({
      userId: req.user.userId,
      ticketNumber,
      category,
      description,
      attachmentUrl: attachmentUrl || '',
      status: 'open'
    });

    await grievance.save();

    return res.status(201).json({
      message: 'Grievance ticket created successfully',
      grievance
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getMyGrievances = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const grievances = await Grievance.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    return res.status(200).json(grievances);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getGrievanceById = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const grievance = await Grievance.findById(req.params.id).populate('userId', 'name email phone');
    if (!grievance) {
      return res.status(404).json({ message: 'Grievance ticket not found' });
    }

    // Citizen can only fetch their own
    if (req.user.role === 'citizen' && grievance.userId._id.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    return res.status(200).json(grievance);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateGrievanceStatus = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const { status, adminRemarks } = req.body;
    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const grievance = await Grievance.findById(req.params.id);
    if (!grievance) {
      return res.status(404).json({ message: 'Grievance ticket not found' });
    }

    grievance.status = status;
    if (adminRemarks) grievance.adminRemarks = adminRemarks;

    await grievance.save();

    // Log admin audit action
    await AuditLog.create({
      actorId: req.user.userId,
      action: 'UPDATE_GRIEVANCE',
      targetId: grievance._id as any,
      targetType: 'Grievance',
      details: { ticketNumber: grievance.ticketNumber, status }
    });

    // Notify citizen via Socket
    pushNotificationToUser(grievance.userId.toString(), {
      type: 'GRIEVANCE_RESOLVED',
      message: `Your grievance ticket ${grievance.ticketNumber} status updated to: ${status}. Remarks: ${adminRemarks || 'None'}`,
      payload: { ticketNumber: grievance.ticketNumber, status }
    });

    return res.status(200).json({
      message: 'Grievance updated successfully',
      grievance
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
