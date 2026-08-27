import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { Appointment } from '../models/Appointment';
import { Application } from '../models/Application';
import { RtoOffice } from '../models/RtoOffice';
import { pushNotificationToUser } from '../server';

const STANDARD_SLOTS = [
  '09:00 AM - 11:00 AM',
  '11:00 AM - 01:00 PM',
  '02:00 PM - 04:00 PM'
];

export const getAvailableSlots = async (req: AuthRequest, res: Response) => {
  try {
    const { rtoOfficeId, date } = req.query;

    if (!rtoOfficeId || !date) {
      return res.status(400).json({ message: 'RTO Office ID and Date are required' });
    }

    const rto = await RtoOffice.findById(rtoOfficeId);
    if (!rto) {
      return res.status(404).json({ message: 'RTO Office not found' });
    }

    const targetDate = new Date(date as string);
    // Reset hours to start of day for accurate Mongoose date matching
    targetDate.setHours(0, 0, 0, 0);

    // Get count of bookings per slot on this date
    const appointments = await Appointment.find({
      rtoOfficeId,
      date: {
        $gte: targetDate,
        $lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000)
      },
      status: 'booked'
    });

    // Capacity check
    const slotsInfo = STANDARD_SLOTS.map(slot => {
      const bookedCount = appointments.filter(a => a.timeSlot === slot).length;
      // Let's divide daily capacity equally among the 3 slots
      const slotCapacity = Math.floor(rto.dailySlotCapacity / 3);
      const remaining = Math.max(0, slotCapacity - bookedCount);
      
      return {
        slot,
        capacity: slotCapacity,
        booked: bookedCount,
        remaining,
        isAvailable: remaining > 0
      };
    });

    return res.status(200).json(slotsInfo);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const bookAppointment = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const { applicationId, date, timeSlot, type } = req.body;

    if (!applicationId || !date || !timeSlot || !type) {
      return res.status(400).json({ message: 'Missing booking parameters' });
    }

    const app = await Application.findById(applicationId);
    if (!app) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Ensure citizen owns the application
    if (app.userId.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    const rto = await RtoOffice.findById(app.rtoOfficeId);
    if (!rto) {
      return res.status(404).json({ message: 'Associated RTO center not found' });
    }

    const bookingDate = new Date(date);
    bookingDate.setHours(0,0,0,0);

    // Check slot capacity limit
    const existingBookings = await Appointment.countDocuments({
      rtoOfficeId: app.rtoOfficeId,
      date: {
        $gte: bookingDate,
        $lt: new Date(bookingDate.getTime() + 24 * 60 * 60 * 1000)
      },
      timeSlot,
      status: 'booked'
    });

    const slotCapacity = Math.floor(rto.dailySlotCapacity / 3);
    if (existingBookings >= slotCapacity) {
      return res.status(400).json({ message: 'Selected time slot is fully booked. Please choose another slot/date.' });
    }

    // Cancel any existing booked appointment for this application
    await Appointment.updateMany(
      { applicationId, status: 'booked' },
      { status: 'cancelled' }
    );

    const newAppointment = new Appointment({
      applicationId,
      userId: req.user.userId,
      rtoOfficeId: app.rtoOfficeId,
      type,
      date: bookingDate,
      timeSlot,
      status: 'booked'
    });

    await newAppointment.save();

    // Advance status to test_scheduled
    app.status = 'test_scheduled';
    app.statusHistory.push({
      status: 'test_scheduled',
      remarks: `Test slot booked for ${date} at ${timeSlot}. RTO: ${rto.name}`
    });
    await app.save();

    pushNotificationToUser(req.user.userId, {
      type: 'APPLICATION_STATUS',
      message: `Appointment booked successfully for ${type} on ${date} (${timeSlot}).`,
      payload: { applicationId: app._id, status: app.status }
    });

    return res.status(201).json({
      message: 'Appointment booked successfully',
      appointment: newAppointment
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
