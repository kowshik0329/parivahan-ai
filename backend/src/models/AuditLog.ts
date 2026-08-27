import { Schema, model, Document, Types } from 'mongoose';

export interface IAuditLog extends Document {
  actorId: Types.ObjectId; // User ID who did the action
  action: string;  // e.g., 'APPROVE_DOCUMENTS', 'RECORD_TEST_RESULT', 'CREATE_OFFICER', 'UPDATE_RTO'
  targetId?: Types.ObjectId;
  targetType?: string;
  timestamp: Date;
  details?: any;
}

const AuditLogSchema = new Schema<IAuditLog>({
  actorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  action: { type: String, required: true },
  targetId: { type: Schema.Types.ObjectId },
  targetType: { type: String },
  timestamp: { type: Date, default: Date.now, index: true },
  details: { type: Schema.Types.Mixed }
});

export const AuditLog = model<IAuditLog>('AuditLog', AuditLogSchema);
