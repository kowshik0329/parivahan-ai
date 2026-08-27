import { Schema, model, Document } from 'mongoose';

export interface IAddress {
  street: string;
  city: string;
  state: string;
  zip: string;
}

export interface IUser extends Document {
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  aadhaarMock?: string;
  dob?: Date;
  address?: {
    permanent: IAddress;
    current: IAddress;
  };
  photoUrl?: string;
  signatureUrl?: string;
  role: 'citizen' | 'officer' | 'superadmin';
  isPhoneVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AddressSchema = new Schema<IAddress>({
  street: { type: String, default: '' },
  city: { type: String, default: '' },
  state: { type: String, default: '' },
  zip: { type: String, default: '' }
}, { _id: false });

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  phone: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  aadhaarMock: { type: String, default: '' },
  dob: { type: Date },
  address: {
    permanent: { type: AddressSchema, default: () => ({}) },
    current: { type: AddressSchema, default: () => ({}) }
  },
  photoUrl: { type: String, default: '' },
  signatureUrl: { type: String, default: '' },
  role: { type: String, enum: ['citizen', 'officer', 'superadmin'], default: 'citizen' },
  isPhoneVerified: { type: Boolean, default: false }
}, {
  timestamps: true
});

export const User = model<IUser>('User', UserSchema);
