import { Schema, model, Document, Types } from 'mongoose';

export interface IGrievance extends Document {
  userId: Types.ObjectId;
  ticketNumber: string;
  category: string; // e.g., 'DELAY', 'PAYMENT_FAIL', 'DOCUMENT_VERIFICATION', 'OTHER'
  description: string;
  attachmentUrl?: string;
  status: 'open' | 'in_progress' | 'resolved';
  adminRemarks?: string;
  createdAt: Date;
  updatedAt: Date;
}

const GrievanceSchema = new Schema<IGrievance>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  ticketNumber: { type: String, required: true, unique: true, index: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  attachmentUrl: { type: String, default: '' },
  status: { type: String, enum: ['open', 'in_progress', 'resolved'], default: 'open' },
  adminRemarks: { type: String, default: '' }
}, {
  timestamps: true
});

export const Grievance = model<IGrievance>('Grievance', GrievanceSchema);
