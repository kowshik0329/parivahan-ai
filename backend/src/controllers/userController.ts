import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { User } from '../models/User';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

// Helper to compress uploaded images using sharp
const compressImage = async (filePath: string, width: number, height: number): Promise<string> => {
  const ext = path.extname(filePath).toLowerCase();
  const dir = path.dirname(filePath);
  const baseName = path.basename(filePath, ext);
  const outPath = path.join(dir, `${baseName}-optimized.jpg`);

  try {
    await sharp(filePath)
      .resize(width, height, { fit: 'inside', withoutEnlargement: true })
      .toFormat('jpeg')
      .jpeg({ quality: 80 })
      .toFile(outPath);

    // Delete the original file to save space
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    return outPath;
  } catch (error) {
    console.error('Error optimizing image with sharp:', error);
    // If sharp fails, fall back to the original file
    return filePath;
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const user = await User.findById(req.user.userId).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json(user);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { name, email, dob, address, aadhaarMock } = req.body;

    // Validate mock Aadhaar if provided (must be 12 digits)
    if (aadhaarMock) {
      const aadhaarRegex = /^\d{12}$/;
      if (!aadhaarRegex.test(aadhaarMock)) {
        return res.status(400).json({ message: 'Aadhaar must be a 12-digit numeric code' });
      }
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (email) {
      // Check if email already used by someone else
      const dupEmail = await User.findOne({ email, _id: { $ne: user._id } });
      if (dupEmail) {
        return res.status(400).json({ message: 'Email already in use' });
      }
      user.email = email;
    }
    if (dob) user.dob = new Date(dob);
    if (address) {
      if (address.permanent) user.address!.permanent = address.permanent;
      if (address.current) user.address!.current = address.current;
    }
    if (aadhaarMock) user.aadhaarMock = aadhaarMock;

    await user.save();

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        aadhaarMock: user.aadhaarMock,
        dob: user.dob,
        address: user.address,
        photoUrl: user.photoUrl,
        signatureUrl: user.signatureUrl
      }
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const uploadPhoto = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Compress image using sharp (resize to max 300x300 for user photos)
    const optimizedPath = await compressImage(req.file.path, 300, 300);
    const relativePath = path.relative(path.join(__dirname, '../../'), optimizedPath).replace(/\\/g, '/');
    const photoUrl = `http://localhost:${process.env.PORT || 5000}/${relativePath}`;

    await User.findByIdAndUpdate(req.user.userId, { photoUrl });

    return res.status(200).json({
      message: 'Photo uploaded and compressed successfully',
      photoUrl
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const uploadSignature = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Compress signature using sharp (resize to max 400x150 for signatures)
    const optimizedPath = await compressImage(req.file.path, 400, 150);
    const relativePath = path.relative(path.join(__dirname, '../../'), optimizedPath).replace(/\\/g, '/');
    const signatureUrl = `http://localhost:${process.env.PORT || 5000}/${relativePath}`;

    await User.findByIdAndUpdate(req.user.userId, { signatureUrl });

    return res.status(200).json({
      message: 'Signature uploaded and compressed successfully',
      signatureUrl
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
