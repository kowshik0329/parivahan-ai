import { Schema, model, Document, Types } from 'mongoose';

export interface INotification extends Document {
  userId: Types.ObjectId;
  type: string; // e.g., 'APPLICATION_STATUS', 'APPOINTMENT_REMINDER', 'GRIEVANCE_RESOLVED', 'LICENSE_ISSUED'
  message: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, required: true },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false }
}, {
  timestamps: true
});

export const Notification = model<INotification>('Notification', NotificationSchema);
