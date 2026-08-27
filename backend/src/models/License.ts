import { Schema, model, Document, Types } from 'mongoose';

export interface ILicense extends Document {
  userId: Types.ObjectId;
  type: 'LL' | 'DL';
  licenseNumber: string;
  vehicleClasses: string[];
  issueDate: Date;
  expiryDate: Date;
  status: 'pending' | 'active' | 'expired' | 'revoked';
  qrCodeUrl?: string;
  pdfUrl?: string;
  linkedLLId?: Types.ObjectId;
  blockHash?: string; // Cryptographic hash for tamper-proof ledger validation
  createdAt: Date;
  updatedAt: Date;
}

const LicenseSchema = new Schema<ILicense>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['LL', 'DL'], required: true },
  licenseNumber: { type: String, required: true, unique: true, index: true },
  vehicleClasses: [{ type: String, required: true }],
  issueDate: { type: Date, required: true },
  expiryDate: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'active', 'expired', 'revoked'], default: 'active' },
  qrCodeUrl: { type: String, default: '' },
  pdfUrl: { type: String, default: '' },
  linkedLLId: { type: Schema.Types.ObjectId, ref: 'License' },
  blockHash: { type: String, default: '' }
}, {
  timestamps: true
});

export const License = model<ILicense>('License', LicenseSchema);
