import { Schema, model, Document, Types } from 'mongoose';

export interface IPayment extends Document {
  userId: Types.ObjectId;
  applicationId: Types.ObjectId;
  amount: number;
  purpose: string; // e.g., 'LL_FEE', 'DL_FEE', 'RENEWAL_FEE', 'DUPLICATE_FEE', 'IDP_FEE'
  gatewayTxnId: string; // Mock payment transaction ID
  status: 'pending' | 'success' | 'failed';
  receiptUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  applicationId: { type: Schema.Types.ObjectId, ref: 'Application', required: true, index: true },
  amount: { type: Number, required: true },
  purpose: { type: String, required: true },
  gatewayTxnId: { type: String, required: true, unique: true },
  status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
  receiptUrl: { type: String, default: '' }
}, {
  timestamps: true
});

export const Payment = model<IPayment>('Payment', PaymentSchema);
