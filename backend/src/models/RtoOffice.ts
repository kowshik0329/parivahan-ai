import { Schema, model, Document } from 'mongoose';

export interface IRtoOffice extends Document {
  name: string;
  state: string;
  district: string;
  address: string;
  lat: number;
  lng: number;
  contact: string;
  workingHours: string;
  dailySlotCapacity: number;
  createdAt: Date;
  updatedAt: Date;
}

const RtoOfficeSchema = new Schema<IRtoOffice>({
  name: { type: String, required: true },
  state: { type: String, required: true },
  district: { type: String, required: true },
  address: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  contact: { type: String, required: true },
  workingHours: { type: String, default: '9:00 AM - 5:00 PM' },
  dailySlotCapacity: { type: Number, default: 30 }
}, {
  timestamps: true
});

export const RtoOffice = model<IRtoOffice>('RtoOffice', RtoOfficeSchema);
