import { Request, Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { License } from '../models/License';
import { User } from '../models/User';
import { LicenseBlockchain } from '../utils/blockchain';

// Utility to mask names (e.g. "Karthik Sharma" -> "K****** S*****")
const maskName = (name: string): string => {
  return name
    .split(' ')
    .map(word => {
      if (word.length <= 2) return word;
      return word[0] + '*'.repeat(word.length - 2) + word[word.length - 1];
    })
    .join(' ');
};

export const getMyLicenses = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const licenses = await License.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    return res.status(200).json(licenses);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

export const getLicenseById = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const license = await License.findById(req.params.id);
    if (!license) {
      return res.status(404).json({ message: 'License record not found' });
    }

    if (req.user.role === 'citizen' && license.userId.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    return res.status(200).json(license);
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

// PUBLIC QR Code verification endpoint
export const verifyLicensePublic = async (req: Request, res: Response) => {
  try {
    const { token } = req.params; // Token is the License Number (e.g., KA-01/LL/2026/0009483)
    
    // Search by licenseNumber
    const license = await License.findOne({ licenseNumber: token }).populate('userId');
    if (!license) {
      return res.status(404).json({
        success: false,
        message: 'Invalid QR Code. No driving license record found matching this verification token.'
      });
    }

    const user = license.userId as any;
    const maskedName = user ? maskName(user.name) : 'A****** S*****';

    // Verify blockchain database chain health
    const isChainValid = LicenseBlockchain.verifyChain();

    // Check if this license's blockHash exists in our simulated blockchain ledger (or compare data hashes)
    const block = LicenseBlockchain.getChain().find(b => b.data.licenseNumber === license.licenseNumber);
    const hasValidBlock = block !== undefined && block.hash === license.blockHash;

    return res.status(200).json({
      success: true,
      licenseNumber: license.licenseNumber,
      holderName: maskedName,
      type: license.type,
      vehicleClasses: license.vehicleClasses,
      issueDate: license.issueDate.toISOString().split('T')[0],
      expiryDate: license.expiryDate.toISOString().split('T')[0],
      status: license.status,
      blockHash: license.blockHash,
      blockchainVerified: isChainValid && hasValidBlock,
      message: isChainValid && hasValidBlock 
        ? 'Verified Authentic: License details match cryptographically sealed ledger record.'
        : 'Warning: License ledger integrity check failed. Possible unauthorized modifications.'
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};
