import { Request, Response } from 'express';
import { RtoOffice } from '../models/RtoOffice';
import { AuditLog } from '../models/AuditLog';
import { AuthRequest } from '../middlewares/auth';

export const getAllOffices = async (req: Request, res: Response) => {
  try {
    const { state, district } = req.query;
    const query: any = {};

    if (state) {
      query.state = { $regex: new RegExp(state as string, 'i') };
    }
    if (district) {
      query.district = { $regex: new RegExp(district as string, 'i') };
    }

    const offices = await RtoOffice.find(query);
    return res.status(200).json(offices);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getOfficeById = async (req: Request, res: Response) => {
  try {
    const office = await RtoOffice.findById(req.params.id);
    if (!office) {
      return res.status(404).json({ message: 'RTO office not found' });
    }
    return res.status(200).json(office);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const createOffice = async (req: AuthRequest, res: Response) => {
  try {
    const { name, state, district, address, lat, lng, contact, workingHours, dailySlotCapacity } = req.body;

    if (!name || !state || !district || !address || lat === undefined || lng === undefined || !contact) {
      return res.status(400).json({ message: 'Required fields missing for RTO office' });
    }

    const newOffice = new RtoOffice({
      name,
      state,
      district,
      address,
      lat,
      lng,
      contact,
      workingHours,
      dailySlotCapacity
    });

    await newOffice.save();

    // Log action
    if (req.user) {
      await AuditLog.create({
        actorId: req.user.userId,
        action: 'CREATE_RTO',
        targetId: newOffice._id as any,
        targetType: 'RtoOffice',
        details: { name }
      });
    }

    return res.status(201).json({
      message: 'RTO Office created successfully',
      office: newOffice
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateOffice = async (req: AuthRequest, res: Response) => {
  try {
    const { name, state, district, address, lat, lng, contact, workingHours, dailySlotCapacity } = req.body;
    const office = await RtoOffice.findById(req.params.id);

    if (!office) {
      return res.status(404).json({ message: 'RTO office not found' });
    }

    if (name) office.name = name;
    if (state) office.state = state;
    if (district) office.district = district;
    if (address) office.address = address;
    if (lat !== undefined) office.lat = lat;
    if (lng !== undefined) office.lng = lng;
    if (contact) office.contact = contact;
    if (workingHours) office.workingHours = workingHours;
    if (dailySlotCapacity !== undefined) office.dailySlotCapacity = dailySlotCapacity;

    await office.save();

    // Log action
    if (req.user) {
      await AuditLog.create({
        actorId: req.user.userId,
        action: 'UPDATE_RTO',
        targetId: office._id as any,
        targetType: 'RtoOffice',
        details: { name: office.name }
      });
    }

    return res.status(200).json({
      message: 'RTO Office updated successfully',
      office
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteOffice = async (req: AuthRequest, res: Response) => {
  try {
    const office = await RtoOffice.findById(req.params.id);
    if (!office) {
      return res.status(404).json({ message: 'RTO office not found' });
    }

    const officeName = office.name;
    await RtoOffice.findByIdAndDelete(req.params.id);

    // Log action
    if (req.user) {
      await AuditLog.create({
        actorId: req.user.userId,
        action: 'DELETE_RTO',
        targetId: office._id as any,
        targetType: 'RtoOffice',
        details: { name: officeName }
      });
    }

    return res.status(200).json({ message: 'RTO Office deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
