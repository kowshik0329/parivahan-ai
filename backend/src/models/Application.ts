import { Schema, model, Document, Types } from 'mongoose';

export interface IDocumentUpload {
  type: string; // e-g. 'photo', 'signature', 'age_proof', 'address_proof'
  url: string;
  verified: boolean;
  remarks?: string;
  ocrExtracted?: {
    success: boolean;
    extractedDob?: string;
    extractedName?: string;
    textConfidence?: number;
    rawText?: string;
    warnings?: string[];
  };
}

export interface IStatusHistory {
  status: string;
  timestamp?: Date;
  remarks?: string;
}

export interface IApplication extends Document {
  userId: Types.ObjectId;
  type: 'LL' | 'DL' | 'RENEWAL' | 'DUPLICATE' | 'IDP';
  applicationNumber: string;
  personalDetails: any; // snapshot of DOB, name, mobile, blood group
  addressDetails: any; // snapshot of addresses
  vehicleClasses: string[];
  documents: IDocumentUpload[];
  status: 'submitted' | 'doc_verification' | 'test_scheduled' | 'test_completed' | 'approved' | 'rejected' | 'license_issued';
  rtoOfficeId: Types.ObjectId;
  assignedOfficerId?: Types.ObjectId;
  statusHistory: IStatusHistory[];
  createdAt: Date;
  updatedAt: Date;
}

const DocumentUploadSchema = new Schema<IDocumentUpload>({
  type: { type: String, required: true },
  url: { type: String, required: true },
  verified: { type: Boolean, default: false },
  remarks: { type: String, default: '' },
  ocrExtracted: {
    success: { type: Boolean, default: false },
    extractedDob: { type: String },
    extractedName: { type: String },
    textConfidence: { type: Number },
    rawText: { type: String },
    warnings: [{ type: String }]
  }
}, { _id: false });

const StatusHistorySchema = new Schema<IStatusHistory>({
  status: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  remarks: { type: String, default: '' }
}, { _id: false });

const ApplicationSchema = new Schema<IApplication>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['LL', 'DL', 'RENEWAL', 'DUPLICATE', 'IDP'], required: true },
  applicationNumber: { type: String, required: true, unique: true, index: true },
  personalDetails: { type: Schema.Types.Mixed, required: true },
  addressDetails: { type: Schema.Types.Mixed, required: true },
  vehicleClasses: [{ type: String, required: true }],
  documents: [DocumentUploadSchema],
  status: {
    type: String,
    enum: ['submitted', 'doc_verification', 'test_scheduled', 'test_completed', 'approved', 'rejected', 'license_issued'],
    default: 'submitted'
  },
  rtoOfficeId: { type: Schema.Types.ObjectId, ref: 'RtoOffice', required: true, index: true },
  assignedOfficerId: { type: Schema.Types.ObjectId, ref: 'User' },
  statusHistory: [StatusHistorySchema]
}, {
  timestamps: true
});

export const Application = model<IApplication>('Application', ApplicationSchema);
