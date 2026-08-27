import { Request, Response } from 'express';
import { User } from '../models/User';
import { hashPassword, comparePassword, generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/auth';

// Temporary memory store for OTPs: phone -> { otp, expiresAt }
export const otpStore = new Map<string, { otp: string; expiresAt: number }>();

// Helper to generate 6-digit mock OTP
const generateMockOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const sendOtp = async (req: Request, res: Response) => {
  try {
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({ message: 'Phone number is required' });
    }

    const otp = generateMockOTP();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 mins expiry
    
    otpStore.set(phone, { otp, expiresAt });
    
    // Log OTP to console as specified
    console.log(`\n==========================================`);
    console.log(`[MOCK OTP SERVICE] Verification OTP for ${phone}: ${otp}`);
    console.log(`==========================================\n`);

    return res.status(200).json({ 
      message: 'Mock OTP sent successfully. Check backend console.', 
      phone,
      // We return OTP in development/mock mode for easier frontend testing
      mockOtp: otp 
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp) {
      return res.status(400).json({ message: 'Phone and OTP are required' });
    }

    const storedData = otpStore.get(phone);
    if (!storedData) {
      return res.status(400).json({ message: 'No OTP generated for this phone number' });
    }

    if (Date.now() > storedData.expiresAt) {
      otpStore.delete(phone);
      return res.status(400).json({ message: 'OTP has expired' });
    }

    if (storedData.otp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    // OTP is valid, remove it
    otpStore.delete(phone);

    // Update user if they exist
    const user = await User.findOne({ phone });
    if (user) {
      user.isPhoneVerified = true;
      await user.save();

      const accessToken = generateAccessToken({ userId: user._id.toString(), role: user.role });
      const refreshToken = generateRefreshToken({ userId: user._id.toString() });

      return res.status(200).json({
        message: 'OTP verified successfully',
        accessToken,
        refreshToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          isPhoneVerified: user.isPhoneVerified
        }
      });
    }

    // If user does not exist yet (just testing registration/verification flow), return success
    return res.status(200).json({ message: 'OTP verified successfully (no associated user account)' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password, role } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'All registration fields are required' });
    }

    // Check if email or phone already registered
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const existingPhone = await User.findOne({ phone });
    if (existingPhone) {
      return res.status(400).json({ message: 'Phone number already registered' });
    }

    const passwordHash = await hashPassword(password);
    
    // Default role is citizen, unless specified. For superadmin/officer creation we check route roles
    const userRole = role && ['citizen', 'officer', 'superadmin'].includes(role) ? role : 'citizen';

    const newUser = new User({
      name,
      email,
      phone,
      passwordHash,
      role: userRole,
      isPhoneVerified: false // Needs verification
    });

    await newUser.save();

    // Trigger OTP sending
    const otp = generateMockOTP();
    const expiresAt = Date.now() + 5 * 60 * 1000;
    otpStore.set(phone, { otp, expiresAt });

    console.log(`\n==========================================`);
    console.log(`[MOCK OTP SERVICE] Verification OTP for new registered user ${phone}: ${otp}`);
    console.log(`==========================================\n`);

    return res.status(201).json({
      message: 'Citizen registered. Verification OTP sent.',
      phone,
      mockOtp: otp // Returned for simulation ease
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { loginIdentifier, password } = req.body; // Can be email or phone

    if (!loginIdentifier || !password) {
      return res.status(400).json({ message: 'Login identifier and password are required' });
    }

    // Find user by email or phone
    const user = await User.findOne({
      $or: [{ email: loginIdentifier }, { phone: loginIdentifier }]
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check if phone verified. In a simulation, we can let them log in and trigger verification if needed.
    // Let's enforce or let it be flexible. Let's make it flexible or trigger an OTP if not verified.
    if (!user.isPhoneVerified) {
      // Return details indicating verification is pending
      const otp = generateMockOTP();
      const expiresAt = Date.now() + 5 * 60 * 1000;
      otpStore.set(user.phone, { otp, expiresAt });
      console.log(`\n==========================================`);
      console.log(`[MOCK OTP SERVICE] Phone unverified. OTP generated for ${user.phone}: ${otp}`);
      console.log(`==========================================\n`);

      return res.status(200).json({
        message: 'Phone verification required',
        verificationRequired: true,
        phone: user.phone,
        mockOtp: otp
      });
    }

    const accessToken = generateAccessToken({ userId: user._id.toString(), role: user.role });
    const refreshToken = generateRefreshToken({ userId: user._id.toString() });

    return res.status(200).json({
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isPhoneVerified: user.isPhoneVerified,
        photoUrl: user.photoUrl,
        signatureUrl: user.signatureUrl,
        aadhaarMock: user.aadhaarMock,
        dob: user.dob,
        address: user.address
      }
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ message: 'Refresh token is required' });
    }

    const payload = verifyRefreshToken(token);
    if (!payload) {
      return res.status(401).json({ message: 'Invalid or expired refresh token' });
    }

    const user = await User.findById(payload.userId);
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    const accessToken = generateAccessToken({ userId: user._id.toString(), role: user.role });
    const newRefreshToken = generateRefreshToken({ userId: user._id.toString() });

    return res.status(200).json({
      accessToken,
      refreshToken: newRefreshToken
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { phone, otp, newPassword } = req.body;
    if (!phone) {
      return res.status(400).json({ message: 'Phone number is required' });
    }

    // Mode 1: Send OTP
    if (!otp) {
      const user = await User.findOne({ phone });
      if (!user) {
        return res.status(400).json({ message: 'User with this phone number not found' });
      }

      const mockOtp = generateMockOTP();
      const expiresAt = Date.now() + 5 * 60 * 1000;
      otpStore.set(phone, { otp: mockOtp, expiresAt });
      
      console.log(`\n==========================================`);
      console.log(`[MOCK OTP SERVICE] Forgot password OTP for ${phone}: ${mockOtp}`);
      console.log(`==========================================\n`);

      return res.status(200).json({
        message: 'Reset OTP sent successfully',
        phone,
        mockOtp
      });
    }

    // Mode 2: Verify OTP and update password
    if (!newPassword) {
      return res.status(400).json({ message: 'New password is required to reset' });
    }

    const storedData = otpStore.get(phone);
    if (!storedData || storedData.otp !== otp || Date.now() > storedData.expiresAt) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    otpStore.delete(phone);

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.passwordHash = await hashPassword(newPassword);
    user.isPhoneVerified = true; // Auto-verify since they just passed OTP
    await user.save();

    return res.status(200).json({ message: 'Password updated successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
