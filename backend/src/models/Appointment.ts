import { Schema, model, Document, Types } from 'mongoose';

export interface IAppointment extends Document {
  applicationId: Types.ObjectId;
  userId: Types.ObjectId;
  rtoOfficeId: Types.ObjectId;
  type: 'LL_test' | 'DL_test';
  date: Date;
  timeSlot: string; // e.g., '10:00 AM - 12:00 PM'
  status: 'booked' | 'completed' | 'cancelled' | 'no_show';
  result?: 'pass' | 'fail' | null;
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema = new Schema<IAppointment>({
  applicationId: { type: Schema.Types.ObjectId, ref: 'Application', required: true, index: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  rtoOfficeId: { type: Schema.Types.ObjectId, ref: 'RtoOffice', required: true, index: true },
  type: { type: String, enum: ['LL_test', 'DL_test'], required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true },
  status: { type: String, enum: ['booked', 'completed', 'cancelled', 'no_show'], default: 'booked' },
  result: { type: String, enum: ['pass', 'fail', null], default: null }
}, {
  timestamps: true
});

export const Appointment = model<IAppointment>('Appointment', AppointmentSchema);
